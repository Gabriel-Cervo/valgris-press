import React from 'react';
import type { CardData, CardSize, ElementType, PrintSettings } from '../types/cards';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  BLEED_MM,
  CARD_SIZE_SPECS,
  buildPrintSheets,
  type PrintSheet,
} from '../lib/printLayout';
import { ELEMENT_PALETTES } from '../lib/palettes';
import { CardFace } from './CardFace';
import { CardBack } from './CardBack';

interface PrintDeckSheetsProps {
  cards: CardData[];
  size: CardSize;
  settings: PrintSettings;
  previewZoom: number;
  customRitualBacks?: Partial<Record<ElementType, string>>;
}

const CropMarksOverlay: React.FC<{
  trimX: number;
  trimY: number;
  trimW: number;
  trimH: number;
  cols: number;
  rows: number;
  stepX: number;
  stepY: number;
  cellPadX: number;
  cellPadY: number;
  isGutter?: boolean;
}> = ({
  trimX,
  trimY,
  trimW,
  trimH,
  cols,
  rows,
  stepX,
  stepY,
  cellPadX,
  cellPadY,
  isGutter,
}) => {
  const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  const markLen = 3.2;
  const gap = 0.8;

  const xSet = new Set<number>();
  const ySet = new Set<number>();

  for (let c = 0; c < cols; c++) {
    const left = trimX + c * stepX + cellPadX;
    if (isGutter) {
      xSet.add(left);
      xSet.add(left + trimW);
      xSet.add(left + trimW * 2);
    } else {
      xSet.add(left);
      xSet.add(left + trimW);
    }
  }
  for (let r = 0; r < rows; r++) {
    const top = trimY + r * stepY + cellPadY;
    ySet.add(top);
    ySet.add(top + trimH);
  }

  const xs = Array.from(xSet).sort((a, b) => a - b);
  const ys = Array.from(ySet).sort((a, b) => a - b);
  const minX = xs[0];
  const maxX = xs[xs.length - 1];
  const minY = ys[0];
  const maxY = ys[ys.length - 1];

  // Top & Bottom vertical crop marks
  for (const x of xs) {
    lines.push({ x1: x, y1: Math.max(0.5, minY - gap - markLen), x2: x, y2: Math.max(0.5, minY - gap) });
    lines.push({
      x1: x,
      y1: Math.min(A4_HEIGHT_MM - 0.5, maxY + gap),
      x2: x,
      y2: Math.min(A4_HEIGHT_MM - 0.5, maxY + gap + markLen),
    });
  }
  // Left & Right horizontal crop marks
  for (const y of ys) {
    lines.push({ x1: Math.max(0.5, minX - gap - markLen), y1: y, x2: Math.max(0.5, minX - gap), y2: y });
    lines.push({
      x1: Math.min(A4_WIDTH_MM - 0.5, maxX + gap),
      y1: y,
      x2: Math.min(A4_WIDTH_MM - 0.5, maxX + gap + markLen),
      y2: y,
    });
  }

  return (
    <svg
      viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
    >
      {lines.map((l, i) => (
        <line
          key={i}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke="#2b2520"
          strokeWidth="0.22"
        />
      ))}
    </svg>
  );
};

