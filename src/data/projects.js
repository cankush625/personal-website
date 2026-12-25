// Personal projects and products, shown in the Projects section and the Home "Now building" pill
// status: "building" | "live" | "paused" | "archived"
// featured: true shows a "building" project in the Home "Now building" pill (keep it to 1-3)
// hidden: true keeps the project in this file but hides it from the site
// links (all optional): live, github, appStore, productHunt
// Each project gets a share link, /project/<slug>, with its own link preview
let projects = [
  {
    slug: "quell",
    name: "Quell",
    tagline: "A probe-based L7 load balancer in Rust that balances latency, not load (Prequal, NSDI '24).",
    status: "building",
    featured: true,
    startedAt: "2026-12",
    stack: ["Rust", "Networking", "Load Balancing"],
    links: {
      github: "https://github.com/cankush625/quell",
    },
  },
  {
    slug: "helixdb",
    name: "HelixDB",
    tagline: "An in-memory data store that acts as a cache.",
    status: "paused",
    startedAt: "2024-07",
    stack: ["Go", "Cache"],
    links: {
      github: "https://github.com/cankush625/HelixDB",
    },
  },
];

export default projects;
