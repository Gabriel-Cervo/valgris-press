import React from 'react';
import type { CardData, CardSize } from '../types/cards';
import { CARD_TYPE_LABELS, ELEMENT_PALETTES } from '../lib/palettes';
import { CardIcon } from './CardIcon';
import { RichText } from './RichText';

interface CardFaceProps {
  card: CardData;
  displaySize?: CardSize;
}

const CornerFlourish: React.FC<{ color: string; size?: number }> = ({
  color,
  size = 14,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    className="pointer-events-none"
  >
    <path
      d="M1 15V4C1 2.34 2.34 1 4 1H15"
      stroke={color}
      strokeWidth="1.2"
      strokeOpacity="0.65"
    />
    <path
      d="M4 10V5.5C4 4.67 4.67 4 5.5 4H10"
      stroke={color}
      strokeWidth="0.9"
      strokeOpacity="0.45"
    />
    <circle cx="4" cy="4" r="1.1" fill={color} fillOpacity="0.6" />
  </svg>
);

export const CardFace: React.FC<CardFaceProps> = ({ card, displaySize }) => {
  const palette = ELEMENT_PALETTES[card.elemento];
  const size = displaySize ?? card.tamanho;
  const isMini = size === 'mini';
  const isTarot = size === 'tarot';

  // Safe internal print margins (Mini >= 2.8mm, Poker >= 3.4mm, Tarot >= 4.2mm)
  const pad = isMini ? '2.8mm' : isTarot ? '4.2mm' : '3.4mm';
  const frameInset = isMini ? '1.8mm' : isTarot ? '2.4mm' : '2.1mm';
  const cornerInset = isMini ? '2mm' : isTarot ? '2.6mm' : '2.2mm';

  const isLongTitle = card.titulo.length > 15;
  const titleClass = isMini
    ? isLongTitle
      ? 'text-[9px] leading-[1.12]'
      : 'text-[9.8px] leading-[1.14]'
    : isTarot
      ? isLongTitle
        ? 'text-[12px] leading-[1.14]'
        : 'text-[13.8px] leading-[1.15]'
      : isLongTitle
        ? 'text-[10.2px] leading-[1.12]'
        : 'text-[11.6px] leading-[1.14]';

  // Print-legible body typography floor with gentle auto-scale only for unusually dense cards
  const effectLen = (card.efeito ?? '').length + (card.flavor ? 40 : 0);
  const bodyClass = isMini
    ? effectLen > 180
      ? 'text-[7.6px] leading-[1.24]'
      : 'text-[8.2px] leading-[1.28]'
    : isTarot
      ? effectLen > 290
        ? 'text-[9.8px] leading-[1.32]'
        : 'text-[10.8px] leading-[1.36]'
      : effectLen > 245
        ? 'text-[8.8px] leading-[1.28]'
        : 'text-[9.6px] leading-[1.33]';

  return (
    <div
      className="w-full h-full relative flex flex-col justify-between overflow-hidden select-none"
      style={{
        backgroundColor: palette.paperBg,
        color: '#1e1914',
        padding: pad,
      }}
    >
      {/* Subtle inner parchment frame safely >= 2mm from trim edge */}
      <div
        className="absolute pointer-events-none"
        style={{
          inset: frameInset,
          border: `0.9px solid ${palette.border}`,
          borderRadius: '1.5mm',
          opacity: 0.7,
        }}
      />
      {/* Corner ornaments */}
      <div className="absolute" style={{ top: cornerInset, left: cornerInset }}>
        <CornerFlourish color={palette.border} size={isMini ? 9 : 12} />
      </div>
      <div
        className="absolute scale-x-[-1]"
        style={{ top: cornerInset, right: cornerInset }}
      >
        <CornerFlourish color={palette.border} size={isMini ? 9 : 12} />
      </div>
      <div
        className="absolute scale-y-[-1]"
        style={{ bottom: cornerInset, left: cornerInset }}
      >
        <CornerFlourish color={palette.border} size={isMini ? 9 : 12} />
      </div>
      <div
        className="absolute scale-[-1]"
        style={{ bottom: cornerInset, right: cornerInset }}
      >
        <CornerFlourish color={palette.border} size={isMini ? 9 : 12} />
      </div>

      {/* HEADER BAND */}
      <div className="relative z-10">
        <div
          className="rounded-[1.2mm] flex items-center justify-between gap-1.5"
          style={{
            backgroundColor: palette.headerBg,
            color: palette.headerText,
            padding: isMini ? '1.3mm 1.8mm' : '1.8mm 2.3mm',
          }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className="shrink-0 rounded-full flex items-center justify-center"
              style={{
                width: isMini ? '4.4mm' : isTarot ? '6.4mm' : '5.2mm',
                height: isMini ? '4.4mm' : isTarot ? '6.4mm' : '5.2mm',
                backgroundColor: 'rgba(255,255,255,0.14)',
                border: '0.6px solid rgba(255,255,255,0.28)',
              }}
            >
              <CardIcon
                name={card.icone}
                size={isMini ? 9.5 : isTarot ? 13.5 : 11}
                color={palette.headerText}
                strokeWidth={2.1}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className={`font-medieval font-bold tracking-[0.015em] line-clamp-2 ${titleClass}`}
              >
                {card.titulo}
              </div>
              {card.subtitulo && (
                <div
                  className="truncate opacity-85 font-sans font-medium mt-0.5"
                  style={{ fontSize: isMini ? '7px' : isTarot ? '8.2px' : '7.4px' }}
                >
                  {card.subtitulo}
                </div>
              )}
            </div>
          </div>

          {/* Right header badge */}
          <div className="shrink-0 flex flex-col items-end gap-0.5">
            {card.tipo === 'ritual' && card.circulo && (
              <span
                className="font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px]"
                style={{
                  fontSize: isMini ? '7px' : '7.5px',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                }}
              >
                {card.circulo}
              </span>
            )}
            {card.tipo === 'ala' && (
              <span
                className="font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px]"
                style={{
                  fontSize: '7.5px',
                  backgroundColor: card.ativa ? '#c9953c' : 'rgba(255,255,255,0.18)',
                  color: card.ativa ? '#1a1308' : palette.headerText,
                }}
              >
                {card.ativa ? 'Ativa' : 'Ruínas'}
              </span>
            )}
            {card.tipo === 'condicao' && card.codigo && (
              <span
                className="font-sans font-bold px-1.5 py-0.5 rounded-[2px]"
                style={{
                  fontSize: isMini ? '7px' : '7.4px',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                }}
              >
                {card.codigo}
              </span>
            )}
            {card.tipo === 'item' && (
              <span
                className="font-sans font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px]"
                style={{
                  fontSize: '7px',
                  backgroundColor: 'rgba(255,255,255,0.18)',
                }}
              >
                {palette.label}
              </span>
            )}
          </div>
        </div>

        {/* SUB-META STRIP (RITUAL) */}
        {card.tipo === 'ritual' && (
          <div
            className="mt-1.5 grid grid-cols-3 gap-1 text-center font-sans"
            style={{ fontSize: isTarot ? '8px' : '7.4px' }}
          >
            <div
              className="rounded-[1mm] py-0.5 px-1"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              <div className="uppercase opacity-75 text-[7px] font-semibold leading-tight">
                Elemento
              </div>
              <div className="font-bold leading-tight">{palette.label}</div>
            </div>
            <div
              className="rounded-[1mm] py-0.5 px-1"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              <div className="uppercase opacity-75 text-[7px] font-semibold leading-tight">
                Custo · DT
              </div>
              <div className="font-bold leading-tight">
                {card.custo ?? '3 PD'} · {card.dt ?? 'DT 7'}
              </div>
            </div>
            <div
              className="rounded-[1mm] py-0.5 px-1"
              style={{ backgroundColor: palette.pillBg, color: palette.pillText }}
            >
              <div className="uppercase opacity-75 text-[7px] font-semibold leading-tight">
                Alcance
              </div>
              <div className="font-bold truncate leading-tight">
                {card.alcance ?? 'Curto'}
              </div>
            </div>
            <div
              className="col-span-3 flex items-center justify-between gap-1 px-1.5 py-0.5 rounded-[1mm] border"
              style={{
                borderColor: `${palette.border}55`,
                backgroundColor: `${palette.tintBg}99`,
                fontSize: isTarot ? '7.8px' : '7.2px',
              }}
            >
              <span className="truncate">
                <strong>Execução:</strong> {card.execucao ?? '2 ações (1 c/ símbolo)'}
              </span>
              <span className="shrink-0">
                <strong>Duração:</strong> {card.duracao ?? 'Cena'}
              </span>
            </div>
          </div>
        )}

        {/* ITEM COST & CHARGES BAR */}
        {card.tipo === 'item' && (card.custo || card.cargas !== undefined) && (
          <div
            className="mt-1.5 flex items-center justify-between gap-1.5 px-1.5 py-1 rounded-[1mm]"
            style={{
              backgroundColor: palette.tintBg,
              border: `0.6px solid ${palette.border}55`,
              fontSize: isMini ? '7.2px' : '7.8px',
            }}
          >
            <span className="font-sans font-medium leading-tight text-[#2e261e] min-w-0">
              <RichText
                text={card.custo ?? 'Equipamento'}
                codeBg={palette.pillBg}
              />
            </span>
            {card.cargas === 'unico' && (
              <span
                className="shrink-0 font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px]"
                style={{
                  fontSize: '7px',
                  backgroundColor: palette.accent,
                  color: '#fff8f2',
                }}
              >
                USO ÚNICO
              </span>
            )}
            {typeof card.cargas === 'number' && card.cargas > 0 && (
              <span
                className="shrink-0 flex items-center gap-0.5"
                title={`${card.cargas} cargas`}
              >
                {Array.from({ length: card.cargas }).map((_, idx) => (
                  <span
                    key={idx}
                    className="inline-block rounded-full border-[1.2px]"
                    style={{
                      width: '2.5mm',
                      height: '2.5mm',
                      borderColor: palette.headerBg,
                      backgroundColor: '#fffdf8',
                    }}
                  />
                ))}
              </span>
            )}
          </div>
        )}

        {/* ALA COST STRIP */}
        {card.tipo === 'ala' && card.custo && (
          <div
            className="mt-1.5 px-2 py-1 rounded-[1mm] font-sans"
            style={{
              backgroundColor: palette.tintBg,
              border: `0.6px solid ${palette.border}55`,
              fontSize: '8.2px',
            }}
          >
            <strong className="uppercase text-[7.2px] tracking-wider opacity-80 mr-1">
              Obra / Estado:
            </strong>
            <RichText text={card.custo} codeBg={palette.pillBg} />
          </div>
        )}
      </div>

      {/* MAIN BODY CONTENT */}
      <div
        data-card-body="true"
        className="relative z-10 flex-1 flex flex-col justify-start my-1.5 min-h-0 overflow-hidden"
      >
        {card.tipo === 'ala' ? (
          <div className="flex flex-col gap-1.5 h-full justify-between">
            <div
              className="rounded-[1mm] p-1.5"
              style={{
                backgroundColor: 'rgba(255,255,255,0.56)',
                border: `0.6px solid ${palette.border}44`,
              }}
            >
              <div
                className="font-sans font-bold uppercase tracking-wider mb-0.5"
                style={{ fontSize: '7.4px', color: palette.headerBg }}
              >
                Benefício Permanente
              </div>
              <div className="font-book text-[9.8px] leading-[1.3]">
                <RichText text={card.beneficio || card.efeito} codeBg={palette.pillBg} />
              </div>
            </div>

            {card.preparo && (
              <div
                className="rounded-[1mm] p-1.5"
                style={{
                  backgroundColor: `${palette.pillBg}88`,
                  border: `0.6px solid ${palette.border}55`,
                }}
              >
                <div
                  className="font-sans font-bold uppercase tracking-wider mb-0.5"
                  style={{ fontSize: '7.4px', color: palette.accent }}
                >
                  Vantagem de Preparação (1×/jornada)
                </div>
                <div className="font-book text-[9.4px] leading-[1.28]">
                  <RichText text={card.preparo} codeBg="rgba(255,255,255,0.75)" />
                </div>
              </div>
            )}

            {/* Resident write-in line + Training Clock */}
            <div
              className="rounded-[1mm] px-2 py-1.5 flex items-center justify-between gap-2"
              style={{
                backgroundColor: 'rgba(255,255,255,0.72)',
                border: `0.6px dashed ${palette.border}88`,
              }}
            >
              <div className="flex-1 min-w-0">
                <div className="font-sans uppercase font-semibold text-[7px] tracking-wider opacity-75">
                  Morador Residente
                </div>
                <div
                  className="border-b mt-2.5"
                  style={{ borderColor: `${palette.border}99` }}
                />
              </div>
              <div className="shrink-0 text-right">
                <div className="font-sans uppercase font-semibold text-[7px] tracking-wider opacity-75 mb-1">
                  Relógio de Treino
                </div>
                <div className="flex items-center gap-1 justify-end">
                  {Array.from({ length: card.relogio ?? 4 }).map((_, i) => (
                    <span
                      key={i}
                      className="inline-block rounded-full border-[1.3px]"
                      style={{
                        width: '3.2mm',
                        height: '3.2mm',
                        borderColor: palette.headerBg,
                        backgroundColor: '#ffffff',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col justify-between h-full gap-1">
            {card.exemplo && (
              <div
                className="text-center font-sans font-bold uppercase tracking-wider py-0.5 rounded-[1mm]"
                style={{
                  fontSize: '7px',
                  backgroundColor: '#f3d9a4',
                  color: '#5c3c09',
                  border: '0.6px dashed #9e7322',
                }}
              >
                Molde Editável · Substitua pelo seu Ritual
              </div>
            )}
            <div
              className={`font-book flex-1 ${bodyClass}`}
              style={{ padding: isMini ? '0.4mm 0.3mm' : '0.7mm 0.7mm' }}
            >
              <RichText text={card.efeito} codeBg={palette.pillBg} />
            </div>

            {card.flavor && (
              <div
                className="font-book italic border-t pt-1"
                style={{
                  borderColor: `${palette.border}44`,
                  color: '#4e4338',
                  fontSize: isMini ? '7.2px' : isTarot ? '9px' : '8.2px',
                  lineHeight: 1.24,
                }}
              >
                {card.flavor}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div className="relative z-10">
        {card.tipo === 'ritual' ? (
          <div
            className="rounded-[1mm] px-1.5 py-1 font-sans font-medium leading-tight"
            style={{
              backgroundColor: palette.headerBg,
              color: palette.headerText,
              fontSize: isTarot ? '7.4px' : '7px',
            }}
          >
            <strong className="uppercase tracking-wider font-bold">Pagar com a Vida:</strong>{' '}
            sem PD suficiente, zere PD e pague o resto em <strong>PV</strong> + role{' '}
            <strong>1d10</strong> (–1 cumulativo) na Tabela do Preço.
          </div>
        ) : (
          <div
            className="flex items-center justify-between pt-0.5 border-t font-sans font-semibold uppercase tracking-wider"
            style={{
              borderColor: `${palette.border}44`,
              fontSize: isMini ? '7px' : '7.2px',
              color: '#5e5244',
            }}
          >
            <span>{CARD_TYPE_LABELS[card.tipo]}</span>
            <span className="font-medieval font-semibold">Valgris · Séc. XIII</span>
          </div>
        )}
      </div>
    </div>
  );
};
