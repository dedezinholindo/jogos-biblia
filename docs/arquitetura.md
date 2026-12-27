# Arquitetura — App "Jogos da Bíblia" (web, estático/client-side)

Desenho feito pelo agente `arquiteto`. Implementação pelo `dev-codex`.

---

## 0. Direitos autorais — fontes de texto

A regra do projeto (sem backend, sincroniza com OneDrive) + a escala (500+ versículos) tornam proibido embutir NVI/NIV (© Biblica). A camada de texto bíblico é **trocável por versículo**. O conteúdo embarcado agora usa domínio público.

- **EN — World English Bible (WEB / `engwebp`)** — domínio público confirmado em ebible.org. "World English Bible" é marca registrada: se o texto for editado, não pode ser chamado de WEB. Sem atribuição obrigatória.
- **PT — Bíblia Portuguesa Mundial (BPM / `porbrbsl`)** — marcada como domínio público em ebible.org, derivada de Almeida. **Escolha principal para PT.** Checar proveniência antes do commit e guardar evidência em `SOURCES.md`.
- **PT reserva — Bíblia Livre (`porbr2018`)** — CC BY 3.0 BR, exige creditar Diego Santos, Mario Sérgio e Marco Teles.
- **NVI/NIV** — nunca embutir sem licença. Estrutura isolada; trava automática no `validate-data.mjs`.

Fonte do texto: baixar os pacotes USFM/plain-text da WEB (`engwebp`) e BPM (`porbrbsl`) do ebible.org e gerar offline só os versículos usados. Sem API em runtime.

---

## 1. Estrutura de pastas

Caminho: `apps/jogos-biblia/`

```
apps/jogos-biblia/
  index.html                 # tela inicial (SPA sem framework)
  assets/
    css/styles.css
    js/
      main.js                # bootstrap: roteador de telas, estado
      engine/
        game-engine.js       # motor comum (estado, pontuação, rodada)
        i18n.js              # troca de idioma PT/EN de TUDO
        difficulty.js        # filtro fácil|médio|difícil
        storage.js           # localStorage: idioma, recordes, progresso
        loader.js            # carrega os dados dos jogos
        shuffle.js           # embaralhar/sortear (seed opcional)
      games/
        complete-versiculo.js
        quiz.js
        adivinhe-personagem.js
        diga-referencia.js
        na-biblia-ou-amarrado.js
      ui/
        home.js
        hud.js
        results.js
  data/
    ui-strings.json          # textos da interface PT/EN
    books.json               # 66 livros PT/EN + aliases p/ "diga a referência"
    games/
      complete-versiculo.json
      quiz.json
      adivinhe-personagem.json
      diga-referencia.json
      na-biblia-ou-amarrado.json
    bible/
      verses.pt.json
      verses.en.json
      SOURCES.md             # proveniência: WEB + BPM, trademark, data
  tools/                     # geração offline (NÃO entram no runtime)
    build-verses.mjs
    validate-data.mjs
    README.md
  CREDITS.md
  README.md
```

Notas:
- Zero dependências/CDN: HTML/CSS/JS puro (ES modules).
- **Dados como módulos JS** (`export default {...}`) para abrir direto com `file://` sem servidor. (Decisão tomada: evita o bloqueio de `fetch` em `file://`.)
- `tools/` roda só na máquina do dev para gerar `bible/verses.*` a partir dos downloads.

---

## 2. Esquema JSON — um item de cada jogo

Convenções: `id` único por jogo; `difficulty` = `facil|medio|dificil`; campos de idioma em par `_pt`/`_en`. Itens que reproduzem versículo carregam bloco `verse` com `ref`, `translation_pt`, `translation_en`, `text_pt`, `text_en` — trocar para NVI/NIV = substituir `text_*`/`translation_*`, sem mudar estrutura.

### 2.1 Complete o versículo (reproduz versículo → domínio público)
```json
{
  "id": "cv-001",
  "difficulty": "facil",
  "verse": {
    "ref": { "book": "JHN", "chapter": 3, "verse": 16 },
    "translation_pt": "BPM-PD",
    "translation_en": "WEB-PD",
    "text_pt": "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.",
    "text_en": "For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life."
  },
  "blank": {
    "answer_pt": "unigênito",
    "answer_en": "one and only",
    "options_pt": ["unigênito", "primogênito", "amado", "escolhido"],
    "options_en": ["one and only", "firstborn", "beloved", "chosen"]
  }
}
```
`display_*` pode ser derivado em runtime (substituir a `answer` por `_____`). `options_*` no modo múltipla escolha (fácil/médio); no difícil, digitação livre com normalização (minúsculas, sem acento/pontuação).

