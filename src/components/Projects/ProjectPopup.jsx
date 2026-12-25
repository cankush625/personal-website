import { useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faClose, faLink } from "@fortawesome/free-solid-svg-icons";
import useFocusTrap from "../../hooks/useFocusTrap";
import usePopupClose from "../../hooks/usePopupClose";
import { formatMonth, LINK_TYPES, StatusBadge } from "./projectMeta";

// Details of one project: the longer description, highlights (e.g. a roadmap), screenshots and links.
// Every detail is optional, so a project with only the card's fields still opens cleanly.
const ProjectPopup = ({ project, onClose, onCopyLink, linkCopied }) => {
  const popupRef = useRef(null);
  useFocusTrap(popupRef, true);
  // Escape or a click outside closes it
  usePopupClose(popupRef, true, onClose);

  return (
    <div className="project-popup-root">
      <div className="popup-backdrop" />
      <div
        className="project-popup"
        ref={popupRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-popup-title"
        tabIndex={-1}
      >
        <button type="button" className="project-popup-close" aria-label="Close" onClick={onClose}>
          <FontAwesomeIcon icon={faClose} />
        </button>
        <div className="project-popup-header">
          {project.logo && <img className="project-popup-logo" src={project.logo} alt="" />}
          <div className="project-popup-heading">
            <h2 id="project-popup-title" className="project-popup-name">
              {project.name}
            </h2>
            <StatusBadge status={project.status} />
          </div>
        </div>
        <p className="project-popup-tagline">{project.tagline}</p>
        {project.description?.map((paragraph) => (
          <p className="project-popup-text" key={paragraph}>
            {paragraph}
          </p>
        ))}
        {project.highlights?.items?.length > 0 && (
          <section className="project-popup-highlights">
            <h3>{project.highlights.title}</h3>
            <ul>
              {project.highlights.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}
        {project.screenshots?.length > 0 && (
          <div className="project-popup-screenshots">
            {project.screenshots.map((shot) => (
              <img key={shot.src} src={shot.src} alt={shot.alt} loading="lazy" />
            ))}
          </div>
        )}
        <ul className="project-stack">
          {project.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <div className="project-popup-footer">
          <span className="project-since">Since {formatMonth(project.startedAt)}</span>
          <div className="project-popup-actions">
            {LINK_TYPES.filter((link) => project.links?.[link.key]).map((link) => (
              <a
                key={link.key}
                className="project-popup-pill"
                href={project.links[link.key]}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FontAwesomeIcon icon={link.icon} />
                <span>{link.label}</span>
              </a>
            ))}
            <button type="button" className="project-popup-pill" onClick={onCopyLink}>
              <FontAwesomeIcon icon={linkCopied ? faCheck : faLink} />
              <span aria-live="polite">{linkCopied ? "Link copied" : "Copy link"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectPopup;
