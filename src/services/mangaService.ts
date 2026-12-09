// Camada de acesso à API da MangaDex (https://api.mangadex.org/docs).
// Todas as chamadas passam pelo proxy próprio em /api (ver api/_lib/proxy.js).
import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE || '/api/md';
const IMAGE_PROXY = process.env.REACT_APP_IMAGE_PROXY || '/api/image';

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

export type Language = 'pt-br' | 'en';

export interface Manga {
  id: string;
  title: string;
  description: string;
  coverUrl: string;
  coverThumbUrl: string;
  tags: string[];
  status: string;
  year: number | null;
  author: string;
  contentRating: string;
}

export interface Chapter {
  id: string;
  chapter: string | null;
  volume: string | null;
  title: string | null;
  language: string;
  pages: number;
  publishedAt: string;
  group: string;
}

export interface ChapterInfo extends Chapter {
  mangaId: string;
  mangaTitle: string;
}

export interface ChapterPages {
  pages: string[];
  dataSaverPages: string[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
}

const CONTENT_RATING = ['safe', 'suggestive'];

// ---------- helpers ----------

type LocalizedString = Record<string, string>;

const pickLocalized = (value: LocalizedString | undefined, preferred: string[] = ['pt-br', 'en']) => {
  if (!value) return '';
  for (const lang of preferred) if (value[lang]) return value[lang];
  return Object.values(value)[0] || '';
};

const pickTitle = (attributes: any): string => {
  const main = pickLocalized(attributes.title, ['en', 'pt-br', 'ja-ro']);
  if (main) return main;
  const alt = (attributes.altTitles || []).find((t: LocalizedString) => t.en || t['pt-br']);
  return alt ? pickLocalized(alt) : 'Título desconhecido';
};

export const proxiedImage = (url: string) => `${IMAGE_PROXY}?url=${encodeURIComponent(url)}`;

export const coverUrlFor = (mangaId: string, fileName?: string, size?: 256 | 512) => {
  if (!fileName) return `${process.env.PUBLIC_URL}/placeholder.png`;
  const suffix = size ? `.${size}.jpg` : '';
  return proxiedImage(`https://uploads.mangadex.org/covers/${mangaId}/${fileName}${suffix}`);
};

const STATUS_LABEL: Record<string, string> = {
  ongoing: 'Em andamento',
  completed: 'Completo',
  hiatus: 'Hiato',
  cancelled: 'Cancelado',
};

const mapManga = (data: any): Manga => {
  const attributes = data.attributes;
  const rel = (type: string) => data.relationships?.find((r: any) => r.type === type);
  const coverFile = rel('cover_art')?.attributes?.fileName;

  return {
    id: data.id,
    title: pickTitle(attributes),
    description: pickLocalized(attributes.description),
    coverUrl: coverUrlFor(data.id, coverFile, 512),
    coverThumbUrl: coverUrlFor(data.id, coverFile, 256),
    tags: (attributes.tags || [])
      .filter((t: any) => t.attributes.group === 'genre' || t.attributes.group === 'theme')
      .map((t: any) => t.attributes.name.en),
    status: STATUS_LABEL[attributes.status] || attributes.status,
    year: attributes.year ?? null,
    author: rel('author')?.attributes?.name || 'Autor desconhecido',
    contentRating: attributes.contentRating,
  };
};

const mapChapter = (data: any): Chapter => {
  const a = data.attributes;
  return {
    id: data.id,
    chapter: a.chapter,
    volume: a.volume,
    title: a.title,
    language: a.translatedLanguage,
    pages: a.pages,
    publishedAt: a.publishAt || a.readableAt,
    group: data.relationships?.find((r: any) => r.type === 'scanlation_group')?.attributes?.name || 'Sem grupo',
  };
};

// ---------- endpoints ----------

export type MangaOrder = 'followedCount' | 'latestUploadedChapter' | 'relevance' | 'rating';

export const listMangas = async (options: {
  title?: string;
  order?: MangaOrder;
  limit?: number;
  offset?: number;
  language?: Language;
}): Promise<Paginated<Manga>> => {
  const { title, order = 'followedCount', limit = 24, offset = 0, language } = options;
  const { data } = await api.get('/manga', {
    params: {
      title: title || undefined,
      limit,
      offset,
      includes: ['cover_art'],
      contentRating: CONTENT_RATING,
      hasAvailableChapters: true,
      availableTranslatedLanguage: language ? [language] : undefined,
      order: { [title && order === 'followedCount' ? 'relevance' : order]: 'desc' },
    },
  });
  return { items: data.data.map(mapManga), total: data.total };
};

export const getManga = async (id: string): Promise<Manga> => {
  const { data } = await api.get(`/manga/${id}`, { params: { includes: ['cover_art', 'author'] } });
  return mapManga(data.data);
};

export const getChapters = async (
  mangaId: string,
  options: { language: Language; limit?: number; offset?: number; order?: 'asc' | 'desc' }
): Promise<Paginated<Chapter>> => {
  const { language, limit = 50, offset = 0, order = 'asc' } = options;
  const { data } = await api.get(`/manga/${mangaId}/feed`, {
    params: {
      translatedLanguage: [language],
      limit,
      offset,
      includes: ['scanlation_group'],
      includeExternalUrl: 0, // capítulos hospedados fora da MangaDex não podem ser lidos aqui
      contentRating: CONTENT_RATING,
      order: { volume: order, chapter: order },
    },
  });
  return { items: data.data.map(mapChapter), total: data.total };
};

export const getChapter = async (chapterId: string): Promise<ChapterInfo> => {
  const { data } = await api.get(`/chapter/${chapterId}`, { params: { includes: ['manga', 'scanlation_group'] } });
  const manga = data.data.relationships.find((r: any) => r.type === 'manga');
  return {
    ...mapChapter(data.data),
    mangaId: manga?.id,
    mangaTitle: manga?.attributes ? pickTitle(manga.attributes) : '',
  };
};

export const getChapterPages = async (chapterId: string): Promise<ChapterPages> => {
  const { data } = await api.get(`/at-home/server/${chapterId}`);
  const { baseUrl, chapter } = data;
  return {
    pages: chapter.data.map((file: string) => `${baseUrl}/data/${chapter.hash}/${file}`),
    dataSaverPages: chapter.dataSaver.map((file: string) => `${baseUrl}/data-saver/${chapter.hash}/${file}`),
  };
};

/** Lista ordenada dos IDs de capítulos (usada para navegar anterior/próximo no leitor). */
export const getChapterSequence = async (mangaId: string, language: string): Promise<string[]> => {
  const { data } = await api.get(`/manga/${mangaId}/aggregate`, {
    params: { translatedLanguage: [language] },
  });
  const chapters: { chapter: string; id: string }[] = [];
  Object.values<any>(data.volumes || {}).forEach((volume) =>
    Object.values<any>(volume.chapters || {}).forEach((ch) => chapters.push({ chapter: ch.chapter, id: ch.id }))
  );
  const num = (c: string) => (c === 'none' ? Number.MAX_SAFE_INTEGER : parseFloat(c));
  return chapters.sort((a, b) => num(a.chapter) - num(b.chapter)).map((c) => c.id);
};

export const errorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 404) return 'Conteúdo não encontrado na MangaDex.';
    if (status === 429) return 'Muitas requisições. Aguarde alguns segundos e tente novamente.';
    if (!error.response) return 'Não foi possível conectar à API. Verifique sua conexão.';
    const detail = (error.response.data as any)?.errors?.[0]?.detail;
    return `Erro ${status} ao carregar os dados da MangaDex${detail ? `: ${detail}` : '.'}`;
  }
  return 'Ocorreu um erro ao carregar os dados da MangaDex.';
};
