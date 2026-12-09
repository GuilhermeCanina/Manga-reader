import React from 'react';
import { Feather, Languages, Moon, Sun, SunMoon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { Language } from '../services/mangaService';

const Options: React.FC = () => {
  const { darkMode, toggleDarkMode, language, setLanguage, dataSaver, setDataSaver } = useTheme();

  return (
    <div className="page options">
      <h1>Opções</h1>

      <div className="option-row">
        <div>
          <h3>
            <SunMoon size={18} /> Tema
          </h3>
          <p className="muted">Alterna entre o modo claro e o escuro.</p>
        </div>
        <button className="btn" onClick={toggleDarkMode}>
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          {darkMode ? 'Modo claro' : 'Modo escuro'}
        </button>
      </div>

      <div className="option-row">
        <div>
          <h3>
            <Languages size={18} /> Idioma dos capítulos
          </h3>
          <p className="muted">Filtra mangás e capítulos traduzidos para este idioma.</p>
        </div>
        <select className="input select" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          <option value="pt-br">Português (BR)</option>
          <option value="en">Inglês</option>
        </select>
      </div>

      <div className="option-row">
        <div>
          <h3>
            <Feather size={18} /> Economia de dados
          </h3>
          <p className="muted">Carrega as páginas em versão comprimida.</p>
        </div>
        <button className={`btn ${dataSaver ? 'btn-primary' : ''}`} onClick={() => setDataSaver(!dataSaver)}>
          {dataSaver ? 'Ativada' : 'Desativada'}
        </button>
      </div>

      <p className="muted credits">
        Dados e imagens fornecidos pela <a href="https://mangadex.org" target="_blank" rel="noreferrer">MangaDex</a>.
        Este é um projeto de portfólio sem fins lucrativos.
      </p>
    </div>
  );
};

export default Options;