### 2.2 Quiz bíblico (fato → sem tradução licenciada)
```json
{
  "id": "qz-001",
  "difficulty": "medio",
  "question_pt": "Quantos livros há na Bíblia protestante?",
  "question_en": "How many books are in the Protestant Bible?",
  "options_pt": ["66", "73", "39", "27"],
  "options_en": ["66", "73", "39", "27"],
  "answer_index": 0,
  "explanation_pt": "39 no Antigo Testamento e 27 no Novo Testamento.",
  "explanation_en": "39 in the Old Testament and 27 in the New Testament."
}
```

### 2.3 Adivinhe o personagem (pistas próprias → sem versículo)
```json
{
  "id": "ap-001",
  "difficulty": "facil",
  "answer_pt": "Noé",
  "answer_en": "Noah",
  "accept_pt": ["noe", "noé"],
  "accept_en": ["noah"],
  "clues_pt": [
    "Deus me mandou construir algo enorme.",
    "Levei animais em pares.",
    "Depois do dilúvio, vi um arco-íris como sinal da aliança."
  ],
  "clues_en": [
    "God told me to build something enormous.",
    "I took animals in pairs.",
    "After the flood, I saw a rainbow as a sign of the covenant."
  ],
  "options_pt": ["Noé", "Moisés", "Abraão", "Jonas"],
  "options_en": ["Noah", "Moses", "Abraham", "Jonah"]
}
```
Pistas reveladas progressivamente (da mais vaga à mais óbvia); quanto antes acerta, mais pontos.

### 2.4 Diga a referência (reproduz versículo → domínio público; aceita só o livro)
```json
{
  "id": "dr-001",
  "difficulty": "medio",
  "verse": {
    "ref": { "book": "PSA", "chapter": 23, "verse": 1 },
    "translation_pt": "BPM-PD",
    "translation_en": "WEB-PD",
    "text_pt": "O Senhor é o meu pastor; nada me faltará.",
    "text_en": "Yahweh is my shepherd; I shall lack nothing."
  },
  "accept_book_pt": ["salmos", "salmo", "sl"],
  "accept_book_en": ["psalms", "psalm", "ps"],
  "options_pt": ["Salmos", "Provérbios", "Isaías", "Jó"],
  "options_en": ["Psalms", "Proverbs", "Isaiah", "Job"],
  "bonus_ref": { "chapter": 23, "verse": 1 }
}
```
Lista canônica de livros e aliases PT/EN centralizada em `data/books.json` (chave = código USFM). Fácil/médio = múltipla escolha; difícil = digitar o livro, bônus se acertar cap:ver.

### 2.5 Tá na Bíblia ou tá amarrado
`in_bible:true` → frase é versículo real (bloco `verse`, domínio público). `in_bible:false` → frase inventada (ditado/auto-ajuda), conteúdo próprio.
```json
{
  "id": "nb-001",
  "difficulty": "facil",
  "in_bible": false,
  "phrase_pt": "Deus ajuda quem cedo madruga.",
  "phrase_en": "God helps those who help themselves.",
  "explanation_pt": "Ditado popular. Não está na Bíblia.",
  "explanation_en": "A popular saying. It is not in the Bible.",
  "verse": null
}
```

---

## 3. Motor comum vs. específico

### Motor comum (`engine/game-engine.js`)
Estado da rodada (memória + espelho em `localStorage`):
```
RoundState { gameId, difficulty, lang, items[], index, score, streak,
  correctCount, wrongCount, startedAt, answers[{id, correct, pointsEarned, msToAnswer}] }
```
- Carrega dados, filtra por `difficulty`, embaralha e tira N itens (seed opcional p/ "jogo do dia").
- Loop: apresenta → recebe resposta → valida via callback do jogo → pontua → avança → resultado.
- **Pontuação**: fácil 10 / médio 20 / difícil 30; bônus de sequência (+5 por acerto, teto +25); bônus de tempo opcional; "adivinhe o personagem" decai por pista (30→20→10); "diga a referência" base no livro + extra por cap:ver.
- **Recordes**: melhor placar por `gameId+difficulty+lang` em `localStorage`.
- **Normalização**: minúsculas, sem acento/pontuação/espaços extras; compara com `answer_*`/`accept_*`.

