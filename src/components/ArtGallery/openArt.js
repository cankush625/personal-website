// Lets other sections (the Home hero's featured painting) open a painting's popup in the gallery
export const OPEN_ART_EVENT = "art-gallery:open";

// Returns false when the gallery isn't on the page yet to handle it (its chunk is still loading)
export const openArt = (slug) => {
  const event = new CustomEvent(OPEN_ART_EVENT, { detail: slug, cancelable: true });
  // The gallery calls preventDefault() once it has opened the painting, so dispatchEvent returns false
  return !window.dispatchEvent(event);
};
