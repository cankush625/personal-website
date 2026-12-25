import { Navigate, useParams } from "react-router-dom";

// Short share links (/project/<slug>) open the Projects section at that project.
// In production the static page from vite-plugins/staticPages.js redirects first;
// this route covers the dev server and any slug without a generated page.
const ProjectRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/projects?project=${encodeURIComponent(slug)}`} replace />;
};

export default ProjectRedirect;
