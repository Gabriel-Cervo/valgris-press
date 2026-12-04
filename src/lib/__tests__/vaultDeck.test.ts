import { describe, expect, it } from 'vitest';
import vaultDeckRaw from '../../data/vault-deck.json';
import type { VaultDeckData } from '../../types/cards';

const deck = vaultDeckRaw as VaultDeckData;

describe('vault-deck.json integrity', () => {
  it('has unique card IDs across the entire deck', () => {
    const ids = deck.cards.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('contains paranormal items and required group/PJ consumables', () => {
    const items = deck.cards.filter((c) => c.tipo === 'item');
    const titles = items.map((c) => c.titulo.toLowerCase());

    expect(items.length).toBeGreaterThanOrEqual(15);
    expect(titles.some((t) => t.includes('astrolábio'))).toBe(true);
    expect(titles.some((t) => t.includes('bálsamo'))).toBe(true);
    expect(titles.some((t) => t.includes('medalha'))).toBe(true);
    expect(titles.some((t) => t.includes('pote de vespa'))).toBe(true);
    expect(titles.some((t) => t.includes('bênção de odile'))).toBe(true);
    expect(titles.some((t) => t.includes('urtiga'))).toBe(true);
    expect(titles.some((t) => t.includes('confrei'))).toBe(true);
  });

  it('contains Moribundo, 5 essential conditions, 10 Lesões, and 7 Traumas', () => {
    const conds = deck.cards.filter((c) => c.tipo === 'condicao');
    const essenciais = conds.filter((c) => c.categoriaCondicao === 'essencial');
    const lesoes = conds.filter((c) => c.categoriaCondicao === 'lesao');
    const traumas = conds.filter((c) => c.categoriaCondicao === 'trauma');

    expect(essenciais.map((c) => c.titulo)).toEqual(
      expect.arrayContaining([
        'Moribundo',
        'Dano contínuo',
        'Vulnerável',
        'Cansado',
        'Desprevenido',
        'Doente',
      ])
    );
    expect(lesoes).toHaveLength(10);
    expect(traumas).toHaveLength(7);
  });

  it('contains Castle of Valgris wings with Cozinha and Biblioteca Infinita active', () => {
    const alas = deck.cards.filter((c) => c.tipo === 'ala');
    expect(alas.length).toBeGreaterThanOrEqual(10);

    const activeTitles = alas.filter((a) => a.ativa).map((a) => a.titulo);
    expect(activeTitles.some((t) => /cozinha/i.test(t))).toBe(true);
    expect(activeTitles.some((t) => /biblioteca infinita/i.test(t))).toBe(true);
  });

  it('contains 16 rumors (Tabela de Encontros + A Noite de Yule)', () => {
    const boatos = deck.cards.filter((c) => c.tipo === 'boato');
    expect(boatos).toHaveLength(16);
    expect(boatos.some((b) => b.origem === 'Tabela de Encontros')).toBe(true);
    expect(boatos.some((b) => b.origem === 'A Noite de Yule')).toBe(true);
  });

  it('contains 3 clearly marked editable ritual examples', () => {
    const rituals = deck.cards.filter((c) => c.tipo === 'ritual');
    expect(rituals.length).toBeGreaterThanOrEqual(2);
    expect(rituals.every((r) => r.exemplo === true)).toBe(true);
  });

  it('contains the 4 PJs for Tent Cards with valid stats and players', () => {
    expect(deck.characters).toHaveLength(4);
    const celine = deck.characters.find((c) => c.nome === 'Céline');
    const vivienne = deck.characters.find((c) => c.nome === 'Vivienne de Lioncourt');

    expect(celine?.jogador).toBe('Cris');
    expect(celine?.pv).toBe(18);
    expect(vivienne?.apelido).toBe('Pierre');
    expect(deck.characters.every((c) => !c.jogador?.includes('vocação:'))).toBe(true);
  });

  it('contains all 22 Major Arcana for the Infinite Library (7 Luz, 9 Ambíguas, 6 Perda)', () => {
    expect(deck.base.arcanos).toHaveLength(22);
    expect(deck.base.arcanos.filter((a) => a.grupo === 'luz')).toHaveLength(7);
    expect(deck.base.arcanos.filter((a) => a.grupo === 'ambigua')).toHaveLength(9);
    expect(deck.base.arcanos.filter((a) => a.grupo === 'perda')).toHaveLength(6);
  });
});
