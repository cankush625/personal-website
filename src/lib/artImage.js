// arts.js stores Drive thumbnail links (drive.google.com/thumbnail?id=...&sz=w900-h900), which are
// small and redirect first. Google's image server serves the same file directly at any size, scaled
// to fit inside a size x size box (never upscaled), so larger versions come from there.
export const sizedArtImage = (url, size) => {
  let id = null;
  try {
    id = new URL(url).searchParams.get("id");
  } catch {
    // Not an absolute URL: leave it as it is
  }
  return id ? `https://lh3.googleusercontent.com/d/${id}=w${size}-h${size}` : url;
};
