import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from '../services/mangaService';

/** Executa uma requisição assíncrona e expõe dados, carregamento, erro e retry. */
export function useAsync<T>(fn: () => Promise<T>, deps: React.DependencyList) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    run()
      .then((result) => !cancelled && setData(result))
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [run, attempt]);

  return { data, loading, error, retry: () => setAttempt((n) => n + 1) };
}

export const Spinner: React.FC<{ label?: string }> = ({ label = 'Carregando...' }) => (
  <div className="status">
    <div className="spinner" aria-hidden />
    <p>{label}</p>
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="status status-error">
    <p>{message}</p>
    {onRetry && (
      <button className="btn" onClick={onRetry}>
        Tentar novamente
      </button>
    )}
  </div>
);

export const MangaCard: React.FC<{ id: string; title: string; cover: string; subtitle?: string }> = ({
  id,
  title,
  cover,
  subtitle,
}) => (
  <Link to={`/manga/${id}`} className="manga-card" title={title}>
    <div className="manga-card-cover">
      <img
        src={cover}
        alt={title}
        loading="lazy"
        onError={(e) => {
          const img = e.currentTarget;
          const fallback = `${process.env.PUBLIC_URL}/placeholder.png`;
          if (!img.src.endsWith(fallback)) img.src = fallback;
        }}
      />
    </div>
    <p className="manga-card-title">{title}</p>
    {subtitle && <p className="manga-card-subtitle">{subtitle}</p>}
  </Link>
);

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 12 }) => (
  <div className="manga-grid">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="manga-card skeleton">
        <div className="manga-card-cover" />
        <p className="manga-card-title">&nbsp;</p>
      </div>
    ))}
  </div>
);
