import React from 'react';
import type { CardData, ElementType } from '../types/cards';
import { ELEMENT_PALETTES } from '../lib/palettes';
import { RitualCardBack } from './RitualCardBack';

interface CardBackProps {
  card: CardData;
  customRitualBacks?: Partial<Record<ElementType, string>>;
}

export const CardBack: React.FC<CardBackProps> = ({ card, customRitualBacks }) => {
  // Ritual cards ALWAYS use the rich elemental artwork (or custom uploaded back per element)
  if (card.tipo === 'ritual') {
    return (
      <RitualCardBack
        elemento={card.elemento}
        customImageUrl={customRitualBacks?.[card.elemento]}
      />
    );
  }

  const palette = ELEMENT_PALETTES[card.elemento];

  if (card.tipo === 'boato') {
    return (
      <div
        className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden select-none"
        style={{ backgroundColor: '#141518', color: '#EFE0C0' }}
      >
        <div
          className="absolute inset-[2.2mm] rounded-[0.8mm] pointer-events-none"
          style={{ border: '0.6px solid rgba(201, 162, 99, 0.55)' }}
        />
        <div
          className="absolute inset-[3.4mm] rounded-[0.5mm] pointer-events-none"
          style={{ border: '0.5px solid rgba(201, 162, 99, 0.28)' }}
        />
        <div
          className="w-[13.5mm] h-[13.5mm] rounded-full flex items-center justify-center mb-2"
          style={{
            backgroundColor: '#7A1C21',
            border: '1.2px solid #C9A263',
            boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.45)',
          }}
        >
          <span className="font-medieval font-bold text-[15px] text-[#FDF7F6]">V</span>
        </div>
        <div className="font-medieval font-bold text-[9.5px] tracking-[0.2em] uppercase text-[#EFE0C0]">
          Boato Secreto
        </div>
        <div className="font-book italic text-[7.5px] text-[#C9A263] opacity-85 mt-0.5 text-center px-2">
          Vosges · Século XIII
        </div>
      </div>
    );
  }

  if (card.tipo === 'ala') {
    return (
      <RitualCardBack
        elemento={card.elemento === 'conhecimento' ? 'conhecimento' : 'mundano'}
        label="Castelo de Valgris"
      />
    );
  }

  // Items & Conditions: refined medieval heraldic back in element palette (bleed-safe dark ground)
  return (
    <div
      className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ backgroundColor: palette.backBg, color: palette.backHighlight }}
    >
      {/* Clean double solid hairlines */}
      <div
        className="absolute inset-[3mm] rounded-[0.8mm] pointer-events-none"
        style={{ border: `0.6px solid ${palette.backLine}73` }}
      />
      <div
        className="absolute inset-[4.4mm] rounded-[0.5mm] pointer-events-none"
        style={{ border: `0.5px solid ${palette.backLine}45` }}
      />
      <svg
        width="44"
        height="44"
        viewBox="0 0 64 64"
        fill="none"
        className="mb-2 opacity-90"
      >
        <circle
          cx="32"
          cy="32"
          r="24"
          stroke={palette.backLine}
          strokeWidth="0.8"
          strokeOpacity="0.45"
        />
        <polygon
          points="32,6 38,26 58,32 38,38 32,58 26,38 6,32 26,26"
          stroke={palette.backLine}
          strokeWidth="1.2"
          fill={`${palette.backLine}1C`}
        />
        <circle cx="32" cy="32" r="7.5" stroke={palette.backHighlight} strokeWidth="1.1" />
        <circle cx="32" cy="32" r="2.2" fill={palette.backHighlight} />
      </svg>
      <div
        className="font-medieval font-bold uppercase tracking-[0.22em] text-[9.5px]"
        style={{ color: palette.backHighlight }}
      >
        {card.tipo === 'condicao' ? 'Estado de Mesa' : 'França Medieval'}
      </div>
      <div
        className="font-book italic text-[8px] mt-0.5 opacity-80"
        style={{ color: palette.backLine }}
      >
        {palette.label} · OP2
      </div>
    </div>
  );
};
