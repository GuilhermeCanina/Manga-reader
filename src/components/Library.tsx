import React, { useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getLibrary, removeFromLibrary } from './libraryUtils';
import { MangaCard } from './common';
import './Library.css';

const Library: React.FC = () => {
  const [library, setLibrary] = useState(getLibrary);

  const remove = (id: string) => {
    removeFromLibrary(id);
    setLibrary(getLibrary());
  };

  return (
    <div className="page library">
      <h1>Biblioteca</h1>
      {library.length === 0 ? (
        <div className="status">
          <p>Você ainda não adicionou nenhum mangá à biblioteca.</p>
          <Link className="btn btn-primary" to="/explore">
            Explorar mangás
          </Link>
        </div>
      ) : (
        <div className="manga-grid">
          {library.map((manga) => (
            <div key={manga.id} className="library-item">
              <MangaCard
                id={manga.id}
                title={manga.title}
                cover={manga.coverUrl}
                subtitle={manga.lastChapterLabel ? `Parou em: ${manga.lastChapterLabel}` : 'Não iniciado'}
              />
              <div className="library-actions">
                {manga.lastChapterId && (
                  <Link className="btn btn-small btn-primary" to={`/manga/${manga.id}/chapter/${manga.lastChapterId}`}>
                    <Play size={14} /> Continuar
                  </Link>
                )}
                <button className="btn btn-small" onClick={() => remove(manga.id)} aria-label={`Remover ${manga.title}`}>
                  <Trash2 size={14} /> Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Library;
