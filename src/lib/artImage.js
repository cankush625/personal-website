// arts.js stores Drive thumbnail links (drive.google.com/thumbnail?id=...&sz=w900-h900), which are
// small and redirect first. Google's image server serves the same file directly at any size, scaled
// to fit inside a size x size box (never upscaled), so larger versions come from there.
const googleImage = (url, options) => {
  let id = null;
  try {
    id = new URL(url).searchParams.get("id");
  } catch {
    // Not an absolute URL: leave it as it is
  }
  return id ? `https://lh3.googleusercontent.com/d/${id}=${options}` : url;
};

export const sizedArtImage = (url, size) => googleImage(url, `w${size}-h${size}`);

// The original file at full size, loaded only when someone zooms in
export const originalArtImage = (url) => googleImage(url, "s0");

// Gallery cards are 400px tall and crop the painting to fill them, so a landscape painting needs a
// longest side of about 640 CSS px; scaled by pixel density, in 200px steps so cached files are reused
const CARD_SIZE = 640;
const CARD_MAX_SIZE = 1800;
const CARD_STEP = 200;
export const artCardImage = (url) => {
  const density = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  const size = Math.min(CARD_MAX_SIZE, Math.ceil((CARD_SIZE * density) / CARD_STEP) * CARD_STEP);
  return sizedArtImage(url, size);
};

// A tiny version shown blurred while the card image loads
const PLACEHOLDER_SIZE = 40;
export const artPlaceholderImage = (url) => sizedArtImage(url, PLACEHOLDER_SIZE);
