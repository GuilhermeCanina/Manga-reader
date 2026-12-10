import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, List } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getChapter, getChapterPages, getChapterSequence, proxiedImage } from '../services/mangaService';
import { useTheme } from '../contexts/ThemeContext';
import { markAsRead } from './libraryUtils';
import { ErrorState, Spinner, useAsync } from './common';
import { chapterLabel } from './MangaDetails';
import MangaReaderOptions, { defaultReaderOptions, ReaderOptions } from './MangaReaderOptions';
import './MangaReader.css';

const OPTIONS_KEY = 'manga-reader:reader-options';

const loadOptions = (): ReaderOptions => {
  try {
    return { ...defaultReaderOptions, ...JSON.parse(localStorage.getItem(OPTIONS_KEY) || '{}') };
  } catch {
    return defaultReaderOptions;
  }
};

/** Tenta carregar a imagem direto do servidor MangaDex@Home; se falhar, usa o proxy. */
const PageImage: React.FC<{ src: string; alt: string; onClick?: (e: React.MouseEvent<HTMLImageElement>) => void }> = ({
  src,
  alt,
  onClick,
}) => {
  const [url, setUrl] = useState(src);
  useEffect(() => setUrl(src), [src]);
  return (
    <img
      src={url}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => url === src && setUrl(proxiedImage(src))}
      onClick={onClick}
      className="reader-page"
    />
  );
};

const ChapterReader: React.FC = () => {
  const { id: mangaId = '', chapterId = '' } = useParams<{ id: string; chapterId: string }>();
  const navigate = useNavigate();
  const { dataSaver, setDataSaver } = useTheme();
  const [options, setOptions] = useState<ReaderOptions>(loadOptions);
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => localStorage.setItem(OPTIONS_KEY, JSON.stringify(options)), [options]);

  const info = useAsync(() => getChapter(chapterId), [chapterId]);
  const pages = useAsync(() => getChapterPages(chapterId), [chapterId]);
  const language = info.data?.language;
  const sequence = useAsync(
    () => (language ? getChapterSequence(mangaId, language) : Promise.resolve([] as string[])),
    [mangaId, language]
  );

  useEffect(() => {
    setPageIndex(0);
    window.scrollTo(0, 0);
  }, [chapterId]);

  useEffect(() => {
    if (info.data) markAsRead(mangaId, chapterId, chapterLabel(info.data));
  }, [info.data, mangaId, chapterId]);

  const position = sequence.data?.indexOf(chapterId) ?? -1;
  const prevChapter = position > 0 ? sequence.data![position - 1] : null;
  const nextChapter = position >= 0 && position < sequence.data!.length - 1 ? sequence.data![position + 1] : null;

  const list = pages.data ? (dataSaver ? pages.data.dataSaverPages : pages.data.pages) : [];

  const goTo = useCallback(
    (delta: number) => {
      const target = pageIndex + delta;
      if (target < 0) {
        if (prevChapter) navigate(`/manga/${mangaId}/chapter/${prevChapter}`);
      } else if (target >= list.length) {
        if (nextChapter) navigate(`/manga/${mangaId}/chapter/${nextChapter}`);
      } else {
        setPageIndex(target);
        window.scrollTo(0, 0);
      }
    },
    [pageIndex, list.length, prevChapter, nextChapter, mangaId, navigate]
  );

  // Navegação pelo teclado (modo página única)
  useEffect(() => {
    if (options.mode !== 'single') return;
    const onKey = (e: KeyboardEvent) => {
      const forward = options.rightToLeft ? 'ArrowLeft' : 'ArrowRight';
      const backward = options.rightToLeft ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward) goTo(1);
      if (e.key === backward) goTo(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [options, goTo]);

  const handlePageClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const clickedLeft = e.clientX - left < width / 2;
    goTo(clickedLeft !== options.rightToLeft ? -1 : 1);
  };

  const chapterNav = (
    <div className="reader-nav">
      <button className="btn" disabled={!prevChapter} onClick={() => navigate(`/manga/${mangaId}/chapter/${prevChapter}`)}>
        <ChevronLeft size={16} /> Capítulo anterior
      </button>
      <Link className="btn" to={`/manga/${mangaId}`}>
        <List size={16} /> Lista de capítulos
      </Link>
      <button className="btn" disabled={!nextChapter} onClick={() => navigate(`/manga/${mangaId}/chapter/${nextChapter}`)}>
        Próximo capítulo <ChevronRight size={16} />
      </button>
    </div>
  );

  return (
    <div className={`page reader fit-${options.fit} mode-${options.mode}`}>
      <header className="reader-header">
        <Link to={`/manga/${mangaId}`} className="reader-title">
          {info.data?.mangaTitle || 'Voltar'}
        </Link>
        {info.data && <p className="muted">{chapterLabel(info.data)} · {info.data.group}</p>}
        <MangaReaderOptions
          options={options}
          onChange={setOptions}
          dataSaver={dataSaver}
          onToggleDataSaver={() => setDataSaver(!dataSaver)}
        />
      </header>

      {pages.loading && <Spinner label="Carregando páginas..." />}
      {pages.error && <ErrorState message={pages.error} onRetry={pages.retry} />}

      {pages.data && list.length === 0 && (
        <ErrorState message="Este capítulo não tem páginas hospedadas na MangaDex." />
      )}

      {list.length > 0 &&
        (options.mode === 'long-strip' ? (
          <div className="reader-pages">
            {list.map((src, i) => (
              <PageImage key={src} src={src} alt={`Página ${i + 1}`} />
            ))}
          </div>
        ) : (
          <div className="reader-pages">
            <PageImage src={list[pageIndex]} alt={`Página ${pageIndex + 1}`} onClick={handlePageClick} />
            <p className="muted reader-counter">
              Página {pageIndex + 1} de {list.length} · use as setas do teclado ou clique na página
            </p>
            {/* pré-carrega a próxima página */}
            {list[pageIndex + 1] && <link rel="prefetch" href={list[pageIndex + 1]} />}
          </div>
        ))}

      {pages.data && chapterNav}
    </div>
  );
};

export default ChapterReader;
