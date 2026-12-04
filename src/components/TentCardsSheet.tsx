import React from 'react';
import type { CharacterTentData } from '../types/cards';
import { A4_HEIGHT_MM, A4_WIDTH_MM } from '../lib/printLayout';

export interface TentCardItem {
  id: string;
  kind: 'pj' | 'membrana';
  character?: CharacterTentData;
}

interface TentCardsSheetProps {
  items: TentCardItem[];
  cropMarks: boolean;
  previewZoom: number;
}

const TENT_W_MM = 96;
const TENT_H_MM = 136;

const PJTentCard: React.FC<{ character: CharacterTentData }> = ({ character }) => {
  const displayName = character.apelido
    ? `${character.apelido} (${character.nome})`
    : character.nome;

  return (
    <div
      className="relative flex flex-col overflow-hidden"
      style={{
        width: `${TENT_W_MM}mm`,
        height: `${TENT_H_MM}mm`,
        backgroundColor: '#f8f3e7',
        border: '0.25mm solid rgba(93, 83, 71, 0.35)',
      }}
    >
      {/* TOP HALF (ROTATED 180°) = LADO DO MESTRE */}
      <div
        className="relative flex flex-col justify-between overflow-hidden"
        style={{
          height: `${TENT_H_MM / 2}mm`,
          padding: '3.4mm 4.2mm',
          transform: 'rotate(180deg)',
          backgroundColor: '#f3ecdc',
        }}
      >
        <div
          className="absolute pointer-events-none"
          style={{
            inset: '2mm',
            border: '0.7px solid rgba(125, 104, 79, 0.45)',
            borderRadius: '1.2mm',
          }}
        />

        {/* DM Header */}
        <div className="relative z-10 flex items-center justify-between gap-1.5 border-b border-[#7d684f]/40 pb-1">
          <div className="min-w-0">
            <div className="font-medieval font-bold text-[10.8px] text-[#2c2219] truncate">
              {displayName}
            </div>
            <div className="text-[7.4px] text-[#4b4135] truncate">
              {character.perfil} · {character.vocacao} · Nv. {character.nivel}
              {character.jogador ? ` · ${character.jogador}` : ''}
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <span className="px-1.5 py-0.5 rounded bg-[#8f2428] text-white font-bold text-[7.8px]">
              PV {character.pv}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#4d350b] text-[#fcf5de] font-bold text-[7.8px]">
              PD {character.pd}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#3c3127] text-[#f7f1e3] font-bold text-[7.8px]">
              PA {character.pa}
            </span>
          </div>
        </div>

        {/* Attributes + Key stats */}
        <div className="relative z-10 grid grid-cols-3 gap-1.5 my-1 text-center">
          <div className="rounded bg-white/85 border border-[#7d684f]/35 py-0.5">
            <div className="font-sans text-[7px] uppercase text-[#585046] font-semibold leading-tight">
              Físico
            </div>
            <div className="font-medieval font-bold text-[10px] text-[#2c2219] leading-tight">
              {character.atributos.fisico}
            </div>
          </div>
          <div className="rounded bg-white/85 border border-[#7d684f]/35 py-0.5">
            <div className="font-sans text-[7px] uppercase text-[#585046] font-semibold leading-tight">
              Mente
            </div>
            <div className="font-medieval font-bold text-[10px] text-[#2c2219] leading-tight">
              {character.atributos.mente}
            </div>
          </div>
          <div className="rounded bg-white/85 border border-[#7d684f]/35 py-0.5">
            <div className="font-sans text-[7px] uppercase text-[#585046] font-semibold leading-tight">
              Emoção
            </div>
            <div className="font-medieval font-bold text-[10px] text-[#2c2219] leading-tight">
              {character.atributos.emocao}
            </div>
          </div>
        </div>

        {/* Perícias & Ataque & Habilidades */}
        <div className="relative z-10 text-[7.5px] leading-[1.28] text-[#231d17] space-y-0.5 flex-1 overflow-hidden">
          {character.ataquePrincipal && (
            <div className="truncate">
              <strong className="text-[#8f3424]">Ataque:</strong> {character.ataquePrincipal}
            </div>
          )}
          {character.periciasDestaque && (
            <div className="line-clamp-2">
              <strong>Perícias:</strong> {character.periciasDestaque}
            </div>
          )}
          {character.habilidadesChave.length > 0 && (
            <div className="truncate">
              <strong>Habilidades:</strong> {character.habilidadesChave.join(' · ')}
            </div>
          )}
        </div>

        <div className="relative z-10 flex justify-between font-sans font-semibold text-[7px] uppercase tracking-wider text-[#665949] pt-0.5 border-t border-[#7d684f]/30">
          <span>Lado do Mestre (180°)</span>
          <span>OP2 · França Medieval</span>
        </div>
      </div>

      {/* FOLD LINE */}
      <div
        className="w-full relative z-20"
        style={{ borderTop: '0.35mm dashed rgba(68, 56, 42, 0.65)' }}
      />

      {/* BOTTOM HALF (UPRIGHT 0°) = LADO DOS JOGADORES */}
      <div
        className="relative flex flex-col items-center justify-between text-center overflow-hidden"
        style={{
          height: `${TENT_H_MM / 2}mm`,
          padding: '4.2mm 5mm',
          backgroundColor: '#fbf7ee',
        }}
      >
        <div
          className="absolute pointer-events-none"
          style={{
            inset: '2.2mm',
            border: '1.2px solid #7d684f',
            borderRadius: '1.5mm',
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            inset: '3.4mm',
            border: '0.5px solid rgba(125, 104, 79, 0.45)',
            borderRadius: '1mm',
          }}
        />

        <div className="relative z-10 font-sans uppercase tracking-[0.22em] text-[7.4px] font-bold text-[#8f3424]">
          Castelo de Valgris · Século XIII
        </div>

        <div className="relative z-10 my-auto">
          <div className="font-medieval font-extrabold text-[22px] leading-tight text-[#231b13] tracking-wide">
            {character.apelido ? character.apelido : character.nome}
          </div>
          {character.apelido && (
            <div className="font-book italic text-[10.5px] text-[#585046] -mt-0.5">
              {character.nome}
            </div>
          )}
          <div className="w-16 h-[1px] bg-[#9b3123]/55 mx-auto my-2" />
          <div className="font-medieval font-semibold text-[9.5px] uppercase tracking-[0.14em] text-[#5c4833]">
            {character.vocacao} · {character.perfil}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between w-full px-2 text-[7.8px] text-[#585046]">
          <span className="font-semibold">Nível {character.nivel}</span>
          <span className="font-medieval text-[#8f3424]">✦</span>
          <span>
            {character.jogador ? `Jogador: ${character.jogador}` : 'França Medieval'}
          </span>
        </div>
      </div>
    </div>
  );
};

const MembranaCountdownTentCard: React.FC = () => {
  const states = [
    { n: '1', name: 'Intacta', desc: 'Sem paran.' },
    { n: '2', name: 'Estável', desc: '1º círculo' },
    { n: '3', name: 'Danific.', desc: 'Padrão' },
    { n: '4', name: 'Arruin.', desc: '1=Contrafl.' },
    { n: '5', name: 'Rompida', desc: 'DT10/Pavor' },
  ];

  return (
    <div
      className="relative flex flex-col overflow-hidden"
      style={{
        width: `${TENT_W_MM}mm`,
        height: `${TENT_H_MM}mm`,
        backgroundColor: '#f1f4f6',
        border: '0.25mm solid rgba(62, 89, 108, 0.45)',
      }}
    >
      {/* TOP HALF (ROTATED 180°) = LADO DO MESTRE */}
      <div
        className="relative flex flex-col justify-between overflow-hidden"
        style={{
          height: `${TENT_H_MM / 2}mm`,
          padding: '3.4mm 4.2mm',
          transform: 'rotate(180deg)',
          backgroundColor: '#1b2c38',
          color: '#edf4f8',
        }}
      >
        <div className="flex items-center justify-between border-b border-white/25 pb-1">
          <span className="font-medieval font-bold text-[9.5px] uppercase tracking-wider">
            Membrana & Contagem — Mestre
          </span>
          <span className="font-sans font-semibold text-[7.2px] opacity-85">Clipe no topo</span>
        </div>

        <div className="font-sans text-[7.3px] leading-[1.28] space-y-0.5 my-1">
          <div><strong>1. Intacta:</strong> zero paranormal; criatura rebaixa p/ Estável.</div>
          <div><strong>2. Estável:</strong> sem manifestação; só 1º círculo; sem Medo.</div>
          <div><strong>3. Danificada:</strong> padrão de casos; todos os círculos funcionam.</div>
          <div><strong>4. Arruinada:</strong> +1 passo local; 1 = Contrafluxo; Disciplina –1.</div>
          <div><strong>5. Rompida:</strong> entrar exige Disciplina DT 10 ou Dado de Pavor.</div>
        </div>

        <div className="rounded bg-white/12 px-2 py-1 font-sans text-[7.2px] leading-tight">
          <strong>Contagem (1–5):</strong> avance marcos quando o tempo corre ou em falhas críticas. Use clipe colorido no topo!
        </div>
      </div>

      {/* FOLD LINE */}
      <div
        className="w-full relative z-20"
        style={{ borderTop: '0.35mm dashed rgba(62, 89, 108, 0.8)' }}
      />

      {/* BOTTOM HALF (UPRIGHT 0°) = LADO DOS JOGADORES */}
      <div
        className="relative flex flex-col justify-between overflow-hidden"
        style={{
          height: `${TENT_H_MM / 2}mm`,
          padding: '3.4mm 4mm',
          backgroundColor: '#eef3f6',
          color: '#1b2c38',
        }}
      >
        <div className="text-center">
          <div className="font-sans uppercase tracking-[0.18em] text-[7.2px] font-bold text-[#3e596c]">
            Estado da Membrana (Deslize o Clipe)
          </div>
          <div className="grid grid-cols-5 gap-1 mt-1">
            {states.map((s, idx) => (
              <div
                key={s.name}
                className="rounded-[1mm] py-1.5 px-0.5 text-center border"
                style={{
                  backgroundColor:
                    idx >= 3 ? '#6c1619' : idx === 2 ? '#4d350b' : '#ffffff',
                  color: idx >= 2 ? '#ffffff' : '#1b2c38',
                  borderColor: 'rgba(27,44,56,0.35)',
                }}
              >
                <div className="font-medieval font-bold text-[7.8px] leading-tight">
                  {s.name}
                </div>
                <div className="font-sans font-semibold text-[7px] opacity-90 mt-0.5 leading-[1.1]">
                  {s.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-1">
          <div className="font-sans uppercase tracking-[0.18em] text-[7.2px] font-bold text-[#8f3424]">
            Contagem Regressiva da Ameaça / Solstício
          </div>
          <div className="grid grid-cols-5 gap-1.5 mt-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="rounded-[1.2mm] py-1.5 border-[1.2px] flex flex-col items-center justify-center"
                style={{
                  borderColor: n === 5 ? '#8f2428' : '#3e596c',
                  backgroundColor: n === 5 ? '#f4d9d5' : '#ffffff',
                }}
              >
                <span
                  className="font-medieval font-extrabold text-[13.5px] leading-none"
                  style={{ color: n === 5 ? '#6c1619' : '#1b2c38' }}
                >
                  {n}
                </span>
                <span className="font-sans font-semibold text-[7px] uppercase opacity-85 mt-0.5">
                  {n === 5 ? 'Clímax' : `M${n}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const TentCardsSheet: React.FC<TentCardsSheetProps> = ({
  items,
  cropMarks,
  previewZoom,
}) => {
  if (items.length === 0) {
    return (
      <div className="no-print text-center py-16 px-6" style={{ color: 'var(--ui-muted)' }}>
        <p className="font-medieval text-lg" style={{ color: 'var(--ui-text)' }}>
          Nenhum cavalete selecionado
        </p>
      </div>
    );
  }

  const pages: TentCardItem[][] = [];
  for (let i = 0; i < items.length; i += 4) {
    pages.push(items.slice(i, i + 4));
  }

  const gridW = TENT_W_MM * 2;
  const gridH = TENT_H_MM * 2;
  const offsetX = (A4_WIDTH_MM - gridW) / 2;
  const offsetY = (A4_HEIGHT_MM - gridH) / 2;

  const cropLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (const x of [offsetX, offsetX + TENT_W_MM, offsetX + TENT_W_MM * 2]) {
    cropLines.push({ x1: x, y1: offsetY - 4, x2: x, y2: offsetY - 1 });
    cropLines.push({ x1: x, y1: offsetY + gridH + 1, x2: x, y2: offsetY + gridH + 4 });
  }
  for (const y of [offsetY, offsetY + TENT_H_MM, offsetY + TENT_H_MM * 2]) {
    cropLines.push({ x1: offsetX - 4, y1: y, x2: offsetX - 1, y2: y });
    cropLines.push({ x1: offsetX + gridW + 1, y1: y, x2: offsetX + gridW + 4, y2: y });
  }

  return (
    <div className="a4-preview-wrapper">
      {pages.map((pageItems, pIdx) => (
        <div
          key={pIdx}
          className="a4-scale-box relative"
          style={{
            width: `${A4_WIDTH_MM * previewZoom}mm`,
            height: `${A4_HEIGHT_MM * previewZoom}mm`,
          }}
        >
          <div
            className="no-print absolute -top-6 left-0 right-0 flex items-center justify-between text-[11px] font-medium"
            style={{ color: 'var(--ui-sheet-caption)' }}
          >
            <span>
              Cavaletes Dobráveis (Tent Cards) — Folha {pIdx + 1} de {pages.length}
            </span>
            <span className="tabular-nums">A4 → 4 cavaletes (96 × 136 mm cada)</span>
          </div>

          <div
            className="a4-sheet origin-top-left"
            style={{ transform: `scale(${previewZoom})` }}
          >
            {cropMarks && (
              <svg
                viewBox={`0 0 ${A4_WIDTH_MM} ${A4_HEIGHT_MM}`}
                className="absolute inset-0 w-full h-full pointer-events-none z-30"
              >
                {cropLines.map((l, idx) => (
                  <g key={idx}>
                    <line
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke="rgba(255,255,255,0.75)"
                      strokeWidth="0.52"
                    />
                    <line
                      x1={l.x1}
                      y1={l.y1}
                      x2={l.x2}
                      y2={l.y2}
                      stroke="#2b2520"
                      strokeWidth="0.24"
                    />
                  </g>
                ))}
              </svg>
            )}

            <div
              style={{
                position: 'absolute',
                left: `${offsetX}mm`,
                top: `${offsetY}mm`,
                display: 'grid',
                gridTemplateColumns: `repeat(2, ${TENT_W_MM}mm)`,
                gridTemplateRows: `repeat(2, ${TENT_H_MM}mm)`,
              }}
            >
              {pageItems.map((item) =>
                item.kind === 'membrana' ? (
                  <MembranaCountdownTentCard key={item.id} />
                ) : item.character ? (
                  <PJTentCard key={item.id} character={item.character} />
                ) : null
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
