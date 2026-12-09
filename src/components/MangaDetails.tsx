import React, { useEffect, useState } from 'react';
import { ArrowDownWideNarrow, ArrowUpNarrowWide, Check, ChevronLeft, ChevronRight, ExternalLink, Play, Plus } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getChapters, getManga, Language } from '../services/mangaService';
import { useTheme } from '../contexts/ThemeContext';
import { addToLibrary, getLibrary, isInLibrary, removeFromLibrary } from './libraryUtils';
import { ErrorState, Spinner, useAsync } from './common';
import './MangaDetails.css';

const CHAPTERS_PER_PAGE = 50;

const chapterLabel = (c: { chapter: string | null; volume: string | null; title: string | null }) => {
  const number = c.chapter ? `Cap. ${c.chapter}` : 'Oneshot';
  const volume = c.volume ? `Vol. ${c.volume} · ` : '';
  return `${volume}${number}${c.title ? ` — ${c.title}` : ''}`;
};

const MangaDetails: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const settings = useTheme();
  const [language, setLanguage] = useState<Language>(settings.language);
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [inLibrary, setInLibrary] = useState(() => isInLibrary(id));
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setPage(1);
    setInLibrary(isInLibrary(id));
  }, [id]);

  const changeLanguage = (value: Language) => {
    setLanguage(value);
    setPage(1);
  };

  const manga = useAsync(() => getManga(id), [id]);
  const chapters = useAsync(
    () => getChapters(id, { language, order, limit: CHAPTERS_PER_PAGE, offset: (page - 1) * CHAPTERS_PER_PAGE }),
    [id, language, order, page]
  );

  if (manga.loading) return <Spinner />;
  if (manga.error || !manga.data) return <ErrorState message={manga.error || 'Mangá não encontrado.'} onRetry={manga.retry} />;

  const m = manga.data;
  const lastRead = getLibrary().find((entry) => entry.id === id);
  const totalPages = chapters.data ? Math.ceil(chapters.data.total / CHAPTERS_PER_PAGE) : 0;

  const toggleLibrary = () => {
    if (inLibrary) removeFromLibrary(id);
    else addToLibrary({ id, title: m.title, coverUrl: m.coverThumbUrl });
    setInLibrary(!inLibrary);
  };

  return (
    <div className="page details">
      <div className="details-backdrop" style={{ backgroundImage: `url(${m.coverUrl})` }} />

      <div className="details-header">
        <img src={m.coverUrl} alt={m.title} className="details-cover" />
        <div className="details-info">
          <h1>{m.title}</h1>
          <p className="muted">
            {m.author} · {m.status}
            {m.year ? ` · ${m.year}` : ''}
          </p>
          <div className="tags">
            {m.tags.map((tag) => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
          <div className="details-actions">
            <button className={`btn ${inLibrary ? '' : 'btn-primary'}`} onClick={toggleLibrary}>
              {inLibrary ? <Check size={16} /> : <Plus size={16} />}
              {inLibrary ? 'Na biblioteca' : 'Adicionar à biblioteca'}
            </button>
            {lastRead?.lastChapterId && (
              <Link className="btn btn-primary" to={`/manga/${id}/chapter/${lastRead.lastChapterId}`}>
                <Play size={16} /> Continuar: {lastRead.lastChapterLabel}
              </Link>
            )}
            <a className="btn" href={`https://mangadex.org/title/${id}`} target="_blank" rel="noreferrer">
              Ver na MangaDex <ExternalLink size={16} />
            </a>
          </div>
          {m.description && (
            <p className={`details-description ${expanded ? 'expanded' : ''}`} onClick={() => setExpanded(!expanded)}>
              {m.description}
            </p>
          )}
        </div>
      </div>

      <section>
        <div className="chapters-header">
          <h2>Capítulos {chapters.data && <span className="muted">({chapters.data.total})</span>}</h2>
          <div className="chapters-controls">
            <select className="input select" value={language} onChange={(e) => changeLanguage(e.target.value as Language)}>
              <option value="pt-br">Português (BR)</option>
              <option value="en">Inglês</option>
            </select>
            <button className="btn" onClick={() => {
                setOrder(order === 'asc' ? 'desc' : 'asc');
                setPage(1);
              }}>
              {order === 'asc' ? <ArrowUpNarrowWide size={16} /> : <ArrowDownWideNarrow size={16} />}
              {order === 'asc' ? 'Mais antigos' : 'Mais recentes'}
            </button>
          </div>
        </div>

        {chapters.loading && <Spinner label="Carregando capítulos..." />}
        {chapters.error && <ErrorState message={chapters.error} onRetry={chapters.retry} />}
        {chapters.data && !chapters.loading && chapters.data.items.length === 0 && (
          <p className="muted">
            Nenhum capítulo disponível neste idioma.{' '}
            {language === 'pt-br' && (
              <button className="link-button" onClick={() => changeLanguage('en')}>
                Ver capítulos em inglês
              </button>
            )}
          </p>
        )}
        {chapters.data && !chapters.loading && (
          <ul className="chapter-list">
            {chapters.data.items.map((chapter) => (
              <li key={chapter.id}>
                <Link
                  to={`/manga/${id}/chapter/${chapter.id}`}
                  className={`chapter-item ${lastRead?.lastChapterId === chapter.id ? 'last-read' : ''}`}
                >
                  <span>{chapterLabel(chapter)}</span>
                  <span className="muted chapter-meta">
                    {chapter.group} · {new Date(chapter.publishedAt).toLocaleDateString('pt-BR')}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="pagination">
            <button className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft size={16} /> Anterior
            </button>
            <span>
              Página {page} de {totalPages}
            </span>
            <button className="btn" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Próxima <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export { chapterLabel };
export default MangaDetails;
