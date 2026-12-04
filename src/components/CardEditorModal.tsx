import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Ruler, X } from 'lucide-react';
import type {
  CardData,
  CardSize,
  CardType,
  ConditionCategory,
  ElementBackVariants,
  ElementType,
} from '../types/cards';
import {
  AVAILABLE_ICONS,
  DEFAULT_SIZE_BY_TYPE,
  ELEMENT_PALETTES,
} from '../lib/palettes';
import { serializeCardToMarkdown, slugify } from '../lib/cardParser';
import { CardFace } from './CardFace';
import { CardBack } from './CardBack';
import { CardIcon } from './CardIcon';

const ICON_LABELS_PT: Record<string, string> = {
  flask: 'Frasco / Poção',
  shield: 'Escudo / Proteção',
  flame: 'Chama / Fogo',
  book: 'Grimório / Livro',
  skull: 'Crânio / Morte',
  eye: 'Olho / Visão',
  compass: 'Bússola / Guia',
  scroll: 'Pergaminho',
  sparkles: 'Arcano / Brilho',
  heart: 'Coração / Sangue',
  swords: 'Espadas / Combate',
  castle: 'Castelo / Ala',
  feather: 'Pena / Escrita',
  coins: 'Moedas / Prata',
  alert: 'Alerta / Perigo',
  bell: 'Sino / Pulso',
  key: 'Chave / Acesso',
  moon: 'Lua / Noite',
  sun: 'Sol / Luz',
  paw: 'Fera / Rastro',
  leaf: 'Erva / Cura',
  bandage: 'Curativo / Lesão',
  brain: 'Mente / Trauma',
  droplet: 'Gota / Elixir',
  hourglass: 'Ampulheta / Tempo',
  zap: 'Raio / Energia',
  ghost: 'Espectro / Medo',
  hammer: 'Martelo / Forja',
  wheat: 'Colheita / Suprimento',
  crown: 'Coroa / Nobreza',
};

interface CardEditorModalProps {
  initialCard: CardData | null;
  defaultType: CardType;
  defaultSize: CardSize;
  customRitualBacks?: Partial<Record<ElementType, string>>;
  ritualBackVariants?: ElementBackVariants;
  onSave: (card: CardData) => void;
  onClose: () => void;
}

