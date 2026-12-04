import React from 'react';
import { Scissors } from 'lucide-react';

interface PocketmodSheetProps {
  previewZoom: number;
}

const PanelBox: React.FC<{
  pageNum: number;
  title: string;
  rotated?: boolean;
  accent?: string;
  children: React.ReactNode;
}> = ({ pageNum, title, rotated, accent = '#3c3127', children }) => (
  <div
    className="relative overflow-hidden flex flex-col justify-between"
    style={{
      width: '74.25mm',
      height: '105mm',
      padding: '3.6mm 3.5mm 3.2mm',
      backgroundColor: '#fbf7ee',
      transform: rotated ? 'rotate(180deg)' : undefined,
    }}
  >
    {/* Subtle panel border safely inset >= 2mm */}
    <div
      className="absolute pointer-events-none"
      style={{
        inset: '2.2mm',
        border: `0.7px solid ${accent}55`,
        borderRadius: '1.2mm',
      }}
    />

    {pageNum === 1 ? (
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    ) : (
      <>
        <div className="relative z-10 flex-1 min-h-0 flex flex-col">
          <div
            className="rounded-[1mm] px-2 py-1 flex items-center justify-between mb-1.5 shrink-0"
            style={{ backgroundColor: accent, color: '#fbf6ea' }}
          >
            <span className="font-medieval font-bold text-[8.6px] tracking-wide uppercase truncate">
              {title}
            </span>
            <span className="font-sans text-[7.2px] opacity-85 font-semibold shrink-0">
              {pageNum}/8
            </span>
          </div>
          <div className="text-[7.6px] leading-[1.27] text-[#211b15] space-y-1 flex-1 min-h-0">
            {children}
          </div>
        </div>
        <div className="relative z-10 pt-0.5 border-t border-[#7d684f]/30 flex justify-between font-sans font-semibold text-[7px] text-[#665949] uppercase tracking-wider shrink-0">
          <span>OP2 Beta 1.2 · Valgris</span>
          <span>Pág. {pageNum}</span>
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
  // Respect previewZoom directly (no silent cap) so zoom HUD & Fit work coherently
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
          <strong className="font-medieval" style={{ color: 'var(--ui-text)' }}>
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
              <PanelBox pageNum={1} title="Capa" rotated accent="#6c1619">
                <div className="h-full flex flex-col items-center justify-between text-center py-2 px-1">
                  <div>
                    <div className="font-sans uppercase tracking-[0.2em] text-[7.2px] font-bold text-[#8f3424]">
                      França Medieval · Séc. XIII
                    </div>
                    <div className="w-12 h-[1px] bg-[#8f3424]/50 mx-auto my-2" />
                    <h1 className="font-medieval text-[15.5px] font-extrabold text-[#2c2219] leading-tight">
                      Ordem Paranormal 2
                    </h1>
                    <div className="font-medieval text-[9.5px] font-bold text-[#8f3424] mt-0.5">
                      Guia de Bolso · Beta 1.2
                    </div>
                  </div>

                  {/* Crest */}
                  <div className="my-1 flex flex-col items-center">
                    <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
                      <circle cx="32" cy="32" r="28" stroke="#7d684f" strokeWidth="1.2" />
                      <circle
                        cx="32"
                        cy="32"
                        r="23"
                        stroke="#8f3424"
                        strokeWidth="0.8"
                        strokeDasharray="3 2"
                      />
                      <polygon
                        points="32,8 38,26 56,32 38,38 32,56 26,38 8,32 26,26"
                        fill="#8f3424"
                        fillOpacity="0.16"
                        stroke="#6c1619"
                        strokeWidth="1.4"
                      />
                      <circle cx="32" cy="32" r="5" fill="#6c1619" />
                    </svg>
                    <p className="font-book italic text-[9px] text-[#4e4338] mt-1.5 px-2 leading-tight">
                      "Histórias contadas com medo afinam a Membrana."
                    </p>
                  </div>

                  <div className="w-full rounded-[1.2mm] p-2 bg-[#efe6d4] border border-[#7d684f]/45 text-left text-[7.5px] space-y-0.5">
                    <div className="font-sans font-bold text-[7.5px] text-[#3c3127] uppercase text-center mb-0.5">
                      Regra em 10 Segundos
                    </div>
                    <div>
                      <strong>Teste:</strong> Atributo + Perícia ≥ <strong>DT 7</strong>
                    </div>
                    <div>
                      <strong>RA:</strong> maior dado individual (dano / progresso)
                    </div>
                    <div>
                      <strong>RB:</strong> menor dado individual
                    </div>
                    <div>
                      <strong>Crítico:</strong> 2+ dados iguais <strong>≥ 6</strong>
                    </div>
                  </div>
                </div>
              </PanelBox>

              {/* P8: AÇÕES RÁPIDAS & MESA */}
              <PanelBox pageNum={8} title="Ações Rápidas" rotated accent="#3c3127">
                <div>
                  <strong className="uppercase text-[7.2px] text-[#8f3424]">
                    Fase Geral (Combate)
                  </strong>
                  <ul className="list-disc pl-3 mt-0.5 space-y-0.5">
                    <li>
                      <strong>Defender-se:</strong> Acrobacia (ou Luta vs CaC) <strong>+d6</strong> oposto a 1 ataque.
                    </li>
                    <li>
                      <strong>Mirar:</strong> <strong>+d6</strong> em ataque à distância na próx. rodada.
                    </li>
                    <li>
                      <strong>Fintar:</strong> Enganação vs Intuição → <strong>+2 passos</strong> no próx. ataque.
                    </li>
                    <li>
                      <strong>Atrapalhar:</strong> Perícia vs Percepção → alvo sofre <strong>–1 passo</strong>.
                    </li>
                    <li>
                      <strong>Preparar:</strong> ação + gatilho (ocorre antes como reação).
                    </li>
                    <li>
                      <strong>Livre c/ custo:</strong> levantar/sacar sem ação = <strong>–1 passo</strong>.
                    </li>
                  </ul>
                </div>
                <div className="p-1.5 rounded bg-[#efe6d4] border border-[#7d684f]/35">
                  <strong className="uppercase text-[7.2px] text-[#3c3127]">
                    Investigação
                  </strong>
                  <div className="mt-0.5">
                    <strong>Investigar:</strong> 1 perícia (linhas DT ≤ dado). Depois{' '}
                    <strong>Observar</strong> (outra passiva) ou <strong>Examinar</strong> (rola; sem info = –1 PD).
                  </div>
                </div>
                <div className="p-1.5 rounded bg-[#f4e0da] border border-[#8f2428]/35">
                  <strong className="uppercase text-[7.2px] text-[#6c1619]">
                    Opções da Campanha
                  </strong>
                  <div>
                    <strong>Acordo do Diabo:</strong> +1 passo/+d6 antes de rolar, c/ complicação.
                  </div>
                  <div>
                    <strong>Flashback:</strong> 1×/jornada (ou 2 PD / 1 prata) declara preparo plausível.
                  </div>
                </div>
              </PanelBox>

              {/* P7: CICLO ELEMENTAL & MEMBRANA */}
              <PanelBox pageNum={7} title="Ciclo Elemental" rotated accent="#4d350b">
                <div className="rounded p-1.5 bg-[#f3e7c8] border border-[#9c7221]/45 text-center">
                  <div className="font-medieval font-bold text-[7.8px] text-[#4d350b]">
                    Sangue → Conhecimento → Energia → Morte → Sangue
                  </div>
                  <div className="text-[7px] text-[#5c410d] mt-0.5">
                    <strong>Medo</strong> fica fora do ciclo e permeia todos.
                  </div>
                </div>

                <div>
                  <strong className="uppercase text-[7.2px] text-[#4d350b]">
                    Opressão Elemental
                  </strong>
                  <ul className="list-disc pl-3 mt-0.5 space-y-0.5">
                    <li>
                      <strong>Ataque/Ritual opressor:</strong> <strong>+1 passo</strong> e <strong>ignora RD paranormal</strong>.
                    </li>
                    <li>
                      <strong>Proteção opressora:</strong> <strong>RD 10</strong> contra o elemento ou <strong>+1 passo</strong> em resistências.
                    </li>
                  </ul>
                </div>

                <div>
                  <strong className="uppercase text-[7.2px] text-[#4d350b]">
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

                <div className="p-1 rounded bg-[#efe6d4] text-[7.2px]">
                  <strong>Rituais:</strong> 1º DT 7 (3 PD) · 2º DT 10 (5 PD) · 3º DT 12 (7 PD). 2 ações (1 c/ símbolo).
                </div>
              </PanelBox>

              {/* P6: LESÕES, TRAUMAS & PAVOR */}
              <PanelBox pageNum={6} title="Lesões, Traumas & Pavor" rotated accent="#6c1619">
                <div className="p-1.5 rounded bg-[#f4e0da] border border-[#8f2428]/40">
                  <strong className="text-[#6c1619]">0 PV → Teste de Lesão</strong>
                  <div>
                    <strong>Físico + Vigor vs DT 7</strong> (+3 por teste anterior na cena).
                  </div>
                  <div className="mt-0.5">
                    • <strong>Crítico:</strong> +1 PV e acorda · <strong>Sucesso:</strong> Moribundo · <strong>Falha:</strong> 1d20 Lesão · <strong>F. Crítica:</strong> Morre.
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#f3e7c8] border border-[#9c7221]/40">
                  <strong className="text-[#4d350b]">0 PD → Teste de Trauma</strong>
                  <div>
                    <strong>Emoção + Disciplina vs DT 7</strong> (+3/teste na cena). Sucesso: nada. Falha: <strong>1d20</strong> na Tabela de Traumas.
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#dfe9ef] border border-[#3e596c]/45">
                  <strong className="text-[#1b2c38]">Dado de Pavor (d6)</strong>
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
              <PanelBox pageNum={2} title="Passos & Ajuda" accent="#3c3127">
                <div>
                  <strong className="uppercase text-[7.2px] text-[#8f3424]">
                    Escada de Passos
                  </strong>
                  <div className="mt-1 flex items-center justify-between gap-0.5 font-medieval font-bold text-[8.4px]">
                    {['d4', 'd6', 'd8', 'd10', 'd12'].map((d) => (
                      <span
                        key={d}
                        className="px-1.5 py-0.5 rounded bg-[#3c3127] text-[#f7f1e3]"
                      >
                        {d}
                      </span>
                    ))}
                    <span className="px-1.5 py-0.5 rounded bg-[#6c1619] text-[#fff6f2]">
                      d20*
                    </span>
                  </div>
                  <div className="mt-1 text-[7.2px] text-[#4b4135]">
                    • Nunca cai abaixo de <strong>d4</strong>. <strong>d20*</strong> só paranormal raro.
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#efe6d4] border border-[#7d684f]/35">
                  <strong className="uppercase text-[7.2px]">Dados Extras</strong>
                  <div className="mt-0.5">
                    Itens/habilidades somam dados extras (+d4, +d6...).{' '}
                    <strong>Role no máx. 4 dados</strong> e{' '}
                    <strong>some no máx. 3</strong> (descarte o menor).
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#efe6d4] border border-[#7d684f]/35">
                  <strong className="uppercase text-[7.2px]">Ajuda (1 ação)</strong>
                  <div className="mt-0.5">
                    Exige perícia <strong>≥ d6</strong> (d4 não ajuda):{' '}
                    <strong>d6/d8:</strong> +1 passo · <strong>d10/d12:</strong> +2 passos ao aliado.
                  </div>
                </div>

                <div>
                  <strong className="uppercase text-[7.2px] text-[#8f3424]">
                    Atributos & Perícias
                  </strong>
                  <div className="text-[7px] leading-[1.22] mt-0.5">
                    <strong>Físico:</strong> Acrobacia, Atletismo, Crime, Furtividade, Luta, Pontaria, Vigor.<br />
                    <strong>Mente:</strong> Aptidão, Bruxaria, Inspecionar, Medicina, Ofício, Percepção, Sobrevivência.<br />
                    <strong>Emoção:</strong> Animais, Disciplina, Enganação, Intimidar, Intuição, Persuasão.
                  </div>
                </div>
              </PanelBox>

              {/* P3: TESTES & CRÍTICOS */}
              <PanelBox pageNum={3} title="Testes & Críticos" accent="#3c3127">
                <div>
                  <strong>Teste Básico:</strong> 1 dado de <strong>Atributo</strong> + 1 dado de <strong>Perícia</strong>. Soma <strong>≥ DT</strong> passa.
                  <br />• <strong>DT padrão: 7</strong> (difícil: 10 · extremo: 13).
                  <br />• <strong>Oposto:</strong> vence o maior; empate repete.
                </div>

                <div className="p-1.5 rounded bg-[#e8f0e4] border border-[#4a6b40]/45">
                  <strong className="text-[#2b4524]">Sucesso Crítico</strong>
                  <div>
                    <strong>2+ dados iguais com valor ≥ 6</strong> (após descartar se rolou 4):
                    <br />• Passa automaticamente, qualquer DT!
                    <br />• Em ataques/estendidos, soma as <strong>2 maiores rolagens</strong>.
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#f4e0da] border border-[#8f2428]/45">
                  <strong className="text-[#6c1619]">Falha Crítica (todos = 1) · 1d8</strong>
                  <div className="grid grid-cols-2 gap-x-1 gap-y-0.5 mt-0.5 text-[7px] leading-[1.2]">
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
              <PanelBox pageNum={4} title="Combate em 3 Fases" accent="#6c1619">
                <div className="text-[7.2px] italic text-[#5c4a3a]">
                  Sem iniciativa fixa! Você age na fase escolhida (1 ação/rodada).
                </div>
                <ol className="space-y-1">
                  <li className="p-1 rounded bg-[#efe6d4]">
                    <strong>1. Fase Geral:</strong> mover de zona, item, habilidade, ritual, <em>Defender-se, Mirar, Fintar, Preparar</em>.
                  </li>
                  <li className="p-1 rounded bg-[#efe6d4]">
                    <strong>2. Distância:</strong> Físico + Pontaria (<strong>DT 7</strong> curto / <strong>10</strong> longo). Alvo em CaC: <strong>–2 passos</strong> (ou 1d6 ímpar acerta aliado).
                  </li>
                  <li className="p-1 rounded bg-[#efe6d4]">
                    <strong>3. Corpo a Corpo:</strong> Físico + Luta (<strong>DT 7</strong>). Mútuos viram <strong>oposto</strong> (empate: ambos se ≥ 7).
                  </li>
                </ol>
                <div className="text-[7.2px]">
                  <strong>Dano:</strong> <code>RA + mod arma</code> (crít. = 2 maiores).<br />
                  <strong>Manobras:</strong> Agarrar, Derrubar, Desarmar, Empurrar, Quebrar.
                </div>
                <div className="text-[7px] text-[#4b4135]">
                  <strong>Cobertura/Caído:</strong> DT +3 · <strong>Ocultação:</strong> –1 / –2 passos.
                </div>
              </PanelBox>

              {/* P5: DANO, ARMADURA & PRIMEIROS SOCORROS */}
              <PanelBox pageNum={5} title="Dano & Primeiros Socorros" accent="#3c3127">
                <div>
                  <strong>PV (Físico)</strong> vs <strong>PD (Emocional):</strong> com ≥ 1, age normal. <strong>RD</strong> subtrai antes dos PV.
                </div>

                <div className="p-1.5 rounded bg-[#efe6d4] border border-[#7d684f]/40">
                  <strong className="text-[#3c3127]">Pontos de Armadura (PA)</strong>
                  <div>
                    Ao sofrer dano, gaste <strong>1 PA</strong> (livre, máx. 1/golpe) para reduzir o dano em <strong>10</strong>. Recupera na Forja ou ferreiro.
                  </div>
                </div>

                <div className="p-1.5 rounded bg-[#e8f0e4] border border-[#4a6b40]/45">
                  <strong className="text-[#2b4524]">Primeiros Socorros</strong>
                  <div>
                    <strong>Mente + Medicina vs DT 7</strong> (+3 por uso no mesmo alvo).
                    <br />• Tira de <strong>Moribundo</strong>, acorda e devolve <strong>1 PV</strong>.
                    <br />• Sem maleta ou em si mesmo: <strong>–2 passos</strong>.
                  </div>
                </div>

                <div>
                  <strong>Não Letal:</strong> chegar a 0 PV dá <strong>+d6</strong> na lesão e rola <strong>2d20</strong> (melhor). Arma letal não letal: –2 passos.
                </div>

                <div className="text-[7px] text-[#4b4135]">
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
              <line x1="74.25" y1="0" x2="74.25" y2="210" stroke="#7d684f" strokeWidth="0.25" strokeDasharray="2 2" strokeOpacity="0.65" />
              <line x1="148.5" y1="0" x2="148.5" y2="210" stroke="#7d684f" strokeWidth="0.25" strokeDasharray="2 2" strokeOpacity="0.65" />
              <line x1="222.75" y1="0" x2="222.75" y2="210" stroke="#7d684f" strokeWidth="0.25" strokeDasharray="2 2" strokeOpacity="0.65" />

              {/* Subtle outer horizontal fold creases */}
              <line x1="0" y1="105" x2="74.25" y2="105" stroke="#7d684f" strokeWidth="0.25" strokeDasharray="2 2" strokeOpacity="0.65" />
              <line x1="222.75" y1="105" x2="297" y2="105" stroke="#7d684f" strokeWidth="0.25" strokeDasharray="2 2" strokeOpacity="0.65" />

              {/* CENTER SLIT CUT LINE (strictly between 74.25mm and 222.75mm!) */}
              <line x1="74.25" y1="105" x2="222.75" y2="105" stroke="#9b3123" strokeWidth="0.65" strokeDasharray="3.5 1.8" />
              <circle cx="74.25" cy="105" r="1.2" fill="#9b3123" />
              <circle cx="222.75" cy="105" r="1.2" fill="#9b3123" />
            </svg>

            {/* Center Cut Label */}
            <div
              className="absolute z-30 pointer-events-none flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#fbf7ee] border border-[#9b3123]/70 text-[#9b3123] text-[7.2px] font-bold uppercase tracking-wider shadow-sm"
              style={{
                left: '148.5mm',
                top: '105mm',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <Scissors size={10} />
              <span>Corte apenas esta linha central</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
