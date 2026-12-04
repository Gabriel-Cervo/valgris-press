import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Castle,
  Check,
  CheckSquare,
  Copy,
  Download,
  FileCode2,
  Flame,
  HeartPulse,
  Package,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Scissors,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import vaultDeckRaw from './data/vault-deck.json';
import type {
  CardData,
  CardSize,
  CardType,
  ConditionCategory,
  ElementType,
  PrintMode,
  PrintSettings,
  TabId,
  VaultDeckData,
} from './types/cards';
import { ELEMENT_PALETTES } from './lib/palettes';
import { countPrintSheets } from './lib/printLayout';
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

type CastleViewMode = 'alas' | 'prancha' | 'ambos';
type MesaSubTab = 'pocketmod' | 'boatos' | 'tents';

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

const TABS: Array<{ id: TabId; label: string; short: string; icon: React.ReactNode }> = [
  { id: 'itens', label: 'Itens & Consumíveis', short: 'Itens', icon: <Package size={15} /> },
  {
    id: 'condicoes',
    label: 'Condições, Lesões & Traumas',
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

  // Print settings
  const [printSettings, setPrintSettings] = useState<PrintSettings>({
    mode: 'sleeve',
    cropMarks: true,
    bleed: false,
  });
  const [previewZoom, setPreviewZoom] = useState<number>(0.72);

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [elementFilter, setElementFilter] = useState<'all' | ElementType>('all');

  // Modals & notifications
  const [editingCard, setEditingCard] = useState<CardData | null | undefined>(undefined);
  const [showMarkdownImport, setShowMarkdownImport] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [customRitualBacks, setCustomRitualBacks] =
    useState<Partial<Record<ElementType, string>>>(loadInitialBacks);

  const jsonInputRef = useRef<HTMLInputElement>(null);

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

  // Card actions
  const toggleCardSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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
    setCards((prev) => prev.filter((c) => c.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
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
    // Jump to the tab of the first imported card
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

  return (
    <div className="min-h-screen flex flex-col bg-[#efe9dc] text-[#1c1915]">
      {/* ================= TOP STUDIO HEADER (NO-PRINT) ================= */}
      <header className="no-print sticky top-0 z-40 bg-[#fbf8f1]/95 backdrop-blur-md border-b border-[#7d684f]/25 shadow-sm">
        <div className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#9b3123] text-[#fbf8f1] flex items-center justify-center shadow-inner font-medieval font-extrabold text-lg">
              V
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-medieval font-bold text-base tracking-wide text-[#241c15] leading-none">
                  Valgris Press
                </h1>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e8dec8] text-[#4b4135]">
                  A4 Print-and-Play
                </span>
              </div>
              <p className="text-[11px] text-[#6b5e4f] mt-0.5">
                Ateliê de Impressão · França Medieval (OP2 Beta 1.2)
              </p>
            </div>
          </div>

          {/* 5 Main Tabs */}
          <nav className="flex items-center gap-1 bg-[#ede5d4] p-1 rounded-xl border border-[#7d684f]/20">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchQuery('');
                    setElementFilter('all');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#3c3127] text-[#fbf8f1] shadow-sm'
                      : 'text-[#4b4135] hover:bg-white/60'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden">{tab.short}</span>
                </button>
              );
            })}
          </nav>

          {/* Primary Print CTA */}
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1.5 rounded-lg bg-[#f2eadb] border border-[#7d684f]/30 text-xs font-semibold text-[#3c3127] tabular-nums">
              {totalA4Sheets} {totalA4Sheets === 1 ? 'folha A4' : 'folhas A4'}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={totalA4Sheets === 0}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-[#9b3123] hover:bg-[#7e2519] disabled:opacity-45 text-white shadow-sm transition-colors"
            >
              <Printer size={15} />
              <span>Imprimir / Exportar PDF (A4 100%)</span>
            </button>
          </div>
        </div>

        {/* Sub-toolbar: Print Engine Options + Short Print Guide */}
        <div className="px-4 py-2 bg-[#f3ecde] border-t border-[#7d684f]/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {/* Print Mode Selector */}
            {isDeckMode && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#5d5347]">Modo:</span>
                <div className="inline-flex rounded-lg bg-white border border-[#7d684f]/30 p-0.5">
                  {(
                    [
                      { id: 'sleeve', label: 'Só Frente (Sleeve 66×91)' },
                      { id: 'gutter', label: 'Gutter Fold (Sanfona)' },
                      { id: 'duplex', label: 'Duplex Espelhado' },
                    ] as Array<{ id: PrintMode; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setPrintSettings((s) => ({ ...s, mode: m.id }))
                      }
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        printSettings.mode === m.id
                          ? 'bg-[#9b3123] text-white'
                          : 'text-[#4b4135] hover:bg-[#f2eadb]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Crop marks & Bleed toggles */}
            {(isDeckMode || (activeTab === 'mesa' && mesaSubTab === 'tents')) && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium text-[#3c3127]">
                <input
                  type="checkbox"
                  checked={printSettings.cropMarks}
                  onChange={(e) =>
                    setPrintSettings((s) => ({ ...s, cropMarks: e.target.checked }))
                  }
                  className="accent-[#9b3123] rounded"
                />
                <Scissors size={13} className="text-[#6b5e4f]" />
                <span>Marcas de corte</span>
              </label>
            )}

            {isDeckMode && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-medium text-[#3c3127]">
                <input
                  type="checkbox"
                  checked={printSettings.bleed}
                  onChange={(e) =>
                    setPrintSettings((s) => ({ ...s, bleed: e.target.checked }))
                  }
                  className="accent-[#9b3123] rounded"
                />
                <span>Sangria (+3 mm)</span>
              </label>
            )}

            {/* Size toggles for Conditions (Poker / Mini) & Rituals (Tarot / Poker) */}
            {activeTab === 'condicoes' && (
              <div className="flex items-center gap-1 bg-white border border-[#7d684f]/30 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setConditionSize('poker')}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    conditionSize === 'poker'
                      ? 'bg-[#3c3127] text-white'
                      : 'text-[#4b4135]'
                  }`}
                >
                  Poker 3×3 (9/A4)
                </button>
                <button
                  type="button"
                  onClick={() => setConditionSize('mini')}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    conditionSize === 'mini'
                      ? 'bg-[#3c3127] text-white'
                      : 'text-[#4b4135]'
                  }`}
                >
                  Mini Euro 4×4 (16/A4)
                </button>
              </div>
            )}

            {activeTab === 'rituais' && (
              <div className="flex items-center gap-1 bg-white border border-[#7d684f]/30 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setRitualSize('tarot')}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    ritualSize === 'tarot'
                      ? 'bg-[#3c3127] text-white'
                      : 'text-[#4b4135]'
                  }`}
                >
                  Tarot 2×2 (4/A4)
                </button>
                <button
                  type="button"
                  onClick={() => setRitualSize('poker')}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    ritualSize === 'poker'
                      ? 'bg-[#3c3127] text-white'
                      : 'text-[#4b4135]'
                  }`}
                >
                  Poker 3×3 (9/A4)
                </button>
              </div>
            )}

            {/* Castle view toggle */}
            {activeTab === 'castelo' && (
              <div className="flex items-center gap-1 bg-white border border-[#7d684f]/30 rounded-lg p-0.5">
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
                    className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                      castleView === v.id
                        ? 'bg-[#3c3127] text-white'
                        : 'text-[#4b4135]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            )}

            {/* Mesa & Bolso sub-tool selector */}
            {activeTab === 'mesa' && (
              <div className="flex items-center gap-1 bg-white border border-[#7d684f]/30 rounded-lg p-0.5">
                {(
                  [
                    { id: 'pocketmod', label: 'Pocketmod OP2 (8 painéis)' },
                    { id: 'boatos', label: 'Mini-Cards Boatos (4×4)' },
                    { id: 'tents', label: 'Tent Cards (4 Cavaletes)' },
                  ] as Array<{ id: MesaSubTab; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setMesaSubTab(s.id)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-semibold ${
                      mesaSubTab === s.id
                        ? 'bg-[#3c3127] text-white'
                        : 'text-[#4b4135]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right side: Zoom + Print instruction pill */}
          <div className="flex items-center gap-3">
            <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] text-[#5d5347] bg-[#fbf8f1] px-2.5 py-1 rounded-md border border-[#7d684f]/25">
              <Sparkles size={12} className="text-[#9b3123]" />
              <span>
                PDF: <strong>A4 · Margens Nenhuma · Escala 100% · Gráficos de plano de fundo ✓</strong>
              </span>
            </span>

            <select
              aria-label="Zoom da prévia"
              value={previewZoom}
              onChange={(e) => setPreviewZoom(Number(e.target.value))}
              className="rounded-md border border-[#7d684f]/30 bg-white px-2 py-1 text-[11px] font-semibold text-[#3c3127]"
            >
              <option value={0.55}>Zoom 55%</option>
              <option value={0.72}>Zoom 72%</option>
              <option value={0.88}>Zoom 88%</option>
              <option value={1}>Zoom 100%</option>
            </select>
          </div>
        </div>
      </header>

      {/* ================= MAIN WORKSPACE ================= */}
      <div className="flex-1 flex min-h-0">
        {/* LEFT SIDEBAR (NO-PRINT) */}
        <aside className="no-print w-[330px] shrink-0 bg-[#fbf8f1] border-r border-[#7d684f]/25 flex flex-col max-h-[calc(100vh-104px)] sticky top-[104px]">
          {/* Action Buttons */}
          <div className="p-3 border-b border-[#7d684f]/20 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setEditingCard(null)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#3c3127] hover:bg-[#2c2219] text-[#fbf8f1] text-xs font-semibold"
              >
                <Plus size={14} />
                <span>Nova Carta</span>
              </button>
              <button
                type="button"
                onClick={() => setShowMarkdownImport(true)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#f2eadb] border border-[#7d684f]/35 text-[#3c3127] text-xs font-semibold"
              >
                <FileCode2 size={14} className="text-[#9b3123]" />
                <span>Colar ```card</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-1 text-[11px]">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded border border-[#7d684f]/25 bg-[#f4ede0] hover:bg-[#eadfcb] text-[#4b4135] font-medium"
              >
                <Download size={12} />
                <span>Exportar JSON</span>
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded border border-[#7d684f]/25 bg-[#f4ede0] hover:bg-[#eadfcb] text-[#4b4135] font-medium"
              >
                <Upload size={12} />
                <span>Importar</span>
              </button>
              <button
                type="button"
                title="Recarregar cartas sincronizadas do Vault Obsidian"
                onClick={handleResetToVault}
                className="p-1.5 rounded border border-[#7d684f]/25 bg-[#f4ede0] hover:bg-[#eadfcb] text-[#4b4135]"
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

          {/* Sidebar Body depending on tab */}
          {activeTab === 'mesa' && mesaSubTab === 'pocketmod' && (
            <div className="p-4 text-xs text-[#4b4135] space-y-3 overflow-y-auto">
              <div className="font-medieval font-bold text-sm text-[#2c2219]">
                Pocketmod OP2 Beta 1.2
              </div>
              <p className="leading-relaxed">
                Guia de bolso em <strong>1 folha A4</strong> que dobra em um livreto de{' '}
                <strong>8 páginas A7</strong> sem grampeador — ideal para entregar à Cris na estreia de{' '}
                <em>A Noite de Yule</em>.
              </p>
              <div className="rounded-lg bg-[#f2eadb] p-3 border border-[#7d684f]/25 space-y-1.5">
                <div className="font-semibold text-[#2c2219]">8 Painéis incluídos:</div>
                <ol className="list-decimal pl-4 space-y-0.5 text-[11px]">
                  <li>Capa & Regra em 10 Segundos</li>
                  <li>Passos d4→d12 + d20 Paranormal & Ajuda</li>
                  <li>Testes, Críticos & Tabela 1d8</li>
                  <li>Combate em 3 Fases & Manobras</li>
                  <li>Dano, Armadura (PA) & Primeiros Socorros</li>
                  <li>Lesões, Traumas & Dado de Pavor</li>
                  <li>Ciclo Elemental & 5 Estados da Membrana</li>
                  <li>Ações Rápidas, Investigação & Acordo do Diabo</li>
                </ol>
              </div>
              <p className="text-[11px] text-[#6b5e4f]">
                Na hora de imprimir, o layout rotaciona automaticamente para A4 retrato (210×297 mm) sem cortes!
              </p>
            </div>
          )}

          {activeTab === 'mesa' && mesaSubTab === 'tents' && (
            <div className="p-3 space-y-2 overflow-y-auto flex-1">
              <div className="flex items-center justify-between text-xs pb-1 border-b border-[#7d684f]/20">
                <span className="font-medieval font-bold text-[#2c2219]">
                  Cavaletes ({selectedTents.length}/{allTentItems.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedTentIds(new Set(allTentItems.map((t) => t.id)))
                  }
                  className="text-[11px] font-semibold text-[#9b3123] hover:underline"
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
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#f4ede0] border-[#7d684f]/45'
                        : 'bg-white border-[#7d684f]/20 opacity-65'
                    }`}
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
                      className="mt-0.5 accent-[#9b3123]"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#2c2219] truncate">
                        {label}
                      </div>
                      <div className="text-[11px] text-[#6b5e4f] truncate">{sub}</div>
                    </div>
                  </label>
                );
              })}
              <p className="text-[11px] text-[#6b5e4f] pt-2 leading-relaxed">
                Cada folha A4 comporta <strong>4 cavaletes</strong> (2×2). Os 4 PJs fecham exatamente 1 folha A4; marcar o cavalete da Membrana gera uma 2ª folha.
              </p>
            </div>
          )}

          {activeTab === 'castelo' && castleView === 'prancha' && (
            <div className="p-4 text-xs text-[#4b4135] space-y-3 overflow-y-auto">
              <div className="font-medieval font-bold text-sm text-[#2c2219]">
                Prancha A4 da Base
              </div>
              <p className="leading-relaxed">
                Folha A4 única dobrável ao meio: metade superior traz a{' '}
                <strong>Trilha de Nível de Atenção (0–6)</strong>, tabela <code>1d8</code> de complicações,{' '}
                <strong>Pratas do Grupo ({VAULT_DECK.base.pratasAtuais})</strong> e{' '}
                <strong>Dado de Suprimento ({VAULT_DECK.base.dadoSuprimentoAtual})</strong>.
              </p>
              <p className="leading-relaxed">
                Metade inferior traz a cola completa dos{' '}
                <strong>{VAULT_DECK.base.arcanos.length} Arcanos Maiores</strong> da{' '}
                <strong>Biblioteca Infinita</strong> (Luz / Ambíguas / Preço) com a Escalada de Preço e limite por passo de <code>Bruxaria</code>.
              </p>
            </div>
          )}

          {/* Card Deck Selector Sidebar */}
          {activeCardType && !(activeTab === 'castelo' && castleView === 'prancha') && (
            <>
              {/* Search & filters */}
              <div className="p-3 border-b border-[#7d684f]/20 space-y-2">
                <div className="relative">
                  <Search
                    size={13}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#7d684f]"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar carta..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#7d684f]/30 bg-white text-xs focus:outline-none focus:border-[#9b3123]"
                  />
                </div>

                {activeTab === 'condicoes' && (
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', label: 'Todas' },
                        { id: 'essencial', label: 'Essenciais (6)' },
                        { id: 'lesao', label: 'Lesões (10)' },
                        { id: 'trauma', label: 'Traumas (7)' },
                      ] as Array<{ id: 'all' | ConditionCategory; label: string }>
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setConditionFilter(f.id)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          conditionFilter === f.id
                            ? 'bg-[#3c3127] text-white border-[#3c3127]'
                            : 'bg-white text-[#4b4135] border-[#7d684f]/30'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <select
                    aria-label="Filtrar por elemento"
                    value={elementFilter}
                    onChange={(e) =>
                      setElementFilter(e.target.value as 'all' | ElementType)
                    }
                    className="rounded border border-[#7d684f]/30 bg-white px-2 py-1 text-[11px] text-[#3c3127]"
                  >
                    <option value="all">Todos os elementos</option>
                    {Object.values(ELEMENT_PALETTES).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllVisible}
                      className="text-[#9b3123] font-semibold hover:underline"
                    >
                      Todas ({tabCards.length})
                    </button>
                    <span className="text-[#b5a795]">·</span>
                    <button
                      type="button"
                      onClick={clearAllVisible}
                      className="text-[#6b5e4f] font-semibold hover:underline"
                    >
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-[#5d5347] font-medium">
                  Selecionadas para impressão:{' '}
                  <strong className="text-[#2c2219]">
                    {selectedTabCards.length} / {tabCards.length}
                  </strong>
                </div>
              </div>

              {/* Card list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                {tabCards.map((card) => {
                  const selected = selectedIds.has(card.id);
                  const palette = ELEMENT_PALETTES[card.elemento];
                  return (
                    <div
                      key={card.id}
                      className={`group rounded-lg border p-2 transition-colors ${
                        selected
                          ? 'bg-white border-[#7d684f]/40 shadow-sm'
                          : 'bg-[#f4ede0]/60 border-[#7d684f]/15 opacity-65'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCardSelection(card.id)}
                          className="mt-0.5 text-[#9b3123] shrink-0"
                          aria-label={`Selecionar ${card.titulo}`}
                        >
                          {selected ? <CheckSquare size={15} /> : <Square size={15} className="text-[#8a7d6c]" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: palette.accent }}
                            />
                            <span className="text-xs font-bold text-[#241c15] truncate">
                              {card.titulo}
                            </span>
                            {card.ativa && (
                              <span className="text-[9px] font-bold uppercase px-1 py-0.2 rounded bg-[#c9953c]/25 text-[#6b4809]">
                                Ativa
                              </span>
                            )}
                            {card.exemplo && (
                              <span className="text-[9px] font-bold uppercase px-1 py-0.2 rounded bg-amber-100 text-amber-900">
                                Exemplo
                              </span>
                            )}
                          </div>
                          {card.subtitulo && (
                            <div className="text-[10.5px] text-[#6b5e4f] truncate">
                              {card.subtitulo}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-1.5 pl-6 flex items-center justify-between gap-1">
                        <span className="text-[10px] text-[#8a7d6c] truncate">
                          {card.cargas === 'unico'
                            ? 'Uso único'
                            : typeof card.cargas === 'number'
                              ? `${card.cargas} cargas`
                              : card.codigo || card.circulo || palette.label}
                        </span>

                        <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100">
                          <button
                            type="button"
                            title="Editar carta"
                            onClick={() => setEditingCard(card)}
                            className="p-1 rounded hover:bg-[#efe6d4] text-[#4b4135]"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            title="Duplicar carta"
                            onClick={() => handleDuplicateCard(card)}
                            className="p-1 rounded hover:bg-[#efe6d4] text-[#4b4135]"
                          >
                            <Copy size={12} />
                          </button>
                          <button
                            type="button"
                            title="Copiar bloco ```card para Obsidian"
                            onClick={() => handleCopyCardMd(card)}
                            className="p-1 rounded hover:bg-[#efe6d4] text-[#4b4135]"
                          >
                            {copiedId === card.id ? (
                              <Check size={12} className="text-emerald-700" />
                            ) : (
                              <FileCode2 size={12} />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Remover carta"
                            onClick={() => handleDeleteCard(card.id)}
                            className="p-1 rounded hover:bg-red-50 text-[#9b3123]"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </aside>

        {/* MAIN PRINT PREVIEW STAGE */}
        <main className="print-only-container flex-1 overflow-auto bg-[#ddd5c4]">
          <div className="max-w-5xl mx-auto px-4 pt-4">
            {activeTab === 'rituais' && (
              <RitualBackCustomizer
                customBacks={customRitualBacks}
                onSetCustomBack={handleSetCustomBack}
              />
            )}
          </div>

          {/* TAB 1, 2, 3: CARD DECKS */}
          {(activeTab === 'itens' ||
            activeTab === 'condicoes' ||
            activeTab === 'rituais') && (
            <PrintDeckSheets
              cards={selectedTabCards}
              size={activeDeckSize}
              settings={printSettings}
              previewZoom={previewZoom}
              customRitualBacks={customRitualBacks}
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
                  customRitualBacks={customRitualBacks}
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
      </div>

      {/* MODALS */}
      {editingCard !== undefined && (
        <CardEditorModal
          initialCard={editingCard}
          defaultType={activeCardType ?? 'item'}
          defaultSize={activeDeckSize}
          customRitualBacks={customRitualBacks}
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
