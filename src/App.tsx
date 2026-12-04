import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Castle,
  Check,
  CheckSquare,
  Copy,
  Download,
  FileCode2,
  Flame,
  FlipHorizontal2,
  HeartPulse,
  HelpCircle,
  Keyboard,
  Maximize2,
  Minus,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import vaultDeckRaw from './data/vault-deck.json';
import type {
  CardBackVariant,
  CardData,
  CardSize,
  CardType,
  ConditionCategory,
  ElementBackVariants,
  ElementType,
  PrintMode,
  PrintSettings,
  TabId,
  VaultDeckData,
} from './types/cards';
import { ELEMENT_PALETTES } from './lib/palettes';
import { A4_HEIGHT_MM, A4_WIDTH_MM, countPrintSheets } from './lib/printLayout';
import { serializeCardToMarkdown } from './lib/cardParser';
import { PrintDeckSheets } from './components/PrintDeckSheets';
import { CastleBaseBoardSheet } from './components/CastleBaseBoardSheet';
import { PocketmodSheet } from './components/PocketmodSheet';
import { TentCardsSheet, type TentCardItem } from './components/TentCardsSheet';
import { CardEditorModal } from './components/CardEditorModal';
import { MarkdownImportModal } from './components/MarkdownImportModal';
import { RitualBackCustomizer } from './components/RitualBackCustomizer';

const VAULT_DECK = vaultDeckRaw as VaultDeckData;
const STORAGE_KEY_CARDS = 'valgris-press.cards.v1';
const STORAGE_KEY_BACKS = 'valgris-press.ritual-backs.v1';
const STORAGE_KEY_BACK_VARIANTS = 'valgris-press.ritual-back-variants.v1';
const STORAGE_KEY_THEME = 'valgris-press.theme.v1';

type CastleViewMode = 'alas' | 'prancha' | 'ambos';
type MesaSubTab = 'pocketmod' | 'boatos' | 'tents';
type StudioTheme = 'dark' | 'light';

interface DeletedCardSnapshot {
  card: CardData;
  index: number;
  wasSelected: boolean;
}

function loadInitialCards(): CardData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CARDS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // fallback to vault deck
  }
  return VAULT_DECK.cards;
}

function loadInitialBacks(): Partial<Record<ElementType, string>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BACKS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

function loadInitialBackVariants(): ElementBackVariants {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BACK_VARIANTS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

function loadInitialTheme(): StudioTheme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore
  }
  return 'dark';
}

const TABS: Array<{ id: TabId; label: string; short: string; icon: React.ReactNode }> = [
  { id: 'itens', label: 'Itens & Consumíveis', short: 'Itens', icon: <Package size={15} /> },
  {
    id: 'condicoes',
    label: 'Condições & Traumas',
    short: 'Condições',
    icon: <HeartPulse size={15} />,
  },
  { id: 'rituais', label: 'Rituais', short: 'Rituais', icon: <Flame size={15} /> },
  {
    id: 'castelo',
    label: 'Castelo de Valgris',
    short: 'Castelo',
    icon: <Castle size={15} />,
  },
  { id: 'mesa', label: 'Mesa & Bolso', short: 'Mesa & Bolso', icon: <BookOpen size={15} /> },
];

