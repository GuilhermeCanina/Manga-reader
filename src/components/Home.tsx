import React from 'react';
import { Link } from 'react-router-dom';
import { listMangas } from '../services/mangaService';
import { useTheme } from '../contexts/ThemeContext';
import { ErrorState, MangaCard, SkeletonGrid, useAsync } from './common';
import './Home.css';

const Home: React.FC = () => {
  const { language } = useTheme();

  const popular = useAsync(() => listMangas({ order: 'followedCount', limit: 18, language }), [language]);
  const latest = useAsync(() => listMangas({ order: 'latestUploadedChapter', limit: 12, language }), [language]);

  const featured = popular.data?.items[0];

  return (
    <div className="page home">
      {featured && (
        <Link to={`/manga/${featured.id}`} className="hero">
          <div className="hero-bg" style={{ backgroundImage: `url(${featured.coverUrl})` }} />
          <img className="hero-cover" src={featured.coverUrl} alt={featured.title} />
          <div className="hero-info">
            <span className="badge">Em destaque</span>
            <h1>{featured.title}</h1>
            <div className="tags">
              {featured.tags.slice(0, 5).map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
            <p className="hero-description">{featured.description}</p>
          </div>
        </Link>
      )}

      <section>
        <h2>Mais populares</h2>
        {popular.loading && <SkeletonGrid />}
        {popular.error && <ErrorState message={popular.error} onRetry={popular.retry} />}
        {popular.data && (
          <div className="manga-grid">
            {popular.data.items.slice(1).map((manga) => (
              <MangaCard key={manga.id} id={manga.id} title={manga.title} cover={manga.coverThumbUrl} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Atualizados recentemente</h2>
        {latest.loading && <SkeletonGrid count={6} />}
        {latest.error && <ErrorState message={latest.error} onRetry={latest.retry} />}
        {latest.data && (
          <div className="manga-grid">
            {latest.data.items.map((manga) => (
              <MangaCard key={manga.id} id={manga.id} title={manga.title} cover={manga.coverThumbUrl} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
