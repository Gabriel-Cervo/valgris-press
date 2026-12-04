# Valgris Press — Ateliê de Impressão A4 para RPG de Mesa

Estúdio web *Print-and-Play* em escala física exata (`mm` sobre folha A4 `210 × 297 mm`) para gerar cartas, fichas de base, livretos *Pocketmod* e cavaletes dobráveis (*Tent Cards*) prontos para imprimir ou exportar em PDF direto do navegador — com sincronização automática a partir de um vault **Obsidian** via blocos ```` ```card ````.

Idealizado originalmente para a campanha *França Medieval (Vosges do Norte, Século XIII)* em **Ordem Paranormal 2 (Playtest Beta 1.2 + Homebrew)**, mas arquitetado para criar, editar, importar e imprimir cartas de qualquer mesa ou campanha.

---

## Prints do funcionamento

### Estúdio em Dark Mode (*Estúdio Obsidiana*) — Itens & Consumíveis (Poker 3×3)
A folha A4 permanece sempre em papel algodão luminoso fiel à impressão sobre uma mesa silenciosa em obsidiana. A barra lateral traz busca instantânea, seleção em lote (`Shift+Clique`) com ações sob demanda (*hover*) e criação/importação de cartas, enquanto a HUD flutuante controla zoom, ajuste automático (*Fit*), frente/verso e recolhimento da sidebar.

![Estúdio em Dark Mode — Baralho de Itens Poker 3×3](./docs/screenshots/studio-dark-itens.png)

### Light Mode (*Papel Alabastro*) — Rituais em Gutter Fold com Versos Elementais Ilustrados
Alternador Claro/Escuro no canto superior direito entre **Estúdio Obsidiana** e **Papel Alabastro**. No modo **Gutter Fold (Sanfona)**, cada ritual sai pareado lado a lado com seu verso ilustrado em papel-pergaminho tintado por elemento (*Sangue, Morte, Conhecimento, Energia* — com alternador global e individual entre **Arte 1** e **Arte 2** — e gravura dedicada de *Medo*), além de upload opcional de PNG/JPG próprio por elemento.

![Light Mode — Rituais em Gutter Fold com Versos Elementais Ilustrados](./docs/screenshots/studio-light-rituais-gutter.png)

### Castelo de Valgris — Prancha A4 Dobrável da Base + Biblioteca Infinita
Em modo foco (sidebar recolhida), a Prancha A4 dobrável ao meio reúne a **Trilha de Nível de Atenção (`0–6`)**, Tesouro em Moedas de Prata, Dado de Suprimento, tabela `1d8` de complicações no castelo e a cola completa dos **22 Arcanos Maiores** da Biblioteca Infinita.

![Castelo de Valgris — Prancha A4 da Base e Biblioteca Infinita](./docs/screenshots/castle-base-board.png)

### Mesa & Bolso — Pocketmod OP2 Beta 1.2 (8 Painéis A7 em 1 Folha A4)
Guia de bolso de regras do *Playtest Beta 1.2* em 1 única folha A4 dobrável sem grampeador: mostra as linhas de dobra, a fenda central vermelha (*"Corte apenas esta linha central"*) e rotaciona automaticamente para A4 retrato no momento da impressão.

![Pocketmod OP2 Beta 1.2 — 8 Painéis A7 em 1 Folha A4](./docs/screenshots/pocketmod-op2.png)

### Mesa & Bolso — Cavaletes Dobráveis (Tent Cards dos PJs + Membrana)
Folha A4 2×2 com 4 cavaletes (`96 × 136 mm` cada) trazendo o **Lado do Mestre invertido em 180°** (PV, PD, PA, atributos, ataque principal e perícias de destaque) e o **Lado dos Jogadores** com nome e vocação, além de um cavalete opcional de **Estado da Membrana & Contagem Regressiva (`1–5`)** para usar com clipe no topo.

![Cavaletes Dobráveis — Tent Cards dos 4 PJs](./docs/screenshots/tent-cards-cavaletes.png)

### Editor Ao Vivo & Importação ```` ```card ```` do Obsidian
Editor visual com prévia em tamanho físico real (`Poker`, `Tarot` ou `Mini Euro`), grade visual de 30 ícones, detector automático de excesso de texto (*overflow*), toggle de **Guias de corte e zona segura (`3 mm`)** e botão de 1 clique para copiar o bloco ```` ```card ```` pronto para colar no Obsidian.

![Editor Ao Vivo de Cartas com Guias de 3 mm](./docs/screenshots/card-editor-modal.png)

---

## Principais recursos

- **5 módulos completos em um único estúdio A4:**
  1. **Itens & Consumíveis:** cartas **Poker 3×3 (`63 × 88 mm`, 9/A4)** com bolinhas de cargas (`○ ○ ○`) ou selo `USO ÚNICO` e suporte a Markdown rico (`**negrito**`, `*itálico*`, `` `código` ``) inclusive no campo de custo.
  2. **Condições, Lesões & Traumas:** alternável entre **Poker 3×3** e **Mini Euro 4×4 (`45 × 68 mm`, 16/A4)**, com filtros dinâmicos por categoria (*Essenciais*, *Lesões 0 PV*, *Traumas 0 PD*).
  3. **Rituais:** cartas **Tarot 2×2 (`70 × 120 mm`, 4/A4)** ou **Poker 3×3**, com barra de custo/DT/alcance/execução/duração, lembrete de *Pagar com a Vida* e **versos elementais ilustrados** (*Sangue*, *Morte*, *Conhecimento* e *Energia* em 2 variantes selecionáveis — **Arte 1** e **Arte 2** — além de gravura própria para *Medo*) + upload opcional de PNG/JPG customizado por elemento. Itens e condições paranormais herdam automaticamente a arte do seu elemento no verso.
  4. **Castelo de Valgris:** baralho **Tarot 2×2** das alas do castelo (benefício permanente, vantagem de preparação, linha de morador residente e relógio de treino) + **Prancha A4 Dobrável da Base & Biblioteca Infinita**.
  5. **Mesa & Bolso:** **Pocketmod OP2 Beta 1.2** (8 painéis A7 em 1 A4), **Mini-Cards de Boatos Secretos (4×4)** e **Tent Cards (Cavaletes 2×2)** sincronizados com as fichas dos PJs.
- **3 modos profissionais de impressão A4:**
  - **Sleeve (Só Frente):** ideal para inserir em sleeves opacos padrão `66 × 91 mm` (com opção de inspecionar o verso na tela pela HUD).
  - **Gutter Fold (Sanfona):** frente e verso pareados lado a lado com linha tracejada de dobra central — zero problema de alinhamento de impressora!
  - **Duplex (Espelhado):** gera folha de frente + folha de verso espelhada horizontalmente linha por linha para impressão frente e verso (*Borda Longa*).
- **Motor de corte & preflight:** marcas de corte SVG com **duplo contraste** (halo claro + traço escuro, visíveis sobre margens brancas ou sangrias escuras), sangria opcional `+3 mm`, aviso de preflight para Mini Euro 4×4 com sangria e checklist rápido de pré-impressão no topo.
- **2 temas de interface alternáveis:** *Estúdio Obsidiana* (Dark, padrão) e *Papel Alabastro* (Light), persistidos em `localStorage`, mantendo as folhas A4 sempre no papel claro real.
- **Produtividade de estúdio:** clique direto em qualquer carta na folha A4 para editar, seleção em lote por linha inteira + `Shift+Clique`, desfazer exclusão (`5 s`), exportação/importação JSON e atalhos de teclado (`1–5` abas, `/` buscar, `N` nova carta, `+`/`-`/`0` zoom/Fit, `?` atalhos, `Esc` fechar modal).

---

## Stack técnica

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Tipografia editorial:** `Cormorant Garamond` (títulos editoriais e folhas A4), `Newsreader` (corpo legível em impressão) e `Plus Jakarta Sans` (rótulos e interface)
- **Motor de impressão:** CSS `@page` + `@media print` em milímetros exatos (`mm`), SVG vetorial para marcas de corte e versos elementais
- **Sincronização Obsidian:** `tsx` (`scripts/sync-vault.ts`) varrendo notas `.md` e blocos ```` ```card ```` do vault
- **Testes:** Vitest (parser ```` ```card ````, paginação A4 / espelhamento Duplex / Gutter Fold e integridade do baralho sincronizado)

---

## Como rodar localmente

### Pré-requisitos
- Node.js `20+` e `npm`

### Passos

```bash
git clone https://github.com/Gabriel-Cervo/valgris-press.git
cd valgris-press
npm install
npm run sync:vault   # opcional: ressincroniza cartas/PJs/base a partir do vault Obsidian
npm run dev
```

Abra `http://localhost:5173`.

### Testes e build

```bash
npm test       # executa a suíte Vitest (parser, geometria A4/Duplex/Gutter e integridade do baralho)
npm run build  # valida TypeScript (tsc --noEmit) e gera o bundle de produção em dist/
```

---

## Integração com Obsidian (formato ```` ```card ````)

Qualquer nota do seu vault Obsidian pode declarar cartas imprimíveis usando blocos cercados ```` ```card ````. Você também pode colar blocos direto no app pelo botão **Colar ```` ```card ````** ou gerar blocos prontos no editor clicando em **Copiar ```` ```card ````**.

### Exemplo copiável

````markdown
```card
tipo: item
titulo: Frasco de Água do Solstício
subtitulo: Consumível · A Noite de Yule
elemento: conhecimento
icone: droplet
custo: "1 ação + **1 PD**"
cargas: unico
efeito: Ao aspergir sobre uma soleira ou ferida, concede **+1 passo** no próximo teste de `Disciplina` ou recupera **1d4 PD**.
flavor: "Colhida na queda d'água que não congelou no solstício."
tamanho: poker
```
````

### Tabela de campos suportados

| Campo | Obrigatório | Valores / Descrição |
|---|---|---|
| `tipo` | Sim | `item`, `condicao`, `ritual`, `ala` ou `boato` |
| `titulo` | Sim | Nome impresso no cabeçalho da carta |
| `efeito` | Sim* | Regra principal (aceita `**negrito**`, `*itálico*` e `` `código` ``). *Em `ala`, use `beneficio` + `preparo`. |
| `subtitulo` | Não | Categoria ou origem curta abaixo do título |
| `elemento` | Não | `mundano` (padrão), `sangue`, `morte`, `conhecimento`, `energia` ou `medo` |
| `icone` | Não | Um dos 30 ícones disponíveis (`flask`, `flame`, `eye`, `skull`, `book`, `shield`, `key`, `moon`, `zap`, `crown` etc.) |
| `tamanho` | Não | `poker` (`63×88 mm`), `tarot` (`70×120 mm`) ou `mini` (`45×68 mm`). Padrão automático por `tipo` |
| `custo` | Não | Custo de uso/PD ou estado da obra (suporta Markdown inline) |
| `cargas` | Não | Número (`1`–`10`) para bolinhas `○ ○ ○` ou `unico` para selo `USO ÚNICO` *(apenas `item`)* |
| `flavor` | Não | Frase curta em itálico no rodapé |
| `circulo`, `dt`, `execucao`, `alcance`, `duracao` | Não | Metadados exibidos na faixa superior de cartas `ritual` |
| `ativa`, `beneficio`, `preparo`, `relogio` | Não | Campos específicos para cartas `ala` (Castelo) |
| `codigo`, `categoriaCondicao` | Não | Rótulo (`d20: 11`) e categoria (`essencial`, `lesao` ou `trauma`) para `condicao` |

Para apontar `npm run sync:vault` para outro vault Obsidian, defina a variável `VALGRIS_VAULT_PATH=/caminho/do/seu/vault` antes de rodar o script.

---

## Guia rápido de impressão A4

Ao clicar em **Imprimir / PDF** (ou `Cmd/Ctrl + P`), configure o diálogo do navegador exatamente assim:

1. **Tamanho do papel:** `A4 (210 × 297 mm)`
2. **Margens:** `Nenhuma` (*None*)
3. **Escala:** `100%` (desmarque *"Ajustar à página"* para preservar milímetros exatos)
4. **Opções:** marque **Gráficos de plano de fundo** (*Background graphics*)

### Qual modo escolher?

| Modo | Folhas | Quando usar | Dica de montagem |
|---|---|---|---|
| **Sleeve** *(Só Frente)* | Menor consumo | Cartas Poker (`63×88 mm`) em **sleeves opacos `66×91 mm`** | Imprima em papel `180g` (ou `90g` sobre carta de baralho comum dentro do sleeve). |
| **Gutter Fold** *(Sanfona)* | 1 folha = frente + verso | Rituais, Boatos ou qualquer carta sem sleeve opaco | Recorte o retângulo duplo, dobre no tracejado central, passe cola bastão fina e prensa por 2 min. Alinhamento 100% garantido em qualquer impressora. |
| **Duplex** *(Espelhado)* | 2 faces (frente + verso) | Impressoras com boa calibração frente e verso | Configure **Frente e verso → Virar na Borda Longa**. Ative **Sangria (+3 mm)** para evitar filetes brancos no corte. |

---

## Estrutura do projeto

```text
valgris-press/
├── docs/screenshots/              # Prints usados neste README (1440×900)
├── public/assets/card-backs/      # 8 artes elementais transparentes (Arte 1 e Arte 2)
├── scripts/
│   ├── extract-card-backs.py      # Extração e tratamento das artes conceituais para PNG transparente
│   └── sync-vault.ts              # Sincronizador automático do vault Obsidian -> vault-deck.json
└── src/
    ├── App.tsx                    # Estúdio principal (5 abas, tema dual, HUD flutuante, atalhos)
    ├── index.css                  # Tokens dos 2 temas e regras físicas @page / @media print A4
    ├── components/
    │   ├── CardFace.tsx           # Frente das cartas (Item, Condição, Ritual, Ala, Boato)
    │   ├── CardBack.tsx           # Versos heráldicos e delegação para versos elementais
    │   ├── RitualCardBack.tsx     # Versos elementais ilustrados (Arte 1/2) + gravuras de Medo/Mundano
    │   ├── RitualBackCustomizer.tsx # Faixa compacta com alternador Arte 1/Arte 2 e upload customizado
    │   ├── PrintDeckSheets.tsx    # Imposição A4 (Sleeve, Gutter Fold, Duplex) + marcas duplo contraste
    │   ├── CastleBaseBoardSheet.tsx # Prancha A4 dobrável da Base + 22 Arcanos Maiores
    │   ├── PocketmodSheet.tsx     # Pocketmod 8 painéis A7 com rotação automática em @media print
    │   ├── TentCardsSheet.tsx     # Cavaletes dobráveis 2×2 (PJs + Membrana/Contagem)
    │   ├── CardEditorModal.tsx    # Editor ao vivo com grade de ícones, overflow e guias 3 mm
    │   ├── MarkdownImportModal.tsx # Importador rápido de blocos ```card
    │   ├── CardIcon.tsx           # Mapeamento dos 30 ícones Lucide
    │   └── RichText.tsx           # Renderizador inline (**negrito**, *itálico*, `código`)
    ├── data/
    │   └── vault-deck.json        # Baralho, PJs e dados da base sincronizados do vault
    ├── lib/
    │   ├── __tests__/             # Suíte Vitest (cardParser, printLayout, vaultDeck)
    │   ├── cardParser.ts          # Parser e serializador de blocos ```card
    │   ├── palettes.ts            # Paletas dos 5 Elementos + Mundano e catálogo de ícones
    │   └── printLayout.ts         # Geometria A4 em mm, paginação, Gutter Fold e espelhamento Duplex
    └── types/
        └── cards.ts               # Tipos TypeScript do domínio
```

---

## Créditos

- **Arte conceitual dos versos elementais** (*Sangue*, *Morte*, *Conhecimento* e *Energia* — variantes Arte 1 e Arte 2): **`@Hikaru_Artt_`** & **`@mandev0401`**.
- **Sistema base:** **Ordem Paranormal 2 (Playtest Beta 1.2)** + regras homebrew da campanha *França Medieval*.
