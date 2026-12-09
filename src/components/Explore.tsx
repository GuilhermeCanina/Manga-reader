import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { listMangas, MangaOrder } from '../services/mangaService';
import { useTheme } from '../contexts/ThemeContext';
import { ErrorState, MangaCard, SkeletonGrid, useAsync } from './common';
import './Explore.css';

const PAGE_SIZE = 24;

const ORDERS: { value: MangaOrder; label: string }[] = [
  { value: 'followedCount', label: 'Mais seguidos' },
  { value: 'rating', label: 'Melhor avaliados' },
  { value: 'latestUploadedChapter', label: 'Atualizados recentemente' },
];

const Explore: React.FC = () => {
  const { language } = useTheme();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const order = (params.get('order') as MangaOrder) || 'followedCount';
  const page = Number(params.get('page') || 1);

  const [input, setInput] = useState(query);
  useEffect(() => setInput(query), [query]);

  // Busca com debounce enquanto o usuário digita
  useEffect(() => {
    if (input === query) return;
    const timer = setTimeout(() => update({ q: input, page: '1' }), 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const { data, loading, error, retry } = useAsync(
    () => listMangas({ title: query, order, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, language }),
    [query, order, page, language]
  );

  // A MangaDex limita offset + limit a 10.000 resultados
  const totalPages = data ? Math.min(Math.ceil(data.total / PAGE_SIZE), Math.floor(10000 / PAGE_SIZE)) : 0;

  return (
    <div className="page explore">
      <h1>Explorar</h1>

      <form
        className="search-bar"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: input, page: '1' });
        }}
      >
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Buscar mangá por título..."
          className="input"
          aria-label="Buscar mangá"
        />
        <select
          className="input select"
          value={order}
          onChange={(e) => update({ order: e.target.value, page: '1' })}
          aria-label="Ordenar por"
          disabled={!!query}
        >
          {ORDERS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </form>

      {data && !loading && (
        <p className="muted">
          {data.total.toLocaleString('pt-BR')} resultado{data.total === 1 ? '' : 's'}
          {query && <> para “{query}”</>} com capítulos em {language === 'pt-br' ? 'português' : 'inglês'}
        </p>
      )}

      {loading && <SkeletonGrid count={PAGE_SIZE} />}
      {error && <ErrorState message={error} onRetry={retry} />}
      {data && !loading && data.items.length === 0 && <p className="muted">Nenhum mangá encontrado.</p>}
      {data && !loading && (
        <div className="manga-grid">
          {data.items.map((manga) => (
            <MangaCard
              key={manga.id}
              id={manga.id}
              title={manga.title}
              cover={manga.coverThumbUrl}
              subtitle={[manga.status, manga.year].filter(Boolean).join(' · ')}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button className="btn" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>
            <ChevronLeft size={16} /> Anterior
          </button>
          <span>
            Página {page} de {totalPages}
          </span>
          <button className="btn" disabled={page >= totalPages} onClick={() => update({ page: String(page + 1) })}>
            Próxima <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Explore;