const CardSlotBox: React.FC<{
  card: CardData;
  side: 'front' | 'back';
  size: CardSize;
  bleed: boolean;
  customRitualBacks?: Partial<Record<ElementType, string>>;
  bleedEdges?: { top: number; right: number; bottom: number; left: number };
}> = ({ card, side, size, bleed, customRitualBacks, bleedEdges }) => {
  const spec = CARD_SIZE_SPECS[size];
  const palette = ELEMENT_PALETTES[card.elemento];
  const b = bleedEdges ?? {
    top: bleed ? BLEED_MM : 0,
    right: bleed ? BLEED_MM : 0,
    bottom: bleed ? BLEED_MM : 0,
    left: bleed ? BLEED_MM : 0,
  };

  const bleedBg =
    side === 'back'
      ? card.tipo === 'boato'
        ? '#241c16'
        : palette.backBg
      : palette.paperBg;

  return (
    <div
      style={{
        width: `${spec.widthMm + b.left + b.right}mm`,
        height: `${spec.heightMm + b.top + b.bottom}mm`,
        paddingTop: `${b.top}mm`,
        paddingRight: `${b.right}mm`,
        paddingBottom: `${b.bottom}mm`,
        paddingLeft: `${b.left}mm`,
        backgroundColor: bleedBg,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${spec.widthMm}mm`,
          height: `${spec.heightMm}mm`,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: bleed ? 'none' : 'inset 0 0 0 0.15mm rgba(60,49,39,0.22)',
        }}
      >
        {side === 'front' ? (
          <CardFace card={card} displaySize={size} />
        ) : (
          <CardBack card={card} customRitualBacks={customRitualBacks} />
        )}
      </div>
    </div>
  );
};

export const PrintDeckSheets: React.FC<PrintDeckSheetsProps> = ({
  cards,
  size,
  settings,
  previewZoom,
  customRitualBacks,
}) => {
  const sheets = buildPrintSheets(cards, size, settings.mode);
  const spec = CARD_SIZE_SPECS[size];
  const bleedPad = settings.bleed ? BLEED_MM : 0;

  if (sheets.length === 0) {
    return (
      <div className="no-print text-center py-16 px-6 text-[#6b5e4f]">
        <p className="font-medieval text-lg text-[#3c3127]">
          Nenhuma carta selecionada para impressão
        </p>
        <p className="text-sm mt-1">
          Marque uma ou mais cartas na lista lateral para montar as folhas A4.
        </p>
      </div>
    );
  }

  return (
    <div className="a4-preview-wrapper">
      {sheets.map((sheet: PrintSheet) => {
        const isGutter = sheet.kind === 'gutter';
        const pairGap = isGutter && spec.gutterPairsPerRow > 1 ? 4 : 0;

        const cellW = isGutter
          ? spec.widthMm * 2 + bleedPad * 2
          : spec.widthMm + bleedPad * 2;
        const cellH = spec.heightMm + bleedPad * 2;
        const gridW = sheet.cols * cellW + (sheet.cols - 1) * pairGap;
        const gridH = sheet.rows * cellH;
        const offsetX = (A4_WIDTH_MM - gridW) / 2;
        const offsetY = (A4_HEIGHT_MM - gridH) / 2;

        return (
          <div
            key={sheet.sheetNumber}
            className="a4-scale-box relative"
            style={{
              width: `${A4_WIDTH_MM * previewZoom}mm`,
              height: `${A4_HEIGHT_MM * previewZoom}mm`,
            }}
          >
            <div
              className="no-print absolute -top-6 left-0 right-0 flex items-center justify-between text-[11px] font-medium text-[#5d5347]"
            >
              <span>
                Folha {sheet.sheetNumber} de {sheets.length} ·{' '}
                {sheet.kind === 'front'
                  ? 'Frente'
                  : sheet.kind === 'back'
                    ? 'Verso (Espelhado Horizontalmente)'
                    : 'Gutter Fold (Dobra em Sanfona)'}
              </span>
              <span className="tabular-nums">
                A4 210 × 297 mm · {spec.label}
              </span>
            </div>

            <div
              className="a4-sheet origin-top-left"
              style={{
                transform: `scale(${previewZoom})`,
              }}
            >
              {/* Subtle sheet footer outside trim area */}
              <div
                className="absolute bottom-[1.8mm] left-[8mm] right-[8mm] flex justify-between text-[6px] text-[#8a7d6c] font-sans pointer-events-none"
                style={{ opacity: settings.bleed && size === 'mini' ? 0 : 0.7 }}
              >
                <span>
                  Valgris Press · Folha {sheet.sheetNumber}/{sheets.length} ·{' '}
                  {sheet.kind === 'back'
                    ? 'VERSO ESPELHADO (Borda Longa)'
                    : sheet.kind === 'gutter'
                      ? 'DOBRA CENTRAL (Gutter Fold)'
                      : 'FRENTE'}
                </span>
                <span>Escala 100% · {spec.label}</span>
              </div>

              {settings.cropMarks && (
                <CropMarksOverlay
                  trimX={offsetX}
                  trimY={offsetY}
                  trimW={spec.widthMm}
                  trimH={spec.heightMm}
                  cols={sheet.cols}
                  rows={sheet.rows}
                  stepX={cellW + pairGap}
                  stepY={cellH}
                  cellPadX={bleedPad}
                  cellPadY={bleedPad}
                  isGutter={isGutter}
                />
              )}

              {/* GUTTER FOLD MODE */}
              {isGutter && sheet.gutterPairs && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${offsetX}mm`,
                    top: `${offsetY}mm`,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${sheet.cols}, ${cellW}mm)`,
                    columnGap: `${pairGap}mm`,
                    rowGap: '0mm',
                  }}
                >
                  {sheet.gutterPairs.map((pair, idx) => (
                    <div
                      key={`${pair.card.id}-${idx}`}
                      className="relative flex"
                      style={{ width: `${cellW}mm`, height: `${cellH}mm` }}
                    >
                      <CardSlotBox
                        card={pair.card}
                        side="front"
                        size={size}
                        bleed={settings.bleed}
                        bleedEdges={{
                          top: bleedPad,
                          bottom: bleedPad,
                          left: bleedPad,
                          right: 0,
                        }}
                        customRitualBacks={customRitualBacks}
                      />
                      <CardSlotBox
                        card={pair.card}
                        side="back"
                        size={size}
                        bleed={settings.bleed}
                        bleedEdges={{
                          top: bleedPad,
                          bottom: bleedPad,
                          left: 0,
                          right: bleedPad,
                        }}
                        customRitualBacks={customRitualBacks}
                      />
                      {/* Central dashed fold crease */}
                      <div
                        className="absolute top-0 bottom-0 pointer-events-none z-20"
                        style={{
                          left: `${spec.widthMm + bleedPad}mm`,
                          borderLeft: '0.28mm dashed rgba(30,25,20,0.65)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* SLEEVE / DUPLEX GRID MODE */}
              {!isGutter && sheet.slots && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${offsetX}mm`,
                    top: `${offsetY}mm`,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${sheet.cols}, ${cellW}mm)`,
                    gridTemplateRows: `repeat(${sheet.rows}, ${cellH}mm)`,
                  }}
                >
                  {sheet.slots.map((slot, idx) => (
                    <div
                      key={idx}
                      style={{ width: `${cellW}mm`, height: `${cellH}mm` }}
                    >
                      {slot.card ? (
                        <CardSlotBox
                          card={slot.card}
                          side={slot.side}
                          size={size}
                          bleed={settings.bleed}
                          customRitualBacks={customRitualBacks}
                        />
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
