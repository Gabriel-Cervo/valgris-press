export type CardType = 'item' | 'condicao' | 'ritual' | 'ala' | 'boato';

export type ElementType =
  | 'mundano'
  | 'sangue'
  | 'morte'
  | 'conhecimento'
  | 'energia'
  | 'medo';

export type IllustratedElement = 'sangue' | 'morte' | 'conhecimento' | 'energia';

export type CardBackVariant = 1 | 2;

export type ElementBackVariants = Partial<Record<ElementType, CardBackVariant>>;

export type CardSize = 'poker' | 'tarot' | 'mini';

export type PrintMode = 'sleeve' | 'gutter' | 'duplex';

export type TabId = 'itens' | 'condicoes' | 'rituais' | 'castelo' | 'mesa';

export type ConditionCategory = 'essencial' | 'lesao' | 'trauma';

export interface CardData {
  id: string;
  tipo: CardType;
  titulo: string;
  subtitulo?: string;
  elemento: ElementType;
  icone: string;
  custo?: string;
  /** Number for ○ ○ ○ pips, 'unico' for USO ÚNICO badge, or undefined */
  cargas?: number | 'unico';
  efeito: string;
  flavor?: string;
  tamanho: CardSize;
  /** Ritual fields */
  circulo?: string;
  execucao?: string;
  alcance?: string;
  duracao?: string;
  dt?: string;
  /** Ala (Castle Wing) fields */
  ativa?: boolean;
  beneficio?: string;
  preparo?: string;
  relogio?: number;
  /** Condition / Lesion / Trauma fields */
  codigo?: string;
  categoriaCondicao?: ConditionCategory;
  /** Metadata */
  exemplo?: boolean;
  origem?: string;
  custom?: boolean;
}

export interface CharacterTentData {
  id: string;
  nome: string;
  apelido?: string;
  jogador?: string;
  vocacao: string;
  perfil: string;
  nivel: number;
  pv: number;
  pd: number;
  pa: number;
  atributos: {
    fisico: string;
    mente: string;
    emocao: string;
  };
  periciasDestaque: string;
  ataquePrincipal: string;
  habilidadesChave: string[];
  notasMestre?: string;
}

export interface ArcanaEntry {
  nome: string;
  grupo: 'luz' | 'ambigua' | 'perda';
  foco: string;
}

export interface BaseBoardData {
  nome: string;
  pratasAtuais: number;
  atencaoAtual: number;
  alasAtivas: string[];
  dadoSuprimentoAtual: string;
  arcanos: ArcanaEntry[];
}

export interface VaultDeckData {
  generatedAt: string;
  vaultPath: string;
  cards: CardData[];
  characters: CharacterTentData[];
  base: BaseBoardData;
}

export interface PrintSettings {
  mode: PrintMode;
  cropMarks: boolean;
  bleed: boolean;
}
