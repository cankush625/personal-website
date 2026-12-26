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

// Any Drive thumbnail link (Paper Shelf covers) served from Google's image server in its own format.
// Loading drive.google.com/thumbnail directly sets a third-party cookie; other URLs are left as they are.
export const driveImage = (url, size) => {
  try {
    if (new URL(url).hostname !== "drive.google.com") return url;
  } catch {
    return url;
  }
  return googleImage(url, `w${size}-h${size}`);
};

// A blurred copy of a cover, made by the image server instead of a CSS blur filter (re-blurring
// a large image under the frosted date pill made the pill flicker). Drive images use Google's
// softening option; Medium has none, so a tiny copy is used, which looks soft once stretched.
// Other URLs are returned as they are.
const BLURRED_SIZE = 200;
const TINY_SIZE = 8;
export const blurredImage = (url) => {
  if (/^https:\/\/miro\.medium\.com\/v2\/resize:fit:\d+\//.test(url)) {
    return url.replace(/resize:fit:\d+/, `resize:fit:${TINY_SIZE}`);
  }
  try {
    if (new URL(url).hostname !== "drive.google.com") return url;
  } catch {
    return url;
  }
  return googleImage(url, `w${BLURRED_SIZE}-h${BLURRED_SIZE}-fSoften=1,100,0`);
};

// -rj asks for JPEG: two paintings are PNGs on Drive, which otherwise come back as PNG at every size
// (one is 8MB in the popup instead of 370KB as JPEG). JPEG originals are unaffected.
export const sizedArtImage = (url, size) => googleImage(url, `w${size}-h${size}-rj`);

// The version loaded when someone zooms in: as detailed as the original, but capped, since some
// originals are huge (Glass is 9000x12000 and 37MB; at 6000px it is about 3MB)
const ZOOM_SIZE = 6000;
export const originalArtImage = (url) => sizedArtImage(url, ZOOM_SIZE);

// Gallery cards are 400px tall and crop the painting to fill them, so a landscape painting needs a
// longest side of about 640 CSS px; scaled by pixel density, in 200px steps so cached files are reused
const CARD_SIZE = 640;
const CARD_MAX_SIZE = 1800;
const CARD_STEP = 200;
const densitySizedImage = (url, cssSize) => {
  const density = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  const size = Math.min(CARD_MAX_SIZE, Math.ceil((cssSize * density) / CARD_STEP) * CARD_STEP);
  return sizedArtImage(url, size);
};
export const artCardImage = (url) => densitySizedImage(url, CARD_SIZE);

// The Home hero's featured painting is a print about 200x250 CSS px, cropped to fill it
const HERO_SIZE = 320;
export const artHeroImage = (url) => densitySizedImage(url, HERO_SIZE);

// A tiny version shown blurred while the card image loads
const PLACEHOLDER_SIZE = 40;
export const artPlaceholderImage = (url) => sizedArtImage(url, PLACEHOLDER_SIZE);
