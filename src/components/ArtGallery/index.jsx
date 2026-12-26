import React, { useEffect, useRef, useState } from "react";
import AnimatedLetters from "../AnimatedLetters";
import "./index.scss";
import { Helmet } from "react-helmet-async";
import artCategories from "../../data/arts";
import { faClose, faChevronLeft, faChevronRight, faLink, faCheck } from "@fortawesome/free-solid-svg-icons";
import useScrollLock from "../../hooks/useScrollLock";
import useFocusTrap from "../../hooks/useFocusTrap";
import useHiResImage, { preloadHiResImage } from "../../hooks/useHiResImage";
import { faInstagram } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useLocation, useNavigate } from "react-router-dom";
import { artSlug } from "../../lib/slug";
import { artCardImage, artPlaceholderImage } from "../../lib/artImage";
import ArtLightbox from "./ArtLightbox";
import { OPEN_ART_EVENT } from "./openArt";

const SHOW_INSTAGRAM = import.meta.env.VITE_SHOW_INSTAGRAM === "true";
const ART_PATH = "/art-gallery";

// Artworks marked hidden: true stay in the data file but are left out of the gallery
const visibleArt = artCategories.filter((a) => !a.hidden);
const MEDIUMS = ["All", ...Array.from(new Set(visibleArt.map((a) => a.description)))];

