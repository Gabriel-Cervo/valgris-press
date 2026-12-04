import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ImagePlus, RotateCcw } from 'lucide-react';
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
  const [expanded, setExpanded] = useState(false);

  const customCount = RITUAL_ELEMENTS.filter((el) => Boolean(customBacks[el])).length;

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
    <div
      className="no-print rounded-xl mb-1 transition-colors"
      style={{
        background: 'var(--ui-surface)',
        border: '1px solid var(--ui-border)',
        color: 'var(--ui-text)',
      }}
    >
      {/* Compact single-row header strip aligned with the 210mm A4 sheet below */}
      <div className="px-3.5 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-1.5 shrink-0">
            {RITUAL_ELEMENTS.map((el) => {
              const palette = ELEMENT_PALETTES[el];
              const hasCustom = Boolean(customBacks[el]);
              return (
                <div
                  key={el}
                  title={`Verso de ${palette.label}${hasCustom ? ' (imagem personalizada)' : ' (SVG autoral)'}`}
                  className="relative w-[22px] h-[36px] rounded-[3px] overflow-hidden shadow-sm border"
                  style={{
                    borderColor: hasCustom ? 'var(--ui-accent)' : 'var(--ui-border-strong)',
                  }}
                >
                  <RitualCardBack elemento={el} customImageUrl={customBacks[el]} />
                </div>
              );
            })}
          </div>
          <div className="min-w-0">
            <h3 className="font-medieval font-bold text-[15px] tracking-[0.01em] leading-tight truncate">
              Versos Elementais
            </h3>
            <p
              className="text-[11px] truncate hidden sm:block mt-0.5"
              style={{ color: 'var(--ui-muted)' }}
            >
              Sangue · Morte · Conhecimento · Energia · Medo
              {customCount > 0 ? ` · ${customCount} custom` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="ui-btn-secondary shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold whitespace-nowrap"
        >
          <ImagePlus size={13} style={{ color: 'var(--ui-accent)' }} />
          <span>Personalizar versos</span>
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* Expandable 5-element upload drawer */}
      {expanded && (
        <div
          className="px-3.5 pb-3.5 pt-2.5 border-t grid grid-cols-2 sm:grid-cols-5 gap-2.5 animate-ui-up"
          style={{ borderColor: 'var(--ui-divider)' }}
        >
          {RITUAL_ELEMENTS.map((el) => {
            const palette = ELEMENT_PALETTES[el];
            const hasCustom = Boolean(customBacks[el]);
            return (
              <div
                key={el}
                className="flex flex-col items-center gap-1.5 rounded-lg p-2 border"
                style={{
                  background: 'var(--ui-surface-subtle)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                <div className="w-[52px] h-[88px] rounded overflow-hidden shadow-md border border-black/25">
                  <RitualCardBack elemento={el} customImageUrl={customBacks[el]} />
                </div>
                <div className="text-[12px] font-medieval font-bold">{palette.label}</div>
                <div className="flex items-center gap-1">
                  <label className="cursor-pointer inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold ui-btn-secondary">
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
                      className="p-1 rounded border"
                      style={{
                        background: 'var(--ui-danger-bg)',
                        borderColor: 'var(--ui-danger-border)',
                        color: 'var(--ui-danger-text)',
                      }}
                    >
                      <RotateCcw size={11} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