export const CardEditorModal: React.FC<CardEditorModalProps> = ({
  initialCard,
  defaultType,
  defaultSize,
  customRitualBacks,
  ritualBackVariants,
  onSave,
  onClose,
}) => {
  const [tipo, setTipo] = useState<CardType>(initialCard?.tipo ?? defaultType);
  const [titulo, setTitulo] = useState(initialCard?.titulo ?? '');
  const [subtitulo, setSubtitulo] = useState(initialCard?.subtitulo ?? '');
  const [elemento, setElemento] = useState<ElementType>(
    initialCard?.elemento ?? (defaultType === 'ritual' ? 'conhecimento' : 'mundano')
  );
  const [icone, setIcone] = useState(initialCard?.icone ?? 'sparkles');
  const [tamanho, setTamanho] = useState<CardSize>(initialCard?.tamanho ?? defaultSize);
  const [manualSizeTouched, setManualSizeTouched] = useState(Boolean(initialCard));
  const [custo, setCusto] = useState(initialCard?.custo ?? '');
  const [cargasRaw, setCargasRaw] = useState(
    initialCard?.cargas !== undefined ? String(initialCard.cargas) : ''
  );
  const [efeito, setEfeito] = useState(initialCard?.efeito ?? '');
  const [flavor, setFlavor] = useState(initialCard?.flavor ?? '');
  const [circulo, setCirculo] = useState(initialCard?.circulo ?? '1º Círculo');
  const [dt, setDt] = useState(initialCard?.dt ?? 'DT 7');
  const [execucao, setExecucao] = useState(
    initialCard?.execucao ?? '2 ações (1 c/ símbolo)'
  );
  const [alcance, setAlcance] = useState(initialCard?.alcance ?? 'Curto');
  const [duracao, setDuracao] = useState(initialCard?.duracao ?? 'Cena');
  const [ativa, setAtiva] = useState(initialCard?.ativa ?? false);
  const [beneficio, setBeneficio] = useState(initialCard?.beneficio ?? '');
  const [preparo, setPreparo] = useState(initialCard?.preparo ?? '');
  const [relogio, setRelogio] = useState(initialCard?.relogio ?? 4);
  const [codigo, setCodigo] = useState(initialCard?.codigo ?? '');
  const [categoriaCondicao, setCategoriaCondicao] = useState<ConditionCategory>(
    initialCard?.categoriaCondicao ?? 'essencial'
  );
  const [showBack, setShowBack] = useState(false);
  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [copied, setCopied] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);

  // Close on Esc
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleTypeChange = (nextTipo: CardType) => {
    setTipo(nextTipo);
    if (!initialCard && !manualSizeTouched) {
      setTamanho(DEFAULT_SIZE_BY_TYPE[nextTipo]);
    }
    if (!initialCard && nextTipo === 'ritual' && elemento === 'mundano') {
      setElemento('conhecimento');
    }
  };

  const previewCard = useMemo<CardData>(() => {
    let parsedCargas: number | 'unico' | undefined;
    const trimC = cargasRaw.trim().toLowerCase();
    if (trimC === 'unico' || trimC === 'único') {
      parsedCargas = 'unico';
    } else if (trimC && !Number.isNaN(Number(trimC)) && Number(trimC) > 0) {
      parsedCargas = Math.min(Number.parseInt(trimC, 10), 10);
    }

    return {
      id:
        initialCard?.id ??
        `${tipo}-${slugify(titulo || 'nova-carta')}-${Date.now().toString(36)}`,
      tipo,
      titulo: titulo.trim() || 'Nova Carta',
      subtitulo: subtitulo.trim() || undefined,
      elemento,
      icone,
      custo: custo.trim() || undefined,
      cargas: tipo === 'item' ? parsedCargas : undefined,
      efeito: efeito.trim(),
      flavor: flavor.trim() || undefined,
      tamanho,
      circulo: tipo === 'ritual' ? circulo.trim() || undefined : undefined,
      dt: tipo === 'ritual' ? dt.trim() || undefined : undefined,
      execucao: tipo === 'ritual' ? execucao.trim() || undefined : undefined,
      alcance: tipo === 'ritual' ? alcance.trim() || undefined : undefined,
      duracao: tipo === 'ritual' ? duracao.trim() || undefined : undefined,
      ativa: tipo === 'ala' ? ativa : undefined,
      beneficio: tipo === 'ala' ? beneficio.trim() || undefined : undefined,
      preparo: tipo === 'ala' ? preparo.trim() || undefined : undefined,
      relogio: tipo === 'ala' ? relogio : undefined,
      codigo: tipo === 'condicao' ? codigo.trim() || undefined : undefined,
      categoriaCondicao: tipo === 'condicao' ? categoriaCondicao : undefined,
      exemplo: false,
      origem: initialCard?.origem ?? 'Ateliê Valgris Press',
      custom: true,
    };
  }, [
    initialCard,
    tipo,
    titulo,
    subtitulo,
    elemento,
    icone,
    custo,
    cargasRaw,
    efeito,
    flavor,
    tamanho,
    circulo,
    dt,
    execucao,
    alcance,
    duracao,
    ativa,
    beneficio,
    preparo,
    relogio,
    codigo,
    categoriaCondicao,
  ]);

  // Real physical overflow detection inside live card preview
  useEffect(() => {
    if (showBack) {
      setHasOverflow(false);
      return;
    }
    const frame = requestAnimationFrame(() => {
      const container = previewRef.current;
      if (!container) return;
      const bodyEl = container.querySelector<HTMLElement>('[data-card-body="true"]');
      if (!bodyEl) {
        setHasOverflow(false);
        return;
      }
      setHasOverflow(bodyEl.scrollHeight > bodyEl.clientHeight + 2);
    });
    return () => cancelAnimationFrame(frame);
  }, [previewCard, showBack]);

  const handleCopyMarkdown = () => {
    const md = serializeCardToMarkdown(previewCard);
    navigator.clipboard?.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(previewCard);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 backdrop-blur-sm flex items-center justify-center p-4"
      style={{ background: 'var(--ui-backdrop)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-editor-title"
        className="ui-panel-strong animate-ui-modal rounded-2xl max-w-5xl w-full max-h-[92vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            borderColor: 'var(--ui-divider)',
            background: 'transparent',
          }}
        >
          <div>
            <h2
              id="card-editor-title"
              className="font-medieval font-bold text-xl leading-tight"
            >
              {initialCard ? 'Editar Carta' : 'Criar Nova Carta'}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ui-muted)' }}>
              Suporta <code>**negrito**</code>, <code>*itálico*</code> e{' '}
              <code>`código`</code> — prévia em escala física real.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              title="Copiar bloco ```card para Obsidian"
              className="ui-btn-secondary flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
            >
              {copied ? (
                <Check size={14} className="text-emerald-500" />
              ) : (
                <Copy size={14} />
              )}
              <span>{copied ? 'Card copiado!' : 'Copiar card'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar editor (Esc)"
              className="ui-btn-ghost p-1.5 rounded-lg"
              style={{ color: 'var(--ui-muted)' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6 px-6 py-5"
        >
          {/* Left Form */}
          <div className="md:col-span-7 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Tipo
                </span>
                <select
                  value={tipo}
                  onChange={(e) => handleTypeChange(e.target.value as CardType)}
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <option value="item">Item / Consumível</option>
                  <option value="condicao">Condição / Lesão / Trauma</option>
                  <option value="ritual">Ritual</option>
                  <option value="ala">Ala do Castelo</option>
                  <option value="boato">Boato Secreto</option>
                </select>
              </label>

              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Elemento
                </span>
                <select
                  value={elemento}
                  onChange={(e) => setElemento(e.target.value as ElementType)}
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                >
                  {Object.values(ELEMENT_PALETTES).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Tamanho
                </span>
                <select
                  value={tamanho}
                  onChange={(e) => {
                    setTamanho(e.target.value as CardSize);
                    setManualSizeTouched(true);
                  }}
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <option value="poker">Poker (63×88 mm)</option>
                  <option value="tarot">Tarot (70×120 mm)</option>
                  <option value="mini">Mini Euro (45×68 mm)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Título *
                </span>
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Bálsamo de Confrei"
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Subtítulo
                </span>
                <input
                  type="text"
                  value={subtitulo}
                  onChange={(e) => setSubtitulo(e.target.value)}
                  placeholder="Ex.: Consumível · Herborista"
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                />
              </label>
            </div>

            {/* Visual Icon Picker Grid */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Ícone
                </span>
                <span className="text-[11px]" style={{ color: 'var(--ui-muted)' }}>
                  {ICON_LABELS_PT[icone] ?? icone}
                </span>
              </div>
              <div
                className="grid grid-cols-10 gap-1 p-1.5 rounded-lg border"
                style={{
                  background: 'var(--ui-surface-subtle)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                {AVAILABLE_ICONS.map((ic) => {
                  const selected = icone === ic;
                  return (
                    <button
                      key={ic}
                      type="button"
                      title={ICON_LABELS_PT[ic] ?? ic}
                      aria-label={ICON_LABELS_PT[ic] ?? ic}
                      aria-pressed={selected}
                      onClick={() => setIcone(ic)}
                      className="h-6.5 py-1 rounded-md flex items-center justify-center transition-colors ui-btn-ghost"
                      style={{
                        background: selected ? 'var(--ui-accent-soft)' : 'transparent',
                        color: selected ? 'var(--ui-accent)' : 'var(--ui-muted)',
                        border: selected
                          ? '1px solid var(--ui-accent)'
                          : '1px solid transparent',
                      }}
                    >
                      <CardIcon name={ic} size={13.5} strokeWidth={2} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`grid gap-2.5 ${
                tipo === 'condicao'
                  ? 'grid-cols-3'
                  : tipo === 'item' || tipo === 'ritual'
                    ? 'grid-cols-2'
                    : 'grid-cols-1'
              }`}
            >
              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  {tipo === 'ritual' ? 'Custo (PD)' : 'Custo / Uso'}
                </span>
                <input
                  type="text"
                  value={custo}
                  onChange={(e) => setCusto(e.target.value)}
                  placeholder={tipo === 'ritual' ? '3 PD' : '1 ação + **1 PD**'}
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                />
              </label>

              {tipo === 'item' && (
                <label className="block">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Cargas (nº ou unico)
                  </span>
                  <input
                    type="text"
                    value={cargasRaw}
                    onChange={(e) => setCargasRaw(e.target.value)}
                    placeholder="3 ou unico"
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
              )}

              {tipo === 'condicao' && (
                <>
                  <label className="block">
                    <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                      Categoria
                    </span>
                    <select
                      value={categoriaCondicao}
                      onChange={(e) =>
                        setCategoriaCondicao(e.target.value as ConditionCategory)
                      }
                      className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                    >
                      <option value="essencial">Essencial</option>
                      <option value="lesao">Lesão (0 PV)</option>
                      <option value="trauma">Trauma (0 PD)</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                      Código / d20
                    </span>
                    <input
                      type="text"
                      value={codigo}
                      onChange={(e) => setCodigo(e.target.value)}
                      placeholder="Ex.: d20: 11"
                      className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                    />
                  </label>
                </>
              )}

              {tipo === 'ritual' && (
                <label className="block">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Círculo
                  </span>
                  <input
                    type="text"
                    value={circulo}
                    onChange={(e) => setCirculo(e.target.value)}
                    placeholder="1º Círculo"
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
              )}
            </div>

            {tipo === 'ritual' && (
              <div className="grid grid-cols-12 gap-2.5">
                <label className="block col-span-2">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    DT
                  </span>
                  <input
                    type="text"
                    value={dt}
                    onChange={(e) => setDt(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2 py-1.5 text-xs"
                  />
                </label>
                <label className="block col-span-4">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Execução
                  </span>
                  <input
                    type="text"
                    value={execucao}
                    onChange={(e) => setExecucao(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="block col-span-3">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Alcance
                  </span>
                  <input
                    type="text"
                    value={alcance}
                    onChange={(e) => setAlcance(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="block col-span-3">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Duração
                  </span>
                  <input
                    type="text"
                    value={duracao}
                    onChange={(e) => setDuracao(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
              </div>
            )}

            {tipo === 'ala' ? (
              <>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ativa}
                      onChange={(e) => setAtiva(e.target.checked)}
                      className="rounded"
                      style={{ accentColor: 'var(--ui-accent)' }}
                    />
                    <span>Ala Ativa / Restaurada no Castelo</span>
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold">
                    <span style={{ color: 'var(--ui-muted)' }}>Relógio:</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={relogio}
                      onChange={(e) => setRelogio(Number(e.target.value) || 4)}
                      className="ui-input w-14 rounded-lg px-2 py-1 text-xs"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Benefício Permanente
                  </span>
                  <textarea
                    rows={2}
                    value={beneficio}
                    onChange={(e) => setBeneficio(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                    Vantagem de Preparação (1×/jornada)
                  </span>
                  <textarea
                    rows={2}
                    value={preparo}
                    onChange={(e) => setPreparo(e.target.value)}
                    className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                  />
                </label>
              </>
            ) : (
              <label className="block">
                <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                  Efeito / Regra *
                </span>
                <textarea
                  rows={4}
                  required
                  value={efeito}
                  onChange={(e) => setEfeito(e.target.value)}
                  placeholder="Descreva a regra curta e direta..."
                  className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
                />
              </label>
            )}

            <label className="block">
              <span className="font-semibold" style={{ color: 'var(--ui-muted)' }}>
                Texto de Sabor (opcional)
              </span>
              <input
                type="text"
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                placeholder="Frase curta em itálico no rodapé..."
                className="ui-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-xs"
              />
            </label>
          </div>

          {/* Right Live Preview */}
          <div
            className="md:col-span-5 flex flex-col items-center justify-center rounded-xl p-4 border gap-3"
            style={{
              background: 'var(--ui-desk)',
              borderColor: 'var(--ui-border)',
            }}
          >
            {/* Preview Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <div
                className="inline-flex rounded-lg p-0.5 border"
                style={{
                  background: 'var(--ui-segment-bg)',
                  borderColor: 'var(--ui-border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowBack(false)}
                  className="px-3 py-1 rounded-md text-xs font-semibold transition-colors"
                  style={{
                    background: !showBack ? 'var(--ui-segment-active)' : 'transparent',
                    color: !showBack ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                  }}
                >
                  Frente
                </button>
                <button
                  type="button"
                  onClick={() => setShowBack(true)}
                  className="px-3 py-1 rounded-md text-xs font-semibold transition-colors"
                  style={{
                    background: showBack ? 'var(--ui-segment-active)' : 'transparent',
                    color: showBack ? 'var(--ui-segment-active-text)' : 'var(--ui-muted)',
                  }}
                >
                  Verso
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowSafeGuides((v) => !v)}
                aria-pressed={showSafeGuides}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors"
                style={{
                  background: showSafeGuides
                    ? 'var(--ui-accent-soft)'
                    : 'var(--ui-surface-strong)',
                  borderColor: showSafeGuides ? 'var(--ui-accent)' : 'var(--ui-border)',
                  color: showSafeGuides ? 'var(--ui-accent)' : 'var(--ui-text)',
                }}
              >
                <Ruler size={13} />
                <span>Guias 3 mm</span>
              </button>
            </div>

            {/* Physical Card Preview */}
            <div
              ref={previewRef}
              className="relative shadow-2xl rounded-[2mm] overflow-hidden border border-black/25"
              style={{
                width:
                  tamanho === 'tarot' ? '70mm' : tamanho === 'mini' ? '45mm' : '63mm',
                height:
                  tamanho === 'tarot' ? '120mm' : tamanho === 'mini' ? '68mm' : '88mm',
              }}
            >
              {showBack ? (
                <CardBack
                  card={previewCard}
                  customRitualBacks={customRitualBacks}
                  ritualBackVariants={ritualBackVariants}
                />
              ) : (
                <CardFace card={previewCard} displaySize={tamanho} />
              )}

              {/* Optional 3 mm Safe Zone & Trim Overlay */}
              {showSafeGuides && (
                <div className="pointer-events-none absolute inset-0 z-30">
                  <div
                    className="absolute inset-0"
                    style={{
                      border: '0.4mm solid rgba(220, 38, 38, 0.78)',
                    }}
                  />
                  <div
                    className="absolute"
                    style={{
                      inset: '3mm',
                      border: '0.35mm dashed rgba(14, 165, 233, 0.92)',
                      boxShadow: 'inset 0 0 0 0.2mm rgba(255,255,255,0.4)',
                    }}
                  />
                </div>
              )}
            </div>

            {/* Real Overflow Warning */}
            {hasOverflow && (
              <div
                className="w-full rounded-lg px-3 py-2 text-[11px] flex items-start gap-2 animate-ui-up"
                style={{
                  background: 'var(--ui-warn-bg)',
                  border: '1px solid var(--ui-warn-border)',
                  color: 'var(--ui-warn-text)',
                }}
              >
                <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                <span>
                  Texto excede o espaço físico da carta — encurte o efeito ou mude o
                  tamanho para <strong>Tarot</strong> / <strong>Poker</strong>.
                </span>
              </div>
            )}

            <div className="text-[11px] tabular-nums text-center" style={{ color: 'var(--ui-muted)' }}>
              Corte final:{' '}
              <strong>
                {tamanho === 'tarot'
                  ? '70 × 120 mm (Tarot)'
                  : tamanho === 'mini'
                    ? '45 × 68 mm (Mini Euro)'
                    : '63 × 88 mm (Poker)'}
              </strong>
              {showSafeGuides && (
                <div className="mt-1 flex items-center justify-center gap-3 text-[10.5px]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 bg-red-500 inline-block" />
                    Corte
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 border-t border-dashed border-sky-400 inline-block" />
                    Zona segura 3 mm
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Footer Submit */}
          <div
            className="md:col-span-12 flex items-center justify-end gap-2 pt-4 border-t"
            style={{ borderColor: 'var(--ui-divider)', background: 'transparent' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-ghost px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="ui-btn-accent px-5 py-2 rounded-lg text-xs font-semibold shadow-sm"
            >
              Salvar Carta no Baralho
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
