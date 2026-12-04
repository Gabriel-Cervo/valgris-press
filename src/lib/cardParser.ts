import type {
  CardData,
  CardSize,
  CardType,
  ConditionCategory,
  ElementType,
} from '../types/cards';
import { DEFAULT_SIZE_BY_TYPE } from './palettes';

const VALID_TYPES = new Set<CardType>(['item', 'condicao', 'ritual', 'ala', 'boato']);
const VALID_ELEMENTS = new Set<ElementType>([
  'mundano',
  'sangue',
  'morte',
  'conhecimento',
  'energia',
  'medo',
]);
const VALID_SIZES = new Set<CardSize>(['poker', 'tarot', 'mini']);

const KEY_ALIASES: Record<string, string> = {
  tipo: 'tipo',
  type: 'tipo',
  titulo: 'titulo',
  title: 'titulo',
  nome: 'titulo',
  subtitulo: 'subtitulo',
  subtitle: 'subtitulo',
  categoria: 'subtitulo',
  elemento: 'elemento',
  element: 'elemento',
  icone: 'icone',
  icon: 'icone',
  custo: 'custo',
  cost: 'custo',
  cargas: 'cargas',
  usos: 'cargas',
  uses: 'cargas',
  efeito: 'efeito',
  regra: 'efeito',
  effect: 'efeito',
  flavor: 'flavor',
  citacao: 'flavor',
  sabor: 'flavor',
  tamanho: 'tamanho',
  size: 'tamanho',
  circulo: 'circulo',
  execucao: 'execucao',
  alcance: 'alcance',
  duracao: 'duracao',
  dt: 'dt',
  ativa: 'ativa',
  beneficio: 'beneficio',
  preparo: 'preparo',
  relogio: 'relogio',
  codigo: 'codigo',
  categoria_condicao: 'categoriaCondicao',
  categoriacondicao: 'categoriaCondicao',
  exemplo: 'exemplo',
  origem: 'origem',
  id: 'id',
};

