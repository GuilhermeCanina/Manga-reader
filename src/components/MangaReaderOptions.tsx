import React from 'react';
import './MangaReaderOptions.css';

export interface ReaderOptions {
  mode: 'long-strip' | 'single';
  fit: 'width' | 'height';
  rightToLeft: boolean;
}

export const defaultReaderOptions: ReaderOptions = { mode: 'long-strip', fit: 'width', rightToLeft: false };

interface Props {
  options: ReaderOptions;
  dataSaver: boolean;
  onChange: (options: ReaderOptions) => void;
  onToggleDataSaver: () => void;
}

const MangaReaderOptions: React.FC<Props> = ({ options, dataSaver, onChange, onToggleDataSaver }) => (
  <div className="reader-options">
    <button
      className="btn"
      onClick={() => onChange({ ...options, mode: options.mode === 'single' ? 'long-strip' : 'single' })}
    >
      {options.mode === 'single' ? '📄 Página única' : '📜 Rolagem contínua'}
    </button>
    <button className="btn" onClick={() => onChange({ ...options, fit: options.fit === 'width' ? 'height' : 'width' })}>
      {options.fit === 'width' ? '↔ Ajustar à largura' : '↕ Ajustar à altura'}
    </button>
    {options.mode === 'single' && (
      <button className="btn" onClick={() => onChange({ ...options, rightToLeft: !options.rightToLeft })}>
        {options.rightToLeft ? '← Direita p/ esquerda' : '→ Esquerda p/ direita'}
      </button>
    )}
    <button className={`btn ${dataSaver ? 'btn-primary' : ''}`} onClick={onToggleDataSaver}>
      {dataSaver ? '🪶 Economia de dados' : '🖼 Qualidade original'}
    </button>
  </div>
);

export default MangaReaderOptions;
