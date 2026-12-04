import React from 'react';
import type { BaseBoardData } from '../types/cards';
import { A4_HEIGHT_MM, A4_WIDTH_MM } from '../lib/printLayout';

interface CastleBaseBoardSheetProps {
  base: BaseBoardData;
  previewZoom: number;
}

const COMPLICATIONS_1D8 = [
  { n: 1, title: 'Cobrador feudal', desc: 'Emissário exige imposto ou juramento.' },
  { n: 2, title: 'Olhos da Igreja', desc: 'Padre/inquisidor investiga boatos.' },
  { n: 3, title: 'Eco do passado', desc: 'Relíquia afina a Membrana local.' },
  { n: 4, title: 'Refugiado', desc: 'Alguém bate fugindo de perigo.' },
  { n: 5, title: 'Salteadores', desc: 'Bandidos vigiam a estrada da ruína.' },
  { n: 6, title: 'Atrito interno', desc: 'Conflito entre moradores do castelo.' },
  { n: 7, title: 'Escassez / Inverno', desc: 'Tempestade ou praga exige reparo.' },
  { n: 8, title: 'Sombra de Frente', desc: 'Uma Frente ativa bate à porta.' },
];

export const CastleBaseBoardSheet: React.FC<CastleBaseBoardSheetProps> = ({
  base,
  previewZoom,
}) => {
  const luz = base.arcanos.filter((a) => a.grupo === 'luz');
  const ambiguas = base.arcanos.filter((a) => a.grupo === 'ambigua');
  const perda = base.arcanos.filter((a) => a.grupo === 'perda');

  return (
    <div className="a4-preview-wrapper">
      <div
        className="a4-scale-box relative"
        style={{
          width: `${A4_WIDTH_MM * previewZoom}mm`,
          height: `${A4_HEIGHT_MM * previewZoom}mm`,
        }}
      >
        <div
          className="no-print absolute -top-6 left-0 right-0 flex items-center justify-between gap-2 whitespace-nowrap text-[11px] font-medium"
          style={{ color: 'var(--ui-sheet-caption)' }}
        >
          <span className="truncate">Prancha A4 da Base — Castelo de Valgris</span>
          <span className="tabular-nums shrink-0">A4 210 × 297 mm · Dobra ao meio</span>
        </div>

        <div
          className="a4-sheet origin-top-left flex flex-col"
          style={{
            transform: `scale(${previewZoom})`,
            backgroundColor: '#f7f2e6',
            color: '#1e1914',
          }}
        >
          {/* ================= TOP HALF: BASE DASHBOARD (148.5 mm) ================= */}
          <section
            className="relative flex flex-col justify-between"
            style={{
              height: '148.5mm',
              padding: '6.5mm 8.5mm 5mm',
              borderBottom: '0.35mm dashed rgba(68, 56, 42, 0.5)',
            }}
          >
            {/* Outer subtle ornamental frame */}
            <div
              className="absolute pointer-events-none"
              style={{
                inset: '4mm 5.5mm 3mm',
                border: '1px solid rgba(125, 104, 79, 0.55)',
                borderRadius: '2mm',
              }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-[#7d684f]/40 pb-1.5">
              <div>
                <div className="font-sans uppercase tracking-[0.2em] text-[7.5px] text-[#8f3424] font-bold">
                  França Medieval · Ordem Paranormal 2 (Homebrew)
                </div>
                <h1 className="font-medieval text-[19px] font-bold tracking-wide text-[#2c2219] leading-tight">
                  {base.nome} — Prancha da Base
                </h1>
              </div>
              <div className="text-right">
                <div className="font-sans font-bold text-[7.5px] uppercase tracking-wider text-[#5d5347]">
                  Alas Ativas
                </div>
                <div className="flex gap-1 mt-0.5 justify-end">
                  {base.alasAtivas.map((ala) => (
                    <span
                      key={ala}
                      className="px-2 py-0.5 rounded-[2px] text-[8px] font-bold bg-[#3c3127] text-[#f7f1e3]"
                    >
                      {ala}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 1: Nível de Atenção (0-6) */}
            <div className="relative z-10 mt-1.5 rounded-[1.5mm] p-2 bg-[#fbf8f0] border border-[#7d684f]/45">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="font-medieval font-bold text-[10px] uppercase tracking-wider text-[#6c1619]">
                  Trilha de Nível de Atenção (0 – 6)
                </span>
                <span className="text-[7.6px] text-[#4b4135]">
                  Sobe <strong>+1</strong> a cada 2 alas restauradas · Fim da Fase de Abrigo: role{' '}
                  <strong>1d12 ≤ Atenção</strong> (+1 temp. obra grande)
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6].map((level) => {
                  const isCurrent = level === base.atencaoAtual;
                  const labels = [
                    'Ruína Silenciosa',
                    'Fumaça no Vale',
                    'Murmúrios',
                    'Olhares Curiosos',
                    'Notório no Feudo',
                    'Alvo de Cobrança',
                    'Cerco / Inquisição',
                  ];
                  return (
                    <div
                      key={level}
                      className="rounded-[1.2mm] py-1.5 px-1 text-center border flex flex-col items-center justify-center"
                      style={{
                        backgroundColor: isCurrent ? '#8f3424' : '#f4ede0',
                        borderColor: isCurrent ? '#6c1619' : 'rgba(125,104,79,0.5)',
                        color: isCurrent ? '#fff8f2' : '#2c2219',
                      }}
                    >
                      <div className="font-medieval text-[15px] font-extrabold leading-none">
                        {level}
                      </div>
                      <div className="font-sans font-semibold text-[7px] leading-[1.15] mt-1 opacity-90">
                        {labels[level]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Two columns */}
            <div className="relative z-10 mt-1.5 grid grid-cols-12 gap-2.5 flex-1 min-h-0">
              <div className="col-span-6 flex flex-col gap-1.5">
                {/* Pratas do Grupo */}
                <div className="rounded-[1.5mm] p-2 bg-[#fbf8f0] border border-[#7d684f]/45">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medieval font-bold text-[9.5px] uppercase tracking-wider text-[#2c2219]">
                      Tesouro — Moedas de Prata
                    </span>
                    <span className="text-[7.5px] font-semibold px-1.5 py-0.5 rounded bg-[#e8dec8] text-[#3c3127]">
                      Vault: {base.pratasAtuais} pratas
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-[7.5mm] rounded-[1mm] border border-dashed border-[#7d684f]/65 bg-white flex items-end justify-end p-1 text-[7.2px] font-semibold text-[#6b5e4f]"
                      >
                        {i === 0 ? `${base.pratasAtuais}` : ''}
                      </div>
                    ))}
                  </div>
                  <div className="text-[7.3px] text-[#4b4135] mt-1 leading-tight">
                    <strong>1–2 pratas:</strong> pousada/ferreiro · <strong>3–10:</strong> armas/reformas ·{' '}
                    <strong>Vilarejos:</strong> prefira escambo.
                  </div>
                </div>

                {/* Dado de Suprimento + Tempo no Castelo */}
                <div className="rounded-[1.5mm] p-2 bg-[#fbf8f0] border border-[#7d684f]/45 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medieval font-bold text-[9.5px] uppercase tracking-wider text-[#2c2219]">
                      Dado de Suprimento
                    </span>
                    <div className="flex items-center gap-1">
                      {['d4', 'd6', 'd8', 'd10'].map((die) => (
                        <span
                          key={die}
                          className="px-1.5 py-0.5 rounded text-[7.8px] font-bold border"
                          style={{
                            backgroundColor:
                              die === base.dadoSuprimentoAtual ? '#3c3127' : '#ffffff',
                            color:
                              die === base.dadoSuprimentoAtual ? '#f7f1e3' : '#3c3127',
                            borderColor: '#7d684f',
                          }}
                        >
                          {die}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-[7.4px] text-[#2c2219] leading-[1.28] mt-1">
                    <strong>Tempo no Castelo (1 atividade/PJ por abrigo):</strong>
                    <ul className="mt-0.5 space-y-0.5 list-disc pl-3.5">
                      <li>
                        <strong>Treinar perícia:</strong> +1 passo temp. (Mestre d10+: Relógio 3–4 = perm.)
                      </li>
                      <li>
                        <strong>Superar lesão:</strong> Relógio 3–4 fatias (+3 PD máx. e reduz sequela)
                      </li>
                      <li>
                        <strong>Fabricar/Consertar:</strong> DT 7/10/13/16 (conserto –3) · <strong>Trauma</strong> · <strong>Relação</strong>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Complicações 1d8 */}
              <div className="col-span-6 rounded-[1.5mm] p-2 bg-[#fbf8f0] border border-[#7d684f]/45 flex flex-col justify-between">
                <div>
                  <div className="font-medieval font-bold text-[9.5px] uppercase tracking-wider text-[#6c1619] mb-1">
                    Complicações no Castelo (1d8 se 1d12 ≤ Atenção)
                  </div>
                  <div className="grid grid-cols-1 gap-0.5">
                    {COMPLICATIONS_1D8.map((c) => (
                      <div
                        key={c.n}
                        className="flex items-baseline gap-1.5 text-[7.6px] leading-[1.24] py-0.5 border-b border-[#7d684f]/20 last:border-0"
                      >
                        <span className="font-medieval font-bold text-[#8f3424] w-3.5 shrink-0">
                          {c.n}.
                        </span>
                        <span>
                          <strong>{c.title}:</strong> {c.desc}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-[7.2px] italic text-[#4b4135] mt-1 pt-1 border-t border-[#7d684f]/30">
                  Antes de partir: cada PJ escolhe <strong>1 Vantagem de Preparação</strong> de uma ala ativa.
                </div>
              </div>
            </div>
          </section>

          {/* ================= BOTTOM HALF: BIBLIOTECA INFINITA TAROT (148.5 mm) ================= */}
          <section
            className="relative flex flex-col justify-between"
            style={{
              height: '148.5mm',
              padding: '5mm 8.5mm 6.5mm',
              backgroundColor: '#f9f4e4',
            }}
          >
            <div
              className="absolute pointer-events-none"
              style={{
                inset: '3mm 5.5mm 4mm',
                border: '1px solid rgba(156, 114, 33, 0.6)',
                borderRadius: '2mm',
              }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between border-b border-[#9c7221]/45 pb-1">
              <div>
                <div className="font-sans uppercase tracking-[0.18em] text-[7.4px] text-[#9c7221] font-bold">
                  Conhecimento · Consulta de Tarot (22 Arcanos Maiores · Push Your Luck)
                </div>
                <h2 className="font-medieval text-[16.5px] font-bold text-[#4d350b] leading-tight">
                  A Biblioteca Infinita — Cola Rápida do Tarot
                </h2>
              </div>
              <div className="text-right font-book italic text-[9.5px] text-[#5c410d]">
                "Saber tudo é perder tudo."
              </div>
            </div>

            {/* Bruxaria Limit + Escalada de Preço */}
            <div className="relative z-10 mt-1.5 grid grid-cols-12 gap-2">
              <div className="col-span-5 rounded-[1.2mm] px-2 py-1.5 bg-[#4d350b] text-[#fcf5de]">
                <div className="font-sans font-bold text-[7.5px] uppercase tracking-wider text-[#fae29c]">
                  Limite de Cartas por Passo de Bruxaria
                </div>
                <div className="flex items-center justify-between mt-1 text-[8px] font-semibold">
                  <span>d4: <strong>1</strong></span>
                  <span>d6: <strong>2</strong></span>
                  <span>d8: <strong>3</strong></span>
                  <span>d10: <strong>4</strong></span>
                  <span>d12: <strong>5</strong></span>
                  <span className="text-[#fae29c]">d20: <strong>6*</strong></span>
                </div>
                <div className="text-[7px] font-medium opacity-90 mt-0.5 leading-tight">
                  Vire 1 carta por vez → <strong>Parar e sair</strong> ou <strong>Ir mais fundo</strong>.
                </div>
              </div>

              <div className="col-span-7 rounded-[1.2mm] px-2 py-1.5 bg-[#f4dfda] border border-[#8f2428]/45 text-[#4a1114]">
                <div className="font-sans font-bold text-[7.5px] uppercase tracking-wider text-[#6c1619]">
                  Escalada de Preço (Cartas de Perda na mesma visita)
                </div>
                <div className="text-[7.3px] leading-[1.25] mt-0.5 space-y-0.5">
                  <div>
                    <strong>1ª perda:</strong> –<code>1d4 PD</code> <em>ou</em> esquece 1 detalhe recente na cena/dia.
                  </div>
                  <div>
                    <strong>2ª perda:</strong> –<code>1d6 PD</code> <strong>+</strong> marca forte (esquece lembrança / tempo passa / livro escreve verdade).
                  </div>
                  <div>
                    <strong>3ª+ perda:</strong> <code>Disciplina DT 10</code> ou –<code>2d4 PD</code> + consequência duradoura / avanço de contagem.
                  </div>
                </div>
              </div>
            </div>

            {/* 22 Major Arcana 3-column grid */}
            <div className="relative z-10 mt-1.5 grid grid-cols-3 gap-2 flex-1 min-h-0">
              {/* Luz / Guia (7) */}
              <div className="rounded-[1.2mm] p-1.5 bg-[#fffdf7] border border-[#9c7221]/50 flex flex-col">
                <div className="font-sans font-bold text-[7.6px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#f2e3bc] text-[#4d350b] mb-1">
                  Luz / Guia ({luz.length}) · Sem Preço
                </div>
                <div className="space-y-0.5 flex-1">
                  {luz.map((a) => (
                    <div key={a.nome} className="text-[7.2px] leading-[1.22]">
                      <strong className="text-[#4d350b]">{a.nome}:</strong> {a.foco}
                    </div>
                  ))}
                </div>
              </div>

              {/* Ambíguas / Enigma (9) */}
              <div className="rounded-[1.2mm] p-1.5 bg-[#fffdf7] border border-[#7d684f]/50 flex flex-col">
                <div className="font-sans font-bold text-[7.6px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e8dec8] text-[#3c3127] mb-1">
                  Ambíguas / Enigma ({ambiguas.length}) · Parcial
                </div>
                <div className="space-y-0.5 flex-1">
                  {ambiguas.map((a) => (
                    <div key={a.nome} className="text-[7px] leading-[1.18]">
                      <strong className="text-[#3c3127]">{a.nome}:</strong> {a.foco}
                    </div>
                  ))}
                </div>
              </div>

              {/* Preço / Perda (6) */}
              <div className="rounded-[1.2mm] p-1.5 bg-[#fff9f8] border border-[#8f2428]/50 flex flex-col">
                <div className="font-sans font-bold text-[7.6px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#f4d9d5] text-[#6c1619] mb-1">
                  Preço / Perda ({perda.length}) · Escalada!
                </div>
                <div className="space-y-0.5 flex-1">
                  {perda.map((a) => (
                    <div key={a.nome} className="text-[7.2px] leading-[1.22]">
                      <strong className="text-[#6c1619]">{a.nome}:</strong> {a.foco}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
