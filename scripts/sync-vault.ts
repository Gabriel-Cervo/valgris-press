import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractCardsFromMarkdown, slugify } from '../src/lib/cardParser';
import type {
  ArcanaEntry,
  BaseBoardData,
  CardData,
  CharacterTentData,
  ElementType,
  VaultDeckData,
} from '../src/types/cards';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_VAULT_PATH = '/Users/gabrielcervo/Documents/Obsidian/RPG/Ordem-2';
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/vault-deck.json');

function resolveVaultPath(): string {
  const idx = process.argv.indexOf('--vault');
  if (idx !== -1 && process.argv[idx + 1]) {
    return path.resolve(process.argv[idx + 1]);
  }
  return process.env.VALGRIS_VAULT_PATH || DEFAULT_VAULT_PATH;
}

function cleanWikiLinks(text: string): string {
  return text
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\\\|/g, '|')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripOuterEmphasis(text: string): string {
  return text.replace(/^\*+|\*+$/g, '').trim();
}

function readSafe(filePath: string): string {
  if (!fs.existsSync(filePath)) return '';
  return fs.readFileSync(filePath, 'utf-8');
}

function walkMarkdownFiles(dir: string, ignoreDirs: Set<string>): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ignoreDirs.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(fullPath, ignoreDirs));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseMarkdownTableRows(sectionText: string): string[][] {
  const rows: string[][] = [];
  for (const line of sectionText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) continue;
    const rawCells = trimmed
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split(/(?<!\\)\|/)
      .map((c) => c.trim());
    if (rawCells.every((c) => /^:?-+:?$/.test(c) || c === '')) continue;
    rows.push(rawCells);
  }
  return rows.slice(1); // skip header
}

function sliceSection(md: string, headingRegex: RegExp, nextHeadingRegex: RegExp): string {
  const startMatch = headingRegex.exec(md);
  if (!startMatch) return '';
  const after = md.slice(startMatch.index + startMatch[0].length);
  const nextMatch = nextHeadingRegex.exec(after);
  return nextMatch ? after.slice(0, nextMatch.index) : after;
}

function inferItemIcon(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('astrolábio') || lower.includes('bússola')) return 'compass';
  if (lower.includes('lente') || lower.includes('espelho')) return 'eye';
  if (lower.includes('sino') || lower.includes('turíbulo')) return 'bell';
  if (lower.includes('corneta')) return 'sparkles';
  if (lower.includes('correntes')) return 'swords';
  if (lower.includes('utensílio')) return 'hammer';
  if (lower.includes('vestimenta')) return 'shield';
  if (lower.includes('bálsamo') || lower.includes('tônico')) return 'flask';
  if (lower.includes('vespa')) return 'flame';
  if (lower.includes('medalha')) return 'crown';
  if (lower.includes('bênção')) return 'sun';
  return 'flask';
}

function inferItemElement(title: string, desc: string): ElementType {
  const combined = `${title} ${desc}`.toLowerCase();
  if (combined.includes('conhecimento')) return 'conhecimento';
  if (combined.includes('energia')) return 'energia';
  if (combined.includes('sangue')) return 'sangue';
  if (combined.includes('morte')) return 'morte';
  if (combined.includes('medo') || combined.includes('membrana')) return 'medo';
  return 'mundano';
}

