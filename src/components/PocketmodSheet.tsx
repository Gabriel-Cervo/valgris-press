import React from 'react';
import { Scissors } from 'lucide-react';

interface PocketmodSheetProps {
  previewZoom: number;
}

/**
 * Editorial A7 PocketMod Panel using strictly 4 cohesive inks:
 * - Iron: #1E2024
 * - Gold: #9A6728
 * - Oxblood: #6B151B
 * - Slate (Pavor): #2C4E63
 */
const PanelBox: React.FC<{
  pageNum: number;
  title: string;
  rotated?: boolean;
  accent?: string;
  children: React.ReactNode;
}> = ({ pageNum, title, rotated, accent = '#1E2024', children }) => (
  <div
    className="relative overflow-hidden flex flex-col justify-between"
    style={{
      width: '74.25mm',
      height: '105mm',
      padding: '3.6mm 3.8mm 3.2mm',
      backgroundColor: '#FAF8F4',
      color: '#1A1B1E',
      transform: rotated ? 'rotate(180deg)' : undefined,
    }}
  >
    {/* Clean inset hairline border */}
    <div
      className="absolute pointer-events-none"
      style={{
        inset: '2.1mm',
        border: '0.6px solid rgba(140, 132, 120, 0.35)',
        borderRadius: '0.6mm',
      }}
    />

    {pageNum === 1 ? (
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    ) : (
      <>
        <div className="relative z-10 flex-1 min-h-0 flex flex-col">
          {/* Clean Editorial Header: 2px top rule + Cormorant title + tabular page num + hairline */}
          <div
            className="mb-1.5 shrink-0"
            style={{
              borderTop: `2px solid ${accent}`,
              borderBottom: '0.6px solid rgba(140, 132, 120, 0.42)',
              paddingTop: '1.1mm',
              paddingBottom: '0.9mm',
            }}
          >
            <div className="flex items-baseline justify-between gap-1">
              <span
                className="font-medieval font-bold text-[10.5px] tracking-[0.01em] leading-none truncate"
                style={{ color: accent }}
              >
                {title}
              </span>
              <span className="font-sans text-[7px] font-semibold tabular-nums text-[#64615A] shrink-0">
                {pageNum}/8
              </span>
            </div>
          </div>

          <div className="font-book text-[7.8px] leading-[1.29] text-[#1A1B1E] space-y-1.5 flex-1 min-h-0">
            {children}
          </div>
        </div>

        <div
          className="relative z-10 pt-0.5 flex justify-between font-sans font-semibold text-[6.6px] text-[#64615A] uppercase tracking-[0.12em] shrink-0"
          style={{ borderTop: '0.5px solid rgba(140, 132, 120, 0.35)' }}
        >
          <span>OP2 Beta 1.2 · Valgris</span>
          <span className="tabular-nums">Pág. {pageNum}</span>
        </div>
      </>
    )}
  </div>
);

/**
 * Standard 8-panel PocketMod (1 A4 sheet -> 8 A7 booklet pages, no stapler needed).
 * Proven imposition on 297×210mm landscape grid (rotated 90° onto 210×297mm A4 portrait in @media print):
 *   Top row (rotated 180°):    [ P1 Capa | P8 Ações Rápidas | P7 Ciclo Elemental | P6 Lesões, Traumas & Pavor ]
 *   Bottom row (upright 0°):   [ P2 Passos | P3 Testes & Críticos | P4 Combate 3 Fases | P5 Dano & Armadura ]
 *   Center cut slit: horizontal line between columns 1–2 (between P8/P3 and P7/P4).
 */
