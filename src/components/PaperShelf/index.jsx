import "./index.scss";
import AnimatedLetters from "../AnimatedLetters";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import usePopupClose from "../../hooks/usePopupClose";
import useScrollLock from "../../hooks/useScrollLock";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "../ui/accordion";
import books from "../../data/books";
import papers from "../../data/papers";
import blogs from "../../data/blogs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faClose } from "@fortawesome/free-solid-svg-icons";
import parse from "html-react-parser";
import { useLocation, useNavigate } from "react-router-dom";
import { slugify } from "../../lib/slug";
import { driveImage } from "../../lib/artImage";

const SECTIONS = [
  { key: "books",  label: "Engineering Books",  data: books,  defaultExpanded: true },
  { key: "papers", label: "Research Papers",     data: papers, defaultExpanded: false },
  { key: "blogs",  label: "Engineering Blogs",   data: blogs,  defaultExpanded: false },
];
const PAPER_SHELF_PATH = "/paper-shelf";
// Covers keep the size the data files ask Drive for (sz=w900-h900)
const COVER_SIZE = 900;

// Every item with a summary, keyed by a slug of its name, for ?summary=<slug> links
const SUMMARIES = Object.fromEntries(
  SECTIONS.flatMap(({ data }) => Object.values(data).flat())
    .filter((item) => item.summary)
    .map((item) => [slugify(item.name), item.summary])
);

const PaperShelf = () => {
  const [letterClass, setLetterClass] = useState("text-animate");
  const [activeKeys, setActiveKeys] = useState({ books: "read", papers: "read", blogs: "read" });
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

  const renderItems = (sectionKey, data, activeKey) => {
    const items = data[activeKey] ?? [];
    return (
      <div className="images-container">
        {items.map((port, idx) => {
          const viewButton = (
            <button className="btn">
              <span className="btn-name">View</span>
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} color="#ffffff" />
            </button>
          );

          return (
            <div className="image-box" key={idx}>
              <img src={driveImage(port.image, COVER_SIZE)} className="entity-image" alt={port.name} loading="lazy" />
              <div className="read-date">
                <p>{port.readDate ?? port.writtenDate}</p>
              </div>
              <div className="content">
                <p className="title">{port.name}</p>
                <h4 className="description">{port.description}</h4>
                <h4 className="authors">Authors: {port.authors}</h4>

                {sectionKey === "books" && (
                  <div style={{ width: "100%", display: "flex", alignItems: "center", gap: "6px", height: "16px" }}>
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: port.pagesRead === port.totalPages ? "rgba(5,115,12,0.4)" : "rgba(var(--color-accent-rgb),0.2)" }}>
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(port.pagesRead / port.totalPages) * 100}%`,
                          backgroundColor: port.pagesRead === port.totalPages ? "#05730c" : "var(--color-accent)",
                        }}
                      />
                    </div>
                    {port.pagesRead === port.totalPages && (
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="8" cy="8" r="7.5" stroke="#05730c" fill="rgba(5,115,12,0.2)" />
                        <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#05730c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                )}

                <div className="button-container">
                  {port.link
                    ? <a target="_blank" rel="noreferrer" href={port.link}>{viewButton}</a>
                    : viewButton
                  }
                  <button
                    className={port.summary ? "btn" : "btn-disabled"}
                    onClick={() => port.summary && setOpenSlug(slugify(port.name))}
                  >
                    Summary
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderReadWrittenToggle = (sectionKey) => (
    <div className="action-section">
      <ul>
        {["read", "written"].map((tab) => (
          <li key={tab}>
            <button
              className={`action-button ${activeKeys[sectionKey] === tab ? "active-action-button" : ""}`}
              onClick={() => setActiveKeys((prev) => ({ ...prev, [sectionKey]: tab }))}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Paper Shelf | Ankush Chavan</title>
        <meta name="description" content="Books, research papers, and tech blogs curated by Ankush Chavan — covering distributed systems, backend engineering, and software architecture." />
        <meta property="og:title" content="Paper Shelf | Ankush Chavan" />
        <meta property="og:description" content="Books, research papers, and tech blogs curated by Ankush Chavan — covering distributed systems, backend engineering, and software architecture." />
        <meta property="og:url" content="https://ankushchavan.com/paper-shelf" />
      </Helmet>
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
          <Accordion
            defaultValue={SECTIONS.filter(s => s.defaultExpanded).map(s => s.key)}
            className="content-zone"
          >
            {SECTIONS.map(({ key, label, data }) => (
              <AccordionItem key={key} value={key} className="content-sections">
                <AccordionTrigger className={`${key}-header`}>
                  <h3>{label}</h3>
                </AccordionTrigger>
                <AccordionContent className="content-details">
                  <div>
                    {renderReadWrittenToggle(key)}
                    {renderItems(key, data, activeKeys[key])}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </>
  );
};

export default PaperShelf;
