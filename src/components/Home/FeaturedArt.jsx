import { useState } from "react";
import artCategories from "../../data/arts";
import { artSlug } from "../../lib/slug";
import { artHeroImage, artPlaceholderImage } from "../../lib/artImage";
import { openArt } from "../ArtGallery/openArt";

const visibleArt = artCategories.filter((a) => !a.hidden);
// Paintings marked featured: true in arts.js, or every visible painting when none are marked
const featuredPool = visibleArt.some((a) => a.featured) ? visibleArt.filter((a) => a.featured) : visibleArt;

const pickArtwork = () => featuredPool[Math.floor(Math.random() * featuredPool.length)];

// A small framed print beside the hero logo; a different painting on each visit
const FeaturedArt = () => {
  const [artwork] = useState(pickArtwork);
  const [loaded, setLoaded] = useState(false);

  if (!artwork) return null;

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
      aria-label={`Featured painting: ${artwork.name}, ${artwork.description}. Open in the art gallery`}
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
      <span className="featured-art-caption" aria-hidden="true">
        <span className="featured-art-label">From the gallery</span>
        <span className="featured-art-name">{artwork.name}</span>
      </span>
    </a>
  );
};

export default FeaturedArt;
