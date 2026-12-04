import React, { useEffect, useMemo, useState } from 'react';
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

  const detected = useMemo(
    () => extractCardsFromMarkdown(markdown, 'Importado via Markdown'),
    [markdown]
  );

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
        aria-labelledby="md-import-title"
        className="ui-panel-strong animate-ui-modal rounded-2xl max-w-2xl w-full overflow-hidden flex flex-col"
      >
        <div
          className="flex items-center justify-between px-6 py-4 border-b"
          style={{
            borderColor: 'var(--ui-divider)',
            background: 'transparent',
          }}
        >
          <div className="flex items-center gap-2.5">
            <FileCode2 size={18} style={{ color: 'var(--ui-accent)' }} />
            <div>
              <h2
                id="md-import-title"
                className="font-medieval font-bold text-xl leading-tight"
              >
                Colar Blocos <code>```card</code> do Obsidian
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ui-muted)' }}>
                Cole uma nota inteira ou um ou mais blocos <code>```card</code> — eles
                serão convertidos e selecionados automaticamente.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal (Esc)"
            className="ui-btn-ghost p-1.5 rounded-lg"
            style={{ color: 'var(--ui-muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3">
          <textarea
            rows={12}
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="ui-input w-full font-mono text-xs rounded-xl p-3"
            placeholder="Cole seus blocos ```card aqui..."
          />

          <div
            className="flex items-center justify-between text-xs px-3 py-2 rounded-lg border"
            style={{
              background: 'var(--ui-surface-subtle)',
              borderColor: 'var(--ui-border)',
            }}
          >
            <span>
              Cartas detectadas:{' '}
              <strong style={{ color: 'var(--ui-accent)' }}>{detected.length}</strong>
              {detected.length > 0 && (
                <span className="ml-2" style={{ color: 'var(--ui-muted)' }}>
                  ({detected.map((c) => c.titulo).join(', ')})
                </span>
              )}
            </span>
          </div>
        </div>

        <div
          className="flex items-center justify-end gap-2 px-6 py-4 border-t"
          style={{
            borderColor: 'var(--ui-divider)',
            background: 'transparent',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="ui-btn-ghost px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={detected.length === 0}
            onClick={() => onImport(detected)}
            className="ui-btn-accent px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Adicionar {detected.length} {detected.length === 1 ? 'Carta' : 'Cartas'}
          </button>
        </div>
      </div>
    </div>
  );
};
