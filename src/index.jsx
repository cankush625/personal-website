import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

// index.html carries these tags for crawlers and link previews that don't run JavaScript. Once the
// app runs, SectionMeta sets them for the current section, so the static copies are removed to
// avoid two of each (e.g. two og:url values) in the head.
document
  .querySelectorAll(
    [
      'meta[name="description"]',
      'link[rel="canonical"]',
      'meta[property="og:url"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[name="twitter:url"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
    ]
      .map((selector) => `${selector}:not([data-rh])`)
      .join(",")
  )
  .forEach((tag) => tag.remove());

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </React.StrictMode>
);
