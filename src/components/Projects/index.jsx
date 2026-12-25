import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AnimatedLetters from "../AnimatedLetters";
import "./index.scss";
import { Helmet } from "react-helmet-async";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faLink } from "@fortawesome/free-solid-svg-icons";
import { useLocation, useNavigate } from "react-router-dom";
import projects from "../../data/projects";
import useScrollLock from "../../hooks/useScrollLock";
import { showProject } from "./showProject";
import { formatMonth, LINK_TYPES, StatusBadge } from "./projectMeta";
import ProjectPopup from "./ProjectPopup";

const STATUS_ORDER = ["building", "live", "paused", "archived"];
const PROJECTS_PATH = "/projects";

// Building first, then live, paused, archived; newest first within each status
const visibleProjects = projects
  .filter((p) => !p.hidden)
  .sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      b.startedAt.localeCompare(a.startedAt)
  );

const Projects = () => {
  const [letterClass, setLetterClass] = useState("text-animate");
  const location = useLocation();
  const navigate = useNavigate();
  // Read ?project= on first render, before Layout's scroll observer can change the URL
  const initialSlugRef = useRef(new URLSearchParams(location.search).get("project"));
  const [urlChecked, setUrlChecked] = useState(false);
  // Slug of the project whose details popup is open, or null
  const [openSlug, setOpenSlug] = useState(null);
  // Slug of the project whose link was just copied
  const [copiedSlug, setCopiedSlug] = useState(null);
  const openProject = visibleProjects.find((p) => p.slug === openSlug);

  useScrollLock(Boolean(openProject), "projects");

  useEffect(() => {
    const timer = setTimeout(() => setLetterClass("text-animate-hover"), 3000);
    return () => clearTimeout(timer);
  }, []);

  // /projects?project=<slug> (from a /project/<slug> share link): open that project's details
  useEffect(() => {
    const slug = initialSlugRef.current;
    if (slug && visibleProjects.some((p) => p.slug === slug)) {
      // Put the card on screen before the popup's scroll lock pins the page in place
      showProject(slug, { smooth: false, highlight: false });
      setOpenSlug(slug);
    }
    setUrlChecked(true);
  }, []);

  // Keep ?project= in sync with the open popup while the Projects section is active
  useEffect(() => {
    if (!urlChecked || location.pathname !== PROJECTS_PATH) return;
    const params = new URLSearchParams(location.search);
    if (params.get("project") === (openSlug ?? null)) return;
    if (openSlug) {
      params.set("project", openSlug);
    } else {
      params.delete("project");
    }
    const search = params.toString();
    navigate({ pathname: PROJECTS_PATH, search: search ? `?${search}` : "" }, { replace: true });
  }, [urlChecked, openSlug, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!copiedSlug) return;
    const timer = setTimeout(() => setCopiedSlug(null), 2000);
    return () => clearTimeout(timer);
  }, [copiedSlug]);

  const copyProjectLink = async (project) => {
    // Short link with its own static page, so Slack/LinkedIn/etc. show a preview of the project
    const url = `${window.location.origin}/project/${project.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(project.slug);
    } catch {
      // Clipboard API unavailable (e.g. insecure context): let the user copy it manually
      window.prompt("Copy this link:", url);
    }
  };

  const closePopup = useCallback(() => setOpenSlug(null), []);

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
              {/* Covers the card so clicking anywhere on it opens the details; the links sit above it */}
              <button
                type="button"
                className="project-open"
                aria-label={`${project.name} details`}
                onClick={() => setOpenSlug(project.slug)}
              />
              <div className="project-card-header">
                <h3 className="project-name">{project.name}</h3>
                <StatusBadge status={project.status} />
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
                  <button
                    type="button"
                    className="project-copy-link"
                    onClick={() => copyProjectLink(project)}
                    aria-label={copiedSlug === project.slug ? "Link copied" : `Copy link to ${project.name}`}
                    title={copiedSlug === project.slug ? "Link copied" : "Copy link"}
                  >
                    <FontAwesomeIcon icon={copiedSlug === project.slug ? faCheck : faLink} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      {/* Rendered into <body>: the section's fade-in animation would otherwise trap the fixed popup in
          its own layer, off-centre and under the phone's social-links bar */}
      {openProject &&
        createPortal(
          <ProjectPopup
            project={openProject}
            onClose={closePopup}
            onCopyLink={() => copyProjectLink(openProject)}
            linkCopied={copiedSlug === openProject.slug}
          />,
          document.body
        )}
    </>
  );
};

export default Projects;
