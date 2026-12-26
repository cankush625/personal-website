import "../../styles/filterChips.scss";
import "./index.scss";
import AnimatedLetters from "../AnimatedLetters";
import React, { useCallback, useEffect, useRef, useState } from "react";
import usePopupClose from "../../hooks/usePopupClose";
import useScrollLock from "../../hooks/useScrollLock";
import books from "../../data/books";
import papers from "../../data/papers";
import blogs from "../../data/blogs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faChevronDown, faClose } from "@fortawesome/free-solid-svg-icons";
import parse from "html-react-parser";
import { useLocation, useNavigate } from "react-router-dom";
import { slugify } from "../../lib/slug";
import ShelfCard, { KINDS } from "./ShelfCard";
import useMediaQuery from "../../hooks/useMediaQuery";

const PAPER_SHELF_PATH = "/paper-shelf";
// Every article is on Medium; "Written by me" lists a selection of them
const MEDIUM_URL = "https://ankush-chavan.medium.com/";
// Each group shows two full rows of cards until "Show more" is pressed, matching the grid's columns
// in index.scss (5, 4, 3 or 2), and 4 cards on phones, where they stack one per row. The rest stay on
// the page, hidden, so search engines still see them.
const BIG_PREVIEW_COUNT = 10;
const PREVIEW_COUNT = 8;
const SMALL_PREVIEW_COUNT = 6;
const TWO_COLUMN_PREVIEW_COUNT = 4;
const PHONE_PREVIEW_COUNT = 4;
const BIG_QUERY = "(min-width: 1800px)";
const SMALL_QUERY = "(max-width: 1279px)";
const TWO_COLUMN_QUERY = "(max-width: 899px)";
const PHONE_QUERY = "(max-width: 600px)";

// "Show N more" / "Show fewer" under a group of cards
const ShowMoreButton = ({ total, preview, expanded, onToggle }) =>
  total > preview ? (
    <button type="button" className="shelf-show-all" aria-expanded={expanded} onClick={onToggle}>
      {expanded ? "Show fewer" : `Show ${total - preview} more`}
      <FontAwesomeIcon icon={faChevronDown} className={expanded ? "flipped" : ""} aria-hidden="true" />
    </button>
  ) : null;

// Each data file keeps read and written lists; tag every item with its kind
const withKind = (items, kind) => (items ?? []).map((item) => ({ ...item, kind }));
const time = (text) => {
  const value = Date.parse(String(text).replace(/\bSept\b/, "Sep"));
  return Number.isNaN(value) ? null : value;
};
// Newest first; items without a date ("In Progress") come before everything else
const byDateDesc = (field) => (a, b) => (time(b[field]) ?? Infinity) - (time(a[field]) ?? Infinity);

// Papers lead the row (published research), then books, then articles. Within each kind the order
// is the one in the data file, so the most important pieces can be placed first by hand.
const WRITTEN_ORDER = { paper: 0, book: 1, article: 2 };
const WRITTEN = [
  ...withKind(papers.written, "paper"),
  ...withKind(blogs.written, "article"),
  ...withKind(books.written, "book"),
].sort((a, b) => WRITTEN_ORDER[a.kind] - WRITTEN_ORDER[b.kind]);

// Books lead the reading list (in progress first, then newest), then papers and articles by date
const READING_ORDER = { book: 0, paper: 1, article: 1 };
const READING = [
  ...withKind(books.read, "book"),
  ...withKind(papers.read, "paper"),
  ...withKind(blogs.read, "article"),
].sort((a, b) => READING_ORDER[a.kind] - READING_ORDER[b.kind] || byDateDesc("readDate")(a, b));

// Filter chips for the reading list; a kind with nothing in it gets no chip
const FILTERS = [
  { key: "all", label: "All", count: READING.length },
  ...Object.entries(KINDS)
    .map(([key, { label }]) => ({ key, label: `${label}s`, count: READING.filter((item) => item.kind === key).length }))
    .filter((filter) => filter.count > 0),
];

// Every item with a summary, keyed by a slug of its name, for ?summary=<slug> links
const SUMMARIES = Object.fromEntries(
  [...WRITTEN, ...READING].filter((item) => item.summary).map((item) => [slugify(item.name), item.summary])
);

