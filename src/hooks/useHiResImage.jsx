import { useEffect, useState } from "react";
import { artCardImage, sizedArtImage } from "../lib/artImage";

// Popup and lightbox images are fetched in steps of this size, up to the cap, so nearby screen
// sizes share cached files
const STEP = 400;
const MAX_SIZE = 2400;

// High-resolution URLs that have finished downloading, so they can be shown straight away
const loaded = new Set();

// Longest side the screen can show sharply, in device pixels
const screenSize = () => {
  const longest = Math.max(window.innerWidth, window.innerHeight) * (window.devicePixelRatio || 1);
  return Math.min(MAX_SIZE, Math.ceil(longest / STEP) * STEP);
};

const load = (url, onLoad) => {
  if (loaded.has(url)) return;
  const img = new Image();
  img.onload = () => {
    loaded.add(url);
    onLoad?.();
  };
  img.src = url;
};

// Downloads a painting's high-resolution version in the background, e.g. the next one in the popup
export const preloadHiResImage = (thumbnail) => {
  if (thumbnail) load(sizedArtImage(thumbnail, screenSize()));
};

// Returns the gallery card's image (already loaded) until the high-resolution version has loaded,
// then that version, so the image shows instantly and sharpens without a blank frame. Pass null to
// load nothing.
const useHiResImage = (thumbnail) => {
  const hiRes = thumbnail ? sizedArtImage(thumbnail, screenSize()) : null;
  const [, setReady] = useState(null);

  useEffect(() => {
    if (!hiRes) return;
    let active = true;
    load(hiRes, () => active && setReady(hiRes));
    return () => {
      active = false;
    };
  }, [hiRes]);

  return hiRes && loaded.has(hiRes) ? hiRes : thumbnail && artCardImage(thumbnail);
};

export default useHiResImage;