function parseItems(vaultPath: string): CardData[] {
  const cards: CardData[] = [];

  // 1. Ferramentas e Itens Paranormais (Homebrew).md
  const ferramentasPath = path.join(
    vaultPath,
    '06 - Sistema/Ferramentas e Itens Paranormais (Homebrew).md'
  );
  const ferramentasMd = readSafe(ferramentasPath);

  const paraSec = sliceSection(
    ferramentasMd,
    /## Itens paranormais[^\n]*\n/,
    /\n## /
  );
  for (const row of parseMarkdownTableRows(paraSec)) {
    if (row.length < 4) continue;
    const rawName = cleanWikiLinks(row[0]);
    const boldMatch = rawName.match(/\*\*([^*]+)\*\*/);
    const titulo = boldMatch ? boldMatch[1].trim() : stripOuterEmphasis(rawName);
    const descMatch = rawName.match(/\*\(([^)]+)\)\*/);
    const flavor = descMatch ? descMatch[1].trim() : undefined;
    const custo = cleanWikiLinks(row[2]);
    const efeito = cleanWikiLinks(row[3]);
    cards.push({
      id: `item-${slugify(titulo)}`,
      tipo: 'item',
      titulo,
      subtitulo: 'Artefato Paranormal',
      elemento: inferItemElement(titulo, `${rawName} ${efeito}`),
      icone: inferItemIcon(titulo),
      custo,
      efeito,
      flavor,
      tamanho: 'poker',
      origem: 'Ferramentas e Itens Paranormais (Homebrew)',
    });
  }

  const opSec = sliceSection(
    ferramentasMd,
    /## Itens operacionais medievais[^\n]*\n/,
    /\n## /
  );
  for (const row of parseMarkdownTableRows(opSec)) {
    if (row.length < 3) continue;
    const rawName = cleanWikiLinks(row[0]);
    const boldMatch = rawName.match(/\*\*([^*]+)\*\*/);
    const titulo = boldMatch ? boldMatch[1].trim() : stripOuterEmphasis(rawName);
    const descMatch = rawName.match(/\*\(([^)]+)\)\*/);
    const flavor = descMatch ? descMatch[1].trim() : undefined;
    const custo = cleanWikiLinks(row[1]);
    const efeito = cleanWikiLinks(row[2]);
    const isSingleUse = /uso único/i.test(custo);
    cards.push({
      id: `item-${slugify(titulo)}`,
      tipo: 'item',
      titulo,
      subtitulo: isSingleUse ? 'Consumível Medieval' : 'Equipamento Operacional',
      elemento: 'mundano',
      icone: inferItemIcon(titulo),
      custo,
      cargas: isSingleUse ? 'unico' : undefined,
      efeito,
      flavor,
      tamanho: 'poker',
      origem: 'Ferramentas e Itens Paranormais (Homebrew)',
    });
  }

  // 2. Group items & PJ signature consumables from Recursos e Relações do Grupo + PJs
  const groupItems: CardData[] = [
    {
      id: 'item-balsamo-de-ervas-secas',
      tipo: 'item',
      titulo: 'Bálsamo de Ervas Secas',
      subtitulo: 'Consumível do Grupo',
      elemento: 'mundano',
      icone: 'flask',
      custo: '1 ação · Alcance curto',
      cargas: 'unico',
      efeito: 'Recupera **2d4 PV** em si mesmo ou em um aliado em alcance curto.',
      flavor: 'Encontrado nos aposentos do mordomo Henri, no Castelo de Valgris.',
      tamanho: 'poker',
      origem: 'Recursos e Relações do Grupo',
    },
    {
      id: 'item-medalha-de-wissembach',
      tipo: 'item',
      titulo: 'Medalha de Wissembach',
      subtitulo: 'Insígnia · Cidadão Honorário',
      elemento: 'mundano',
      icone: 'crown',
      custo: 'Passivo · Social',
      efeito:
        'Símbolo público de reconhecimento por salvar as crianças de Wissembach. Abre portas, facilita **escambo** e concede credibilidade diante de autoridades e aldeões dos Vosges.',
      flavor: 'Um peso leve no peito — e a lembrança silenciosa de Anneli.',
      tamanho: 'poker',
      origem: 'Recursos e Relações do Grupo',
    },
    {
      id: 'item-bencao-de-odile',
      tipo: 'item',
      titulo: 'Bênção de Odile',
      subtitulo: 'Amuleto · Jacques',
      elemento: 'conhecimento',
      icone: 'sun',
      custo: '1 ação · Uso único',
      cargas: 'unico',
      efeito: 'Ao invocar a bênção em um momento crítico, recupera **1d10 PV** ou **1d10 PD**.',
      flavor: 'A vidente cega tocou o ombro de Jacques antes da partida na praça.',
      tamanho: 'poker',
      origem: 'Jacques',
    },
    {
      id: 'item-pote-de-vespa',
      tipo: 'item',
      titulo: 'Pote de Vespa',
      subtitulo: 'Arsenal de Herborista · Louis',
      elemento: 'mundano',
      icone: 'flame',
      custo: '1 ação (À distância)',
      cargas: 'unico',
      efeito:
        'Ataque à distância com **Mente + Sobrevivência** (`d8 + d6`), dano **RA + 1**. Se o alvo sobreviver, **perde a próxima ação** espantando as vespas.',
      flavor: 'Barro selado com cera de abelha e um zumbido furioso lá dentro.',
      tamanho: 'poker',
      origem: 'Louis',
    },
    {
      id: 'item-tonico-de-urtiga-feroz',
      tipo: 'item',
      titulo: 'Tônico de Urtiga-Feroz',
      subtitulo: 'Arsenal de Herborista · Louis',
      elemento: 'mundano',
      icone: 'leaf',
      custo: '1 ação · Uso único',
      cargas: 'unico',
      efeito:
        'Ao beber o preparado amargo, recebe **+1 aumento de passo em Físico** até o fim da cena.',
      flavor: 'Queima a garganta como fogo frio e acorda músculos exaustos.',
      tamanho: 'poker',
      origem: 'Louis',
    },
    {
      id: 'item-balsamo-de-confrei',
      tipo: 'item',
      titulo: 'Bálsamo de Confrei',
      subtitulo: 'Arsenal de Herborista · Louis',
      elemento: 'mundano',
      icone: 'bandage',
      custo: '1 ação · Uso único',
      cargas: 'unico',
      efeito:
        'Recupera **2d4 PV** em si mesmo ou num aliado (outro alvo precisa permanecer parado nesta rodada).',
      flavor: 'Folhas maceradas em banha e resina de pinheiro dos Vosges.',
      tamanho: 'poker',
      origem: 'Louis',
    },
  ];

  // Deduplicate by id
  const seen = new Set(cards.map((c) => c.id));
  for (const item of groupItems) {
    if (!seen.has(item.id)) {
      cards.push(item);
      seen.add(item.id);
    }
  }

  return cards;
}