export function stripAccents(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function slugify(value: string): string {
  return stripAccents(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function unquote(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\n/g, '\n');
  }
  return trimmed;
}

function normalizeKey(rawKey: string): string {
  const clean = stripAccents(rawKey.trim().toLowerCase()).replace(/\s+/g, '_');
  return KEY_ALIASES[clean] ?? clean;
}

function parseBoolean(raw: string): boolean | undefined {
  const v = stripAccents(raw.trim().toLowerCase());
  if (v === 'true' || v === 'sim' || v === 'yes' || v === '1') return true;
  if (v === 'false' || v === 'nao' || v === 'no' || v === '0') return false;
  return undefined;
}

function parseCargas(raw: string | undefined): number | 'unico' | undefined {
  if (!raw) return undefined;
  const norm = stripAccents(raw.trim().toLowerCase());
  if (!norm || norm === '-' || norm === '—' || norm === 'nenhum') return undefined;
  if (
    norm === 'unico' ||
    norm === 'uso unico' ||
    norm === 'consumivel' ||
    norm === 'single'
  ) {
    return 'unico';
  }
  const num = Number.parseInt(norm, 10);
  if (!Number.isNaN(num) && num > 0) {
    return Math.min(num, 10);
  }
  return undefined;
}

function normalizeType(raw: string | undefined): CardType {
  if (!raw) return 'item';
  const norm = stripAccents(raw.trim().toLowerCase());
  if (VALID_TYPES.has(norm as CardType)) return norm as CardType;
  if (norm === 'consumivel' || norm === 'equipamento' || norm === 'ferramenta') {
    return 'item';
  }
  if (norm === 'lesao' || norm === 'trauma' || norm === 'estado') return 'condicao';
  if (norm === 'instalacao' || norm === 'base' || norm === 'castelo') return 'ala';
  if (norm === 'rumor' || norm === 'pista') return 'boato';
  return 'item';
}

function normalizeElement(raw: string | undefined): ElementType {
  if (!raw) return 'mundano';
  const norm = stripAccents(raw.trim().toLowerCase());
  if (VALID_ELEMENTS.has(norm as ElementType)) return norm as ElementType;
  return 'mundano';
}

function normalizeSize(raw: string | undefined, tipo: CardType): CardSize {
  if (!raw) return DEFAULT_SIZE_BY_TYPE[tipo];
  const norm = stripAccents(raw.trim().toLowerCase());
  if (VALID_SIZES.has(norm as CardSize)) return norm as CardSize;
  if (norm === 'mini-euro' || norm === 'minieuro') return 'mini';
  return DEFAULT_SIZE_BY_TYPE[tipo];
}

function defaultIconForType(tipo: CardType, elemento: ElementType): string {
  if (tipo === 'ritual') {
    switch (elemento) {
      case 'sangue':
        return 'droplet';
      case 'morte':
        return 'hourglass';
      case 'conhecimento':
        return 'eye';
      case 'energia':
        return 'zap';
      case 'medo':
        return 'ghost';
      default:
        return 'sparkles';
    }
  }
  switch (tipo) {
    case 'item':
      return 'flask';
    case 'condicao':
      return 'alert';
    case 'ala':
      return 'castle';
    case 'boato':
      return 'scroll';
  }
}

/**
 * Parses key-value lines inside a single ```card block.
 * Supports single-line `key: value`, quoted strings, `#` comments, and YAML block scalars (`|`, `>`).
 */
export function parseCardYamlBlock(
  blockContent: string,
  sourceOrigin?: string
): CardData | null {
  const lines = blockContent.replace(/\r\n/g, '\n').split('\n');
  const fields: Record<string, string> = {};

  let currentKey: string | null = null;
  let blockMode: '|' | '>' | null = null;
  let blockLines: string[] = [];

  const flushBlock = () => {
    if (currentKey && blockLines.length > 0) {
      fields[currentKey] =
        blockMode === '>'
          ? blockLines.map((l) => l.trim()).join(' ').trim()
          : blockLines.join('\n').trim();
    }
    currentKey = null;
    blockMode = null;
    blockLines = [];
  };

  for (const line of lines) {
    if (currentKey && blockMode) {
      if (/^\s+/.test(line) || line.trim() === '') {
        blockLines.push(line.replace(/^\s{2}/, ''));
        continue;
      }
      flushBlock();
    }

    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Indented continuation of previous key without explicit |
    if (/^\s{2,}/.test(line) && currentKey && !blockMode) {
      fields[currentKey] = `${fields[currentKey] ?? ''} ${trimmed}`.trim();
      continue;
    }

    const colonIndex = line.indexOf(':');
    if (colonIndex <= 0) continue;

    const rawKey = line.slice(0, colonIndex);
    const rawValue = line.slice(colonIndex + 1).trim();
    const key = normalizeKey(rawKey);

    if (rawValue === '|' || rawValue === '>') {
      currentKey = key;
      blockMode = rawValue;
      blockLines = [];
    } else {
      fields[key] = unquote(rawValue);
      currentKey = key;
      blockMode = null;
    }
  }

  flushBlock();

  const titulo = fields.titulo?.trim();
  if (!titulo) return null;

  const tipo = normalizeType(fields.tipo);
  const elemento = normalizeElement(fields.elemento);
  const tamanho = normalizeSize(fields.tamanho, tipo);
  const icone = fields.icone?.trim().toLowerCase() || defaultIconForType(tipo, elemento);

  let categoriaCondicao: ConditionCategory | undefined;
  if (fields.categoriaCondicao) {
    const normCat = stripAccents(fields.categoriaCondicao.toLowerCase());
    if (normCat === 'lesao' || normCat === 'trauma' || normCat === 'essencial') {
      categoriaCondicao = normCat;
    }
  }

  const relogioParsed = fields.relogio ? Number.parseInt(fields.relogio, 10) : undefined;

  const card: CardData = {
    id: fields.id?.trim() || `${tipo}-${slugify(titulo)}`,
    tipo,
    titulo,
    subtitulo: fields.subtitulo || undefined,
    elemento,
    icone,
    custo: fields.custo || undefined,
    cargas: parseCargas(fields.cargas),
    efeito: fields.efeito || fields.beneficio || '',
    flavor: fields.flavor || undefined,
    tamanho,
    circulo: fields.circulo || undefined,
    execucao: fields.execucao || undefined,
    alcance: fields.alcance || undefined,
    duracao: fields.duracao || undefined,
    dt: fields.dt || undefined,
    ativa: fields.ativa !== undefined ? parseBoolean(fields.ativa) : undefined,
    beneficio: fields.beneficio || undefined,
    preparo: fields.preparo || undefined,
    relogio:
      relogioParsed && !Number.isNaN(relogioParsed)
        ? Math.min(Math.max(relogioParsed, 1), 8)
        : undefined,
    codigo: fields.codigo || undefined,
    categoriaCondicao,
    exemplo: fields.exemplo !== undefined ? parseBoolean(fields.exemplo) : undefined,
    origem: fields.origem || sourceOrigin,
  };

  return card;
}

/**
 * Extracts all ```card ... ``` fenced code blocks from Markdown text.
 */
export function extractCardsFromMarkdown(
  markdown: string,
  sourceOrigin?: string
): CardData[] {
  const results: CardData[] = [];
  const regex = /```card[ \t]*\r?\n([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    const parsed = parseCardYamlBlock(match[1], sourceOrigin);
    if (parsed) {
      results.push(parsed);
    }
  }

  return results;
}

function escapeYamlString(value: string): string {
  if (/[:#"\n]/.test(value) || value.startsWith(' ') || value.endsWith(' ')) {
    return `"${value.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;
  }
  return value;
}

