import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { faAppStoreIos, faGithub, faProductHunt } from "@fortawesome/free-brands-svg-icons";

export const STATUS_LABEL = { building: "Building", live: "Live", paused: "Paused", archived: "Archived" };

export const LINK_TYPES = [
  { key: "live", label: "Website", icon: faArrowUpRightFromSquare },
  { key: "github", label: "GitHub", icon: faGithub },
  { key: "appStore", label: "App Store", icon: faAppStoreIos },
  { key: "productHunt", label: "Product Hunt", icon: faProductHunt },
];

// "2026-12" -> "Dec 2026"
export const formatMonth = (yearMonth) =>
  new Date(`${yearMonth}-01T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });

export const StatusBadge = ({ status }) => (
  <span className={`project-status project-status--${status}`}>
    {status === "building" && <span className="project-status-dot" aria-hidden="true" />}
    {STATUS_LABEL[status]}
  </span>
);
