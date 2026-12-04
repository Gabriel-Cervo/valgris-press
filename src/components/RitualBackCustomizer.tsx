import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ImagePlus, RotateCcw } from 'lucide-react';
import type {
  CardBackVariant,
  ElementBackVariants,
  ElementType,
  IllustratedElement,
} from '../types/cards';
import { ELEMENT_PALETTES } from '../lib/palettes';
import { RitualCardBack, isIllustratedElement } from './RitualCardBack';

const RITUAL_ELEMENTS: ElementType[] = [
  'sangue',
  'morte',
  'conhecimento',
  'energia',
  'medo',
];

const ILLUSTRATED_ELEMENTS: IllustratedElement[] = [
  'sangue',
  'morte',
  'conhecimento',
  'energia',
];

interface RitualBackCustomizerProps {
  customBacks: Partial<Record<ElementType, string>>;
  variants: ElementBackVariants;
  onSetCustomBack: (el: ElementType, dataUrl: string | undefined) => void;
  onSetVariant: (el: ElementType, variant: CardBackVariant) => void;
  onSetAllVariants: (variant: CardBackVariant) => void;
}

export const RitualBackCustomizer: React.FC<RitualBackCustomizerProps> = ({
  customBacks,
  variants,
  onSetCustomBack,
  onSetVariant,
  onSetAllVariants,
}) => {
  const [expanded, setExpanded] = useState(false);

  const customCount = RITUAL_ELEMENTS.filter((el) => Boolean(customBacks[el])).length;

  const allVariant1 = ILLUSTRATED_ELEMENTS.every((el) => (variants[el] ?? 1) === 1);
  const allVariant2 = ILLUSTRATED_ELEMENTS.every((el) => (variants[el] ?? 1) === 2);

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
              const v = variants[el] ?? 1;
              return (
                <div
                  key={el}
                  title={`Verso de ${palette.label}${
                    hasCustom
                      ? ' (imagem personalizada)'
                      : isIllustratedElement(el)
                        ? ` (Arte ${v})`
                        : ' (gravura padrão)'
                  }`}
                  className="relative w-[22px] h-[36px] rounded-[3px] overflow-hidden shadow-sm border"
                  style={{
                    borderColor: hasCustom ? 'var(--ui-accent)' : 'var(--ui-border-strong)',
                  }}
                >
                  <RitualCardBack
                    elemento={el}
                    variant={v}
                    customImageUrl={customBacks[el]}
                  />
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
              {!allVariant1 && !allVariant2 ? ' · Misto' : ''}
              {customCount > 0 ? ` · ${customCount} custom` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Global Variant Toggle: Arte 1 / Arte 2 */}
          <div
            role="group"
            aria-label="Variante global dos versos elementais"
            className="inline-flex rounded-lg p-0.5 border"
            style={{
              background: 'var(--ui-segment-bg)',
              borderColor: 'var(--ui-border)',
            }}
          >
            {([1, 2] as CardBackVariant[]).map((v) => {
              const active = v === 1 ? allVariant1 : allVariant2;
              return (
                <button
                  key={v}
                  type="button"
                  title={
                    v === 1
                      ? 'Arte 1 — Faixas & Olhos, Placas & Chamas, Lodo & Espiral, Costelas & Presas'
                      : 'Arte 2 — Brasões & Sigilos Elementais'
                  }
                  onClick={() => onSetAllVariants(v)}
                  className="px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap"
                  style={{
                    background: active ? 'var(--ui-segment-active)' : 'transparent',
                    color: active ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                    boxShadow: active ? '0 1px 2px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  Arte {v}
                </button>
              );
            })}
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
      </div>

      {/* Expandable 5-element variant + upload drawer */}
      {expanded && (
        <div
          className="px-3.5 pb-3.5 pt-2.5 border-t grid grid-cols-2 sm:grid-cols-5 gap-2.5 animate-ui-up"
          style={{ borderColor: 'var(--ui-divider)' }}
        >
          {RITUAL_ELEMENTS.map((el) => {
            const palette = ELEMENT_PALETTES[el];
            const hasCustom = Boolean(customBacks[el]);
            const v = variants[el] ?? 1;
            const supportsVariants = isIllustratedElement(el);

            return (
              <div
                key={el}
                className="flex flex-col items-center gap-1.5 rounded-lg p-2 border"
                style={{
                  background: 'var(--ui-surface-subtle)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                <div className="w-[54px] h-[92px] rounded overflow-hidden shadow-md border border-black/20">
                  <RitualCardBack
                    elemento={el}
                    variant={v}
                    customImageUrl={customBacks[el]}
                  />
                </div>
                <div className="text-[12px] font-medieval font-bold">{palette.label}</div>

                {/* Per-element Arte 1 / Arte 2 selector */}
                {supportsVariants ? (
                  <div
                    className={`inline-flex rounded-md p-0.5 border ${
                      hasCustom ? 'opacity-45' : ''
                    }`}
                    title={
                      hasCustom
                        ? 'Remova a imagem personalizada para usar Arte 1 ou Arte 2'
                        : `Escolher variante de ${palette.label}`
                    }
                    style={{
                      background: 'var(--ui-segment-bg)',
                      borderColor: 'var(--ui-border)',
                    }}
                  >
                    {([1, 2] as CardBackVariant[]).map((opt) => {
                      const active = !hasCustom && v === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => onSetVariant(el, opt)}
                          className="px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors"
                          style={{
                            background: active ? 'var(--ui-segment-active)' : 'transparent',
                            color: active
                              ? 'var(--ui-segment-active-text)'
                              : 'var(--ui-muted)',
                          }}
                        >
                          Arte {opt}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="text-[10px] py-0.5 font-medium"
                    style={{ color: 'var(--ui-muted)' }}
                  >
                    Gravura padrão
                  </div>
                )}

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
                      title="Restaurar arte padrão"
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
