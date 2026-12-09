// Biblioteca pessoal salva no localStorage do navegador.
export interface LibraryEntry {
  id: string;
  title: string;
  coverUrl: string;
  addedAt: number;
  lastChapterId?: string;
  lastChapterLabel?: string;
}

const KEY = 'manga-reader:library';

export const getLibrary = (): LibraryEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
};

const save = (library: LibraryEntry[]) => localStorage.setItem(KEY, JSON.stringify(library));

export const isInLibrary = (id: string) => getLibrary().some((m) => m.id === id);

export const addToLibrary = (manga: Omit<LibraryEntry, 'addedAt'>) => {
  const library = getLibrary();
  if (!library.some((m) => m.id === manga.id)) save([{ ...manga, addedAt: Date.now() }, ...library]);
};

export const removeFromLibrary = (id: string) => save(getLibrary().filter((m) => m.id !== id));

/** Registra o último capítulo lido (só para mangás que estão na biblioteca). */
export const markAsRead = (mangaId: string, chapterId: string, label: string) => {
  const library = getLibrary();
  const entry = library.find((m) => m.id === mangaId);
  if (!entry) return;
  entry.lastChapterId = chapterId;
  entry.lastChapterLabel = label;
  save(library);
};
