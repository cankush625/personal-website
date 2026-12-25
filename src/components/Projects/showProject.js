const HIGHLIGHT_MS = 1600;

// Scrolls a project card into the middle of the screen and briefly highlights it, so it's clear which
// project a link or the Home "Now building" pill pointed to
export const showProject = (slug, { smooth = true, highlight = true } = {}) => {
  const card = document.getElementById(`project-${slug}`);
  if (!card) return false;
  // "instant", not "auto": the site sets CSS scroll-behavior: smooth, which "auto" would follow
  card.scrollIntoView({ behavior: smooth ? "smooth" : "instant", block: "center" });
  if (highlight) {
    card.classList.add("project-card--highlight");
    setTimeout(() => card.classList.remove("project-card--highlight"), HIGHLIGHT_MS);
  }
  return true;
};
