import React, { useMemo, useState } from 'react';
import { FileCode2, X } from 'lucide-react';
import type { CardData } from '../types/cards';
import { extractCardsFromMarkdown } from '../lib/cardParser';

interface MarkdownImportModalProps {
  onImport: (cards: CardData[]) => void;
  onClose: () => void;
}

const EXAMPLE_SNIPPET = `\`\`\`card
tipo: item
titulo: Frasco de Água do Solstício
subtitulo: Consumível · A Noite de Yule
elemento: conhecimento
icone: droplet
custo: "1 ação"
cargas: unico
efeito: Ao aspergir sobre uma soleira ou ferida, concede **+1 passo** no próximo teste de \`Disciplina\` ou recupera **1d4 PD**.
flavor: "Colhida na queda d'água que não congelou no solstício."
tamanho: poker
\`\`\``;

export const MarkdownImportModal: React.FC<MarkdownImportModalProps> = ({
  onImport,
  onClose,
}) => {
  const [markdown, setMarkdown] = useState(EXAMPLE_SNIPPET);

  const detected = useMemo(
    () => extractCardsFromMarkdown(markdown, 'Importado via Markdown'),
    [markdown]
  );

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#fbf8f1] border border-[#7d684f]/40 rounded-xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#7d684f]/25 bg-[#f2eadb]">
          <div className="flex items-center gap-2">
            <FileCode2 size={18} className="text-[#9b3123]" />
            <div>
              <h2 className="font-medieval font-bold text-base text-[#2c2219]">
                Colar Blocos <code>```card</code> do Obsidian
              </h2>
              <p className="text-xs text-[#6b5e4f]">
                Cole uma nota inteira ou um ou mais blocos <code>```card</code> — eles serão convertidos e selecionados automaticamente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/10 text-[#5d5347]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <textarea
            rows={12}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="w-full font-mono text-xs rounded-lg border border-[#7d684f]/40 bg-white p-3 focus:outline-none focus:border-[#9b3123]"
            placeholder="Cole seus blocos ```card aqui..."
          />

          <div className="flex items-center justify-between text-xs bg-[#f2eadb] px-3 py-2 rounded-lg border border-[#7d684f]/25">
            <span className="text-[#4b4135]">
              Cartas detectadas:{' '}
              <strong className="text-[#9b3123]">{detected.length}</strong>
              {detected.length > 0 && (
                <span className="ml-2 text-[#6b5e4f]">
                  ({detected.map((c) => c.titulo).join(', ')})
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[#7d684f]/25 bg-[#f7f2e6]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[#5d5347] hover:bg-black/5"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={detected.length === 0}
            onClick={() => onImport(detected)}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#9b3123] hover:bg-[#7e2519] disabled:opacity-40 text-white"
          >
            Adicionar {detected.length} {detected.length === 1 ? 'Carta' : 'Cartas'}
          </button>
        </div>
      </div>
    </div>
  );
};
