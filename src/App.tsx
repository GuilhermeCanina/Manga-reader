import React from 'react';
import { BookOpen } from 'lucide-react';
import { BrowserRouter as Router, NavLink, Route, Routes } from 'react-router-dom';
import Home from './components/Home';
import Library from './components/Library';
import Explore from './components/Explore';
import MangaDetails from './components/MangaDetails';
import ChapterReader from './components/ChapterReader';
import Options from './components/Options';
import { ThemeProvider } from './contexts/ThemeContext';
import './App.css';

const NotFound: React.FC = () => (
  <div className="page status">
    <h1>404</h1>
    <p>Página não encontrada.</p>
    <NavLink className="btn btn-primary" to="/">
      Voltar para o início
    </NavLink>
  </div>
);

const App: React.FC = () => (
  <ThemeProvider>
    <Router>
      <nav className="navbar">
        <NavLink to="/" className="brand">
          <BookOpen size={22} /> <span>Manga Reader</span>
        </NavLink>
        <div className="nav-links">
          <NavLink to="/" end>
            Início
          </NavLink>
          <NavLink to="/explore">Explorar</NavLink>
          <NavLink to="/library">Biblioteca</NavLink>
          <NavLink to="/options">Opções</NavLink>
        </div>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/library" element={<Library />} />
          <Route path="/options" element={<Options />} />
          <Route path="/manga/:id" element={<MangaDetails />} />
          <Route path="/manga/:id/chapter/:chapterId" element={<ChapterReader />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </Router>
  </ThemeProvider>
);

export default App;
