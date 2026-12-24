import { BrowserRouter, Link, Route, Routes } from "react-router";
import HostPage from "./pages/host/HostPage";
import PlayPage from "./pages/play/PlayPage";
import TvPage from "./pages/tv/TvPage";
import EditorPage from "./pages/editor/EditorPage";

function Home() {
  return (
    <main>
      <h1>On Track</h1>
      <nav>
        <ul>
          <li>
            <Link to="/tv">TV</Link>
          </li>
          <li>
            <Link to="/host">Host</Link>
          </li>
          <li>
            <Link to="/play">Play</Link>
          </li>
        </ul>
      </nav>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tv" element={<TvPage />} />
        <Route path="/host" element={<HostPage />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/editor" element={<EditorPage />} />
        <Route path="/editor/:projectId" element={<EditorPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
