import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare, faBook, faFileLines, faNewspaper } from "@fortawesome/free-solid-svg-icons";
import { driveImage } from "../../lib/artImage";

// Covers keep the size the data files ask Drive for (sz=w900-h900)
const COVER_SIZE = 900;
const AUTHOR = "Ankush Chavan";

export const KINDS = {
  book: { label: "Book", icon: faBook },
  paper: { label: "Paper", icon: faFileLines },
  article: { label: "Article", icon: faNewspaper },
};

const BookProgress = ({ pagesRead, totalPages }) => {
  const done = pagesRead === totalPages;
  return (
    <div className={`shelf-progress${done ? " shelf-progress--done" : ""}`}>
      <div
        className="shelf-progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={totalPages}
        aria-valuenow={pagesRead}
        aria-label={`${pagesRead} of ${totalPages} pages read`}
      >
        <div className="shelf-progress-fill" style={{ width: `${(pagesRead / totalPages) * 100}%` }} />
      </div>
      {done ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <circle cx="8" cy="8" r="7.5" stroke="#05730c" fill="rgba(5,115,12,0.2)" />
          <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="#05730c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <span className="shelf-progress-label">
          {pagesRead}/{totalPages}
        </span>
      )}
    </div>
  );
};

// One book, paper or article: cover on top (beside the text on phones), details and actions below
const ShelfCard = ({ item, hidden, onSummary }) => {
  const kind = KINDS[item.kind];
  const date = item.readDate ?? item.writtenDate;
  // Written items are all mine, so only co-authored ones list their authors
  const showAuthors = item.authors && item.authors !== AUTHOR;

  return (
    <article className={`shelf-card shelf-card--${item.kind}`} hidden={hidden}>
      <div className="shelf-card-cover">
        {item.image ? (
          <>
            {/* Blurred copy fills the space around covers shown whole (books; every card on phones) */}
            <img className="shelf-card-backdrop" src={driveImage(item.image, COVER_SIZE)} alt="" aria-hidden="true" loading="lazy" />
            <img className="shelf-card-image" src={driveImage(item.image, COVER_SIZE)} alt="" loading="lazy" />
          </>
        ) : (
          <div className="shelf-card-placeholder" aria-hidden="true">
            <FontAwesomeIcon icon={kind.icon} />
          </div>
        )}
        {date && (
          <div className="read-date">
            <p>{date}</p>
          </div>
        )}
      </div>
      <div className="shelf-card-body">
        <span className="shelf-card-kind" data-date={date ? `· ${date}` : ""}>
          {kind.label}
        </span>
        <h3 className="shelf-card-title" title={item.name}>
          {item.name}
        </h3>
        {item.description && <p className="shelf-card-description">{item.description}</p>}
        {showAuthors && <p className="shelf-card-authors">{item.authors}</p>}
        {item.kind === "book" && item.totalPages > 0 && (
          <BookProgress pagesRead={item.pagesRead} totalPages={item.totalPages} />
        )}
        {(item.link || item.summary) && (
          <div className="shelf-card-actions">
            {item.link && (
              <a className="shelf-btn" href={item.link} target="_blank" rel="noreferrer" aria-label={`Read ${item.name} (opens in a new tab)`}>
                Read
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" />
              </a>
            )}
            {item.summary && (
              <button type="button" className="shelf-btn shelf-btn--ghost" onClick={onSummary} aria-label={`Summary of ${item.name}`}>
                Summary
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default ShelfCard;
