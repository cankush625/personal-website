import { Navigate, useParams } from "react-router-dom";

// Short share links (/art/<slug>) open the gallery with that painting.
// In production the static page from vite-plugins/staticPages.js redirects first;
// this route covers the dev server and any slug without a generated page.
const ArtRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/art-gallery?art=${encodeURIComponent(slug)}`} replace />;
};

export default ArtRedirect;
