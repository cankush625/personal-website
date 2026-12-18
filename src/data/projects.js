// Personal projects and products, shown in the Projects section and the Home "Now building" pill
// status: "building" | "live" | "paused" | "archived"
// featured: true shows a "building" project in the Home "Now building" pill (keep it to 1-3)
// hidden: true keeps the project in this file but hides it from the site
// links (all optional): live, github, appStore, productHunt
// DRAFT: entries below were drafted from public GitHub repos and still need confirming (see issue #197)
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
    slug: "callarchive",
    name: "CallArchive",
    tagline: "Privacy-first local call recorder for iOS. Recordings never leave the device.",
    status: "building",
    featured: true,
    startedAt: "2026-12",
    stack: ["React Native", "TypeScript", "Swift"],
    links: {
      github: "https://github.com/cankush625/CallArchive",
    },
  },
  {
    slug: "temper",
    name: "Temper",
    tagline: "A harness for Claude Code.",
    status: "building",
    startedAt: "2026-06",
    stack: ["Python", "Shell"],
    links: {
      github: "https://github.com/cankush625/temper",
    },
  },
  {
    slug: "helixdb",
    name: "HelixDB",
    tagline: "An in-memory data store that acts as a cache.",
    status: "paused",
    startedAt: "2024-07",
    stack: ["Go"],
    links: {
      github: "https://github.com/cankush625/HelixDB",
    },
  },
  {
    slug: "wakely",
    name: "Wakely",
    tagline: "TODO: one-line description",
    status: "building",
    startedAt: "2026-06",
    stack: ["TypeScript"],
    links: {
      github: "https://github.com/cankush625/wakely",
    },
    hidden: true,
  },
];

export default projects;