const ArtGallery = () => {
  const [letterClass, setLetterClass] = useState("text-animate");
  // Static data: no need to copy it into state on mount
  const art = visibleArt;
  const [activeFilter, setActiveFilter] = useState("All");
  const [showPopup, setShowPopup] = useState(false);
  // Slugs of the cards whose image has loaded, so it fades in over the blurred placeholder
  const [loadedCards, setLoadedCards] = useState(() => new Set());
  const [showFullImage, setShowFullImage] = useState(false);
  const [showKey, setShowKey] = useState(0);
  const [slideDirection, setSlideDirection] = useState('right');
  const popupRef = useRef(null);
  const lightboxRef = useRef(null);
  // Touch gesture state: start point, and the axis the gesture locked onto ("x" = navigate, "y" = dismiss)
  const touchStartRef = useRef(null);
  const touchAxisRef = useRef(null);
  // How far the popup is being dragged down by a swipe-to-close gesture
  const [dragY, setDragY] = useState(0);
  const wheelCooldownRef = useRef(false);
  const wheelResetTimerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  // Read ?art= on first render, before Layout's scroll observer rewrites the URL
  const initialSlugRef = useRef(new URLSearchParams(location.search).get("art"));
  const [urlChecked, setUrlChecked] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLetterClass("text-animate-hover");
    }, 3000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // Open the painting named in ?art= on first load
  useEffect(() => {
    if (urlChecked || art.length === 0) return;
    const idx = art.findIndex((a) => artSlug(a) === initialSlugRef.current);
    if (idx !== -1) {
      // Scroll to the gallery before the popup's scroll lock pins the page in place
      document.getElementById("art-gallery")?.scrollIntoView({ behavior: "instant" });
      setShowKey(idx);
      setShowPopup(true);
    }
    setUrlChecked(true);
  }, [art, urlChecked]);

  // Open a painting asked for elsewhere on the page (the Home hero's featured painting), over the
  // current scroll position, so closing it leaves the visitor where they were
  useEffect(() => {
    const handleOpen = (event) => {
      const idx = art.findIndex((a) => artSlug(a) === event.detail);
      if (idx === -1) return;
      event.preventDefault();
      setShowFullImage(false);
      setShowKey(idx);
      setShowPopup(true);
    };
    window.addEventListener(OPEN_ART_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_ART_EVENT, handleOpen);
  }, [art]);

  // Keep ?art= in sync with the open painting while the gallery section is active
  useEffect(() => {
    if (!urlChecked || location.pathname !== ART_PATH) return;
    const params = new URLSearchParams(location.search);
    const wanted = showPopup && art[showKey] ? artSlug(art[showKey]) : null;
    if (params.get("art") === wanted) return;
    if (wanted) {
      params.set("art", wanted);
    } else {
      params.delete("art");
    }
    const search = params.toString();
    navigate({ pathname: ART_PATH, search: search ? `?${search}` : "" }, { replace: true });
  }, [urlChecked, showPopup, showKey, art, location.pathname, location.search, navigate]);

  // Reset the "Link copied" state after a moment or when moving to another painting
  useEffect(() => {
    if (!linkCopied) return;
    const timer = setTimeout(() => setLinkCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [linkCopied]);

  useEffect(() => {
    setLinkCopied(false);
  }, [showKey]);

  useEffect(() => {
    // If popup is opened and clicked outside the popup then close the popup
    function handleClickOutside(event) {
      if (lightboxRef.current && lightboxRef.current.contains(event.target)) return;
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        closePopup();
      }
    }

    // If popup is opened and Esc key is pressed then close the popup
    // Arrow keys navigate between paintings
    function handleEscKey(event) {
      if (event.key === 'Escape' && showFullImage) {
        // Leave the full-screen view first, back to the popup
        setShowFullImage(false);
      } else if (event.key === 'Escape' && showPopup) {
        closePopup();
      } else if (event.key === 'ArrowRight' && showPopup) {
        navigateNext();
      } else if (event.key === 'ArrowLeft' && showPopup) {
        navigatePrev();
      }
    }

    function handleWheel(event) {
      if (Math.abs(event.deltaX) < Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (wheelCooldownRef.current) {
        // Keep pushing out the reset while gesture is still active
        clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = setTimeout(() => {
          wheelCooldownRef.current = false;
        }, 400);
        return;
      }
      wheelCooldownRef.current = true;
      wheelResetTimerRef.current = setTimeout(() => {
        wheelCooldownRef.current = false;
      }, 400);
      event.deltaX > 0 ? navigateNext() : navigatePrev();
    }

    // Only add the event listener when the popup is shown
    if (showPopup) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscKey);
      document.addEventListener('wheel', handleWheel, { passive: false });
    }

    // Clean up the event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
      document.removeEventListener('wheel', handleWheel);
    };
  }, [showPopup, showFullImage, art.length]);

  const navigateNext = () => {
    setSlideDirection('right');
    setShowKey((prev) => (prev + 1) % art.length);
  };

  const navigatePrev = () => {
    setSlideDirection('left');
    setShowKey((prev) => (prev - 1 + art.length) % art.length);
  };

  const handleTouchStart = (e) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    touchAxisRef.current = null;
  };

  const handleTouchMove = (e) => {
    if (!touchStartRef.current) return;
    const dx = e.touches[0].clientX - touchStartRef.current.x;
    const dy = e.touches[0].clientY - touchStartRef.current.y;
    // Lock onto one axis once the finger has moved a little, so swipes don't do both
    if (!touchAxisRef.current && Math.max(Math.abs(dx), Math.abs(dy)) > 10) {
      touchAxisRef.current = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
    }
    if (touchAxisRef.current === "y") {
      // The popup follows the finger downwards only
      setDragY(Math.max(0, dy));
    }
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (touchAxisRef.current === "x" && Math.abs(dx) > 50) {
      dx < 0 ? navigateNext() : navigatePrev();
    } else if (touchAxisRef.current === "y" && dy > 100) {
      closePopup();
    }
    setDragY(0);
    touchStartRef.current = null;
    touchAxisRef.current = null;
  };

  // Tapping the painting opens it fullscreen; tapping the empty space around it closes the popup
  const handleImageClick = (e) => {
    const img = e.currentTarget;
    const { naturalWidth, naturalHeight } = img;
    if (naturalWidth && naturalHeight) {
      // With object-fit: contain the <img> box is larger than the painting drawn inside it
      const box = img.getBoundingClientRect();
      const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
      const width = naturalWidth * scale;
      const height = naturalHeight * scale;
      const left = box.left + (box.width - width) / 2;
      const top = box.top + (box.height - height) / 2;
      const outside =
        e.clientX < left || e.clientX > left + width || e.clientY < top || e.clientY > top + height;
      if (outside) {
        closePopup();
        return;
      }
    }
    setShowFullImage(true);
  };

  useScrollLock(showPopup, "art-gallery");
  useFocusTrap(popupRef, showPopup);
  const popupImageRef = useRef(null);

  // Switching paintings replaces the image element (for the slide animation); if it had focus,
  // focus would fall back to the page, so move it onto the new image
  useEffect(() => {
    if (showPopup && !showFullImage && document.activeElement === document.body) {
      popupImageRef.current?.focus({ preventScroll: true });
    }
  }, [showKey, showPopup, showFullImage]);

  // The open painting in high resolution (shared by the popup and lightbox), sharpening once loaded
  const popupImage = useHiResImage(showPopup ? art[showKey]?.image : null);
  // Each painting's aspect ratio, learnt from its first load; lets the popup and lightbox size the
  // image to the space available rather than to the pixel size of whichever version is showing
  const [imageRatios, setImageRatios] = useState({});
  const popupRatio = imageRatios[art[showKey]?.image];
  const rememberRatio = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    const thumbnail = art[showKey]?.image;
    if (!naturalWidth || !naturalHeight || imageRatios[thumbnail]) return;
    setImageRatios((ratios) => ({ ...ratios, [thumbnail]: naturalWidth / naturalHeight }));
  };
  const ratioStyle = popupRatio ? { "--ratio": popupRatio } : undefined;

  // Fetch the neighbours too, so swiping to the next or previous painting is sharp straight away
  useEffect(() => {
    if (!showPopup) return;
    preloadHiResImage(art[(showKey + 1) % art.length]?.image);
    preloadHiResImage(art[(showKey - 1 + art.length) % art.length]?.image);
  }, [showPopup, showKey, art]);

  // Function to close popup and clean URL
  const closePopup = () => {
    setShowPopup(false);
    setShowFullImage(false);
  };

  const copyArtLink = async () => {
    // Short link with its own static page, so Slack/WhatsApp/etc. show a preview of the painting
    const url = `${window.location.origin}/art/${artSlug(art[showKey])}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
    } catch {
      // Clipboard API unavailable (e.g. insecure context): let the user copy it manually
      window.prompt("Copy this link:", url);
    }
  };

  const filteredArt = activeFilter === "All"
    ? art
    : art.filter((a) => a.description === activeFilter);

  const markCardLoaded = (slug) =>
    setLoadedCards((loaded) => (loaded.has(slug) ? loaded : new Set(loaded).add(slug)));

  const renderArt = (arts) => {
    return (
      <div className="images-container">
        {arts.map((port) => {
          const globalIdx = art.indexOf(port);
          const slug = artSlug(port);
          return (
            <div
              className={`image-box${loadedCards.has(slug) ? " image-box--loaded" : ""}`}
              key={slug}
            >
              <span
                className="image-placeholder"
                aria-hidden="true"
                style={{ backgroundImage: `url("${artPlaceholderImage(port.image)}")` }}
              />
              <img
                src={artCardImage(port.image)}
                className="art-image"
                alt={port.name}
                loading="lazy"
                decoding="async"
                // A cached image can finish loading before React attaches onLoad
                ref={(img) => img?.complete && img.naturalWidth && markCardLoaded(slug)}
                onLoad={() => markCardLoaded(slug)}
                onError={() => markCardLoaded(slug)}
              />
              <div className="image-date">
                <p>{port.creationDate}</p>
              </div>
              {SHOW_INSTAGRAM && port.instagramLink && (
                <a
                  className="image-instagram"
                  href={port.instagramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${port.name} on Instagram`}
                  title="View on Instagram"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FontAwesomeIcon icon={faInstagram} />
                </a>
              )}
              <div className="content">
                <p className="title">{port.name}</p>
                <h4 className="description">{port.description}</h4>
              </div>
              {/* Covers the card so the whole card opens the painting, and Tab/Enter/Space work */}
              <button
                type="button"
                className="image-open"
                aria-label={`Open ${port.name}, ${port.description}, ${port.creationDate}`}
                onClick={() => {
                  setShowKey(globalIdx);
                  setShowPopup(true);
                }}
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>Art Gallery | Ankush Chavan</title>
        <meta name="description" content="Original artwork by Ankush Chavan — pencil sketches, digital illustrations, and mixed media pieces blending art with a software engineer's perspective." />
        <meta property="og:title" content="Art Gallery | Ankush Chavan" />
        <meta property="og:description" content="Original artwork by Ankush Chavan — pencil sketches, digital illustrations, and mixed media pieces blending art with a software engineer's perspective." />
        <meta property="og:url" content="https://ankushchavan.com/art-gallery" />
      </Helmet>
      {showFullImage && (
        <ArtLightbox
          // A fresh, unzoomed view for each painting
          key={showKey}
          outerRef={lightboxRef}
          thumbnail={art[showKey]?.image}
          src={popupImage}
          alt={art[showKey]?.name}
          className={`art-lightbox-img${popupRatio ? " art-image--fit" : ""}`}
          style={ratioStyle}
          onLoad={rememberRatio}
          onClose={() => setShowFullImage(false)}
        />
      )}
      {showPopup && <div className="popup-backdrop" onClick={closePopup} />}
      <div
        className={showPopup ? `art-popup${dragY > 0 ? " art-popup--dragging" : ""}` : "popup-disabled"}
        ref={popupRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="art-popup-title"
        aria-hidden={!showPopup}
        tabIndex={-1}
        style={{ "--drag-y": `${dragY}px`, "--drag-fade": Math.min(dragY / 600, 0.6) }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div>
          <span className="art-popup-handle" aria-hidden="true" />
          <button type="button" className="close-popup-icon art-popup-close" aria-label="Close" onClick={closePopup}>
            <FontAwesomeIcon icon={faClose} />
          </button>
          <h1 id="art-popup-title" key={`title-${showKey}`} className={`art-slide-in-${slideDirection}`}>{art[showKey]?.name}</h1>
          <div className={"arts-section"} onClick={(e) => e.target === e.currentTarget && closePopup()}>
            <img
              key={showKey}
              ref={popupImageRef}
              src={popupImage}
              alt={art[showKey]?.name}
              className={`art-full-popup art-slide-in-${slideDirection}${popupRatio ? " art-image--fit" : ""}`}
              style={ratioStyle}
              onLoad={rememberRatio}
              onClick={handleImageClick}
              role="button"
              tabIndex={0}
              aria-label={`View ${art[showKey]?.name} full screen`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setShowFullImage(true);
                }
              }}
            />
          </div>
          <div className="art-nav">
            <button className="art-nav-btn" onClick={navigatePrev} aria-label="Previous painting">
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>
            <span className="art-nav-counter">{showKey + 1} / {art.length}</span>
            <button className="art-nav-btn" onClick={navigateNext} aria-label="Next painting">
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
          <div className="art-actions">
            {SHOW_INSTAGRAM && art[showKey]?.instagramLink && (
              <a
                className="art-action-pill"
                href={art[showKey].instagramLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FontAwesomeIcon icon={faInstagram} />
                <span>View on Instagram</span>
              </a>
            )}
            <button type="button" className="art-action-pill" onClick={copyArtLink}>
              <FontAwesomeIcon icon={linkCopied ? faCheck : faLink} />
              <span aria-live="polite">{linkCopied ? "Link copied" : "Copy link"}</span>
            </button>
          </div>
        </div>
      </div>
      <div className={"container art-gallery-page"}>
        <div className={showPopup ? "blur-background" : ""}>
          <h1 className="page-title">
            <AnimatedLetters
              letterClass={letterClass}
              strArray={"Art Gallery".split("")}
              idx={15}
            />
          </h1>
          <div className="filter-bar">
            {MEDIUMS.map((medium) => (
              <button
                key={medium}
                className={`filter-btn${activeFilter === medium ? " filter-btn--active" : ""}`}
                onClick={() => setActiveFilter(medium)}
              >
                {medium}
              </button>
            ))}
          </div>
          <div>{renderArt(filteredArt)}</div>
        </div>
      </div>
    </>
  );
};

export default ArtGallery;
