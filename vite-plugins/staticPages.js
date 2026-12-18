import fs from "node:fs";
import path from "node:path";
import artCategories from "../src/data/arts.js";
import { artSlug } from "../src/lib/slug.js";

// Each section's title and description are read from its component's <Helmet> so they never drift
const SECTIONS = [
  { slug: "projects", component: "Projects" },
  { slug: "skills", component: "Skills" },
  { slug: "career", component: "Career" },
  { slug: "paper-shelf", component: "PaperShelf" },
  { slug: "art-gallery", component: "ArtGallery" },
  { slug: "contact", component: "Contact" },
];

// Link previews need a large image that Slack, WhatsApp, etc. can fetch directly. The Drive thumbnail
// URLs in arts.js are small (sz=w900) and redirect first, so point at Google's image server for a
// 1600px version of the same file instead (the originals are mostly 1500-4000px)
const PREVIEW_IMAGE_SIZE = 1600;
const previewImage = (image) => {
  const id = new URL(image).searchParams.get("id");
  return id ? `https://lh3.googleusercontent.com/d/${id}=w${PREVIEW_IMAGE_SIZE}-h${PREVIEW_IMAGE_SIZE}` : image;
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

// Replace the content of an existing <meta> tag; fail the build if it is missing so tags never silently go stale
const setMeta = (html, attr, key, value) => {
  const pattern = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!pattern.test(html)) throw new Error(`[static-pages] <meta ${attr}="${key}"> not found in index.html`);
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
};

const readHelmet = (root, component) => {
  const source = fs.readFileSync(path.join(root, "src/components", component, "index.jsx"), "utf8");
  const title = source.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = source.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1];
  if (!title || !description) throw new Error(`[static-pages] Helmet title/description not found in ${component}`);
  return { title, description };
};

const sectionPage = (indexHtml, site, slug, { title, description }) => {
  const url = `${site}/${slug}`;
  let html = indexHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "name", "twitter:url", url);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);
  return html;
};

const artPage = (site, artwork) => {
  const slug = artSlug(artwork);
  const url = `${site}/art/${slug}`;
  const target = `/art-gallery?art=${slug}`;
  const title = `${artwork.name} | Ankush Chavan`;
  const description = `${artwork.description} by Ankush Chavan · ${artwork.creationDate}`;
  const image = previewImage(artwork.image);
  const e = escapeHtml;
  // Bots read the tags and don't run JS; people are sent straight on to the gallery
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${e(title)}</title>
    <meta name="description" content="${e(description)}" />
    <link rel="canonical" href="${e(url)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Ankush Chavan" />
    <meta property="og:url" content="${e(url)}" />
    <meta property="og:title" content="${e(artwork.name)}" />
    <meta property="og:description" content="${e(description)}" />
    <meta property="og:image" content="${e(image)}" />
    <meta property="og:image:alt" content="${e(artwork.name)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${e(artwork.name)}" />
    <meta name="twitter:description" content="${e(description)}" />
    <meta name="twitter:image" content="${e(image)}" />
    <script>window.location.replace(${JSON.stringify(target)});</script>
  </head>
  <body>
    <p><a href="${e(target)}">View “${e(artwork.name)}” in the art gallery</a></p>
  </body>
</html>
`;
};

// Writes static HTML into the build output so link-preview bots (Slack, WhatsApp, LinkedIn, X) and
// crawlers get real pages instead of the 404.html SPA redirect. GitHub Pages serves foo.html at /foo.
export default function staticPages() {
  let root;
  let outDir;

  return {
    name: "static-pages",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const site = `https://${fs.readFileSync(path.join(root, "public/CNAME"), "utf8").trim()}`;
      const indexHtml = fs.readFileSync(path.join(outDir, "index.html"), "utf8");

      for (const section of SECTIONS) {
        const html = sectionPage(indexHtml, site, section.slug, readHelmet(root, section.component));
        fs.writeFileSync(path.join(outDir, `${section.slug}.html`), html);
      }

      const artDir = path.join(outDir, "art");
      fs.mkdirSync(artDir, { recursive: true });
      const visibleArt = artCategories.filter((a) => !a.hidden);
      for (const artwork of visibleArt) {
        fs.writeFileSync(path.join(artDir, `${artSlug(artwork)}.html`), artPage(site, artwork));
      }

      console.log(`[static-pages] wrote ${SECTIONS.length} section pages and ${visibleArt.length} artwork share pages`);
    },
  };
}