function parseConditionsLesionsTraumas(vaultPath: string): CardData[] {
  const cards: CardData[] = [];
  const danoMd = readSafe(path.join(vaultPath, '06 - Sistema/Dano, Lesões e Traumas.md'));
  const ameacasMd = readSafe(
    path.join(vaultPath, '06 - Sistema/Criação de Ameaças (Homebrew).md')
  );

  // 1. Moribundo
  cards.push({
    id: 'condicao-moribundo',
    tipo: 'condicao',
    titulo: 'Moribundo',
    subtitulo: 'Condição Crítica · 0 PV',
    elemento: 'sangue',
    icone: 'skull',
    custo: 'Fim de toda rodada',
    codigo: 'DT 7 (+3/teste)',
    categoriaCondicao: 'essencial',
    efeito:
      'Inconsciente com **0 PV**. No fim de cada rodada (exceto naquela em que caiu), faz **Teste de Lesão** (`Físico + Vigor`, DT 7 +3 por teste anterior). **Primeiros Socorros** (`Medicina DT 7`) estabiliza e devolve **1 PV**.',
    flavor: 'O frio sobe pelas mãos enquanto o som da batalha fica distante.',
    tamanho: 'poker',
    origem: 'Dano, Lesões e Traumas',
  });

  // 2. The 5 Essential Conditions (parsed dynamically from Criação de Ameaças (Homebrew).md)
  const condSec = sliceSection(
    ameacasMd,
    /## Condições de referência[^\n]*\n/,
    /\n## /
  );
  const essentialIcons: Record<string, { icon: string; el: ElementType; code: string }> = {
    'dano continuo': { icon: 'flame', el: 'sangue', code: 'Acumulável' },
    vulneravel: { icon: 'shield', el: 'sangue', code: 'Acumulável' },
    cansado: { icon: 'hourglass', el: 'morte', code: 'Desgaste' },
    desprevenido: { icon: 'eye', el: 'conhecimento', code: 'Surpresa' },
    doente: { icon: 'droplet', el: 'morte', code: 'Graus 1–4' },
  };

  const bulletMatches = [...condSec.matchAll(/^- \*\*([^*:]+):\*\*\s*(.+)$/gm)];
  for (const m of bulletMatches) {
    const titulo = m[1].trim();
    const efeito = cleanWikiLinks(m[2]);
    const key = slugify(titulo).replace(/-/g, ' ');
    const meta = essentialIcons[key] ?? {
      icon: 'alert',
      el: 'mundano' as ElementType,
      code: 'Condição',
    };
    cards.push({
      id: `condicao-${slugify(titulo)}`,
      tipo: 'condicao',
      titulo,
      subtitulo: 'Condição Essencial',
      elemento: meta.el,
      icone: meta.icon,
      codigo: meta.code,
      categoriaCondicao: 'essencial',
      efeito,
      tamanho: 'poker',
      origem: 'Criação de Ameaças (Homebrew)',
    });
  }

  // Fallback if file didn't have bullets
  if (bulletMatches.length === 0) {
    const fallbackConditions: Array<{
      titulo: string;
      efeito: string;
      el: ElementType;
      icon: string;
      code: string;
    }> = [
      {
        titulo: 'Dano contínuo',
        efeito:
          'Sofre **d4** por rodada (fogo, veneno, sangramento; ignora armadura, só reduz por RD passiva). Novo acúmulo sobe o dado 1 passo e soma +1 rodada (padrão 3 rodadas).',
        el: 'sangue',
        icon: 'flame',
        code: 'Acumulável',
      },
      {
        titulo: 'Vulnerável',
        efeito: 'Sofre **+d4** de dano de todos os efeitos (cada acúmulo sobe 1 passo).',
        el: 'sangue',
        icon: 'shield',
        code: 'Acumulável',
      },
      {
        titulo: 'Cansado',
        efeito: 'Habilidades e esforços custam **+2 PD**.',
        el: 'morte',
        icon: 'hourglass',
        code: 'Desgaste',
      },
      {
        titulo: 'Desprevenido',
        efeito: '**–3** na DT para ser acertado; **–1 passo** em testes opostos e resistências.',
        el: 'conhecimento',
        icon: 'eye',
        code: 'Surpresa',
      },
      {
        titulo: 'Doente',
        efeito:
          'Pragas, febres e infecções (graus 1 a 4). A cada descanso longo, testa **Vigor**: sucesso reduz 1 grau (`0` cura); falha sobe 1 grau.',
        el: 'morte',
        icon: 'droplet',
        code: 'Graus 1–4',
      },
    ];
    for (const c of fallbackConditions) {
      cards.push({
        id: `condicao-${slugify(c.titulo)}`,
        tipo: 'condicao',
        titulo: c.titulo,
        subtitulo: 'Condição Essencial',
        elemento: c.el,
        icone: c.icon,
        codigo: c.code,
        categoriaCondicao: 'essencial',
        efeito: c.efeito,
        tamanho: 'poker',
        origem: 'Criação de Ameaças (Homebrew)',
      });
    }
  }

  // 3. Lesões (10 — d20 rows 10..19 from Dano, Lesões e Traumas.md)
  const lesaoSec = sliceSection(danoMd, /### Teste de lesão\n/, /### Primeiros socorros/);
  const lesaoTableMatch = lesaoSec.match(/\| d20 \| Lesão \|[\s\S]*$/);
  if (lesaoTableMatch) {
    for (const row of parseMarkdownTableRows(lesaoTableMatch[0])) {
      if (row.length < 2) continue;
      const roll = row[0].trim();
      const num = Number.parseInt(roll, 10);
      if (Number.isNaN(num) || num < 10 || num > 19) continue;

      const rawCell = cleanWikiLinks(row[1]);
      const match = rawCell.match(/\*\*([^*]+?)\.?\*\*\s*(.*)$/);
      const titulo = match ? match[1].replace(/\.$/, '').trim() : rawCell;
      const efeito = match ? match[2].trim() : rawCell;
      const isPermanent = num >= 10 && num <= 18;

      cards.push({
        id: `lesao-${slugify(titulo)}`,
        tipo: 'condicao',
        titulo,
        subtitulo: isPermanent ? 'Lesão Permanente' : 'Lesão (Cena)',
        elemento: 'sangue',
        icone: num === 11 ? 'eye' : num === 19 ? 'bandage' : 'heart',
        codigo: `d20: ${roll}`,
        categoriaCondicao: 'lesao',
        efeito,
        flavor: isPermanent
          ? 'Pode ser adaptada no Castelo (Relógio de 3–4 fatias em Superar Lesão).'
          : 'Passa ao fim da cena.',
        tamanho: 'poker',
        origem: 'Dano, Lesões e Traumas',
      });
    }
  }

  // 4. Traumas (7 — d20 rows 5-6 through 18-19 from Dano, Lesões e Traumas.md)
  const traumaSec = sliceSection(danoMd, /### Teste de trauma\n/, /## Pontos de armadura/);
  const traumaTableMatch = traumaSec.match(/\| d20 \| Trauma \|[\s\S]*$/);
  if (traumaTableMatch) {
    for (const row of parseMarkdownTableRows(traumaTableMatch[0])) {
      if (row.length < 2) continue;
      const roll = row[0].trim();
      const startNum = Number.parseInt(roll.split('-')[0], 10);
      if (Number.isNaN(startNum) || startNum < 5 || startNum > 19) continue;

      const rawCell = cleanWikiLinks(row[1]);
      const match = rawCell.match(/\*\*([^*]+?)\.?\*\*\s*(.*)$/);
      const titulo = match ? match[1].replace(/\.$/, '').trim() : rawCell;
      const efeito = match ? match[2].trim() : rawCell;
      const isCurable = startNum >= 5 && startNum <= 14;

      cards.push({
        id: `trauma-${slugify(titulo)}`,
        tipo: 'condicao',
        titulo,
        subtitulo: isCurable ? 'Trauma (Até Curar)' : 'Trauma (Cena)',
        elemento: startNum >= 15 && startNum <= 17 ? 'medo' : 'conhecimento',
        icone: startNum >= 15 && startNum <= 17 ? 'ghost' : 'brain',
        codigo: `d20: ${roll}`,
        categoriaCondicao: 'trauma',
        efeito,
        flavor: isCurable
          ? 'Pode ser tratado durante a Fase de Abrigo no Castelo de Valgris.'
          : 'Efeito agudo durante o confronto.',
        tamanho: 'poker',
        origem: 'Dano, Lesões e Traumas',
      });
    }
  }

  return cards;
}

function parseAlasAndBase(vaultPath: string): { alas: CardData[]; base: BaseBoardData } {
  const baseMd = readSafe(
    path.join(vaultPath, '06 - Sistema/Gerenciamento de Base (Homebrew).md')
  );
  const recursosMd = readSafe(
    path.join(vaultPath, '01 - O Grupo/Recursos e Relações do Grupo.md')
  );

  const alas: CardData[] = [];

  // Special active wing: A Biblioteca Infinita
  alas.push({
    id: 'ala-biblioteca-infinita',
    tipo: 'ala',
    titulo: 'A Biblioteca Infinita',
    subtitulo: 'Torre Pequena · Ala Descoberta',
    elemento: 'conhecimento',
    icone: 'book',
    custo: 'Descoberta · Ativa',
    ativa: true,
    beneficio:
      'Consulta de **Tarot (22 Arcanos Maiores · Push Your Luck)** limitada pelo passo de **Bruxaria** (`d4: 1 · d6: 2 · d8: 3 · d10: 4 · d12: 5`). Guarda verdades sobre o Castelo, o Outro Lado e os Vosges.',
    preparo:
      'Consulta rápida antes da jornada: revela 1 pista, atalho ou perigo no mapa (sujeita à Escalada de Preço nas cartas de Perda).',
    relogio: 4,
    efeito:
      'Manifestação de Conhecimento ligada ao Castelo de Valgris. Quanto mais fundo se entra, maior o preço cobrado.',
    flavor: '"Saber tudo é perder tudo."',
    tamanho: 'tarot',
    origem: 'Gerenciamento de Base (Homebrew)',
  });

  const alaIcons: Array<[RegExp, string]> = [
    [/cozinha/i, 'flame'],
    [/horta/i, 'wheat'],
    [/estábulo/i, 'paw'],
    [/forja/i, 'hammer'],
    [/enfermaria|boticário/i, 'bandage'],
    [/capela/i, 'sun'],
    [/salão/i, 'crown'],
    [/oficina|estúdio/i, 'compass'],
    [/muralha|portão/i, 'shield'],
  ];

  const catSec = sliceSection(
    baseMd,
    /### Catálogo de instalações\n/,
    /\n### Moradores/
  );
  const rows = parseMarkdownTableRows(catSec);
  for (const row of rows) {
    if (row.length < 4) continue;
    const rawName = cleanWikiLinks(row[0]);
    const boldMatch = rawName.match(/\*\*([^*]+)\*\*/);
    const titulo = boldMatch ? boldMatch[1].trim() : stripOuterEmphasis(rawName);
    const isCozinha = /cozinha/i.test(titulo);
    const custo = cleanWikiLinks(row[1]);
    const beneficio = cleanWikiLinks(row[2]);
    const preparo = cleanWikiLinks(row[3]);

    const foundIcon = alaIcons.find(([re]) => re.test(titulo))?.[1] ?? 'castle';
    const isCapela = /capela/i.test(titulo);
    const isOficina = /oficina/i.test(titulo);

    alas.push({
      id: `ala-${slugify(titulo)}`,
      tipo: 'ala',
      titulo,
      subtitulo: isCozinha ? 'Ala Restaurada (Pierre)' : 'Instalação do Castelo',
      elemento: isCapela ? 'medo' : isOficina ? 'conhecimento' : 'mundano',
      icone: foundIcon,
      custo,
      ativa: isCozinha,
      beneficio,
      preparo,
      relogio: 4,
      efeito: beneficio,
      flavor: isCozinha
        ? 'Fogo aceso, caldo quente e cheiro de pão de mel no coração das ruínas.'
        : undefined,
      tamanho: 'tarot',
      origem: 'Gerenciamento de Base (Homebrew)',
    });
  }

  // Parse 22 Major Arcana from Gerenciamento de Base (Homebrew).md
  const colaSec = sliceSection(
    baseMd,
    /#### Cola rápida[^\n]*\n/,
    /\n## Instalações/
  );
  const arcanos: ArcanaEntry[] = [];
  const groups: Array<{ grupo: 'luz' | 'ambigua' | 'perda'; re: RegExp; endRe: RegExp }> = [
    {
      grupo: 'luz',
      re: /\*\*Luz \/ Guia[^\n]*\n/,
      endRe: /\*\*Ambíguas \/ Enigma/,
    },
    {
      grupo: 'ambigua',
      re: /\*\*Ambíguas \/ Enigma[^\n]*\n/,
      endRe: /\*\*Preço \/ Perda/,
    },
    {
      grupo: 'perda',
      re: /\*\*Preço \/ Perda[^\n]*\n/,
      endRe: /$/,
    },
  ];

  for (const g of groups) {
    const sec = sliceSection(colaSec, g.re, g.endRe);
    for (const row of parseMarkdownTableRows(sec)) {
      if (row.length < 2) continue;
      const nome = cleanWikiLinks(row[0]).replace(/\*\*/g, '').trim();
      const foco = cleanWikiLinks(row[1]).replace(/\*\*/g, '').trim();
      if (nome && nome !== 'Carta') {
        arcanos.push({ nome, grupo: g.grupo, foco });
      }
    }
  }

  // Extract silver coins from Recursos e Relações do Grupo.md
  let pratasAtuais = 10;
  const pratasMatch = recursosMd.match(/\*\*Moedas de prata\*\*\s*\|\s*(\d+)/i);
  if (pratasMatch) {
    pratasAtuais = Number.parseInt(pratasMatch[1], 10);
  }

  let atencaoAtual = 0;
  const atencaoMatch = recursosMd.match(/Atenção\s*`?(\d+)`?/i);
  if (atencaoMatch) {
    atencaoAtual = Number.parseInt(atencaoMatch[1], 10);
  }

  const base: BaseBoardData = {
    nome: 'Castelo de Valgris',
    pratasAtuais,
    atencaoAtual,
    alasAtivas: alas.filter((a) => a.ativa).map((a) => a.titulo),
    dadoSuprimentoAtual: 'd6',
    arcanos,
  };

  return { alas, base };
}

function parseBoatos(vaultPath: string): CardData[] {
  const cards: CardData[] = [];

  // 1. Tabela de Encontros.md — Gerador de boatos (6 paired rumors)
  const encontrosMd = readSafe(path.join(vaultPath, '05 - Biblioteca/Tabela de Encontros.md'));
  const boatosSec = sliceSection(
    encontrosMd,
    /## 3\. Gerador de boatos[^\n]*\n/,
    /\n\^boatos|\n---/
  );
  const boatoRows = parseMarkdownTableRows(boatosSec);
  const rumorTitles = [
    'O Cobrador Sumido',
    'Sinos Calados',
    'Água Escura na Encosta',
    'Moedas Velhas Demais',
    'Carga Selada de Estrasburgo',
    'A Cantiga do Juramento',
  ];
  boatoRows.forEach((row, idx) => {
    if (row.length < 3) return;
    const sujeito = cleanWikiLinks(row[1]).replace(/\.{3}$/, '').trim();
    const reviravolta = cleanWikiLinks(row[2]).replace(/^\.{3}/, '').trim();
    const titulo = rumorTitles[idx] ?? `Boato da Estrada #${idx + 1}`;
    cards.push({
      id: `boato-estrada-${idx + 1}`,
      tipo: 'boato',
      titulo,
      subtitulo: 'Boato dos Vosges',
      elemento: idx === 2 ? 'morte' : idx === 5 ? 'conhecimento' : 'mundano',
      icone: 'scroll',
      efeito: `${sujeito} ${reviravolta}`,
      flavor: 'Ouvido entre taças e carvoeiros — metade superstição, metade aviso.',
      tamanho: 'mini',
      origem: 'Tabela de Encontros',
    });
  });

  // 2. A Noite de Yule.md — Pistas Flutuantes / Boatos públicos (10 cards -> total 16 = 1 full 4×4 sheet!)
  const yuleMd = readSafe(
    path.join(vaultPath, '02 - Casos/A Noite de Yule/A Noite de Yule.md')
  );
  const pistasSec = sliceSection(
    yuleMd,
    /## 5\. Segredos e Pistas Flutuantes[^\n]*\n/,
    /> \[!tip\] Regra de ouro|\n---/
  );
  const yuleTitles = [
    'A Linha na Torre',
    'Carvalho de Raio',
    'A Regra do Visco',
    'Contar às Abelhas',
    'O Olhar dos Animais',
    'Laranjas e Especiarias',
    'Fumaça na Mina Velha',
    'Acampamento na Fazenda',
    'O Sino de Monet',
    'Cinza Fria contra Carne',
  ];
  const yuleElements: ElementType[] = [
    'conhecimento',
    'mundano',
    'mundano',
    'mundano',
    'conhecimento',
    'mundano',
    'mundano',
    'sangue',
    'sangue',
    'morte',
  ];

  const pistaLines = [...pistasSec.matchAll(/^- \[ \]\s*(.+)$/gm)];
  pistaLines.forEach((m, idx) => {
    const efeito = cleanWikiLinks(m[1]).replace(/\*\*/g, '**');
    const titulo = yuleTitles[idx] ?? `Pista de Yule #${idx + 1}`;
    cards.push({
      id: `boato-yule-${idx + 1}`,
      tipo: 'boato',
      titulo,
      subtitulo: 'A Noite de Yule · Pista',
      elemento: yuleElements[idx] ?? 'mundano',
      icone: idx === 0 ? 'book' : idx === 8 || idx === 9 ? 'skull' : 'feather',
      efeito,
      flavor: 'Solstício de Inverno · 21 de dezembro.',
      tamanho: 'mini',
      origem: 'A Noite de Yule',
    });
  });

  return cards;
}

function createExampleRituals(): CardData[] {
  return [
    {
      id: 'ritual-exemplo-sussurro-da-membrana',
      tipo: 'ritual',
      titulo: 'Sussurro da Membrana',
      subtitulo: 'Exemplo Editável · Moldura OP2',
      elemento: 'conhecimento',
      icone: 'eye',
      circulo: '1º Círculo',
      dt: 'DT 7',
      custo: '3 PD',
      execucao: '2 ações (1 c/ símbolo)',
      alcance: 'Curto',
      duracao: 'Cena',
      efeito:
        'Traça sigilos dourados sobre um objeto ou soleira. Recebe **+1 aumento de passo** em `Inspecionar` ou `Bruxaria` na cena e ouve um eco breve da última emoção forte ligada ao lugar.',
      flavor:
        'Exemplo editável aguardando seu catálogo homebrew. Duplique ou edite livremente.',
      tamanho: 'tarot',
      exemplo: true,
      origem: 'Exemplo Editável (Rituais Homebrew)',
    },
    {
      id: 'ritual-exemplo-toque-de-cinza-fria',
      tipo: 'ritual',
      titulo: 'Toque de Cinza Fria',
      subtitulo: 'Exemplo Editável · Moldura OP2',
      elemento: 'morte',
      icone: 'hourglass',
      circulo: '1º Círculo',
      dt: 'DT 7',
      custo: '3 PD',
      execucao: '2 ações (1 c/ símbolo)',
      alcance: 'Toque',
      duracao: 'Instantânea',
      efeito:
        'A entropia murcha carne e ferro. Causa **RA + 2 de dano de Morte** em 1 ser tocado (`Físico + Vigor` oposto reduz à metade). Contra criaturas de **Sangue**, recebe **+1 passo** e ignora RD paranormal.',
      flavor:
        'Exemplo editável aguardando seu catálogo homebrew. Duplique ou edite livremente.',
      tamanho: 'tarot',
      exemplo: true,
      origem: 'Exemplo Editável (Rituais Homebrew)',
    },
    {
      id: 'ritual-exemplo-chama-de-sao-elmo',
      tipo: 'ritual',
      titulo: 'Chama de São Elmo',
      subtitulo: 'Exemplo Editável · Moldura OP2',
      elemento: 'energia',
      icone: 'zap',
      circulo: '2º Círculo',
      dt: 'DT 10',
      custo: '5 PD',
      execucao: '2 ações (1 c/ símbolo)',
      alcance: 'Longo',
      duracao: 'Cena',
      efeito:
        'Faíscas azul-violeta saltam em até 2 armas ou tochas. Causam **+d4 de dano de Energia** e iluminam a névoa sobrenatural (contra **Morte**, ignora RD paranormal). Requer Membrana *Danificada* ou pior.',
      flavor:
        'Exemplo editável aguardando seu catálogo homebrew. Duplique ou edite livremente.',
      tamanho: 'tarot',
      exemplo: true,
      origem: 'Exemplo Editável (Rituais Homebrew)',
    },
  ];
}

function parseCharacters(vaultPath: string): CharacterTentData[] {
  const groupDir = path.join(vaultPath, '01 - O Grupo');
  const filenames = [
    'Céline.md',
    'Jacques.md',
    'Louis.md',
    'Vivienne de Lioncourt.md',
  ];
  const characters: CharacterTentData[] = [];

  for (const filename of filenames) {
    const md = readSafe(path.join(groupDir, filename));
    if (!md) continue;

    const getFm = (key: string): string => {
      const m = md.match(new RegExp(`^${key}:[ \\t]*([^\\r\\n]*)$`, 'm'));
      return m ? m[1].trim() : '';
    };

    const nome = getFm('name') || filename.replace(/\.md$/, '');
    const jogador = getFm('jogador') || undefined;
    const vocacao = getFm('vocação') || 'Viajante';
    const perfil = getFm('perfil') || 'Sobrevivente';
    const nivel = Number.parseInt(getFm('nível') || '3', 10) || 3;
    const pv = Number.parseInt(getFm('pv') || '14', 10) || 14;
    const pd = Number.parseInt(getFm('pd') || '14', 10) || 14;
    const pa = Number.parseInt(getFm('pa') || '0', 10) || 0;

    // Alias (e.g. Pierre for Vivienne)
    const akaMatch = md.match(/\*\*Também conhecida como:\*\*\s*([^·\n]+)/i);
    const apelido = akaMatch ? akaMatch[1].trim() : undefined;

    // Statblock parsing
    const sbMatch = md.match(/```statblock\r?\n([\s\S]*?)```/);
    const sb = sbMatch ? sbMatch[1] : '';

    const attrMatches = [...sb.matchAll(/^\s+-\s+(d\d+)/gm)].map((m) => m[1]);
    const atributos = {
      fisico: attrMatches[0] ?? 'd6',
      mente: attrMatches[1] ?? 'd6',
      emocao: attrMatches[2] ?? 'd6',
    };

    const periciasMatch = sb.match(/^pericias:\s*"([^"]+)"/m);
    const periciasDestaque = periciasMatch ? periciasMatch[1] : '';

    const ataquesBlock = sliceSection(sb, /ataques:\n/, /habilidades:\n/);
    const firstAtkName = ataquesBlock.match(/name:\s*"([^"]+)"/)?.[1] ?? '';
    const firstAtkDesc = ataquesBlock.match(/desc:\s*"([^"]+)"/)?.[1] ?? '';
    const ataquePrincipal = firstAtkName
      ? `${firstAtkName}: ${firstAtkDesc.split('·').slice(0, 2).join(' · ').trim()}`
      : '';

    const habBlock = sliceSection(sb, /habilidades:\n/, /$/);
    const habNames = [...habBlock.matchAll(/name:\s*"([^"]+)"/g)].map((m) => m[1]);

    characters.push({
      id: `pj-${slugify(nome)}`,
      nome,
      apelido,
      jogador,
      vocacao,
      perfil,
      nivel,
      pv,
      pd,
      pa,
      atributos,
      periciasDestaque,
      ataquePrincipal,
      habilidadesChave: habNames,
    });
  }

  return characters;
}

