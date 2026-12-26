import { useEffect, useState } from "react";

const matches = (query) => typeof window !== "undefined" && !!window.matchMedia?.(query).matches;

// True while the CSS media query matches; updates when the window is resized or rotated
const useMediaQuery = (query) => {
  const [isMatch, setIsMatch] = useState(() => matches(query));

  useEffect(() => {
    const list = window.matchMedia?.(query);
    if (!list) return;
    const update = () => setIsMatch(list.matches);
    update();
    list.addEventListener("change", update);
    return () => list.removeEventListener("change", update);
  }, [query]);

  return isMatch;
};

export default useMediaQuery;
