import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import projects from "../../data/projects";

const CYCLE_MS = 3000;
const HIGHLIGHT_MS = 1600;

// Projects to advertise on Home: featured, visible and still being built
const featured = projects.filter((p) => p.featured && !p.hidden && p.status === "building");

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const NowBuilding = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion] = useState(prefersReducedMotion);

  // Cycle through featured projects; stays put on hover/focus or with reduced motion
  useEffect(() => {
    if (featured.length < 2 || paused || reducedMotion) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % featured.length), CYCLE_MS);
    return () => clearInterval(timer);
  }, [paused, reducedMotion]);

  if (featured.length === 0) return null;

  const current = featured[index];
  // With reduced motion every featured name is shown at once, so the click goes to the section
  const targetId = reducedMotion ? "projects" : `project-${current.slug}`;

  const handleClick = (e) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    // No navigate(): Layout would then scroll to the section top; its scroll observer updates the URL instead
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    if (!reducedMotion && target) {
      // Briefly highlight the card so it's clear which project the pill pointed to
      target.classList.add("project-card--highlight");
      setTimeout(() => target.classList.remove("project-card--highlight"), HIGHLIGHT_MS);
    }
  };

  return (
    <a
      href="/projects"
      className="now-building"
      onClick={handleClick}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="now-building-dot" aria-hidden="true" />
      <span className="now-building-label">Now building</span>
      <span className="now-building-name" key={reducedMotion ? "all" : current.slug}>
        {reducedMotion ? featured.map((p) => p.name).join(" · ") : current.name}
      </span>
      <FontAwesomeIcon icon={faArrowRight} className="now-building-arrow" />
    </a>
  );
};

export default NowBuilding;
