import React from 'react';
import { ImagePlus, RotateCcw } from 'lucide-react';
import type { ElementType } from '../types/cards';
import { ELEMENT_PALETTES } from '../lib/palettes';
import { RitualCardBack } from './RitualCardBack';

const RITUAL_ELEMENTS: ElementType[] = [
  'sangue',
  'morte',
  'conhecimento',
  'energia',
  'medo',
];

interface RitualBackCustomizerProps {
  customBacks: Partial<Record<ElementType, string>>;
  onSetCustomBack: (el: ElementType, dataUrl: string | undefined) => void;
}

export const RitualBackCustomizer: React.FC<RitualBackCustomizerProps> = ({
  customBacks,
  onSetCustomBack,
}) => {
  const handleUpload = (el: ElementType, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetCustomBack(el, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="no-print rounded-xl border border-[#7d684f]/35 bg-[#fbf8f1] p-3.5 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-medieval font-bold text-xs uppercase tracking-wider text-[#2c2219]">
            Verso Elemental das Cartas de Rituais (Gutter Fold & Duplex)
          </h3>
          <p className="text-[11px] text-[#6b5e4f]">
            SVGs autorais simétricos por elemento (fundo escuro sangrado até a borda). Opcionalmente, carregue PNG/JPG próprio para substituir qualquer elemento.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        {RITUAL_ELEMENTS.map((el) => {
          const palette = ELEMENT_PALETTES[el];
          const hasCustom = Boolean(customBacks[el]);
          return (
            <div
              key={el}
              className="flex flex-col items-center gap-1.5 bg-[#f2eadb]/70 rounded-lg p-2 border border-[#7d684f]/25"
            >
              <div className="w-[56px] h-[96px] rounded overflow-hidden shadow-md border border-black/20">
                <RitualCardBack elemento={el} customImageUrl={customBacks[el]} />
              </div>
              <div className="text-[11px] font-medieval font-bold text-[#2c2219]">
                {palette.label}
              </div>
              <div className="flex items-center gap-1">
                <label className="cursor-pointer inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#7d684f]/35 hover:bg-[#f6f0e4] text-[10px] font-medium text-[#3c3127]">
                  <ImagePlus size={11} />
                  <span>{hasCustom ? 'Trocar' : 'Imagem'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleUpload(el, e.target.files?.[0])}
                  />
                </label>
                {hasCustom && (
                  <button
                    type="button"
                    title="Restaurar SVG padrão"
                    onClick={() => onSetCustomBack(el, undefined)}
                    className="p-1 rounded bg-white border border-[#7d684f]/35 hover:bg-red-50 text-[#9b3123]"
                  >
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
