import React, { useEffect, useState } from "react";
import AnimatedLetters from "../AnimatedLetters";
import "./index.scss";
import { Helmet } from "react-helmet-async";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { faAppStoreIos, faGithub, faProductHunt } from "@fortawesome/free-brands-svg-icons";
import projects from "../../data/projects";

const STATUS_ORDER = ["building", "live", "paused", "archived"];
const STATUS_LABEL = { building: "Building", live: "Live", paused: "Paused", archived: "Archived" };
const LINK_TYPES = [
  { key: "live", label: "Website", icon: faArrowUpRightFromSquare },
  { key: "github", label: "GitHub", icon: faGithub },
  { key: "appStore", label: "App Store", icon: faAppStoreIos },
  { key: "productHunt", label: "Product Hunt", icon: faProductHunt },
];

// Building first, then live, paused, archived; newest first within each status
const visibleProjects = projects
  .filter((p) => !p.hidden)
  .sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      b.startedAt.localeCompare(a.startedAt)
  );

// "2026-12" -> "Dec 2026"
const formatMonth = (yearMonth) =>
  new Date(`${yearMonth}-01T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });

const Projects = () => {
  const [letterClass, setLetterClass] = useState("text-animate");

  useEffect(() => {
    const timer = setTimeout(() => setLetterClass("text-animate-hover"), 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Helmet>
        <title>Projects | Ankush Chavan</title>
        <meta name="description" content="Personal projects and products Ankush Chavan is building — from systems experiments like load balancers and caches to apps." />
        <meta property="og:title" content="Projects | Ankush Chavan" />
        <meta property="og:description" content="Personal projects and products Ankush Chavan is building — from systems experiments like load balancers and caches to apps." />
        <meta property="og:url" content="https://ankushchavan.com/projects" />
      </Helmet>
      <div className="container projects-page">
        <h1 className="page-title">
          <AnimatedLetters letterClass={letterClass} strArray={"Projects".split("")} idx={15} />
        </h1>
        <p className="projects-intro">Things I'm building on the side, from systems experiments to products.</p>
        <div className="projects-grid">
          {visibleProjects.map((project) => (
            <article className="project-card" id={`project-${project.slug}`} key={project.slug}>
              <div className="project-card-header">
                <h3 className="project-name">{project.name}</h3>
                <span className={`project-status project-status--${project.status}`}>
                  {project.status === "building" && <span className="project-status-dot" aria-hidden="true" />}
                  {STATUS_LABEL[project.status]}
                </span>
              </div>
              <p className="project-tagline">{project.tagline}</p>
              <ul className="project-stack">
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <div className="project-footer">
                <span className="project-since">Since {formatMonth(project.startedAt)}</span>
                <div className="project-links">
                  {LINK_TYPES.filter((link) => project.links?.[link.key]).map((link) => (
                    <a
                      key={link.key}
                      href={project.links[link.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.name} on ${link.label}`}
                      title={link.label}
                    >
                      <FontAwesomeIcon icon={link.icon} />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
};

export default Projects;
