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
        style={{ backgroundColor: '#241c16', color: '#e6d5b8' }}
      >
        <div
          className="absolute inset-[2.2mm] border rounded-[1mm]"
          style={{ borderColor: 'rgba(201, 168, 112, 0.5)' }}
        />
        <div
          className="w-[14mm] h-[14mm] rounded-full flex items-center justify-center shadow-inner mb-2"
          style={{
            backgroundColor: '#8c231e',
            border: '1.5px solid #d4948a',
          }}
        >
          <span className="font-medieval font-bold text-[14px] text-[#fbeee8]">V</span>
        </div>
        <div className="font-medieval text-[8.5px] tracking-[0.18em] uppercase text-[#e8d2a6]">
          Boato Secreto
        </div>
        <div className="font-sans font-medium text-[7.2px] opacity-85 mt-0.5 text-center px-2">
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

  // Items & Conditions: sleek medieval heraldic back in element palette (bleed-safe dark ground)
  return (
    <div
      className="w-full h-full relative flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ backgroundColor: palette.backBg, color: palette.backHighlight }}
    >
      <div
        className="absolute inset-[3mm] border rounded-[1.5mm]"
        style={{ borderColor: `${palette.backLine}77` }}
      />
      <div
        className="absolute inset-[4.6mm] border border-dashed rounded-[1mm]"
        style={{ borderColor: `${palette.backLine}44` }}
      />
      <svg
        width="46"
        height="46"
        viewBox="0 0 64 64"
        fill="none"
        className="mb-2 opacity-90"
      >
        <polygon
          points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24"
          stroke={palette.backLine}
          strokeWidth="1.6"
          fill={`${palette.backLine}22`}
        />
        <circle cx="32" cy="32" r="9" stroke={palette.backHighlight} strokeWidth="1.4" />
        <circle cx="32" cy="32" r="3" fill={palette.backHighlight} />
      </svg>
      <div
        className="font-medieval font-bold uppercase tracking-[0.22em] text-[8.5px]"
        style={{ color: palette.backHighlight }}
      >
        {card.tipo === 'condicao' ? 'Estado de Mesa' : 'França Medieval'}
      </div>
      <div
        className="font-book italic text-[7.5px] mt-0.5 opacity-75"
        style={{ color: palette.backLine }}
      >
        {palette.label} · OP2
      </div>
    </div>
  );
};
