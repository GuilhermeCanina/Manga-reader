import React, { createContext, useContext, useEffect, useState } from 'react';
import { Language } from '../services/mangaService';

// Preferências do usuário (tema, idioma dos capítulos, economia de dados),
// persistidas no localStorage.
interface Settings {
  darkMode: boolean;
  language: Language;
  dataSaver: boolean;
}

interface SettingsContextProps extends Settings {
  toggleDarkMode: () => void;
  setLanguage: (language: Language) => void;
  setDataSaver: (value: boolean) => void;
}

const KEY = 'manga-reader:settings';
const defaults: Settings = { darkMode: true, language: 'pt-br', dataSaver: false };

const load = (): Settings => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return defaults;
  }
};

const ThemeContext = createContext<SettingsContextProps | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<Settings>(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.darkMode ? 'dark' : 'light';
  }, [settings]);

  const value: SettingsContextProps = {
    ...settings,
    toggleDarkMode: () => setSettings((s) => ({ ...s, darkMode: !s.darkMode })),
    setLanguage: (language) => setSettings((s) => ({ ...s, language })),
    setDataSaver: (dataSaver) => setSettings((s) => ({ ...s, dataSaver })),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): SettingsContextProps => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
