import { describe, expect, it } from 'vitest';
import type { CardData, CardSize, PrintMode } from '../../types/cards';
import {
  A4_HEIGHT_MM,
  A4_WIDTH_MM,
  CARD_SIZE_SPECS,
  buildPrintSheets,
  countPrintSheets,
  getSheetGridDimensionsMm,
  mirrorSlotsHorizontally,
} from '../printLayout';

function makeDummyCards(count: number, size: CardSize = 'poker'): CardData[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `card-${idx + 1}`,
    tipo: size === 'tarot' ? 'ritual' : size === 'mini' ? 'boato' : 'item',
    titulo: `Carta ${idx + 1}`,
    elemento: 'mundano',
    icone: 'sparkles',
    efeito: `Efeito ${idx + 1}`,
    tamanho: size,
  }));
}

describe('printLayout (A4 mm dimensions, pagination, duplex mirroring & gutter fold)', () => {
  it('defines exact physical card dimensions and A4 per-page counts', () => {
    expect(A4_WIDTH_MM).toBe(210);
    expect(A4_HEIGHT_MM).toBe(297);

    expect(CARD_SIZE_SPECS.poker).toMatchObject({
      widthMm: 63,
      heightMm: 88,
      cols: 3,
      rows: 3,
      perPage: 9,
    });
    expect(CARD_SIZE_SPECS.tarot).toMatchObject({
      widthMm: 70,
      heightMm: 120,
      cols: 2,
      rows: 2,
      perPage: 4,
    });
    expect(CARD_SIZE_SPECS.mini).toMatchObject({
      widthMm: 45,
      heightMm: 68,
      cols: 4,
      rows: 4,
      perPage: 16,
    });
  });

  it('guarantees every size, mode, and bleed combination fits inside A4 (210×297 mm)', () => {
    const sizes: CardSize[] = ['poker', 'tarot', 'mini'];
    const modes: PrintMode[] = ['sleeve', 'gutter', 'duplex'];
    for (const size of sizes) {
      for (const mode of modes) {
        for (const bleed of [false, true]) {
          const dims = getSheetGridDimensionsMm(size, mode, bleed);
          expect(dims.fitsA4, `${size}/${mode}/bleed=${bleed}`).toBe(true);
          expect(dims.totalWidthMm).toBeLessThanOrEqual(A4_WIDTH_MM);
          expect(dims.totalHeightMm).toBeLessThanOrEqual(A4_HEIGHT_MM);
        }
      }
    }
  });

  it('paginates correctly in Sleeve mode (9 Poker, 4 Tarot, 16 Mini Euro)', () => {
    expect(countPrintSheets(9, 'poker', 'sleeve')).toBe(1);
    expect(countPrintSheets(10, 'poker', 'sleeve')).toBe(2);

    expect(countPrintSheets(4, 'tarot', 'sleeve')).toBe(1);
    expect(countPrintSheets(5, 'tarot', 'sleeve')).toBe(2);

    expect(countPrintSheets(16, 'mini', 'sleeve')).toBe(1);
    expect(countPrintSheets(17, 'mini', 'sleeve')).toBe(2);
  });

  it('mirrors every row horizontally in Duplex mode (including partial last pages)', () => {
    // 4 Poker cards on a 3x3 sheet:
    // Front Row 0: [1, 2, 3]  -> Back Row 0: [3, 2, 1]
    // Front Row 1: [4, -, -]  -> Back Row 1: [-, -, 4]
    // Front Row 2: [-, -, -]  -> Back Row 2: [-, -, -]
    const cards = makeDummyCards(4, 'poker');
    const sheets = buildPrintSheets(cards, 'poker', 'duplex');
    expect(sheets).toHaveLength(2);
    expect(sheets[0].kind).toBe('front');
    expect(sheets[1].kind).toBe('back');

    const frontIds = sheets[0].slots!.map((s) => s.card?.id ?? null);
    const backIds = sheets[1].slots!.map((s) => s.card?.id ?? null);

    expect(frontIds).toEqual([
      'card-1', 'card-2', 'card-3',
      'card-4', null, null,
      null, null, null,
    ]);
    expect(backIds).toEqual([
      'card-3', 'card-2', 'card-1',
      null, null, 'card-4',
      null, null, null,
    ]);
  });

  it('mirrors Tarot (2x2) and Mini Euro (4x4) rows accurately', () => {
    const tarot = makeDummyCards(3, 'tarot');
    const mirroredTarot = mirrorSlotsHorizontally(tarot, 2, 2).map((s) => s.card?.id ?? null);
    expect(mirroredTarot).toEqual(['card-2', 'card-1', null, 'card-3']);

    const mini = makeDummyCards(5, 'mini');
    const mirroredMini = mirrorSlotsHorizontally(mini, 4, 4).map((s) => s.card?.id ?? null);
    expect(mirroredMini.slice(0, 4)).toEqual(['card-4', 'card-3', 'card-2', 'card-1']);
    expect(mirroredMini.slice(4, 8)).toEqual([null, null, null, 'card-5']);
  });

  it('builds Gutter Fold sheets with paired front+back capacities', () => {
    const pokerSheets = buildPrintSheets(makeDummyCards(7, 'poker'), 'poker', 'gutter');
    expect(pokerSheets).toHaveLength(3); // 3 + 3 + 1
    expect(pokerSheets[0].gutterPairs).toHaveLength(3);
    expect(pokerSheets[2].gutterPairs).toHaveLength(1);

    const tarotSheets = buildPrintSheets(makeDummyCards(4, 'tarot'), 'tarot', 'gutter');
    expect(tarotSheets).toHaveLength(2); // 2 + 2
    expect(tarotSheets[0].gutterPairs).toHaveLength(2);

    const miniSheets = buildPrintSheets(makeDummyCards(16, 'mini'), 'mini', 'gutter');
    expect(miniSheets).toHaveLength(2); // 8 + 8
    expect(miniSheets[0].gutterPairs).toHaveLength(8);
  });
});
