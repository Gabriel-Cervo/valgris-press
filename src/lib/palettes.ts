import type { CardSize, CardType, ElementType } from '../types/cards';

export interface ElementPalette {
  id: ElementType;
  label: string;
  motto: string;
  /** Parchment card face background */
  paperBg: string;
  /** Subtle secondary tint for inner boxes */
  tintBg: string;
  /** Header band / crest fill */
  headerBg: string;
  /** Text on header band */
  headerText: string;
  /** Border & ornamental stroke */
  border: string;
  /** Accent highlight (pips, badges, wax seal) */
  accent: string;
  /** Soft accent background for pills */
  pillBg: string;
  /** Pill text */
  pillText: string;
  /** Deep card back ground color (bleed-safe) */
  backBg: string;
  /** Secondary depth color for card back radial glow */
  backGlow: string;
  /** Metallic / ink stroke on card back */
  backLine: string;
  /** Secondary highlight on card back */
  backHighlight: string;
}

export const ELEMENT_PALETTES: Record<ElementType, ElementPalette> = {
  mundano: {
    id: 'mundano',
    label: 'Mundano',
    motto: 'Ferro, Pedra & Pergaminho',
    paperBg: '#f6f0e2',
    tintBg: '#ede4d0',
    headerBg: '#3c3127',
    headerText: '#f7f1e3',
    border: '#7d684f',
    accent: '#8f3424',
    pillBg: '#e8dec8',
    pillText: '#3c3127',
    backBg: '#27201a',
    backGlow: '#3d3126',
    backLine: '#c9a870',
    backHighlight: '#e8d2a6',
  },
  sangue: {
    id: 'sangue',
    label: 'Sangue',
    motto: 'Tudo começa pelo Sangue.',
    paperBg: '#fbf1ee',
    tintBg: '#f4e0da',
    headerBg: '#6c1619',
    headerText: '#fdf4f2',
    border: '#8f2428',
    accent: '#a6262a',
    pillBg: '#f4d9d5',
    pillText: '#6c1619',
    backBg: '#1c0709',
    backGlow: '#4d0e14',
    backLine: '#d64545',
    backHighlight: '#f59e98',
  },
  morte: {
    id: 'morte',
    label: 'Morte',
    motto: 'Tudo tem um começo e um fim.',
    paperBg: '#f1f0ec',
    tintBg: '#e4e2dc',
    headerBg: '#1d1c1a',
    headerText: '#ece9e1',
    border: '#44413c',
    accent: '#35322e',
    pillBg: '#dedbd4',
    pillText: '#1d1c1a',
    backBg: '#0d0d0c',
    backGlow: '#262421',
    backLine: '#a8a296',
    backHighlight: '#e0dcd2',
  },
  conhecimento: {
    id: 'conhecimento',
    label: 'Conhecimento',
    motto: 'Saber tudo é perder tudo.',
    paperBg: '#fbf6e8',
    tintBg: '#f3e7c8',
    headerBg: '#4d350b',
    headerText: '#fcf5de',
    border: '#9c7221',
    accent: '#b38220',
    pillBg: '#f2e3bc',
    pillText: '#4d350b',
    backBg: '#181105',
    backGlow: '#3c2a0a',
    backLine: '#dfae42',
    backHighlight: '#fae29c',
  },
  energia: {
    id: 'energia',
    label: 'Energia',
    motto: 'O caos é inevitável.',
    paperBg: '#f5f0fb',
    tintBg: '#e9ddf7',
    headerBg: '#391d66',
    headerText: '#f6f0ff',
    border: '#6a3ea1',
    accent: '#7c4cc0',
    pillBg: '#e6d6f8',
    pillText: '#391d66',
    backBg: '#120824',
    backGlow: '#32175c',
    backLine: '#b17af5',
    backHighlight: '#7be3f6',
  },
  medo: {
    id: 'medo',
    label: 'Medo',
    motto: 'O Medo é infinito.',
    paperBg: '#eef3f6',
    tintBg: '#dfe9ef',
    headerBg: '#1b2c38',
    headerText: '#edf4f8',
    border: '#3e596c',
    accent: '#2c4657',
    pillBg: '#d8e4ec',
    pillText: '#1b2c38',
    backBg: '#0a1117',
    backGlow: '#1c2f3e',
    backLine: '#9ab7c9',
    backHighlight: '#e2f0f8',
  },
};

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  item: 'Item',
  condicao: 'Condição',
  ritual: 'Ritual',
  ala: 'Ala do Castelo',
  boato: 'Boato',
};

export const DEFAULT_SIZE_BY_TYPE: Record<CardType, CardSize> = {
  item: 'poker',
  condicao: 'poker',
  ritual: 'tarot',
  ala: 'tarot',
  boato: 'mini',
};

export const AVAILABLE_ICONS = [
  'flask',
  'shield',
  'flame',
  'book',
  'skull',
  'eye',
  'compass',
  'scroll',
  'sparkles',
  'heart',
  'swords',
  'castle',
  'feather',
  'coins',
  'alert',
  'bell',
  'key',
  'moon',
  'sun',
  'paw',
  'leaf',
  'bandage',
  'brain',
  'droplet',
  'hourglass',
  'zap',
  'ghost',
  'hammer',
  'wheat',
  'crown',
] as const;
