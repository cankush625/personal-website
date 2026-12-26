// Title and description of each section's URL. The app sets them for the current route
// (components/SectionMeta.jsx), and the build writes them into each section's static page and
// index.html (vite-plugins/staticPages.js), so link previews and crawlers see the same text.
export const SITE_URL = "https://ankushchavan.com";

const sectionMeta = {
  "/": {
    title: "Ankush Chavan | Software Engineer | Backend Developer",
    description:
      "I'm Ankush Chavan, a software engineer passionate about backend development, distributed systems, and blending art with technology.",
  },
  "/projects": {
    title: "Projects | Ankush Chavan",
    description:
      "Personal projects and products Ankush Chavan is building — from systems experiments like load balancers and caches to apps.",
  },
  "/skills": {
    title: "Skills | Ankush Chavan",
    description:
      "Explore Ankush Chavan's technical skills spanning backend development, distributed systems, cloud infrastructure, databases, and more.",
  },
  "/career": {
    title: "Career | Ankush Chavan",
    description:
      "Ankush Chavan's professional career timeline — software engineering roles at MaxIQ, Velotio Technologies, Phoenixgen Systems, and academic background.",
  },
  "/paper-shelf": {
    title: "Paper Shelf | Ankush Chavan",
    description:
      "Articles and papers written by Ankush Chavan, plus the books, research papers and engineering blogs on the reading list, on distributed systems and backend engineering.",
  },
  "/art-gallery": {
    title: "Art Gallery | Ankush Chavan",
    description:
      "Original artwork by Ankush Chavan — pencil sketches, digital illustrations, and mixed media pieces blending art with a software engineer's perspective.",
  },
  "/contact": {
    title: "Contact | Ankush Chavan",
    description:
      "Get in touch with Ankush Chavan — open to collaborations, engineering discussions, and opportunities in backend and distributed systems.",
  },
};

// The canonical URL of a section path: "/" -> "https://ankushchavan.com/", "/skills" -> ".../skills"
export const sectionUrl = (path) => `${SITE_URL}${path}`;

export default sectionMeta;
