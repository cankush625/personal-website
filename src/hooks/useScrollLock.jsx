import { useEffect } from "react";

// Pins the page while a popup is open. With anchorId, the page stays pinned to that section even if
// content above it changes height while locked (lazy images loading, the mobile Career layout, web
// fonts), which happens right after a deep link opens a popup on first load.
const useScrollLock = (isLocked, anchorId) => {
  useEffect(() => {
    if (!isLocked) return;

    const body = document.body;
    const anchor = anchorId ? document.getElementById(anchorId) : null;
    // Where the anchor sits in the viewport when the lock starts; kept fixed while locked
    const anchorViewportTop = anchor?.getBoundingClientRect().top ?? 0;
    let scrollY = window.scrollY;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflowY = "scroll"; // prevent layout shift from scrollbar disappearing

    let resizeObserver;
    if (anchor && typeof ResizeObserver !== "undefined") {
      // Re-pin when the page above the anchor grows or shrinks
      resizeObserver = new ResizeObserver(() => {
        const anchorPageTop = anchor.getBoundingClientRect().top - body.getBoundingClientRect().top;
        scrollY = Math.max(0, anchorPageTop - anchorViewportTop);
        body.style.top = `-${scrollY}px`;
      });
      resizeObserver.observe(body);
    }

    return () => {
      resizeObserver?.disconnect();
      document.documentElement.style.scrollBehavior = "auto";
      body.style.position = "";
      body.style.top = "";
      body.style.width = "";
      body.style.overflowY = "";
      window.scrollTo(0, scrollY);
      requestAnimationFrame(() => {
        document.documentElement.style.scrollBehavior = "";
      });
    };
  }, [isLocked, anchorId]);
};

export default useScrollLock;
