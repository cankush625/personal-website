import "./index.scss";
import Sidebar from "../Sidebar";
import { useLocation, useNavigate } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Home from "../Home";
import SectionMeta from "../SectionMeta";

// Sections below the hero load as separate chunks, fetched straight after the first paint
const Projects = lazy(() => import("../Projects"));
const Skills = lazy(() => import("../Skills"));
const Career = lazy(() => import("../Career"));
const PaperShelf = lazy(() => import("../PaperShelf"));
const ArtGallery = lazy(() => import("../ArtGallery"));
const Contact = lazy(() => import("../Contact"));

// Rendered inside the sections' Suspense boundary, so its effect runs once they have all loaded
const SectionsLoaded = ({ onLoad }) => {
  useEffect(() => {
    onLoad();
  }, [onLoad]);
  return null;
};

const SECTION_MAP = {
  "/": "home",
  "/projects": "projects",
  "/skills": "skills",
  "/career": "career",
  "/paper-shelf": "paper-shelf",
  "/art-gallery": "art-gallery",
  "/contact": "contact",
};

const SECTION_TO_PATH = Object.fromEntries(
  Object.entries(SECTION_MAP).map(([path, id]) => [id, path])
);

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigatingFromObserver = useRef(false);
  const isFirstRender = useRef(true);
  // The path the page was last scrolled to (or that the scroll observer set)
  const scrolledPath = useRef(null);
  // False until the page has made its first scroll to the URL's section; the scroll observer leaves
  // the URL alone until then, so it can't swap /projects?project=... for / while still on the hero
  const initialScrollDone = useRef(false);
  // True once the lazy sections are on the page; deep links wait for it before scrolling
  const [sectionsLoaded, setSectionsLoaded] = useState(false);
  const markSectionsLoaded = useRef(() => setSectionsLoaded(true)).current;
  // Stable ref so the observer effect never needs to re-run when navigate changes
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  // Track each section's intersection ratio to always activate the most-visible one
  const sectionRatios = useRef(
    Object.fromEntries(Object.values(SECTION_MAP).map((id) => [id, 0]))
  );

  // On direct URL visit or back/forward navigation, scroll to the matching section
  useEffect(() => {
    if (navigatingFromObserver.current) {
      scrolledPath.current = location.pathname;
      return;
    }
    const sectionId = SECTION_MAP[location.pathname];
    if (!sectionId) return;
    // Already scrolled for this path (this run is only because the sections finished loading)
    if (scrolledPath.current === location.pathname) return;
    // Scroll only once every section above the target is laid out
    if (sectionId !== "home" && !sectionsLoaded) return;
    scrolledPath.current = location.pathname;
    // "instant", not "auto": the site sets CSS scroll-behavior: smooth, which "auto" would follow
    const behavior = isFirstRender.current ? "instant" : "smooth";
    isFirstRender.current = false;
    setTimeout(() => {
      if (sectionId === "home") {
        window.scrollTo({ top: 0, behavior });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior });
      }
      initialScrollDone.current = true;
    }, 50);
  }, [location.pathname, sectionsLoaded]);

  // Keep URL in sync as user scrolls through sections
  useEffect(() => {
    // Wait for the lazy sections: until then the page is only the hero, and the observer would
    // rewrite a deep link such as /art-gallery?art=... to / before the gallery can read it
    if (!sectionsLoaded) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // Update ratios for all changed entries
        entries.forEach((entry) => {
          sectionRatios.current[entry.target.id] = entry.intersectionRatio;
        });
        // The scroll after it fires the observer again with the right section
        if (!initialScrollDone.current) return;

        // Always activate the section with the highest visible ratio
        const topId = Object.entries(sectionRatios.current).sort(
          ([, a], [, b]) => b - a
        )[0]?.[0];

        if (topId) {
          const path = SECTION_TO_PATH[topId];
          // Skip when already on this path so query strings (e.g. /art-gallery?art=...) survive
          if (path && path !== window.location.pathname) {
            navigatingFromObserver.current = true;
            navigateRef.current(path, { replace: true });
            setTimeout(() => {
              navigatingFromObserver.current = false;
            }, 100);
          }
        }
      },
      {
        // Section becomes active when its top half enters the viewport
        rootMargin: "0px 0px -50% 0px",
        // Multiple thresholds so ratio comparisons are meaningful
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1.0],
      }
    );

    Object.values(SECTION_MAP).forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [sectionsLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={"App"}>
      <SectionMeta />
      <Sidebar />
      <main className={"page"}>
        <section id="home" className="scroll-section">
          <Home />
        </section>
        {/* One boundary, so the sections appear together instead of shifting the page one by one */}
        <Suspense fallback={null}>
          <section id="projects" className="scroll-section">
            <Projects />
          </section>
          <section id="skills" className="scroll-section">
            <Skills />
          </section>
          <section id="career" className="scroll-section">
            <Career />
          </section>
          <section id="paper-shelf" className="scroll-section">
            <PaperShelf />
          </section>
          <section id="art-gallery" className="scroll-section">
            <ArtGallery />
          </section>
          <section id="contact" className="scroll-section">
            <Contact />
          </section>
          <SectionsLoaded onLoad={markSectionsLoaded} />
        </Suspense>
      </main>
    </div>
  );
};

export default Layout;