export default function App() {
  const [theme, setTheme] = useState<StudioTheme>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<TabId>('itens');
  const [cards, setCards] = useState<CardData[]>(loadInitialCards);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(loadInitialCards().map((c) => c.id))
  );

  // Per-tab size & view controls
  const [conditionSize, setConditionSize] = useState<CardSize>('poker');
  const [conditionFilter, setConditionFilter] = useState<'all' | ConditionCategory>('all');
  const [ritualSize, setRitualSize] = useState<CardSize>('tarot');
  const [castleView, setCastleView] = useState<CastleViewMode>('alas');
  const [mesaSubTab, setMesaSubTab] = useState<MesaSubTab>('pocketmod');

  // Tent cards selection (4 PJs + Membrana/Countdown)
  const allTentItems = useMemo<TentCardItem[]>(() => {
    const pjs: TentCardItem[] = VAULT_DECK.characters.map((ch) => ({
      id: ch.id,
      kind: 'pj',
      character: ch,
    }));
    return [...pjs, { id: 'tent-membrana-contagem', kind: 'membrana' }];
  }, []);

  const [selectedTentIds, setSelectedTentIds] = useState<Set<string>>(
    () => new Set(allTentItems.map((t) => t.id))
  );

  // Print & studio preview settings
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    mode: 'sleeve',
    cropMarks: true,
    bleed: false,
  });
  const [previewZoom, setPreviewZoom] = useState<number>(0.72);
  const [previewSide, setPreviewSide] = useState<'front' | 'back'>('front');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [elementFilter, setElementFilter] = useState<'all' | ElementType>('all');
  const [lastClickedId, setLastClickedId] = useState<string | null>(null);

  // Modals, popovers & toast
  const [editingCard, setEditingCard] = useState<CardData | null | undefined>(undefined);
  const [showMarkdownImport, setShowMarkdownImport] = useState(false);
  const [showPreflight, setShowPreflight] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletedUndo, setDeletedUndo] = useState<DeletedCardSnapshot | null>(null);
  const [customRitualBacks, setCustomRitualBacks] =
    useState<Partial<Record<ElementType, string>>>(loadInitialBacks);
  const [ritualBackVariants, setRitualBackVariants] =
    useState<ElementBackVariants>(loadInitialBackVariants);

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Apply theme to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
    } catch {
      // ignore quota
    }
  }, [cards]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BACKS, JSON.stringify(customRitualBacks));
    } catch {
      // ignore quota
    }
  }, [customRitualBacks]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_BACK_VARIANTS,
        JSON.stringify(ritualBackVariants)
      );
    } catch {
      // ignore quota
    }
  }, [ritualBackVariants]);

  // Ensure Sleeve mode never accidentally prints backs if user was inspecting backs
  useEffect(() => {
    const onBeforePrint = () => {
      if (printSettings.mode === 'sleeve' && previewSide === 'back') {
        setPreviewSide('front');
      }
    };
    window.addEventListener('beforeprint', onBeforePrint);
    return () => window.removeEventListener('beforeprint', onBeforePrint);
  }, [printSettings.mode, previewSide]);

  // Reset previewSide to front whenever leaving Sleeve mode
  useEffect(() => {
    if (printSettings.mode !== 'sleeve') {
      setPreviewSide('front');
    }
  }, [printSettings.mode]);

  // Which CardType corresponds to the active tab (if it shows a card deck)
  const activeCardType: CardType | null = useMemo(() => {
    if (activeTab === 'itens') return 'item';
    if (activeTab === 'condicoes') return 'condicao';
    if (activeTab === 'rituais') return 'ritual';
    if (activeTab === 'castelo') return 'ala';
    if (activeTab === 'mesa' && mesaSubTab === 'boatos') return 'boato';
    return null;
  }, [activeTab, mesaSubTab]);

  const activeDeckSize: CardSize = useMemo(() => {
    if (activeTab === 'itens') return 'poker';
    if (activeTab === 'condicoes') return conditionSize;
    if (activeTab === 'rituais') return ritualSize;
    if (activeTab === 'castelo') return 'tarot';
    return 'mini';
  }, [activeTab, conditionSize, ritualSize]);

  const isDeckEditableView = Boolean(
    activeCardType && !(activeTab === 'castelo' && castleView === 'prancha')
  );

  // Dynamic condition category counts (never hardcoded!)
  const conditionCounts = useMemo(() => {
    const counts = { all: 0, essencial: 0, lesao: 0, trauma: 0 };
    for (const c of cards) {
      if (c.tipo !== 'condicao') continue;
      counts.all += 1;
      if (c.categoriaCondicao === 'essencial') counts.essencial += 1;
      else if (c.categoriaCondicao === 'lesao') counts.lesao += 1;
      else if (c.categoriaCondicao === 'trauma') counts.trauma += 1;
    }
    return counts;
  }, [cards]);

  // Selected counts per tab for header pills
  const tabSelectedCounts = useMemo(() => {
    const counts: Record<TabId, number> = {
      itens: 0,
      condicoes: 0,
      rituais: 0,
      castelo: 0,
      mesa: 0,
    };
    for (const c of cards) {
      if (!selectedIds.has(c.id)) continue;
      if (c.tipo === 'item') counts.itens += 1;
      else if (c.tipo === 'condicao') counts.condicoes += 1;
      else if (c.tipo === 'ritual') counts.rituais += 1;
      else if (c.tipo === 'ala') counts.castelo += 1;
      else if (c.tipo === 'boato') counts.mesa += 1;
    }
    return counts;
  }, [cards, selectedIds]);

  // Filtered list of cards shown in sidebar for the active tab
  const tabCards = useMemo(() => {
    if (!activeCardType) return [];
    const q = searchQuery.trim().toLowerCase();
    return cards.filter((c) => {
      if (c.tipo !== activeCardType) return false;
      if (elementFilter !== 'all' && c.elemento !== elementFilter) return false;
      if (
        activeTab === 'condicoes' &&
        conditionFilter !== 'all' &&
        c.categoriaCondicao !== conditionFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${c.titulo} ${c.subtitulo ?? ''} ${c.efeito} ${c.origem ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cards, activeCardType, elementFilter, activeTab, conditionFilter, searchQuery]);

  const selectedTabCards = useMemo(
    () => tabCards.filter((c) => selectedIds.has(c.id)),
    [tabCards, selectedIds]
  );

  const selectedTents = useMemo(
    () => allTentItems.filter((t) => selectedTentIds.has(t.id)),
    [allTentItems, selectedTentIds]
  );

  // Exact A4 sheet count for current print view
  const totalA4Sheets = useMemo(() => {
    if (activeTab === 'mesa') {
      if (mesaSubTab === 'pocketmod') return 1;
      if (mesaSubTab === 'tents') return Math.ceil(selectedTents.length / 4);
      return countPrintSheets(selectedTabCards.length, 'mini', printSettings.mode);
    }
    if (activeTab === 'castelo') {
      const alaSheets = countPrintSheets(
        selectedTabCards.length,
        'tarot',
        printSettings.mode
      );
      if (castleView === 'prancha') return 1;
      if (castleView === 'ambos') return alaSheets + 1;
      return alaSheets;
    }
    return countPrintSheets(
      selectedTabCards.length,
      activeDeckSize,
      printSettings.mode
    );
  }, [
    activeTab,
    mesaSubTab,
    castleView,
    selectedTabCards.length,
    selectedTents.length,
    activeDeckSize,
    printSettings.mode,
  ]);

  const isDeckMode =
    activeTab === 'itens' ||
    activeTab === 'condicoes' ||
    activeTab === 'rituais' ||
    (activeTab === 'castelo' && castleView !== 'prancha') ||
    (activeTab === 'mesa' && mesaSubTab === 'boatos');

  // Compute ideal "Fit" zoom based on real stage container size & sheet orientation
  const handleFitZoom = useCallback(() => {
    const el = stageRef.current;
    const isLandscape = activeTab === 'mesa' && mesaSubTab === 'pocketmod';
    const sheetWpx = (isLandscape ? A4_HEIGHT_MM : A4_WIDTH_MM) * 3.7795;
    const sheetHpx = (isLandscape ? A4_WIDTH_MM : A4_HEIGHT_MM) * 3.7795;
    if (!el) {
      setPreviewZoom(isLandscape ? 0.72 : 0.72);
      return;
    }
    const availW = Math.max(320, el.clientWidth - 72);
    const availH = Math.max(320, el.clientHeight - (isLandscape ? 140 : 108));
    const fit = Math.min(availW / sheetWpx, availH / sheetHpx);
    const clamped = Math.max(0.45, Math.min(1.15, Math.round(fit * 100) / 100));
    setPreviewZoom(clamped);
  }, [activeTab, mesaSubTab]);

  const stepZoom = useCallback((delta: number) => {
    setPreviewZoom((z) =>
      Math.max(0.45, Math.min(1.25, Math.round((z + delta) * 100) / 100))
    );
  }, []);

  // Studio keyboard shortcuts (/, 1-5, N, +/-/0, ?, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (showPreflight) setShowPreflight(false);
        if (showShortcuts) setShowShortcuts(false);
        return;
      }

      if (
        editingCard !== undefined ||
        showMarkdownImport ||
        isTyping ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      if (e.key === '/') {
        if (isDeckEditableView && sidebarOpen) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
        return;
      }

      if (e.key >= '1' && e.key <= '5') {
        const tab = TABS[Number(e.key) - 1];
        if (tab) {
          e.preventDefault();
          setActiveTab(tab.id);
          setSearchQuery('');
          setElementFilter('all');
        }
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        if (isDeckEditableView) {
          e.preventDefault();
          setEditingCard(null);
        }
        return;
      }

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        stepZoom(0.08);
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        stepZoom(-0.08);
        return;
      }
      if (e.key === '0') {
        e.preventDefault();
        handleFitZoom();
        return;
      }
      if (e.key === '?') {
        e.preventDefault();
        setShowShortcuts((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    editingCard,
    showMarkdownImport,
    showPreflight,
    showShortcuts,
    isDeckEditableView,
    sidebarOpen,
    stepZoom,
    handleFitZoom,
  ]);

  // Card selection with Shift+Click range support
  const handleCardRowClick = (card: CardData, e: React.MouseEvent) => {
    if (e.shiftKey && lastClickedId) {
      const startIdx = tabCards.findIndex((c) => c.id === lastClickedId);
      const endIdx = tabCards.findIndex((c) => c.id === card.id);
      if (startIdx >= 0 && endIdx >= 0) {
        const [from, to] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
        const targetState = !selectedIds.has(card.id);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          for (let i = from; i <= to; i++) {
            if (targetState) next.add(tabCards[i].id);
            else next.delete(tabCards[i].id);
          }
          return next;
        });
        setLastClickedId(card.id);
        return;
      }
    }

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(card.id)) next.delete(card.id);
      else next.add(card.id);
      return next;
    });
    setLastClickedId(card.id);
  };

  const selectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      tabCards.forEach((c) => next.add(c.id));
      return next;
    });
  };

  const clearAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      tabCards.forEach((c) => next.delete(c.id));
      return next;
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setElementFilter('all');
    setConditionFilter('all');
  };

  const handleSaveCard = (saved: CardData) => {
    setCards((prev) => {
      const idx = prev.findIndex((c) => c.id === saved.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = saved;
        return copy;
      }
      return [saved, ...prev];
    });
    setSelectedIds((prev) => new Set(prev).add(saved.id));
    setEditingCard(undefined);
  };

  const handleDuplicateCard = (card: CardData) => {
    const clone: CardData = {
      ...card,
      id: `${card.id}-copia-${Date.now().toString(36)}`,
      titulo: `${card.titulo} (Cópia)`,
      exemplo: false,
      custom: true,
    };
    setCards((prev) => {
      const idx = prev.findIndex((c) => c.id === card.id);
      const copy = [...prev];
      copy.splice(idx + 1, 0, clone);
      return copy;
    });
    setSelectedIds((prev) => new Set(prev).add(clone.id));
  };

  const handleDeleteCard = (id: string) => {
    const index = cards.findIndex((c) => c.id === id);
    if (index < 0) return;
    const removed = cards[index];
    const wasSelected = selectedIds.has(id);

    setCards((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setDeletedUndo({ card: removed, index, wasSelected });
    undoTimerRef.current = window.setTimeout(() => {
      setDeletedUndo(null);
      undoTimerRef.current = null;
    }, 5000);
  };

  const handleUndoDelete = () => {
    if (!deletedUndo) return;
    const { card, index, wasSelected } = deletedUndo;
    setCards((prev) => {
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, card);
      return copy;
    });
    if (wasSelected) {
      setSelectedIds((prev) => new Set(prev).add(card.id));
    }
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setDeletedUndo(null);
  };

  const handleCopyCardMd = (card: CardData) => {
    navigator.clipboard?.writeText(serializeCardToMarkdown(card));
    setCopiedId(card.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleImportMarkdownCards = (imported: CardData[]) => {
    setCards((prev) => {
      const map = new Map(prev.map((c) => [c.id, c]));
      for (const c of imported) {
        map.set(c.id, { ...c, custom: true });
      }
      return Array.from(map.values());
    });
    setSelectedIds((prev) => {
      const next = new Set(prev);
      imported.forEach((c) => next.add(c.id));
      return next;
    });
    setShowMarkdownImport(false);
    const firstType = imported[0]?.tipo;
    if (firstType === 'item') setActiveTab('itens');
    else if (firstType === 'condicao') setActiveTab('condicoes');
    else if (firstType === 'ritual') setActiveTab('rituais');
    else if (firstType === 'ala') {
      setActiveTab('castelo');
      setCastleView('alas');
    } else if (firstType === 'boato') {
      setActiveTab('mesa');
      setMesaSubTab('boatos');
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      cards,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `valgris-press-baralho-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list: CardData[] = Array.isArray(parsed) ? parsed : parsed.cards;
        if (Array.isArray(list) && list.length > 0) {
          setCards(list);
          setSelectedIds(new Set(list.map((c) => c.id)));
        }
      } catch {
        alert('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetToVault = () => {
    const confirmed = window.confirm(
      'Restaurar o baralho original sincronizado do Vault Obsidian? Alterações locais não exportadas serão substituídas.'
    );
    if (!confirmed) return;
    setCards(VAULT_DECK.cards);
    setSelectedIds(new Set(VAULT_DECK.cards.map((c) => c.id)));
  };

  const handleSetCustomBack = (el: ElementType, dataUrl: string | undefined) => {
    setCustomRitualBacks((prev) => {
      const next = { ...prev };
      if (dataUrl) next[el] = dataUrl;
      else delete next[el];
      return next;
    });
  };

  const handleSetBackVariant = (el: ElementType, variant: CardBackVariant) => {
    setRitualBackVariants((prev) => ({ ...prev, [el]: variant }));
  };

  const handleSetAllBackVariants = (variant: CardBackVariant) => {
    setRitualBackVariants({
      sangue: variant,
      morte: variant,
      conhecimento: variant,
      energia: variant,
    });
  };

  return (
    <div
      className="app-shell h-screen overflow-hidden flex flex-col"
      style={{ background: 'var(--ui-bg)', color: 'var(--ui-text)' }}
    >
      {/* ================= TOP STUDIO HEADER (NO-PRINT) ================= */}
      <header
        className="no-print shrink-0 z-40 border-b"
        style={{
          background: 'var(--ui-surface)',
          borderColor: 'var(--ui-border)',
          backdropFilter: 'blur(14px)',
        }}
      >
        {/* Main Row */}
        <div className="px-4 py-2.5 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-medieval font-bold text-lg"
              style={{
                background: 'var(--ui-surface-subtle)',
                border: '1px solid var(--ui-border-strong)',
                color: 'var(--ui-accent)',
              }}
            >
              V
            </div>
            <div className="leading-tight">
              <h1 className="font-medieval font-bold text-[17px] tracking-[0.01em]">
                Valgris Press
              </h1>
              <p className="text-[10.5px] hidden md:block" style={{ color: 'var(--ui-muted)' }}>
                França Medieval · OP2
              </p>
            </div>
          </div>

          {/* 5 Main Tabs */}
          <nav
            aria-label="Módulos do ateliê"
            className="flex items-center gap-0.5 p-1 rounded-xl border overflow-x-auto"
            style={{
              background: 'var(--ui-segment-bg)',
              borderColor: 'var(--ui-border)',
            }}
          >
            {TABS.map((tab, idx) => {
              const active = activeTab === tab.id;
              const badgeCount =
                tab.id !== 'mesa' ? tabSelectedCounts[tab.id] : undefined;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={`${tab.label} (atalho ${idx + 1})`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchQuery('');
                    setElementFilter('all');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12.5px] transition-colors whitespace-nowrap ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                  style={{
                    background: active ? 'var(--ui-segment-active)' : 'transparent',
                    color: active ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                    boxShadow: active ? '0 1px 2px rgba(0,0,0,0.12)' : 'none',
                  }}
                >
                  {tab.icon}
                  <span className="hidden xl:inline">{tab.label}</span>
                  <span className="xl:hidden">{tab.short}</span>
                  {badgeCount !== undefined && badgeCount > 0 && (
                    <span className="text-[10.5px] opacity-65 tabular-nums font-medium">
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right controls: Preflight, Theme Toggle, Sheets Counter, Single Primary CTA */}
          <div className="flex items-center gap-1.5 shrink-0 relative">
            <button
              type="button"
              onClick={() => setShowPreflight((v) => !v)}
              title="Guia rápido de pré-impressão A4"
              aria-label="Guia de pré-impressão A4"
              aria-expanded={showPreflight}
              className="ui-btn-ghost p-2 rounded-lg"
              style={{ color: 'var(--ui-muted)' }}
            >
              <HelpCircle size={15} />
            </button>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={
                theme === 'dark'
                  ? 'Mudar para Papel Alabastro'
                  : 'Mudar para Estúdio Obsidiana'
              }
              aria-label="Alternar tema claro/escuro"
              className="ui-btn-ghost p-2 rounded-lg"
              style={{ color: 'var(--ui-muted)' }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <span
              className="hidden sm:inline-block h-4 w-px mx-1"
              style={{ background: 'var(--ui-divider)' }}
            />

            <span
              className="hidden sm:inline-block px-1.5 text-xs font-medium tabular-nums"
              style={{ color: 'var(--ui-muted)' }}
            >
              {totalA4Sheets} {totalA4Sheets === 1 ? 'folha A4' : 'folhas A4'}
            </span>

            <button
              type="button"
              onClick={() => {
                if (printSettings.mode === 'sleeve' && previewSide === 'back') {
                  setPreviewSide('front');
                  setTimeout(() => window.print(), 40);
                } else {
                  window.print();
                }
              }}
              disabled={totalA4Sheets === 0}
              className="ui-btn-accent ml-1 flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold shadow-sm whitespace-nowrap"
            >
              <Printer size={14} />
              <span>Imprimir / PDF</span>
            </button>

            {/* Preflight Popover */}
            {showPreflight && (
              <div
                className="ui-panel-strong animate-ui-up absolute right-0 top-11 w-[330px] rounded-xl p-3.5 text-xs z-50 space-y-2.5"
                style={{ borderColor: 'var(--ui-border-strong)' }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-medieval font-bold text-xs">
                    <Sparkles size={14} style={{ color: 'var(--ui-accent)' }} />
                    <span>Checklist de Pré-Impressão A4</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPreflight(false)}
                    className="ui-btn-ghost p-1 rounded"
                  >
                    <X size={13} />
                  </button>
                </div>
                <ul className="space-y-1.5 text-[11.5px]" style={{ color: 'var(--ui-muted)' }}>
                  <li>
                    <strong style={{ color: 'var(--ui-text)' }}>Papel:</strong> A4 (210 × 297 mm) ·{' '}
                    <strong style={{ color: 'var(--ui-text)' }}>Margens:</strong> Nenhuma
                  </li>
                  <li>
                    <strong style={{ color: 'var(--ui-text)' }}>Escala:</strong> 100% (desmarque
                    &ldquo;Ajustar à página&rdquo;)
                  </li>
                  <li>
                    <strong style={{ color: 'var(--ui-text)' }}>Fundos:</strong> Ative{' '}
                    <em>Gráficos de plano de fundo</em>
                  </li>
                  <li>
                    <strong style={{ color: 'var(--ui-text)' }}>Modo Duplex:</strong> imprima
                    frente e verso virando na <strong>Borda Longa</strong>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Contextual Sub-Bar */}
        <div
          className="px-4 py-1.5 border-t flex flex-wrap items-center justify-between gap-2.5 text-xs"
          style={{
            background: 'var(--ui-surface-subtle)',
            borderColor: 'var(--ui-divider)',
          }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Print Mode Selector (short clean labels) */}
            {isDeckMode && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Modo:
                </span>
                <div
                  className="inline-flex rounded-lg p-0.5 border"
                  style={{
                    background: 'var(--ui-segment-bg)',
                    borderColor: 'var(--ui-border)',
                  }}
                >
                  {(
                    [
                      { id: 'sleeve', label: 'Sleeve', title: 'Só Frente — ideal para Sleeves 66×91 mm' },
                      { id: 'gutter', label: 'Gutter Fold', title: 'Frente + Verso lado a lado com dobra central' },
                      { id: 'duplex', label: 'Duplex', title: 'Frente + folha de Verso espelhada (Borda Longa)' },
                    ] as Array<{ id: PrintMode; label: string; title: string }>
                  ).map((m) => {
                    const active = printSettings.mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        title={m.title}
                        onClick={() =>
                          setPrintSettings((s) => ({ ...s, mode: m.id }))
                        }
                        className="px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors"
                        style={{
                          background: active ? 'var(--ui-segment-active)' : 'transparent',
                          color: active ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                          boxShadow: active ? '0 1px 2px rgba(0,0,0,0.12)' : 'none',
                        }}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Crop marks & Bleed toggles */}
            {(isDeckMode || (activeTab === 'mesa' && mesaSubTab === 'tents')) && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[11.5px] font-medium">
                <input
                  type="checkbox"
                  checked={printSettings.cropMarks}
                  onChange={(e) =>
                    setPrintSettings((s) => ({ ...s, cropMarks: e.target.checked }))
                  }
                  style={{ accentColor: 'var(--ui-accent)' }}
                />
                <Scissors size={12} style={{ color: 'var(--ui-muted)' }} />
                <span>Marcas de corte</span>
              </label>
            )}

            {isDeckMode && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none text-[11.5px] font-medium">
                <input
                  type="checkbox"
                  checked={printSettings.bleed}
                  onChange={(e) =>
                    setPrintSettings((s) => ({ ...s, bleed: e.target.checked }))
                  }
                  style={{ accentColor: 'var(--ui-accent)' }}
                />
                <span>Sangria (+3 mm)</span>
              </label>
            )}

            {/* Size toggles for Conditions (Poker / Mini) */}
            {activeTab === 'condicoes' && (
              <div
                className="flex items-center gap-0.5 rounded-lg p-0.5 border"
                style={{
                  background: 'var(--ui-segment-bg)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                {(
                  [
                    { id: 'poker', label: 'Poker 3×3 (9/A4)' },
                    { id: 'mini', label: 'Mini Euro 4×4 (16/A4)' },
                  ] as Array<{ id: CardSize; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setConditionSize(opt.id)}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors"
                    style={{
                      background:
                        conditionSize === opt.id
                          ? 'var(--ui-segment-active)'
                          : 'transparent',
                      color:
                        conditionSize === opt.id
                          ? 'var(--ui-segment-active-text)'
                          : 'var(--ui-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {/* Size toggles for Rituals (Tarot / Poker) */}
            {activeTab === 'rituais' && (
              <div
                className="flex items-center gap-0.5 rounded-lg p-0.5 border"
                style={{
                  background: 'var(--ui-segment-bg)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                {(
                  [
                    { id: 'tarot', label: 'Tarot 2×2 (4/A4)' },
                    { id: 'poker', label: 'Poker 3×3 (9/A4)' },
                  ] as Array<{ id: CardSize; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRitualSize(opt.id)}
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors"
                    style={{
                      background:
                        ritualSize === opt.id
                          ? 'var(--ui-segment-active)'
                          : 'transparent',
                      color:
                        ritualSize === opt.id
                          ? 'var(--ui-segment-active-text)'
                          : 'var(--ui-muted)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {/* Castle view toggle */}
            {activeTab === 'castelo' && (
              <div
                className="flex items-center gap-0.5 rounded-lg p-0.5 border"
                style={{
                  background: 'var(--ui-segment-bg)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                {(
                  [
                    { id: 'alas', label: 'Alas (Tarot 2×2)' },
                    { id: 'prancha', label: 'Prancha A4 da Base' },
                    { id: 'ambos', label: 'Alas + Prancha A4' },
                  ] as Array<{ id: CastleViewMode; label: string }>
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setCastleView(v.id)}
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition-colors"
                    style={{
                      background:
                        castleView === v.id
                          ? 'var(--ui-segment-active)'
                          : 'transparent',
                      color:
                        castleView === v.id
                          ? 'var(--ui-segment-active-text)'
                          : 'var(--ui-muted)',
                    }}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            {/* Mesa & Bolso sub-tool selector */}
            {activeTab === 'mesa' && (
              <div
                className="flex items-center gap-0.5 rounded-lg p-0.5 border"
                style={{
                  background: 'var(--ui-segment-bg)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                {(
                  [
                    { id: 'pocketmod', label: 'Pocketmod OP2 (8 painéis)' },
                    { id: 'boatos', label: 'Mini-Cards Boatos (4×4)' },
                    { id: 'tents', label: 'Tent Cards (Cavaletes)' },
                  ] as Array<{ id: MesaSubTab; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setMesaSubTab(s.id)}
                    className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition-colors"
                    style={{
                      background:
                        mesaSubTab === s.id
                          ? 'var(--ui-segment-active)'
                          : 'transparent',
                      color:
                        mesaSubTab === s.id
                          ? 'var(--ui-segment-active-text)'
                          : 'var(--ui-muted)',
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contextual right hint (only shown when helpful) */}
          <div className="flex items-center gap-2 text-[11px]">
            {isDeckMode && printSettings.mode === 'duplex' && (
              <span
                className="px-2 py-0.5 rounded-md font-semibold"
                style={{
                  background: 'var(--ui-accent-soft)',
                  color: 'var(--ui-accent)',
                }}
              >
                Duplex: imprima em Borda Longa
              </span>
            )}
            {isDeckMode && printSettings.mode === 'gutter' && (
              <span
                className="hidden md:inline-block px-2 py-0.5 rounded-md font-medium"
                style={{
                  background: 'var(--ui-segment-bg)',
                  color: 'var(--ui-muted)',
                }}
              >
                Dobre no tracejado central e cole ou coloque no sleeve
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ================= MAIN WORKSPACE (independent scroll regions) ================= */}
      <div className="app-workspace flex-1 flex min-h-0 overflow-hidden relative">
        {/* LEFT SIDEBAR (NO-PRINT) */}
        {sidebarOpen && (
          <aside
            className="no-print w-[304px] shrink-0 border-r flex flex-col min-h-0 overflow-hidden"
            style={{
              background: 'var(--ui-surface-strong)',
              borderColor: 'var(--ui-border)',
            }}
          >
            {/* Action Buttons (only shown on editable deck views!) */}
            {isDeckEditableView && (
              <div
                className="p-3 border-b space-y-2 shrink-0"
                style={{ borderColor: 'var(--ui-divider)' }}
              >
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingCard(null)}
                    className="ui-btn-secondary flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    <Plus size={14} style={{ color: 'var(--ui-accent)' }} />
                    <span>Nova Carta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMarkdownImport(true)}
                    title="Colar bloco ```card do Obsidian"
                    className="ui-btn-secondary flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    <FileCode2 size={14} style={{ color: 'var(--ui-muted)' }} />
                    <span>Colar card</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1 text-[11px]">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="ui-btn-ghost flex-1 flex items-center justify-center gap-1 py-1 rounded-md font-medium"
                    style={{ color: 'var(--ui-muted)' }}
                  >
                    <Download size={12} />
                    <span>Exportar JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    className="ui-btn-ghost flex-1 flex items-center justify-center gap-1 py-1 rounded-md font-medium"
                    style={{ color: 'var(--ui-muted)' }}
                  >
                    <Upload size={12} />
                    <span>Importar</span>
                  </button>
                  <button
                    type="button"
                    title="Restaurar baralho sincronizado do Vault Obsidian"
                    aria-label="Restaurar baralho do Vault Obsidian"
                    onClick={handleResetToVault}
                    className="ui-btn-ghost p-1.5 rounded-md"
                    style={{ color: 'var(--ui-muted)' }}
                  >
                    <RotateCcw size={12} />
                  </button>
                  <input
                    ref={jsonInputRef}
                    type="file"
                    accept="application/json"
                    className="hidden"
                    onChange={(e) => handleImportJson(e.target.files?.[0])}
                  />
                </div>
              </div>
            )}

            {/* Sidebar Body depending on tab */}
            {activeTab === 'mesa' && mesaSubTab === 'pocketmod' && (
              <div
                className="p-4 text-xs space-y-3 overflow-y-auto flex-1"
                style={{ color: 'var(--ui-muted)' }}
              >
                <div className="font-medieval font-bold text-sm" style={{ color: 'var(--ui-text)' }}>
                  Pocketmod OP2 Beta 1.2
                </div>
                <p className="leading-relaxed">
                  Guia de bolso em <strong style={{ color: 'var(--ui-text)' }}>1 folha A4</strong> que
                  dobra em um livreto de{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>8 páginas A7</strong> sem grampeador —
                  ideal para consulta rápida na mesa.
                </p>
                <div
                  className="rounded-xl p-3 border space-y-1.5"
                  style={{
                    background: 'var(--ui-surface-subtle)',
                    borderColor: 'var(--ui-border)',
                  }}
                >
                  <div className="font-semibold" style={{ color: 'var(--ui-text)' }}>
                    8 Painéis incluídos:
                  </div>
                  <ol className="list-decimal pl-4 space-y-0.5 text-[11px]">
                    <li>Capa &amp; Regra em 10 Segundos</li>
                    <li>Passos d4→d12 + d20 Paranormal &amp; Ajuda</li>
                    <li>Testes, Críticos &amp; Tabela 1d8</li>
                    <li>Combate em 3 Fases &amp; Manobras</li>
                    <li>Dano, Armadura (PA) &amp; Primeiros Socorros</li>
                    <li>Lesões, Traumas &amp; Dado de Pavor</li>
                    <li>Ciclo Elemental &amp; 5 Estados da Membrana</li>
                    <li>Ações Rápidas, Investigação &amp; Acordo do Diabo</li>
                  </ol>
                </div>
                <p className="text-[11px]">
                  Na hora de imprimir, o layout rotaciona automaticamente para A4 retrato (210×297 mm)
                  com a fenda central marcada.
                </p>
              </div>
            )}

            {activeTab === 'mesa' && mesaSubTab === 'tents' && (
              <div className="p-3 space-y-2 overflow-y-auto flex-1">
                <div
                  className="flex items-center justify-between text-xs pb-1.5 border-b"
                  style={{ borderColor: 'var(--ui-divider)' }}
                >
                  <span className="font-medieval font-bold">
                    Cavaletes ({selectedTents.length}/{allTentItems.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedTentIds(new Set(allTentItems.map((t) => t.id)))
                    }
                    className="text-[11px] font-semibold hover:underline"
                    style={{ color: 'var(--ui-accent)' }}
                  >
                    Selecionar todos
                  </button>
                </div>
                {allTentItems.map((item) => {
                  const checked = selectedTentIds.has(item.id);
                  const label =
                    item.kind === 'membrana'
                      ? 'Estado da Membrana & Contagem (1–5)'
                      : item.character?.apelido
                        ? `${item.character.apelido} (${item.character.nome})`
                        : item.character?.nome ?? item.id;
                  const sub =
                    item.kind === 'membrana'
                      ? 'Cavalete do Mestre · Clipe no topo'
                      : `${item.character?.vocacao} · PV ${item.character?.pv} · PD ${item.character?.pd} · PA ${item.character?.pa}`;
                  return (
                    <label
                      key={item.id}
                      className="ui-row-hover flex items-start gap-2.5 px-2.5 py-2 rounded-lg border border-transparent cursor-pointer transition-colors"
                      style={{
                        background: checked
                          ? 'var(--ui-row-selected)'
                          : 'transparent',
                        opacity: checked ? 1 : 0.6,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedTentIds((prev) => {
                            const next = new Set(prev);
                            if (next.has(item.id)) next.delete(item.id);
                            else next.add(item.id);
                            return next;
                          })
                        }
                        className="mt-0.5"
                        style={{ accentColor: 'var(--ui-accent)' }}
                      />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold truncate">{label}</div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: 'var(--ui-muted)' }}
                        >
                          {sub}
                        </div>
                      </div>
                    </label>
                  );
                })}
                <p
                  className="text-[11px] pt-2 leading-relaxed"
                  style={{ color: 'var(--ui-muted)' }}
                >
                  Cada folha A4 comporta <strong style={{ color: 'var(--ui-text)' }}>4 cavaletes</strong>{' '}
                  (2×2). Os 4 PJs fecham 1 folha A4; marcar a Membrana gera a 2ª folha.
                </p>
              </div>
            )}

            {activeTab === 'castelo' && castleView === 'prancha' && (
              <div
                className="p-4 text-xs space-y-3 overflow-y-auto flex-1"
                style={{ color: 'var(--ui-muted)' }}
              >
                <div className="font-medieval font-bold text-sm" style={{ color: 'var(--ui-text)' }}>
                  Prancha A4 da Base
                </div>
                <p className="leading-relaxed">
                  Folha A4 única dobrável ao meio: metade superior traz a{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>
                    Trilha de Nível de Atenção (0–6)
                  </strong>
                  , tabela <code>1d8</code> de complicações,{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>
                    Pratas do Grupo ({VAULT_DECK.base.pratasAtuais})
                  </strong>{' '}
                  e{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>
                    Dado de Suprimento ({VAULT_DECK.base.dadoSuprimentoAtual})
                  </strong>
                  .
                </p>
                <p className="leading-relaxed">
                  Metade inferior traz a cola completa dos{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>
                    {VAULT_DECK.base.arcanos.length} Arcanos Maiores
                  </strong>{' '}
                  da{' '}
                  <strong style={{ color: 'var(--ui-text)' }}>Biblioteca Infinita</strong> (Luz /
                  Ambíguas / Preço) com a Escalada de Preço e limite por passo de{' '}
                  <code>Bruxaria</code>.
                </p>
              </div>
            )}

            {/* Card Deck Selector Sidebar */}
            {isDeckEditableView && (
              <>
                {/* Search & filters */}
                <div
                  className="p-3 border-b space-y-2 shrink-0"
                  style={{ borderColor: 'var(--ui-divider)' }}
                >
                  <div className="relative">
                    <Search
                      size={13}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2"
                      style={{ color: 'var(--ui-muted)' }}
                    />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar carta... (atalho /)"
                      className="ui-input w-full pl-8 pr-7 py-1.5 rounded-lg text-xs"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpar busca"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded ui-btn-ghost"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>

                  {activeTab === 'condicoes' && (
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: 'all', label: `Todas (${conditionCounts.all})` },
                          { id: 'essencial', label: `Essenciais (${conditionCounts.essencial})` },
                          { id: 'lesao', label: `Lesões (${conditionCounts.lesao})` },
                          { id: 'trauma', label: `Traumas (${conditionCounts.trauma})` },
                        ] as Array<{ id: 'all' | ConditionCategory; label: string }>
                      ).map((f) => {
                        const active = conditionFilter === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setConditionFilter(f.id)}
                            className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold border transition-colors tabular-nums"
                            style={{
                              background: active ? 'var(--ui-segment-active)' : 'transparent',
                              color: active ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                              borderColor: active ? 'var(--ui-border-strong)' : 'var(--ui-border)',
                            }}
                          >
                            {f.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <select
                      aria-label="Filtrar por elemento"
                      value={elementFilter}
                      onChange={(e) =>
                        setElementFilter(e.target.value as 'all' | ElementType)
                      }
                      className="ui-input rounded-md px-2 py-1 text-[11px]"
                    >
                      <option value="all">Todos os elementos</option>
                      {Object.values(ELEMENT_PALETTES).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={selectAllVisible}
                        className="font-semibold hover:underline"
                        style={{ color: 'var(--ui-accent)' }}
                      >
                        Todas ({tabCards.length})
                      </button>
                      <span style={{ color: 'var(--ui-muted)' }}>·</span>
                      <button
                        type="button"
                        onClick={clearAllVisible}
                        className="font-semibold hover:underline"
                        style={{ color: 'var(--ui-muted)' }}
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  <div
                    className="text-[11px] font-medium flex items-center justify-between"
                    style={{ color: 'var(--ui-muted)' }}
                  >
                    <span>Selecionadas para A4:</span>
                    <strong className="tabular-nums" style={{ color: 'var(--ui-text)' }}>
                      {selectedTabCards.length} / {tabCards.length}
                    </strong>
                  </div>
                </div>

                {/* Card list (Zero Box Fatigue + Progressive Disclosure) */}
                <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                  {tabCards.length === 0 ? (
                    <div className="py-10 px-4 text-center space-y-2.5">
                      <p className="text-xs font-semibold" style={{ color: 'var(--ui-text)' }}>
                        Nenhuma carta encontrada
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--ui-muted)' }}>
                        Ajuste sua busca ou filtre por outro elemento.
                      </p>
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="ui-btn-secondary px-3 py-1 rounded-lg text-xs font-semibold"
                      >
                        Limpar filtros
                      </button>
                    </div>
                  ) : (
                    tabCards.map((card) => {
                      const selected = selectedIds.has(card.id);
                      const palette = ELEMENT_PALETTES[card.elemento];
                      const metaDetail =
                        card.cargas === 'unico'
                          ? 'Uso único'
                          : typeof card.cargas === 'number'
                            ? `${card.cargas} cargas`
                            : card.codigo || card.circulo || palette.label;
                      const secondaryLine = card.subtitulo
                        ? card.subtitulo.toLowerCase().includes(metaDetail.toLowerCase())
                          ? card.subtitulo
                          : `${card.subtitulo} · ${metaDetail}`
                        : metaDetail;
                      return (
                        <div
                          key={card.id}
                          onClick={(e) => handleCardRowClick(card, e)}
                          onDoubleClick={() => setEditingCard(card)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === ' ' || e.key === 'Enter') {
                              e.preventDefault();
                              handleCardRowClick(
                                card,
                                e as unknown as React.MouseEvent
                              );
                            }
                          }}
                          className={`group ui-row-hover relative rounded-lg px-2.5 py-2 border border-transparent cursor-pointer transition-all select-none ${
                            selected ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                          }`}
                          style={{
                            background: selected
                              ? 'var(--ui-row-selected)'
                              : 'transparent',
                          }}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="shrink-0"
                              style={{
                                color: selected ? 'var(--ui-accent)' : 'var(--ui-muted)',
                              }}
                            >
                              {selected ? <CheckSquare size={14} /> : <Square size={14} />}
                            </span>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[12.5px] font-semibold truncate">
                                  {card.titulo}
                                </span>
                                {card.ativa && (
                                  <span
                                    className="text-[9.5px] font-semibold uppercase tracking-wide px-1.5 py-0.2 rounded shrink-0"
                                    style={{
                                      background: 'var(--ui-accent-soft)',
                                      color: 'var(--ui-accent)',
                                    }}
                                  >
                                    Ativa
                                  </span>
                                )}
                                {card.exemplo && (
                                  <span
                                    className="text-[9.5px] font-semibold uppercase tracking-wide px-1.5 py-0.2 rounded shrink-0"
                                    style={{
                                      background: 'var(--ui-warn-bg)',
                                      color: 'var(--ui-warn-text)',
                                    }}
                                  >
                                    Molde
                                  </span>
                                )}
                              </div>
                              <div
                                className="flex items-center gap-1.5 text-[11px] truncate mt-0.5"
                                style={{ color: 'var(--ui-muted)' }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: palette.accent }}
                                />
                                <span className="truncate">{secondaryLine}</span>
                              </div>
                            </div>

                            {/* Progressive Disclosure Action Icons (overlay on hover/focus so titles never truncate prematurely) */}
                            <div
                              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pl-3 pr-1 py-0.5 rounded-md opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity"
                              style={{
                                background: 'var(--ui-surface-strong)',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
                                border: '1px solid var(--ui-border)',
                              }}
                              onClick={(e) => e.stopPropagation()}
                              onDoubleClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                title="Editar carta"
                                aria-label={`Editar ${card.titulo}`}
                                onClick={() => setEditingCard(card)}
                                className="ui-btn-ghost p-1 rounded"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                type="button"
                                title="Duplicar carta"
                                aria-label={`Duplicar ${card.titulo}`}
                                onClick={() => handleDuplicateCard(card)}
                                className="ui-btn-ghost p-1 rounded"
                              >
                                <Copy size={12} />
                              </button>
                              <button
                                type="button"
                                title="Copiar bloco ```card para Obsidian"
                                aria-label={`Copiar bloco card de ${card.titulo}`}
                                onClick={() => handleCopyCardMd(card)}
                                className="ui-btn-ghost p-1 rounded"
                              >
                                {copiedId === card.id ? (
                                  <Check size={12} className="text-emerald-500" />
                                ) : (
                                  <FileCode2 size={12} />
                                )}
                              </button>
                              <button
                                type="button"
                                title="Remover carta"
                                aria-label={`Remover ${card.titulo}`}
                                onClick={() => handleDeleteCard(card.id)}
                                className="ui-btn-ghost p-1 rounded"
                                style={{ color: 'var(--ui-danger-text)' }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {/* Subtle Sidebar Footer with Keyboard Shortcuts trigger */}
            <div
              className="px-3 py-2 border-t flex items-center justify-between text-[10.5px] shrink-0"
              style={{
                borderColor: 'var(--ui-divider)',
                color: 'var(--ui-muted)',
              }}
            >
              <span>Shift+Clique seleciona intervalo</span>
              <button
                type="button"
                onClick={() => setShowShortcuts((v) => !v)}
                className="ui-btn-ghost inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-semibold"
                title="Ver atalhos de teclado (?)"
              >
                <Keyboard size={11} />
                <span>?</span>
              </button>
            </div>
          </aside>
        )}

        {/* MAIN PRINT PREVIEW STAGE */}
        <main
          ref={stageRef}
          className="print-only-container ui-desk-stage flex-1 overflow-auto relative"
        >
          {activeTab === 'rituais' && (
            <div className="max-w-[794px] mx-auto px-5 pt-4">
              <RitualBackCustomizer
                customBacks={customRitualBacks}
                variants={ritualBackVariants}
                onSetCustomBack={handleSetCustomBack}
                onSetVariant={handleSetBackVariant}
                onSetAllVariants={handleSetAllBackVariants}
              />
            </div>
          )}

          {/* TAB 1, 2, 3: CARD DECKS */}
          {(activeTab === 'itens' ||
            activeTab === 'condicoes' ||
            activeTab === 'rituais') && (
            <PrintDeckSheets
              cards={selectedTabCards}
              size={activeDeckSize}
              settings={printSettings}
              previewZoom={previewZoom}
              previewSide={previewSide}
              customRitualBacks={customRitualBacks}
              ritualBackVariants={ritualBackVariants}
              onEditCard={(c) => setEditingCard(c)}
            />
          )}

          {/* TAB 4: CASTELO DE VALGRIS (ALAS + PRANCHA A4) */}
          {activeTab === 'castelo' && (
            <>
              {(castleView === 'alas' || castleView === 'ambos') && (
                <PrintDeckSheets
                  cards={selectedTabCards}
                  size="tarot"
                  settings={printSettings}
                  previewZoom={previewZoom}
                  previewSide={previewSide}
                  customRitualBacks={customRitualBacks}
                  ritualBackVariants={ritualBackVariants}
                  onEditCard={(c) => setEditingCard(c)}
                />
              )}
              {(castleView === 'prancha' || castleView === 'ambos') && (
                <CastleBaseBoardSheet
                  base={VAULT_DECK.base}
                  previewZoom={previewZoom}
                />
              )}
            </>
          )}

          {/* TAB 5: MESA & BOLSO */}
          {activeTab === 'mesa' && mesaSubTab === 'pocketmod' && (
            <PocketmodSheet previewZoom={previewZoom} />
          )}

          {activeTab === 'mesa' && mesaSubTab === 'boatos' && (
            <PrintDeckSheets
              cards={selectedTabCards}
              size="mini"
              settings={printSettings}
              previewZoom={previewZoom}
              previewSide={previewSide}
              onEditCard={(c) => setEditingCard(c)}
            />
          )}

          {activeTab === 'mesa' && mesaSubTab === 'tents' && (
            <TentCardsSheet
              items={selectedTents}
              cropMarks={printSettings.cropMarks}
              previewZoom={previewZoom}
            />
          )}
        </main>

        {/* FLOATING STUDIO HUD (Bottom-Right of Stage) */}
        <div className="no-print absolute bottom-4 right-5 z-30 flex items-center gap-2">
          <div className="ui-panel rounded-full px-2 py-1.5 flex items-center gap-1 text-xs">
            {/* Collapse / Expand Sidebar */}
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Recolher barra lateral' : 'Expandir barra lateral'}
              aria-label={sidebarOpen ? 'Recolher barra lateral' : 'Expandir barra lateral'}
              className="ui-btn-ghost p-1.5 rounded-full"
            >
              {sidebarOpen ? <PanelLeftClose size={14} /> : <PanelLeftOpen size={14} />}
            </button>

            {/* Frente / Verso inspector (in Sleeve deck mode) */}
            {isDeckMode && printSettings.mode === 'sleeve' && (
              <>
                <span
                  className="w-px h-4 mx-0.5"
                  style={{ background: 'var(--ui-divider)' }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setPreviewSide((s) => (s === 'front' ? 'back' : 'front'))
                  }
                  title="Inspecionar frente ou verso das cartas"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors"
                  style={{
                    background:
                      previewSide === 'back' ? 'var(--ui-accent-soft)' : 'transparent',
                    color: previewSide === 'back' ? 'var(--ui-accent)' : 'var(--ui-text)',
                  }}
                >
                  <FlipHorizontal2 size={13} />
                  <span>{previewSide === 'front' ? 'Frente' : 'Verso'}</span>
                </button>
              </>
            )}

            <span
              className="w-px h-4 mx-0.5"
              style={{ background: 'var(--ui-divider)' }}
            />

            {/* Zoom Controls */}
            <button
              type="button"
              onClick={() => stepZoom(-0.08)}
              title="Diminuir zoom (-)"
              aria-label="Diminuir zoom"
              className="ui-btn-ghost p-1.5 rounded-full"
            >
              <Minus size={13} />
            </button>
            <span className="px-1.5 text-[11px] font-bold tabular-nums min-w-[40px] text-center">
              {Math.round(previewZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => stepZoom(0.08)}
              title="Aumentar zoom (+)"
              aria-label="Aumentar zoom"
              className="ui-btn-ghost p-1.5 rounded-full"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={handleFitZoom}
              title="Ajustar folha à tela (0)"
              className="ui-btn-ghost inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold"
            >
              <Maximize2 size={11} />
              <span>Ajustar</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewZoom(1)}
              title="Escala 100%"
              className="ui-btn-ghost px-2 py-1 rounded-full text-[11px] font-semibold tabular-nums"
              style={{
                color: Math.abs(previewZoom - 1) < 0.01 ? 'var(--ui-accent)' : undefined,
              }}
            >
              100%
            </button>
          </div>
        </div>

        {/* UNDO DELETE TOAST (Bottom-Left of Stage) */}
        {deletedUndo && (
          <div
            role="status"
            className="no-print ui-panel-strong animate-ui-up absolute bottom-4 left-5 z-40 rounded-xl px-3.5 py-2.5 flex items-center gap-3 text-xs"
            style={{
              left: sidebarOpen ? '324px' : '20px',
              borderColor: 'var(--ui-border-strong)',
            }}
          >
            <span>
              Carta <strong>{deletedUndo.card.titulo}</strong> removida.
            </span>
            <button
              type="button"
              onClick={handleUndoDelete}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold ui-btn-accent"
            >
              <Undo2 size={12} />
              <span>Desfazer</span>
            </button>
          </div>
        )}
      </div>

      {/* SHORTCUTS POPOVER MODAL */}
      {showShortcuts && (
        <div
          className="no-print fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4"
          style={{ background: 'var(--ui-backdrop)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowShortcuts(false);
          }}
        >
          <div className="ui-panel-strong animate-ui-modal rounded-2xl max-w-sm w-full p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-medieval font-bold text-sm">
                <Keyboard size={15} style={{ color: 'var(--ui-accent)' }} />
                <span>Atalhos de Estúdio</span>
              </div>
              <button
                type="button"
                onClick={() => setShowShortcuts(false)}
                className="ui-btn-ghost p-1 rounded"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-1.5">
              {[
                ['1 – 5', 'Trocar entre os 5 módulos'],
                ['/', 'Focar busca na sidebar'],
                ['N', 'Criar nova carta (abas de baralho)'],
                ['+ / –', 'Aumentar / diminuir zoom'],
                ['0', 'Ajustar folha A4 à tela (Fit)'],
                ['Esc', 'Fechar modal ou janela'],
                ['Ctrl/Cmd + P', 'Imprimir / Exportar PDF A4'],
              ].map(([key, desc]) => (
                <div
                  key={key}
                  className="flex items-center justify-between py-1 border-b last:border-0"
                  style={{ borderColor: 'var(--ui-divider)' }}
                >
                  <span style={{ color: 'var(--ui-muted)' }}>{desc}</span>
                  <kbd
                    className="px-2 py-0.5 rounded font-mono text-[11px] font-semibold border"
                    style={{
                      background: 'var(--ui-surface-subtle)',
                      borderColor: 'var(--ui-border)',
                    }}
                  >
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {editingCard !== undefined && (
        <CardEditorModal
          initialCard={editingCard}
          defaultType={activeCardType ?? 'item'}
          defaultSize={activeDeckSize}
          customRitualBacks={customRitualBacks}
          ritualBackVariants={ritualBackVariants}
          onSave={handleSaveCard}
          onClose={() => setEditingCard(undefined)}
        />
      )}

      {showMarkdownImport && (
        <MarkdownImportModal
          onImport={handleImportMarkdownCards}
          onClose={() => setShowMarkdownImport(false)}
        />
      )}
    </div>
  );
}
