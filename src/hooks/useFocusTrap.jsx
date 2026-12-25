import { useEffect } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

// Keeps keyboard focus inside a dialog while it is open: focus moves in when it opens, Tab and
// Shift+Tab cycle through its controls, and focus returns to what had it (e.g. the card) on close.
// The Tab handler sits on the dialog itself, so a dialog opened on top of it traps focus on its own.
const useFocusTrap = (ref, active) => {
  useEffect(() => {
    const container = ref.current;
    if (!active || !container) return;
    const previous = document.activeElement;

    const focusables = () =>
      [...container.querySelectorAll(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

    // preventScroll: the page is pinned by the scroll lock while a dialog is open
    (focusables()[0] || container).focus({ preventScroll: true });

    const handleKeyDown = (e) => {
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    container.addEventListener("keydown", handleKeyDown);
    return () => {
      container.removeEventListener("keydown", handleKeyDown);
      if (previous instanceof HTMLElement && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [active, ref]);
};

export default useFocusTrap;
