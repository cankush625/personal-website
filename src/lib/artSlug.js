// URL-safe slug from the artwork name, e.g. "Landscape · Sept 2023" -> "landscape-sept-2023"
// Shared by the app (?art= links) and the build-time share pages (vite-plugins/staticPages.js)
export const artSlug = (artwork) =>
  artwork.name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
