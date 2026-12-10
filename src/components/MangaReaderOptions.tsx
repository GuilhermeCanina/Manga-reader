import React from 'react';
import { ArrowLeft, ArrowRight, Feather, FileText, Image, MoveHorizontal, MoveVertical, ScrollText } from 'lucide-react';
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
      {options.mode === 'single' ? <FileText size={16} /> : <ScrollText size={16} />}
      {options.mode === 'single' ? 'Página única' : 'Rolagem contínua'}
    </button>
    <button className="btn" onClick={() => onChange({ ...options, fit: options.fit === 'width' ? 'height' : 'width' })}>
      {options.fit === 'width' ? <MoveHorizontal size={16} /> : <MoveVertical size={16} />}
      {options.fit === 'width' ? 'Ajustar à largura' : 'Ajustar à altura'}
    </button>
    {options.mode === 'single' && (
      <button className="btn" onClick={() => onChange({ ...options, rightToLeft: !options.rightToLeft })}>
        {options.rightToLeft ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
        {options.rightToLeft ? 'Direita p/ esquerda' : 'Esquerda p/ direita'}
      </button>
    )}
    <button className={`btn ${dataSaver ? 'btn-primary' : ''}`} onClick={onToggleDataSaver}>
      {dataSaver ? <Feather size={16} /> : <Image size={16} />}
      {dataSaver ? 'Economia de dados' : 'Qualidade original'}
    </button>
  </div>
);

export default MangaReaderOptions;
