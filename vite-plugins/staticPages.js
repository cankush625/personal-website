import fs from "node:fs";
import path from "node:path";
import artCategories from "../src/data/arts.js";
import projects from "../src/data/projects.js";
import { artSlug } from "../src/lib/slug.js";
import { sizedArtImage } from "../src/lib/artImage.js";

// Each section's title and description are read from its component's <Helmet> so they never drift
const SECTIONS = [
  { slug: "projects", component: "Projects" },
  { slug: "skills", component: "Skills" },
  { slug: "career", component: "Career" },
  { slug: "paper-shelf", component: "PaperShelf" },
  { slug: "art-gallery", component: "ArtGallery" },
  { slug: "contact", component: "Contact" },
];

// Link previews need a large image that Slack, WhatsApp, etc. can fetch directly, without a redirect
const PREVIEW_IMAGE_SIZE = 1600;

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

// The Person described in index.html's JSON-LD: the same @id, with the name and URL repeated, since
// search engines don't reliably follow an @id to another page
const personRef = (site) => ({ "@type": "Person", "@id": `${site}/#person`, name: "Ankush Chavan", url: `${site}/` });

// JSON-LD inside <script>: escaping "<" keeps a "</script>" in the data from closing the tag
const jsonLdScript = (data) =>
  `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")}</script>`;

// "July 10, 2022" or "Sept 22, 2023" -> "2022-07-10"; undefined when the date can't be read
const isoDate = (text) => {
  const date = new Date(`${String(text).replace(/\bSept\b/, "Sep")} UTC`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
};

// A share page: bots read the tags and don't run JS; people are sent straight on to the target.
// largeImage picks the big preview card (paintings) over the small one (the square site logo).
const sharePage = ({ url, target, title, ogTitle, description, image, imageAlt, largeImage, jsonLd }) => {
  const e = escapeHtml;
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
    <meta property="og:title" content="${e(ogTitle)}" />
    <meta property="og:description" content="${e(description)}" />
    <meta property="og:image" content="${e(image)}" />
    <meta property="og:image:alt" content="${e(imageAlt)}" />
    <meta name="twitter:card" content="${largeImage ? "summary_large_image" : "summary"}" />
    <meta name="twitter:title" content="${e(ogTitle)}" />
    <meta name="twitter:description" content="${e(description)}" />
    <meta name="twitter:image" content="${e(image)}" />
    ${jsonLdScript(jsonLd)}
    <script>window.location.replace(${JSON.stringify(target)});</script>
  </head>
  <body>
    <p><a href="${e(target)}">View “${e(ogTitle)}” on ankushchavan.com</a></p>
  </body>
</html>
`;
};

const artPage = (site, artwork) => {
  const slug = artSlug(artwork);
  const url = `${site}/art/${slug}`;
  const image = sizedArtImage(artwork.image, PREVIEW_IMAGE_SIZE);
  return sharePage({
    url,
    target: `/art-gallery?art=${slug}`,
    title: `${artwork.name} | Ankush Chavan`,
    ogTitle: artwork.name,
    description: `${artwork.description} by Ankush Chavan · ${artwork.creationDate}`,
    image,
    imageAlt: artwork.name,
    largeImage: true,
    jsonLd: {
      "@type": "VisualArtwork",
      "@id": url,
      url,
      name: artwork.name,
      image,
      // description is e.g. "Acrylic Painting", "Color Pencil Painting" or "Graphite Pencil Sketch"
      artform: /sketch/i.test(artwork.description) ? "Drawing" : "Painting",
      artMedium: artwork.description.replace(/\s*Painting$/, "") || artwork.description,
      dateCreated: isoDate(artwork.creationDate),
      creator: personRef(site),
    },
  });
};

const STATUS_LABEL = { building: "Building", live: "Live", paused: "Paused", archived: "Archived" };

// The preview uses the project's logo when it has one, otherwise the site's default image
const projectPage = (site, project, defaultImage) => {
  const url = `${site}/project/${project.slug}`;
  return sharePage({
    url,
    target: `/projects?project=${project.slug}`,
    title: `${project.name} | Ankush Chavan`,
    ogTitle: project.name,
    description: `${project.tagline} ${STATUS_LABEL[project.status]} · ${project.stack.join(", ")}`,
    image: project.logo ? `${site}${project.logo}` : defaultImage,
    imageAlt: project.name,
    largeImage: false,
    jsonLd: {
      "@type": "SoftwareSourceCode",
      "@id": url,
      url,
      name: project.name,
      description: project.tagline,
      codeRepository: project.links?.github,
      keywords: project.stack.join(", "),
      // startedAt is "YYYY-MM"
      dateCreated: project.startedAt,
      image: project.logo ? `${site}${project.logo}` : undefined,
      author: personRef(site),
    },
  });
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

      // Under /project/ rather than /projects/, which would clash with projects.html on GitHub Pages
      const projectDir = path.join(outDir, "project");
      fs.mkdirSync(projectDir, { recursive: true });
      const defaultImage = indexHtml.match(/<meta\s+property="og:image"\s+content="([^"]+)"/)?.[1];
      if (!defaultImage) throw new Error('[static-pages] <meta property="og:image"> not found in index.html');
      const visibleProjects = projects.filter((p) => !p.hidden);
      for (const project of visibleProjects) {
        fs.writeFileSync(path.join(projectDir, `${project.slug}.html`), projectPage(site, project, defaultImage));
      }

      console.log(
        `[static-pages] wrote ${SECTIONS.length} section pages, ${visibleArt.length} artwork and ${visibleProjects.length} project share pages`
      );
    },
  };
}
