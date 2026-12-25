import "./App.scss";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import ArtRedirect from "./components/ArtGallery/ArtRedirect";
import ProjectRedirect from "./components/Projects/ProjectRedirect";

// Layout renders every section on one scrolling page (and lazy-loads those below the hero), so the
// section routes only need to match their paths; Layout scrolls to the matching section
function App() {
  return (
    <Routes>
      <Route path={"/art/:slug"} element={<ArtRedirect />} />
      <Route path={"/project/:slug"} element={<ProjectRedirect />} />
      <Route path={"/"} element={<Layout />}>
        <Route index />
        <Route path={"projects"} />
        <Route path={"skills"} />
        <Route path={"career"} />
        <Route path={"paper-shelf"} />
        <Route path={"art-gallery"} />
        <Route path={"contact"} />
      </Route>
    </Routes>
  );
}

export default App;