export const PocketmodSheet: React.FC<PocketmodSheetProps> = ({ previewZoom }) => {
  const screenScale = previewZoom;

  return (
    <div className="a4-preview-wrapper">
      <div
        className="no-print max-w-[820px] w-full rounded-xl px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
        style={{
          background: 'var(--ui-surface)',
          border: '1px solid var(--ui-border)',
          color: 'var(--ui-muted)',
        }}
      >
        <div>
          <strong className="font-medieval text-sm" style={{ color: 'var(--ui-text)' }}>
            Como dobrar o Pocketmod (sem grampeador):
          </strong>{' '}
          1) Dobre ao meio nos dois sentidos e depois em sanfona (8 retângulos) · 2) Dobre no lado curto e{' '}
          <strong style={{ color: 'var(--ui-text)' }}>
            corte apenas a linha tracejada central
          </strong>{' '}
          · 3) Abra, dobre no sentido longo (impresso para fora) e empurre as pontas para formar o livreto de 8 páginas!
        </div>
      </div>

      <div
        className="a4-scale-box relative"
        style={{
          width: `${297 * screenScale}mm`,
          height: `${210 * screenScale}mm`,
        }}
      >
        <div
          className="no-print absolute -top-6 left-0 right-0 flex items-center justify-between text-[11px] font-medium"
          style={{ color: 'var(--ui-sheet-caption)' }}
        >
          <span>Pocketmod OP2 Beta 1.2 — 8 Painéis A7 em 1 Folha A4</span>
          <span className="tabular-nums">297 × 210 mm (rotaciona 90° no A4 ao imprimir)</span>
        </div>

        <div
          className="a4-sheet pocketmod-sheet-screen origin-top-left"
          style={{
            transform: `scale(${screenScale})`,
          }}
        >
          <div className="pocketmod-rotator">
            {/* 4 columns x 2 rows = 8 A7 panels (74.25mm x 105mm each) */}
            <div
              className="grid"
              style={{
                width: '297mm',
                height: '210mm',
                gridTemplateColumns: 'repeat(4, 74.25mm)',
                gridTemplateRows: 'repeat(2, 105mm)',
              }}
            >
              {/* TOP ROW (ROTATED 180°): P1, P8, P7, P6 */}
              {/* P1: CAPA */}
              <PanelBox pageNum={1} title="Capa" rotated accent="#6B151B">
                <div className="h-full relative flex flex-col items-center justify-between text-center py-2.5 px-1.5">
                  {/* Inner second hairline strictly on Cover */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      inset: '-0.3mm',
                      border: '0.5px solid rgba(154, 103, 40, 0.38)',
                      borderRadius: '0.4mm',
                    }}
                  />

                  <div className="relative z-10">
                    <div className="font-sans uppercase tracking-[0.22em] text-[6.8px] font-bold text-[#9A6728]">
                      França Medieval · Séc. XIII
                    </div>
                    <div className="w-10 h-px bg-[#9A6728]/55 mx-auto my-2" />
                    <h1 className="font-medieval text-[18px] font-bold text-[#16171A] leading-[1.06]">
                      Ordem Paranormal 2
                    </h1>
                    <div className="font-sans text-[7.6px] font-semibold uppercase tracking-[0.14em] text-[#6B151B] mt-1">
                      Guia de Bolso · Beta 1.2
                    </div>
                  </div>

                  {/* Fine Editorial Compass Rose */}
                  <div className="relative z-10 my-1 flex flex-col items-center">
                    <svg width="52" height="52" viewBox="0 0 64 64" fill="none">
                      <circle cx="32" cy="32" r="27" stroke="#1E2024" strokeWidth="0.9" strokeOpacity="0.65" />
                      <circle cx="32" cy="32" r="22" stroke="#9A6728" strokeWidth="0.7" strokeOpacity="0.7" />
                      <polygon
                        points="32,7 37,27 57,32 37,37 32,57 27,37 7,32 27,27"
                        fill="#9A6728"
                        fillOpacity="0.14"
                        stroke="#1E2024"
                        strokeWidth="1.15"
                      />
                      <circle cx="32" cy="32" r="4" fill="#1E2024" stroke="#9A6728" strokeWidth="1" />
                    </svg>
                    <p className="font-book italic text-[9px] text-[#52504A] mt-2 px-2 leading-tight">
                      &ldquo;Histórias contadas com medo afinam a Membrana.&rdquo;
                    </p>
                  </div>

                  <div
                    className="relative z-10 w-full px-2.5 py-2 text-left font-book text-[7.6px] space-y-0.5"
                    style={{
                      backgroundColor: '#F2EFE9',
                      borderTop: '0.6px solid rgba(140,132,120,0.45)',
                      borderBottom: '0.6px solid rgba(140,132,120,0.45)',
                    }}
                  >
                    <div className="font-sans font-bold text-[6.8px] text-[#1E2024] uppercase tracking-[0.14em] text-center mb-1">
                      Regra em 10 Segundos
                    </div>
                    <div>
                      <strong className="font-sans text-[7.2px]">Teste:</strong> Atributo + Perícia ≥ <strong>DT 7</strong>
                    </div>
                    <div>
                      <strong className="font-sans text-[7.2px]">RA:</strong> maior dado individual (dano / progresso)
                    </div>
                    <div>
                      <strong className="font-sans text-[7.2px]">RB:</strong> menor dado individual
                    </div>
                    <div>
                      <strong className="font-sans text-[7.2px]">Crítico:</strong> 2+ dados iguais <strong>≥ 6</strong>
                    </div>
                  </div>
                </div>
              </PanelBox>

              {/* P8: AÇÕES RÁPIDAS & MESA */}
              <PanelBox pageNum={8} title="Ações Rápidas" rotated accent="#1E2024">
                <div>
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    Fase Geral (Combate)
                  </strong>
                  <ul className="list-disc pl-3 mt-0.5 space-y-0.5">
                    <li>
                      <strong className="font-sans text-[7.2px]">Defender-se:</strong> Acrobacia (ou Luta vs CaC) <strong>+d6</strong> oposto a 1 ataque.
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Mirar:</strong> <strong>+d6</strong> em ataque à distância na próx. rodada.
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Fintar:</strong> Enganação vs Intuição → <strong>+2 passos</strong> no próx. ataque.
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Atrapalhar:</strong> Perícia vs Percepção → alvo sofre <strong>–1 passo</strong>.
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Preparar:</strong> ação + gatilho (ocorre antes como reação).
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Livre c/ custo:</strong> levantar/sacar sem ação = <strong>–1 passo</strong>.
                    </li>
                  </ul>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #1E2024',
                  }}
                >
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#1E2024]">
                    Investigação
                  </strong>
                  <div className="mt-0.5">
                    <strong>Investigar:</strong> 1 perícia (linhas DT ≤ dado). Depois{' '}
                    <strong>Observar</strong> (outra passiva) ou <strong>Examinar</strong> (rola; sem info = –1 PD).
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F6ECEA',
                    borderLeft: '2px solid #6B151B',
                  }}
                >
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#6B151B]">
                    Opções da Campanha
                  </strong>
                  <div className="mt-0.5">
                    <strong>Acordo do Diabo:</strong> +1 passo/+d6 antes de rolar, c/ complicação.
                  </div>
                  <div>
                    <strong>Flashback:</strong> 1×/jornada (ou 2 PD / 1 prata) declara preparo plausível.
                  </div>
                </div>
              </PanelBox>

              {/* P7: CICLO ELEMENTAL & MEMBRANA */}
              <PanelBox pageNum={7} title="Ciclo Elemental" rotated accent="#9A6728">
                <div
                  className="px-2 py-1.5 text-center"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderTop: '0.6px solid rgba(154, 103, 40, 0.45)',
                    borderBottom: '0.6px solid rgba(154, 103, 40, 0.45)',
                  }}
                >
                  <div className="font-medieval font-bold text-[8.8px] text-[#1E2024]">
                    Sangue → Conhecimento → Energia → Morte → Sangue
                  </div>
                  <div className="font-sans text-[6.8px] text-[#52504A] mt-0.5">
                    <strong>Medo</strong> fica fora do ciclo e permeia todos.
                  </div>
                </div>

                <div>
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    Opressão Elemental
                  </strong>
                  <ul className="list-disc pl-3 mt-0.5 space-y-0.5">
                    <li>
                      <strong className="font-sans text-[7.2px]">Ataque/Ritual opressor:</strong> <strong>+1 passo</strong> e <strong>ignora RD paranormal</strong>.
                    </li>
                    <li>
                      <strong className="font-sans text-[7.2px]">Proteção opressora:</strong> <strong>RD 10</strong> contra o elemento ou <strong>+1 passo</strong> em resistências.
                    </li>
                  </ul>
                </div>

                <div>
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    5 Estados da Membrana
                  </strong>
                  <ol className="list-decimal pl-3.5 mt-0.5 space-y-0.5">
                    <li><strong>Intacta:</strong> zero paranormal.</li>
                    <li><strong>Estável:</strong> só 1º círculo; sem Medo.</li>
                    <li><strong>Danificada:</strong> padrão de aventuras.</li>
                    <li><strong>Arruinada:</strong> +1 passo local, 1 = Contrafluxo, Disciplina –1.</li>
                    <li><strong>Rompida:</strong> entrar exige Disciplina DT 10 ou Pavor.</li>
                  </ol>
                </div>

                <div
                  className="px-2 py-1 text-[7.3px]"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #9A6728',
                  }}
                >
                  <strong className="font-sans text-[7px]">Rituais:</strong> 1º DT 7 (3 PD) · 2º DT 10 (5 PD) · 3º DT 12 (7 PD). 2 ações (1 c/ símbolo).
                </div>
              </PanelBox>

              {/* P6: LESÕES, TRAUMAS & PAVOR */}
              <PanelBox pageNum={6} title="Lesões, Traumas & Pavor" rotated accent="#6B151B">
                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F6ECEA',
                    borderLeft: '2px solid #6B151B',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#6B151B]">
                    0 PV → Teste de Lesão
                  </strong>
                  <div>
                    <strong>Físico + Vigor vs DT 7</strong> (+3 por teste anterior na cena).
                  </div>
                  <div className="mt-0.5">
                    • <strong>Crítico:</strong> +1 PV e acorda · <strong>Sucesso:</strong> Moribundo · <strong>Falha:</strong> 1d20 Lesão · <strong>F. Crítica:</strong> Morre.
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #9A6728',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#9A6728]">
                    0 PD → Teste de Trauma
                  </strong>
                  <div>
                    <strong>Emoção + Disciplina vs DT 7</strong> (+3/teste na cena). Sucesso: nada. Falha: <strong>1d20</strong> na Tabela de Traumas.
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#E9F0F4',
                    borderLeft: '2px solid #2C4E63',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#2C4E63]">
                    Dado de Pavor (d6)
                  </strong>
                  <ul className="list-disc pl-3 mt-0.5 space-y-0.5">
                    <li>Rola junto, <strong>não soma</strong> e <strong>anula resultados menores</strong> que ele (anular tudo = falha crítica).</li>
                    <li>Rolar <strong>1</strong> no pavor encerra o efeito!</li>
                    <li><strong>Controlar (1 PD):</strong> –1 passo antes de rolar.</li>
                    <li><strong>Abraçar (5 PD):</strong> vira dado bônus no teste.</li>
                  </ul>
                </div>
              </PanelBox>

              {/* BOTTOM ROW (UPRIGHT 0°): P2, P3, P4, P5 */}
              {/* P2: PASSOS d4 -> d12 + d20 */}
              <PanelBox pageNum={2} title="Passos & Ajuda" accent="#1E2024">
                <div>
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    Escada de Passos
                  </strong>
                  <div className="mt-1 flex items-center justify-between gap-0.5 font-sans font-bold text-[7.6px] tabular-nums">
                    {['d4', 'd6', 'd8', 'd10', 'd12'].map((d) => (
                      <span
                        key={d}
                        className="px-1.5 py-0.5 rounded-[2px] bg-[#1E2024] text-[#FAF8F4]"
                      >
                        {d}
                      </span>
                    ))}
                    <span className="px-1.5 py-0.5 rounded-[2px] bg-[#6B151B] text-[#FDF7F6]">
                      d20*
                    </span>
                  </div>
                  <div className="mt-1 font-sans text-[6.9px] text-[#52504A]">
                    • Nunca cai abaixo de <strong>d4</strong>. <strong>d20*</strong> só paranormal raro.
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #1E2024',
                  }}
                >
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#1E2024]">
                    Dados Extras
                  </strong>
                  <div className="mt-0.5">
                    Itens/habilidades somam dados extras (+d4, +d6...).{' '}
                    <strong>Role no máx. 4 dados</strong> e{' '}
                    <strong>some no máx. 3</strong> (descarte o menor).
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #9A6728',
                  }}
                >
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    Ajuda (1 ação)
                  </strong>
                  <div className="mt-0.5">
                    Exige perícia <strong>≥ d6</strong> (d4 não ajuda):{' '}
                    <strong>d6/d8:</strong> +1 passo · <strong>d10/d12:</strong> +2 passos ao aliado.
                  </div>
                </div>

                <div>
                  <strong className="font-sans uppercase text-[6.8px] tracking-[0.1em] text-[#9A6728]">
                    Atributos & Perícias
                  </strong>
                  <div className="text-[7.2px] leading-[1.24] mt-0.5">
                    <strong className="font-sans text-[6.9px]">Físico:</strong> Acrobacia, Atletismo, Crime, Furtividade, Luta, Pontaria, Vigor.<br />
                    <strong className="font-sans text-[6.9px]">Mente:</strong> Aptidão, Bruxaria, Inspecionar, Medicina, Ofício, Percepção, Sobrevivência.<br />
                    <strong className="font-sans text-[6.9px]">Emoção:</strong> Animais, Disciplina, Enganação, Intimidar, Intuição, Persuasão.
                  </div>
                </div>
              </PanelBox>

              {/* P3: TESTES & CRÍTICOS */}
              <PanelBox pageNum={3} title="Testes & Críticos" accent="#1E2024">
                <div>
                  <strong className="font-sans text-[7.3px]">Teste Básico:</strong> 1 dado de <strong>Atributo</strong> + 1 dado de <strong>Perícia</strong>. Soma <strong>≥ DT</strong> passa.
                  <br />• <strong>DT padrão: 7</strong> (difícil: 10 · extremo: 13).
                  <br />• <strong>Oposto:</strong> vence o maior; empate repete.
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #9A6728',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#9A6728]">
                    Sucesso Crítico
                  </strong>
                  <div>
                    <strong>2+ dados iguais com valor ≥ 6</strong> (após descartar se rolou 4):
                    <br />• Passa automaticamente, qualquer DT!
                    <br />• Em ataques/estendidos, soma as <strong>2 maiores rolagens</strong>.
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F6ECEA',
                    borderLeft: '2px solid #6B151B',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#6B151B]">
                    Falha Crítica (todos = 1) · 1d8
                  </strong>
                  <div className="grid grid-cols-2 gap-x-1.5 gap-y-0.5 mt-0.5 font-sans text-[6.8px] leading-[1.24]">
                    <span><strong>1.</strong> Vexame (narr.)</span>
                    <span><strong>5.</strong> Acidente –d4 PV</span>
                    <span><strong>2.</strong> Machuc. Fís –1</span>
                    <span><strong>6.</strong> Frustr. –d4 PD</span>
                    <span><strong>3.</strong> Desat. Men –1</span>
                    <span><strong>7.</strong> Perda item/1pr</span>
                    <span><strong>4.</strong> Irrit. Emo –1</span>
                    <span><strong>8.</strong> Sem efeito extra</span>
                  </div>
                </div>
              </PanelBox>

              {/* P4: COMBATE EM 3 FASES */}
              <PanelBox pageNum={4} title="Combate em 3 Fases" accent="#6B151B">
                <div className="font-book italic text-[7.6px] text-[#52504A]">
                  Sem iniciativa fixa! Você age na fase escolhida (1 ação/rodada).
                </div>
                <ol className="space-y-1">
                  <li
                    className="px-2 py-1"
                    style={{
                      backgroundColor: '#F2EFE9',
                      borderLeft: '2px solid #1E2024',
                    }}
                  >
                    <strong className="font-sans text-[7.2px]">1. Fase Geral:</strong> mover de zona, item, habilidade, ritual, <em>Defender-se, Mirar, Fintar, Preparar</em>.
                  </li>
                  <li
                    className="px-2 py-1"
                    style={{
                      backgroundColor: '#F2EFE9',
                      borderLeft: '2px solid #9A6728',
                    }}
                  >
                    <strong className="font-sans text-[7.2px]">2. Distância:</strong> Físico + Pontaria (<strong>DT 7</strong> curto / <strong>10</strong> longo). Alvo em CaC: <strong>–2 passos</strong> (ou 1d6 ímpar acerta aliado).
                  </li>
                  <li
                    className="px-2 py-1"
                    style={{
                      backgroundColor: '#F6ECEA',
                      borderLeft: '2px solid #6B151B',
                    }}
                  >
                    <strong className="font-sans text-[7.2px]">3. Corpo a Corpo:</strong> Físico + Luta (<strong>DT 7</strong>). Mútuos viram <strong>oposto</strong> (empate: ambos se ≥ 7).
                  </li>
                </ol>
                <div className="text-[7.4px]">
                  <strong className="font-sans text-[7.1px]">Dano:</strong> <code>RA + mod arma</code> (crít. = 2 maiores).<br />
                  <strong className="font-sans text-[7.1px]">Manobras:</strong> Agarrar, Derrubar, Desarmar, Empurrar, Quebrar.
                </div>
                <div className="font-sans text-[6.9px] text-[#52504A]">
                  <strong>Cobertura/Caído:</strong> DT +3 · <strong>Ocultação:</strong> –1 / –2 passos.
                </div>
              </PanelBox>

              {/* P5: DANO, ARMADURA & PRIMEIROS SOCORROS */}
              <PanelBox pageNum={5} title="Dano & Primeiros Socorros" accent="#1E2024">
                <div>
                  <strong className="font-sans text-[7.2px]">PV (Físico)</strong> vs{' '}
                  <strong className="font-sans text-[7.2px]">PD (Emocional):</strong> com ≥ 1, age normal. <strong>RD</strong> subtrai antes dos PV.
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #1E2024',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#1E2024]">
                    Pontos de Armadura (PA)
                  </strong>
                  <div>
                    Ao sofrer dano, gaste <strong>1 PA</strong> (livre, máx. 1/golpe) para reduzir o dano em <strong>10</strong>. Recupera na Forja ou ferreiro.
                  </div>
                </div>

                <div
                  className="px-2 py-1.5"
                  style={{
                    backgroundColor: '#F2EFE9',
                    borderLeft: '2px solid #9A6728',
                  }}
                >
                  <strong className="font-sans text-[7.3px] text-[#9A6728]">
                    Primeiros Socorros
                  </strong>
                  <div>
                    <strong>Mente + Medicina vs DT 7</strong> (+3 por uso no mesmo alvo).
                    <br />• Tira de <strong>Moribundo</strong>, acorda e devolve <strong>1 PV</strong>.
                    <br />• Sem maleta ou em si mesmo: <strong>–2 passos</strong>.
                  </div>
                </div>

                <div>
                  <strong className="font-sans text-[7.2px]">Não Letal:</strong> chegar a 0 PV dá <strong>+d6</strong> na lesão e rola <strong>2d20</strong> (melhor). Arma letal não letal: –2 passos.
                </div>

                <div className="font-sans text-[6.9px] text-[#52504A]">
                  <strong>Descanso:</strong> Acamp. +1d4 PV/PD · Estalagem ½ · Castelo total PV.
                </div>
              </PanelBox>
            </div>

            {/* FOLD & CENTER CUT OVERLAY */}
            <svg
              viewBox="0 0 297 210"
              className="absolute inset-0 w-full h-full pointer-events-none z-20"
            >
              {/* Subtle vertical fold creases */}
              <line x1="74.25" y1="0" x2="74.25" y2="210" stroke="#8C8478" strokeWidth="0.24" strokeDasharray="2 2" strokeOpacity="0.6" />
              <line x1="148.5" y1="0" x2="148.5" y2="210" stroke="#8C8478" strokeWidth="0.24" strokeDasharray="2 2" strokeOpacity="0.6" />
              <line x1="222.75" y1="0" x2="222.75" y2="210" stroke="#8C8478" strokeWidth="0.24" strokeDasharray="2 2" strokeOpacity="0.6" />

              {/* Subtle outer horizontal fold creases */}
              <line x1="0" y1="105" x2="74.25" y2="105" stroke="#8C8478" strokeWidth="0.24" strokeDasharray="2 2" strokeOpacity="0.6" />
              <line x1="222.75" y1="105" x2="297" y2="105" stroke="#8C8478" strokeWidth="0.24" strokeDasharray="2 2" strokeOpacity="0.6" />

              {/* CENTER SLIT CUT LINE (strictly between 74.25mm and 222.75mm!) */}
              <line x1="74.25" y1="105" x2="222.75" y2="105" stroke="#6B151B" strokeWidth="0.6" strokeDasharray="3.5 1.8" />
              <circle cx="74.25" cy="105" r="1.15" fill="#6B151B" />
              <circle cx="222.75" cy="105" r="1.15" fill="#6B151B" />
            </svg>

            {/* Center Cut Label */}
            <div
              className="absolute z-30 pointer-events-none flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF8F4] border border-[#6B151B]/65 text-[#6B151B] text-[7px] font-sans font-bold uppercase tracking-wider shadow-sm"
              style={{
                left: '148.5mm',
                top: '105mm',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Scissors size={9.5} />
              <span>Corte apenas esta linha central</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
