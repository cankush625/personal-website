import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";
import { originalArtImage } from "../../lib/artImage";
import useFocusTrap from "../../hooks/useFocusTrap";

const MAX_SCALE = 4;
// Zoom level for a double-tap or a click
const TAP_SCALE = 2.5;
// Keyboard: each + / - press zooms by this factor; arrow keys pan this far while zoomed
const KEY_ZOOM = 1.5;
const KEY_PAN = 80;
const DOUBLE_TAP_MS = 300;
// How far a pointer may move and still count as a tap rather than a drag
const TAP_SLOP = 8;

const NOT_ZOOMED = { scale: 1, x: 0, y: 0 };

// Full-screen view of a painting with zoom: pinch, double-tap, the mouse wheel or a click zoom in,
// drag pans while zoomed. A detailed version (up to 6000px) is loaded the first time it is zoomed in.
const ArtLightbox = ({ thumbnail, src, alt, className, style, onLoad, onClose, outerRef }) => {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  // scale, and x/y offset of the image centre from the screen centre, in px
  const [view, setView] = useState(NOT_ZOOMED);
  const viewRef = useRef(view);
  viewRef.current = view;
  // While a finger or the mouse is moving the image, it follows without easing
  const [gesturing, setGesturing] = useState(false);
  const [original, setOriginal] = useState(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);
  const lastTapRef = useRef(null);
  const tapTimerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Keep the scale in range and the zoomed image covering the screen (no empty edges when panning)
  const clamp = ({ scale, x, y }) => {
    const img = imgRef.current;
    const box = containerRef.current;
    const s = Math.min(MAX_SCALE, Math.max(1, scale));
    if (!img || !box) return { scale: s, x, y };
    // offsetWidth/Height ignore the transform, so this is the unzoomed size
    const maxX = Math.max(0, (img.offsetWidth * s - box.clientWidth) / 2);
    const maxY = Math.max(0, (img.offsetHeight * s - box.clientHeight) / 2);
    return { scale: s, x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) };
  };

  // Zoom to a scale while keeping the point under (clientX, clientY) where it is
  const zoomAt = (clientX, clientY, scale, from) => {
    const box = containerRef.current.getBoundingClientRect();
    const px = clientX - (box.left + box.width / 2);
    const py = clientY - (box.top + box.height / 2);
    const s = Math.min(MAX_SCALE, Math.max(1, scale));
    const k = s / from.scale;
    return clamp({ scale: s, x: px - k * (px - from.x), y: py - k * (py - from.y) });
  };
  const zoomAtRef = useRef(zoomAt);
  zoomAtRef.current = zoomAt;

  // Load the detailed version the first time the painting is zoomed in
  useEffect(() => {
    if (view.scale <= 1 || original || !thumbnail) return;
    const url = originalArtImage(thumbnail);
    let active = true;
    const img = new Image();
    img.onload = () => active && setOriginal(url);
    img.src = url;
    return () => {
      active = false;
    };
  }, [view.scale, original, thumbnail]);

  useEffect(() => () => clearTimeout(tapTimerRef.current), []);

  useFocusTrap(containerRef, true);

  // Keyboard zoom: + and - zoom around the centre, 0 resets, arrow keys pan while zoomed
  // (when not zoomed, arrow keys still go to the next or previous painting)
  const handleKeyDown = (e) => {
    const current = viewRef.current;
    const box = containerRef.current.getBoundingClientRect();
    const centreX = box.left + box.width / 2;
    const centreY = box.top + box.height / 2;
    let next = null;
    if (e.key === "+" || e.key === "=") next = zoomAt(centreX, centreY, current.scale * KEY_ZOOM, current);
    else if (e.key === "-" || e.key === "_") next = zoomAt(centreX, centreY, current.scale / KEY_ZOOM, current);
    else if (e.key === "0") next = NOT_ZOOMED;
    else if (current.scale > 1) {
      const pan = { ArrowLeft: [KEY_PAN, 0], ArrowRight: [-KEY_PAN, 0], ArrowUp: [0, KEY_PAN], ArrowDown: [0, -KEY_PAN] }[e.key];
      if (pan) next = clamp({ ...current, x: current.x + pan[0], y: current.y + pan[1] });
    }
    if (!next) return;
    e.preventDefault();
    // Keep the gallery's own arrow-key navigation from also switching paintings
    e.stopPropagation();
    setView(next);
  };

  // Wheel and trackpad: pinch (ctrlKey) or a mouse wheel zooms; two-finger scrolling pans when zoomed.
  // Registered natively so it can preventDefault and keep the gallery from switching paintings.
  useEffect(() => {
    const el = containerRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const current = viewRef.current;
      if (!e.ctrlKey && current.scale > 1) {
        setView(clamp({ ...current, x: current.x - e.deltaX, y: current.y - e.deltaY }));
        return;
      }
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002));
      setView(zoomAtRef.current(e.clientX, e.clientY, current.scale * factor, current));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTap = (x, y, onImage, pointerType) => {
    const current = viewRef.current;
    // Mouse: a click on the painting zooms in there, any click while zoomed zooms out,
    // a click beside the painting closes
    if (pointerType === "mouse") {
      if (current.scale > 1) setView(NOT_ZOOMED);
      else if (onImage) setView(zoomAt(x, y, TAP_SCALE, current));
      else onClose();
      return;
    }
    // Touch: a double-tap toggles zoom, a single tap closes when not zoomed
    const last = lastTapRef.current;
    if (last && Date.now() - last.time < DOUBLE_TAP_MS && Math.hypot(x - last.x, y - last.y) < 40) {
      clearTimeout(tapTimerRef.current);
      lastTapRef.current = null;
      setView(current.scale > 1 ? NOT_ZOOMED : zoomAt(x, y, TAP_SCALE, current));
      return;
    }
    lastTapRef.current = { x, y, time: Date.now() };
    clearTimeout(tapTimerRef.current);
    // Wait to see whether a second tap follows before closing
    tapTimerRef.current = setTimeout(() => {
      lastTapRef.current = null;
      if (viewRef.current.scale === 1) onCloseRef.current();
    }, DOUBLE_TAP_MS);
  };

  const pinchPoints = () => {
    const [a, b] = [...pointersRef.current.values()];
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), midX: (a.x + b.x) / 2, midY: (a.y + b.y) / 2 };
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    containerRef.current.setPointerCapture?.(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      gestureRef.current = {
        type: "pan",
        startX: e.clientX,
        startY: e.clientY,
        from: viewRef.current,
        moved: false,
        onImage: e.target === imgRef.current,
      };
    } else if (pointersRef.current.size === 2) {
      gestureRef.current = { type: "pinch", ...pinchPoints(), from: viewRef.current, moved: true };
    }
  };

  const handlePointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gestureRef.current;
    if (!g) return;
    if (g.type === "pinch" && pointersRef.current.size >= 2) {
      const { dist, midX, midY } = pinchPoints();
      // Scale around where the fingers started, then follow them as they move together
      const zoomed = zoomAt(g.midX, g.midY, (g.from.scale * dist) / g.dist, g.from);
      setGesturing(true);
      setView(clamp({ scale: zoomed.scale, x: zoomed.x + midX - g.midX, y: zoomed.y + midY - g.midY }));
    } else if (g.type === "pan") {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (!g.moved && Math.hypot(dx, dy) < TAP_SLOP) return;
      g.moved = true;
      if (g.from.scale > 1) {
        setGesturing(true);
        setView(clamp({ scale: g.from.scale, x: g.from.x + dx, y: g.from.y + dy }));
      }
    }
  };

  const handlePointerUp = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.delete(e.pointerId);
    const g = gestureRef.current;
    if (pointersRef.current.size === 1 && g?.type === "pinch") {
      // One finger lifted: keep panning with the other
      const [p] = pointersRef.current.values();
      gestureRef.current = { type: "pan", startX: p.x, startY: p.y, from: viewRef.current, moved: true };
      return;
    }
    if (pointersRef.current.size > 0) return;
    gestureRef.current = null;
    setGesturing(false);
    if (!g || g.moved || e.type === "pointercancel") return;
    handleTap(e.clientX, e.clientY, g.onImage, e.pointerType);
  };

  const classes = ["art-lightbox"];
  if (view.scale > 1) classes.push("art-lightbox--zoomed");
  if (gesturing) classes.push("art-lightbox--gesturing");

  return (
    <div
      className={classes.join(" ")}
      ref={(el) => {
        containerRef.current = el;
        if (outerRef) outerRef.current = el;
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      role="dialog"
      aria-modal="true"
      aria-label={`${alt}, full screen`}
      aria-describedby="art-lightbox-help"
      tabIndex={-1}
    >
      <p id="art-lightbox-help" className="visually-hidden">
        Plus and minus zoom, arrow keys move around while zoomed, zero resets, Escape closes.
      </p>
      <img
        ref={imgRef}
        src={original || src}
        alt={alt}
        className={className}
        style={{ ...style, transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        onLoad={onLoad}
        draggable={false}
      />
      <button
        type="button"
        className="art-lightbox-close"
        aria-label="Close full-screen view"
        // Keep the press out of the zoom and pan gestures
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onClose}
      >
        <FontAwesomeIcon icon={faClose} />
      </button>
    </div>
  );
};

export default ArtLightbox;
