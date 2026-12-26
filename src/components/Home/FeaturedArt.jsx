import { useState } from "react";
import artCategories from "../../data/arts";
import { artSlug } from "../../lib/slug";
import { artHeroImage, artPlaceholderImage } from "../../lib/artImage";
import { openArt } from "../ArtGallery/openArt";

// How many prints the hero shows: the pinned ones first, the rest picked at random
const PRINT_COUNT = 2;

const visibleArt = artCategories.filter((a) => !a.hidden);
// Paintings marked heroPinned: true in arts.js always appear
const pinned = visibleArt.filter((a) => a.heroPinned).slice(0, PRINT_COUNT);
const rest = visibleArt.filter((a) => !a.heroPinned);
// Paintings marked featured: true in arts.js, or every other visible painting when none are marked
const randomPool = rest.some((a) => a.featured) ? rest.filter((a) => a.featured) : rest;

const pickArtworks = () => {
  const pool = [...randomPool];
  const picks = [];
  while (picks.length < PRINT_COUNT - pinned.length && pool.length > 0) {
    picks.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  // The random painting goes in front, the pinned one behind it
  return [...picks, ...pinned];
};

const Print = ({ artwork }) => {
  const [loaded, setLoaded] = useState(false);
  const slug = artSlug(artwork);

  const handleClick = (e) => {
    // Opens the painting's popup over the hero; until the gallery has loaded, the link does it instead
    if (openArt(slug)) e.preventDefault();
  };

  return (
    <a
      href={`/art-gallery?art=${slug}`}
      className="featured-art"
      onClick={handleClick}
    >
      <span className="featured-art-frame">
        <img
          className="featured-art-placeholder"
          src={artPlaceholderImage(artwork.image)}
          alt=""
          aria-hidden="true"
        />
        <img
          className={`featured-art-image${loaded ? " featured-art-image--loaded" : ""}`}
          src={artHeroImage(artwork.image)}
          alt=""
          onLoad={() => setLoaded(true)}
        />
      </span>
      {/* The visible caption is the link's name, so speech input ("click Horse Painting") matches it */}
      <span className="featured-art-caption">
        <span className="featured-art-label">From the gallery</span>
        <span className="featured-art-name">{artwork.name}</span>
        <span className="visually-hidden">, {artwork.description}. Open in the art gallery</span>
      </span>
    </a>
  );
};

// Small framed prints beside the hero logo; the random one changes on each visit
const FeaturedArt = () => {
  const [artworks] = useState(pickArtworks);

  if (artworks.length === 0) return null;

  return (
    <div className="featured-art-stack">
      {artworks.map((artwork) => (
        <Print key={artSlug(artwork)} artwork={artwork} />
      ))}
    </div>
  );
};

export default FeaturedArt;
