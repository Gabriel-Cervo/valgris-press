# Valgris Press — Ateliê de Impressão (França Medieval · OP2)

App web local de impressão em **PDF A4 (210 × 297 mm)** em escala 100% para a campanha **França Medieval** (*Ordem Paranormal 2 — Playtest Beta 1.2*).

## Comandos

```bash
npm run sync:vault   # Lê o vault Obsidian e gera src/data/vault-deck.json
npm run dev          # Abre o estúdio em http://localhost:5174
npm test             # Roda os testes unitários (Vitest)
npm run build        # Valida TypeScript estrito e gera o build de produção
```

## Módulos

1. **Itens & Consumíveis** (`Poker 63×88 mm` · 3×3 = 9/A4)
2. **Condições, Lesões & Traumas** (`Poker 63×88 mm` 3×3 ou `Mini Euro 45×68 mm` 4×4)
3. **Rituais** (`Tarot 70×120 mm` 2×2 ou `Poker 63×88 mm` 3×3, com versos SVG autorais por elemento e upload opcional de PNG/JPG por elemento)
4. **Castelo de Valgris** (`Tarot 70×120 mm` 2×2 das Alas + **Prancha A4 Dobrável da Base** com Atenção `0–6`, Pratas e os 22 Arcanos da Biblioteca Infinita)
5. **Mesa & Bolso** (Pocketmod OP2 Beta 1.2 em 8 painéis A7, Mini-Cards de Boatos Secretos 4×4 e Tent Cards dobráveis 2×2 dos 4 PJs + Membrana & Contagem Regressiva)

## Modos de Impressão A4

- **Só Frente (`Sleeve 66×91 mm`)**: grade limpa só frente.
- **Gutter Fold (`Dobra em Sanfona`)**: frente e verso lado a lado com linha central tracejada.
- **Duplex Espelhado**: folha de frente + folha de verso com colunas espelhadas horizontalmente para impressão frente e verso na borda longa.