const PaperShelf = () => {
  const [letterClass, setLetterClass] = useState("text-animate");
  const [filter, setFilter] = useState("all");
  const [showAllWritten, setShowAllWritten] = useState(false);
  const [showAllReading, setShowAllReading] = useState(false);
  const isBig = useMediaQuery(BIG_QUERY);
  const isSmall = useMediaQuery(SMALL_QUERY);
  const isTwoColumn = useMediaQuery(TWO_COLUMN_QUERY);
  const isPhone = useMediaQuery(PHONE_QUERY);
  const preview = isPhone
    ? PHONE_PREVIEW_COUNT
    : isTwoColumn
      ? TWO_COLUMN_PREVIEW_COUNT
      : isSmall
        ? SMALL_PREVIEW_COUNT
        : isBig
          ? BIG_PREVIEW_COUNT
          : PREVIEW_COUNT;
  // The reading list cards the current filter matches; "Show more" counts within these
  const filteredReading = READING.filter((item) => filter === "all" || item.kind === filter);
  // Slug of the item whose summary is open, or null when the popup is closed
  const [openSlug, setOpenSlug] = useState(null);
  const showPopup = openSlug !== null;
  const showSummary = SUMMARIES[openSlug] ?? {};
  const popupRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  // Read ?summary= on first render, before Layout's scroll observer rewrites the URL
  const initialSlugRef = useRef(new URLSearchParams(location.search).get("summary"));
  const [urlChecked, setUrlChecked] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLetterClass("text-animate-hover"), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Open the summary named in ?summary= on first load
  useEffect(() => {
    if (SUMMARIES[initialSlugRef.current]) {
      // Scroll to the shelf before the popup's scroll lock pins the page in place
      document.getElementById("paper-shelf")?.scrollIntoView({ behavior: "instant" });
      setOpenSlug(initialSlugRef.current);
    }
    setUrlChecked(true);
  }, []);

  // Keep ?summary= in sync with the open summary while the Paper Shelf section is active
  useEffect(() => {
    if (!urlChecked || location.pathname !== PAPER_SHELF_PATH) return;
    const params = new URLSearchParams(location.search);
    if (params.get("summary") === openSlug) return;
    if (openSlug) {
      params.set("summary", openSlug);
    } else {
      params.delete("summary");
    }
    const search = params.toString();
    navigate({ pathname: PAPER_SHELF_PATH, search: search ? `?${search}` : "" }, { replace: true });
  }, [urlChecked, openSlug, location.pathname, location.search, navigate]);

  const closeSummaryPopup = useCallback(() => setOpenSlug(null), []);

  usePopupClose(popupRef, showPopup, closeSummaryPopup);
  useScrollLock(showPopup, "paper-shelf");

  return (
    <>
      {showPopup && <div className="popup-backdrop" onClick={closeSummaryPopup} />}
      <div className={showPopup ? "summary-popup" : "popup-disabled"} ref={popupRef}>
        <FontAwesomeIcon
          onClick={closeSummaryPopup}
          icon={faClose}
          className="close-summary-popup-icon"
        />
        <h1 className="summary-title">{showSummary?.title}</h1>
        <div className="summary-section">
          {parse(showSummary.summary ? showSummary.summary : "")}
        </div>
      </div>
      <div className="container paper-shelf-page">
        <div className={showPopup ? "blur-background" : ""}>
          <h1 className="page-title">
            <AnimatedLetters
              letterClass={letterClass}
              strArray={"Paper Shelf".split("")}
              idx={15}
            />
          </h1>
          <p className="paper-shelf-intro">
            Articles and papers I've written, and the books, papers and engineering blogs I'm reading.
          </p>

          {WRITTEN.length > 0 && (
            <section className="shelf-group" aria-labelledby="shelf-written-title">
              <h2 className="shelf-group-title" id="shelf-written-title">
                Written by me
              </h2>
              <div className="shelf-grid">
                {WRITTEN.map((item, idx) => (
                  <ShelfCard
                    key={slugify(item.name)}
                    item={item}
                    hidden={!showAllWritten && idx >= preview}
                    onSummary={() => setOpenSlug(slugify(item.name))}
                  />
                ))}
              </div>
              <ShowMoreButton
                total={WRITTEN.length}
                preview={preview}
                expanded={showAllWritten}
                onToggle={() => setShowAllWritten((shown) => !shown)}
              />
              {/* Only a selection is listed here; the rest of the articles are on Medium */}
              <a className="shelf-more-link" href={MEDIUM_URL} target="_blank" rel="noreferrer">
                All my articles on Medium
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />
              </a>
            </section>
          )}

          <section className="shelf-group" aria-labelledby="shelf-reading-title">
            <h2 className="shelf-group-title" id="shelf-reading-title">
              Reading list
            </h2>
            <div className="filter-bar" role="group" aria-label="Filter the reading list">
              {FILTERS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  className={`filter-btn${filter === key ? " filter-btn--active" : ""}`}
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="shelf-grid">
              {READING.map((item) => {
                const position = filteredReading.indexOf(item);
                return (
                  <ShelfCard
                    key={slugify(item.name)}
                    item={item}
                    hidden={position === -1 || (!showAllReading && position >= preview)}
                    onSummary={() => setOpenSlug(slugify(item.name))}
                  />
                );
              })}
            </div>
            <ShowMoreButton
              total={filteredReading.length}
              preview={preview}
              expanded={showAllReading}
              onToggle={() => setShowAllReading((shown) => !shown)}
            />
          </section>
        </div>
      </div>
    </>
  );
};

export default PaperShelf;
