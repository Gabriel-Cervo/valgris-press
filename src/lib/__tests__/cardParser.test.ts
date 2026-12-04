import { describe, expect, it } from 'vitest';
import {
  extractCardsFromMarkdown,
  parseCardYamlBlock,
  serializeCardToMarkdown,
} from '../cardParser';

describe('cardParser (```card blocks)', () => {
  it('parses multiple ```card blocks from Markdown with all standard fields', () => {
    const md = `
# Notas de sessão

\`\`\`card
tipo: item
titulo: Bálsamo de Confrei
subtitulo: Consumível · Herborista
elemento: mundano
icone: bandage
custo: "1 ação · Alcance curto"
cargas: unico
efeito: Recupera **2d4 PV** em si mesmo ou em um aliado.
flavor: "Folhas maceradas em resina dos Vosges."
tamanho: poker
\`\`\`

Texto comum no meio da nota que deve ser ignorado.

\`\`\`card
# Comentário ignorado
tipo: ritual
título: Ecos da Torre
elemento: Conhecimento
círculo: 1º Círculo
dt: DT 7
custo: 3 PD
execução: 2 ações (1 c/ símbolo)
alcance: Curto
duração: Cena
efeito: |
  Revela a última palavra dita com medo no cômodo.
  Concede **+1 passo** em \`Inspecionar\`.
\`\`\`
`;

    const cards = extractCardsFromMarkdown(md, 'Nota Teste.md');
    expect(cards).toHaveLength(2);

    expect(cards[0]).toMatchObject({
      tipo: 'item',
      titulo: 'Bálsamo de Confrei',
      subtitulo: 'Consumível · Herborista',
      elemento: 'mundano',
      icone: 'bandage',
      custo: '1 ação · Alcance curto',
      cargas: 'unico',
      tamanho: 'poker',
      origem: 'Nota Teste.md',
    });

    expect(cards[1]).toMatchObject({
      tipo: 'ritual',
      titulo: 'Ecos da Torre',
      elemento: 'conhecimento',
      circulo: '1º Círculo',
      dt: 'DT 7',
      custo: '3 PD',
      execucao: '2 ações (1 c/ símbolo)',
      alcance: 'Curto',
      duracao: 'Cena',
      tamanho: 'tarot', // default size for ritual
    });
    expect(cards[1].efeito).toContain('Revela a última palavra');
    expect(cards[1].efeito).toContain('**+1 passo**');
  });

  it('parses numeric cargas and caps safely', () => {
    const card = parseCardYamlBlock(`
tipo: item
titulo: Lanterna de Óleo Rúnico
cargas: 3
efeito: Ilumina névoa sobrenatural por 1 cena por carga.
`);
    expect(card?.cargas).toBe(3);
    expect(card?.tamanho).toBe('poker');
  });

  it('applies default card sizes per card type when tamanho is omitted', () => {
    expect(parseCardYamlBlock('tipo: item\ntitulo: A\nefeito: X')?.tamanho).toBe('poker');
    expect(parseCardYamlBlock('tipo: condicao\ntitulo: B\nefeito: X')?.tamanho).toBe('poker');
    expect(parseCardYamlBlock('tipo: ritual\ntitulo: C\nefeito: X')?.tamanho).toBe('tarot');
    expect(parseCardYamlBlock('tipo: ala\ntitulo: D\nefeito: X')?.tamanho).toBe('tarot');
    expect(parseCardYamlBlock('tipo: boato\ntitulo: E\nefeito: X')?.tamanho).toBe('mini');
  });

  it('round-trips a card cleanly through serializeCardToMarkdown', () => {
    const original = parseCardYamlBlock(`
tipo: ala
titulo: Forja do Castelo
subtitulo: Instalação
elemento: mundano
icone: hammer
custo: 15 pratas
ativa: true
beneficio: Recupera PA no descanso.
preparo: "+1 de dano no 1º combate"
relogio: 4
tamanho: tarot
`);
    expect(original).not.toBeNull();
    const md = serializeCardToMarkdown(original!);
    const reparsed = extractCardsFromMarkdown(md);
    expect(reparsed).toHaveLength(1);
    expect(reparsed[0]).toMatchObject({
      tipo: 'ala',
      titulo: 'Forja do Castelo',
      ativa: true,
      beneficio: 'Recupera PA no descanso.',
      preparo: '+1 de dano no 1º combate',
      relogio: 4,
      tamanho: 'tarot',
    });
  });
});