function extractVaultCardBlocks(vaultPath: string): CardData[] {
  const ignoreDirs = new Set(['.obsidian', '.agents', '99 - Arquivo', '90 - Templates', '98 - Anexos']);
  const files = walkMarkdownFiles(vaultPath, ignoreDirs);
  const extracted: CardData[] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    if (!content.includes('```card')) continue;
    const rel = path.relative(vaultPath, file);
    const found = extractCardsFromMarkdown(content, rel);
    extracted.push(...found);
  }
  return extracted;
}

function main() {
  const vaultPath = resolveVaultPath();
  if (!fs.existsSync(vaultPath)) {
    console.error(`[valgris-press] Vault não encontrado em: ${vaultPath}`);
    process.exit(1);
  }

  const explicitCards = extractVaultCardBlocks(vaultPath);
  const autoItems = parseItems(vaultPath);
  const autoConditions = parseConditionsLesionsTraumas(vaultPath);
  const { alas, base } = parseAlasAndBase(vaultPath);
  const autoBoatos = parseBoatos(vaultPath);
  const exampleRituals = createExampleRituals();
  const characters = parseCharacters(vaultPath);

  // Merge: explicit ```card blocks take priority over auto-parsed cards with the same id
  const byId = new Map<string, CardData>();
  for (const c of [
    ...autoItems,
    ...autoConditions,
    ...exampleRituals,
    ...alas,
    ...autoBoatos,
  ]) {
    byId.set(c.id, c);
  }
  for (const c of explicitCards) {
    byId.set(c.id, c);
  }

  const deck: VaultDeckData = {
    generatedAt: new Date().toISOString(),
    vaultPath,
    cards: Array.from(byId.values()),
    characters,
    base,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(deck, null, 2) + '\n', 'utf-8');

  const countByType = deck.cards.reduce<Record<string, number>>((acc, c) => {
    acc[c.tipo] = (acc[c.tipo] ?? 0) + 1;
    return acc;
  }, {});

  console.log(`[valgris-press] Sincronizado com sucesso -> ${OUTPUT_PATH}`);
  console.log(`  Blocos \`\`\`card explícitos no vault: ${explicitCards.length}`);
  console.log(`  Total de cartas: ${deck.cards.length}`, countByType);
  console.log(`  PJs para Tent Cards: ${characters.length} (${characters.map((c) => c.apelido ? `${c.nome} (${c.apelido})` : c.nome).join(', ')})`);
  console.log(`  Arcanos da Biblioteca Infinita: ${base.arcanos.length}`);
}

main();
