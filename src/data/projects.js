// Personal projects and products, shown in the Projects section and the Home "Now building" pill
// status: "building" | "live" | "paused" | "archived"
// featured: true shows a "building" project in the Home "Now building" pill (keep it to 1-3)
// hidden: true keeps the project in this file but hides it from the site
// links (all optional): live, github, appStore, productHunt
// Each project gets a share link, /project/<slug>, with its own link preview
// Optional details, shown in the popup that opens from the project card:
//   logo: square image under public/project-images/ (also used for the link preview)
//   description: paragraphs, as an array of strings
//   highlights: { title, items: [strings] }, e.g. a roadmap or key features
//   screenshots: [{ src, alt }], ideally 16:9, under public/project-images/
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
    description: [
      "Most load balancers pick a backend with round-robin, least-connections or EWMA. Google's Prequal (NSDI '24) showed that tail latency drops sharply when you instead probe backends asynchronously for requests in flight and latency, and choose with a hot/cold rule.",
      "Prequal lives inside Google's internal RPC stack. Quell brings it to an open-source HTTP/gRPC proxy, along with a simulator and benchmark harness that show when it wins and when it doesn't.",
    ],
    highlights: {
      title: "Roadmap",
      items: [
        "Basic proxy: HTTP reverse proxy with round-robin and power-of-two-choices",
        "Testbed: configurable fake backends, a load generator and HDR latency reports",
        "Prequal: async probing, a probe pool and hot/cold selection",
        "Showdown: p50, p99 and p99.9 comparison of every policy across load regimes",
        "Extras: retry budgets, probe-aware hedging and gRPC",
      ],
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
    logo: "/project-images/helixdb.png",
    description: [
      "Helix is an in-memory key-value store written in Go that works as a cache. It answers Redis-style commands over the network, with expiry on any key.",
    ],
    highlights: {
      title: "Commands",
      items: [
        "GET, SET (with an optional TTL) and DEL",
        "EXPIRE, TTL, PTTL and PERSIST to manage expiry",
        "KEYS pattern matching, EXISTS and TYPE",
        "CONFIG to read and change server settings at runtime",
        "PING and ECHO for liveness checks",
      ],
    },
  },
];

export default projects;