/**
 * Serializes a CardData back into an Obsidian-ready ```card markdown block.
 */
export function serializeCardToMarkdown(card: CardData): string {
  const lines: string[] = [
    '```card',
    `tipo: ${card.tipo}`,
    `titulo: ${escapeYamlString(card.titulo)}`,
  ];

  if (card.subtitulo) lines.push(`subtitulo: ${escapeYamlString(card.subtitulo)}`);
  lines.push(`elemento: ${card.elemento}`);
  lines.push(`icone: ${card.icone}`);
  if (card.custo) lines.push(`custo: ${escapeYamlString(card.custo)}`);
  if (card.cargas !== undefined) lines.push(`cargas: ${card.cargas}`);
  if (card.circulo) lines.push(`circulo: ${escapeYamlString(card.circulo)}`);
  if (card.dt) lines.push(`dt: ${escapeYamlString(card.dt)}`);
  if (card.execucao) lines.push(`execucao: ${escapeYamlString(card.execucao)}`);
  if (card.alcance) lines.push(`alcance: ${escapeYamlString(card.alcance)}`);
  if (card.duracao) lines.push(`duracao: ${escapeYamlString(card.duracao)}`);
  if (card.ativa !== undefined) lines.push(`ativa: ${card.ativa}`);
  if (card.beneficio) lines.push(`beneficio: ${escapeYamlString(card.beneficio)}`);
  if (card.preparo) lines.push(`preparo: ${escapeYamlString(card.preparo)}`);
  if (card.relogio !== undefined) lines.push(`relogio: ${card.relogio}`);
  if (card.codigo) lines.push(`codigo: ${escapeYamlString(card.codigo)}`);
  if (card.efeito) lines.push(`efeito: ${escapeYamlString(card.efeito)}`);
  if (card.flavor) lines.push(`flavor: ${escapeYamlString(card.flavor)}`);
  lines.push(`tamanho: ${card.tamanho}`);
  lines.push('```');

  return lines.join('\n');
}