### i18n (`engine/i18n.js`) — botão que troca TUDO
- Estado global `lang` (`pt|en`), default por `navigator.language`, persistido.
- UI: tudo vem de `data/ui-strings.json` por chave (`t("home.start")`). Nada hard-coded.
- Conteúdo: o motor sempre lê pelo idioma ativo (`item.verse.text_[lang]` etc.). Todo item carrega os dois idiomas, então trocar idioma re-renderiza a mesma questão no outro idioma sem perder a rodada.
- Botão dispara evento global; HUD e tela ativa redesenham; atualiza `document.documentElement.lang`.

### Específico (`games/*.js`) — contrato comum
- `renderItem(item, lang, el)` / `validate(item, userInput, lang) -> {correct, pointsBase, detail}` / `supportsMultipleChoice(difficulty)`.

---

## 4. UI

Shell único (`index.html`) + roteador por hash (`#home`, `#game/quiz`, `#results`). Sem framework.
- **Home**: título bilíngue; botão de idioma PT/EN sempre visível; seletor de dificuldade global; cards dos 5 jogos (ícone, nome, descrição, melhor placar).
- **Jogo**: HUD (jogo, dificuldade, idioma, placar, sequência, progresso X/N); questão; resposta (alternativas ou digitação); feedback imediato + explicação; "próxima".
- **Resultado**: placar final, acertos/erros, recorde?, "jogar de novo" / "início" / "trocar dificuldade".
- **Créditos**: link para `CREDITS.md`.
- Responsivo, navegação por teclado, `aria-live` no feedback. Troca de idioma sem reload.

---

## 5. Geração de 100+ itens com segurança de copyright

| Jogo | Reproduz versículo? | Fonte |
| --- | --- | --- |
| Complete o versículo | SIM (todo item) | Domínio público (WEB/BPM) no bloco `verse` |
| Quiz bíblico | Em geral NÃO (fatos) | Perguntas próprias; `verse` só se citar versículo |
| Adivinhe o personagem | NÃO | Pistas próprias; nome é fato |
| Diga a referência | SIM (todo item) | Domínio público; resposta é fato |
| Tá na Bíblia ou tá amarrado | Parcial | `true` → versículo PD; `false` → frase inventada |

Regra de ouro: **qualquer campo que reproduza texto de versículo só vem de domínio público (WEB + BPM), dentro do bloco `verse`.** Fatos (quantos livros, quem fez o quê, referências, se uma frase está na Bíblia) não são protegidos.

Pipeline offline (`tools/`): 1) baixar USFM da WEB e BPM; 2) lista-mestra de referências usadas; 3) `build-verses.mjs` extrai só esses versículos p/ `verses.*`; 4) autorar campos próprios (perguntas, pistas, frases, lacunas, distratores) PT+EN; 5) meta **≥120 itens/jogo** (~40 por nível); 6) `validate-data.mjs` checa ids únicos, dificuldade válida, pares `_pt`/`_en`, e que todo campo de versículo tem bloco `verse` com `translation_*` (trava de copyright); 7) futuro NVI/NIV: trocar `text_*`/`translation_*`, guardar `verses.nvi.json` e o app escolher a disponível, caindo p/ domínio público.

---

## 6. Riscos e decisões

**Riscos:** trademark WEB (não editar o texto); confirmar proveniência da BPM antes do commit; nunca colar NVI/NIV (trava no validador); versificação PT×EN difere em alguns livros (mapear por referência canônica); correção digitada bilíngue (listas `accept_*` + normalização); `file://` + `fetch` bloqueado → **dados como módulos JS**; OneDrive sincroniza mas não há segredo aqui.

**Decisões tomadas (padrões do arquiteto):** PT = BPM (domínio público); dados como módulos JS; ≥120 itens/jogo (~40 por nível); "jogo do dia" depois; curadoria teológica no `qa`.

**Sequência:** arquiteto → dev-codex (shell + motor + i18n + ~5-10 itens de amostra por jogo) → geração/curadoria do conteúdo → seguranca + qa → commit.
