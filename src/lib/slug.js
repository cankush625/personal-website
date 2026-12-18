// URL-safe slug from any text, e.g. "Landscape · Sept 2023" -> "landscape-sept-2023"
export const slugify = (text) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Artwork slug, shared by the app (?art= links) and the build-time share pages (vite-plugins/staticPages.js)
export const artSlug = (artwork) => slugify(artwork.name);
