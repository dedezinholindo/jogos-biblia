# Jogos da Bíblia

App web com cinco jogos bíblicos, em **português e inglês** (um botão troca tudo).
Funciona offline, sem servidor, instalação ou dependências. É só abrir a página.

Jogos: **Complete o versículo**, **Quiz bíblico**, **Adivinhe o personagem**,
**Diga a referência** (basta o livro) e **Tá na Bíblia ou tá amarrado?**. Cada um
tem mais de 100 itens, divididos em Fácil, Médio e Difícil — **600 itens no total**.

## Como jogar

Abra `index.html` (duplo-clique) ou acesse pelo GitHub Pages. Escolha a
dificuldade e um jogo. Clique numa opção ou, quando a pergunta pedir, digite a
resposta e pressione Enter. No jogo de personagens, revele mais pistas se precisar
(quanto antes acertar, mais pontos). Em **Diga a referência**, no Difícil, acertar
também capítulo e versículo rende 10 pontos extras. Use **PT / EN** no cabeçalho
para trocar o idioma a qualquer momento, inclusive no meio da rodada. Os recordes
ficam salvos por jogo, dificuldade e idioma.

## Conteúdo e direitos autorais

Todo o texto bíblico vem de edições em **domínio público** (World English Bible em
inglês, Bíblia Portuguesa Mundial em português), extraído automaticamente das
fontes — nunca digitado à mão. A NVI e a NIV (com direitos autorais) nunca são
embutidas. Detalhes em [Fontes dos versículos](data/bible/SOURCES.md) e
[Créditos](CREDITS.md).

## Como alterar o conteúdo

O conteúdo é gerado a partir dos *seeds* em `tools/content/`. Edite o seed do jogo,
rode o pipeline e reabra a página:

```
node tools/build-content.mjs      # gera data/games/*.js (texto dos versículos vem do corpus)
node tools/validate-data.mjs      # valida estrutura, pares PT/EN e copyright
node tools/build-file-entry.mjs   # embute os módulos no index.html (necessário para file://)
```

Passo a passo completo (incluindo o download dos corpora) em
[tools/README.md](tools/README.md). A arquitetura está em
[docs/arquitetura.md](docs/arquitetura.md).

## Publicação

Publicado via GitHub Pages direto da branch `main` (Settings → Pages → Deploy from
a branch → `main` / `/root`). Como `index.html` está na raiz, cada `push` na `main`
atualiza o site automaticamente.
