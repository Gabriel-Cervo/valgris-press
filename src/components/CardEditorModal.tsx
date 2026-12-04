import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import type { CardData, CardSize, CardType, ElementType } from '../types/cards';
import { AVAILABLE_ICONS, ELEMENT_PALETTES } from '../lib/palettes';
import { serializeCardToMarkdown, slugify } from '../lib/cardParser';
import { CardFace } from './CardFace';
import { CardBack } from './CardBack';

interface CardEditorModalProps {
  initialCard: CardData | null;
  defaultType: CardType;
  defaultSize: CardSize;
  customRitualBacks?: Partial<Record<ElementType, string>>;
  onSave: (card: CardData) => void;
  onClose: () => void;
}

export const CardEditorModal: React.FC<CardEditorModalProps> = ({
  initialCard,
  defaultType,
  defaultSize,
  customRitualBacks,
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
  const [showBack, setShowBack] = useState(false);
  const [copied, setCopied] = useState(false);

  const buildCard = (): CardData => {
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
      categoriaCondicao: initialCard?.categoriaCondicao,
      exemplo: false,
      origem: initialCard?.origem ?? 'Ateliê Valgris Press',
      custom: true,
    };
  };

  const previewCard = buildCard();

  const handleCopyMarkdown = () => {
    const md = serializeCardToMarkdown(previewCard);
    navigator.clipboard?.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(buildCard());
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#fbf8f1] border border-[#7d684f]/40 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#7d684f]/25 bg-[#f2eadb]">
          <div>
            <h2 className="font-medieval font-bold text-base text-[#2c2219]">
              {initialCard ? 'Editar Carta' : 'Criar Nova Carta'}
            </h2>
            <p className="text-xs text-[#6b5e4f]">
              Suporta <code>**negrito**</code>, <code>*itálico*</code> e <code>`código`</code>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#7d684f]/40 bg-white hover:bg-[#f6f0e4] text-[#3c3127]"
            >
              {copied ? <Check size={14} className="text-emerald-700" /> : <Copy size={14} />}
              {copied ? 'Bloco ```card copiado!' : 'Copiar ```card'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-black/10 text-[#5d5347]"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-5 p-5"
        >
          {/* Left Form */}
          <div className="md:col-span-7 space-y-3 text-xs">
            <div className="grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="font-semibold text-[#4b4135]">Tipo</span>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as CardType)}
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                >
                  <option value="item">Item / Consumível</option>
                  <option value="condicao">Condição / Lesão / Trauma</option>
                  <option value="ritual">Ritual</option>
                  <option value="ala">Ala do Castelo</option>
                  <option value="boato">Boato Secreto</option>
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-[#4b4135]">Elemento</span>
                <select
                  value={elemento}
                  onChange={(e) => setElemento(e.target.value as ElementType)}
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                >
                  {Object.values(ELEMENT_PALETTES).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-[#4b4135]">Tamanho</span>
                <select
                  value={tamanho}
                  onChange={(e) => setTamanho(e.target.value as CardSize)}
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                >
                  <option value="poker">Poker (63×88 mm)</option>
                  <option value="tarot">Tarot (70×120 mm)</option>
                  <option value="mini">Mini Euro (45×68 mm)</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block">
                <span className="font-semibold text-[#4b4135]">Título *</span>
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ex.: Bálsamo de Confrei"
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-[#4b4135]">Subtítulo</span>
                <input
                  type="text"
                  value={subtitulo}
                  onChange={(e) => setSubtitulo(e.target.value)}
                  placeholder="Ex.: Consumível · Herborista"
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="font-semibold text-[#4b4135]">Ícone</span>
                <select
                  value={icone}
                  onChange={(e) => setIcone(e.target.value)}
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                >
                  {AVAILABLE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="font-semibold text-[#4b4135]">
                  {tipo === 'ritual' ? 'Custo (PD)' : 'Custo / Uso'}
                </span>
                <input
                  type="text"
                  value={custo}
                  onChange={(e) => setCusto(e.target.value)}
                  placeholder={tipo === 'ritual' ? '3 PD' : '1 ação · 1 PD'}
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                />
              </label>

              {tipo === 'item' && (
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Cargas (nº ou unico)</span>
                  <input
                    type="text"
                    value={cargasRaw}
                    onChange={(e) => setCargasRaw(e.target.value)}
                    placeholder="3 ou unico"
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                  />
                </label>
              )}

              {tipo === 'condicao' && (
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Código / d20</span>
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Ex.: d20: 11 ou Acumulável"
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                  />
                </label>
              )}

              {tipo === 'ritual' && (
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Círculo</span>
                  <input
                    type="text"
                    value={circulo}
                    onChange={(e) => setCirculo(e.target.value)}
                    placeholder="1º Círculo"
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                  />
                </label>
              )}
            </div>

            {tipo === 'ritual' && (
              <div className="grid grid-cols-4 gap-2">
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">DT</span>
                  <input
                    type="text"
                    value={dt}
                    onChange={(e) => setDt(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2 py-1.5"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Execução</span>
                  <input
                    type="text"
                    value={execucao}
                    onChange={(e) => setExecucao(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2 py-1.5"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Alcance</span>
                  <input
                    type="text"
                    value={alcance}
                    onChange={(e) => setAlcance(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2 py-1.5"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Duração</span>
                  <input
                    type="text"
                    value={duracao}
                    onChange={(e) => setDuracao(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2 py-1.5"
                  />
                </label>
              </div>
            )}

            {tipo === 'ala' ? (
              <>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 font-semibold text-[#4b4135]">
                    <input
                      type="checkbox"
                      checked={ativa}
                      onChange={(e) => setAtiva(e.target.checked)}
                      className="rounded accent-[#9b3123]"
                    />
                    Ala Ativa / Restaurada no Castelo
                  </label>
                  <label className="flex items-center gap-1.5 font-semibold text-[#4b4135]">
                    <span>Relógio:</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={relogio}
                      onChange={(e) => setRelogio(Number(e.target.value) || 4)}
                      className="w-14 rounded-md border border-[#7d684f]/40 bg-white px-2 py-1"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">Benefício Permanente</span>
                  <textarea
                    rows={2}
                    value={beneficio}
                    onChange={(e) => setBeneficio(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#4b4135]">
                    Vantagem de Preparação (1×/jornada)
                  </span>
                  <textarea
                    rows={2}
                    value={preparo}
                    onChange={(e) => setPreparo(e.target.value)}
                    className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                  />
                </label>
              </>
            ) : (
              <label className="block">
                <span className="font-semibold text-[#4b4135]">Efeito / Regra *</span>
                <textarea
                  rows={4}
                  required
                  value={efeito}
                  onChange={(e) => setEfeito(e.target.value)}
                  placeholder="Descreva a regra curta e direta..."
                  className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
                />
              </label>
            )}

            <label className="block">
              <span className="font-semibold text-[#4b4135]">Texto de Sabor (opcional)</span>
              <input
                type="text"
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                placeholder="Frase curta em itálico no rodapé..."
                className="mt-1 w-full rounded-md border border-[#7d684f]/40 bg-white px-2.5 py-1.5"
              />
            </label>
          </div>

          {/* Right Live Preview */}
          <div className="md:col-span-5 flex flex-col items-center justify-center bg-[#e8e0cf] rounded-xl p-4 border border-[#7d684f]/30">
            <div className="flex items-center gap-2 mb-3">
              <button
                type="button"
                onClick={() => setShowBack(false)}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  !showBack
                    ? 'bg-[#3c3127] text-[#f7f1e3]'
                    : 'bg-white/80 text-[#5d5347]'
                }`}
              >
                Frente
              </button>
              <button
                type="button"
                onClick={() => setShowBack(true)}
                className={`px-3 py-1 rounded-md text-xs font-semibold ${
                  showBack
                    ? 'bg-[#3c3127] text-[#f7f1e3]'
                    : 'bg-white/80 text-[#5d5347]'
                }`}
              >
                Verso
              </button>
            </div>

            <div
              className="shadow-xl rounded-[2mm] overflow-hidden border border-black/15"
              style={{
                width: tamanho === 'tarot' ? '70mm' : tamanho === 'mini' ? '45mm' : '63mm',
                height: tamanho === 'tarot' ? '120mm' : tamanho === 'mini' ? '68mm' : '88mm',
              }}
            >
              {showBack ? (
                <CardBack card={previewCard} customRitualBacks={customRitualBacks} />
              ) : (
                <CardFace card={previewCard} displaySize={tamanho} />
              )}
            </div>
          </div>

          {/* Footer Submit */}
          <div className="md:col-span-12 flex items-center justify-end gap-2 pt-3 border-t border-[#7d684f]/25">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-[#5d5347] hover:bg-black/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-[#9b3123] hover:bg-[#7e2519] text-white shadow-sm"
            >
              Salvar Carta no Baralho
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
