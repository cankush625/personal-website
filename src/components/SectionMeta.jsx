import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import sectionMeta, { sectionUrl } from "../data/sectionMeta";

// The page's title, description, canonical and link-preview tags for the section in the URL.
// Rendered once by Layout: every section is on the page at the same time, so if each one set its
// own tags, the last (Contact) would win on every URL.
const SectionMeta = () => {
  const { pathname } = useLocation();
  const meta = sectionMeta[pathname];
  if (!meta) return null;

  const url = sectionUrl(pathname);
  return (
    <Helmet>
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <link rel="canonical" href={url} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
    </Helmet>
  );
};

export default SectionMeta;
