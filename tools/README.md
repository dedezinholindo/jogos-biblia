# Ferramentas de desenvolvimento

Scripts fora do runtime. Jogar exige apenas o `index.html` já gerado; estes
scripts só servem para (re)gerar o conteúdo e a página, offline.

## Pipeline de conteúdo

1. **Baixar os corpora de domínio público** (não versionados; ~10 MB).
   No PowerShell, a partir da raiz do repositório:

   ```powershell
   New-Item -ItemType Directory -Force tools/corpus | Out-Null
   Invoke-WebRequest https://ebible.org/Scriptures/engwebp_vpl.zip -OutFile tools/corpus/engwebp.zip
   Invoke-WebRequest https://ebible.org/Scriptures/porbrbsl_vpl.zip -OutFile tools/corpus/porbrbsl.zip
   Expand-Archive tools/corpus/engwebp.zip tools/corpus -Force
   Expand-Archive tools/corpus/porbrbsl.zip tools/corpus -Force
   ```

   Isso deixa `tools/corpus/engwebp_vpl.txt` e `tools/corpus/porbrbsl_vpl.txt`.

2. **Gerar os dados dos jogos** a partir dos seeds em `tools/content/`:

   ```
   node tools/build-content.mjs          # grava data/games/*.js
   node tools/build-content.mjs --check  # falha se algo estiver desatualizado
   ```

   Os seeds trazem só os campos próprios (perguntas, pistas, frases, lacunas,
   distratores, referências). O texto dos versículos vem sempre do corpus — o
   gerador confere que cada lacuna aparece no versículo e que a referência existe.

3. **Validar** (estrutura, pares PT/EN, IDs únicos, trava de copyright e
   conferência literal do texto com o corpus):

   ```
   node tools/validate-data.mjs
   ```

4. **Embutir os módulos no HTML** (para abrir via `file://` em navegadores que
   bloqueiam módulos externos):

   ```
   node tools/build-file-entry.mjs           # atualiza index.html
   node tools/build-file-entry.mjs --check    # verifica se está em dia
   ```

Ordem completa após editar um seed: `build-content` → `validate-data` → `build-file-entry`.

## Arquivos

- `build-content.mjs` — gera `data/games/*.js` a partir de `content/*.mjs` + corpus.
- `validate-data.mjs` — valida os dados gerados (inclui a trava de copyright).
- `build-file-entry.mjs` — embute o grafo de módulos no `index.html`.
- `content/*.mjs` — seeds (conteúdo próprio de cada jogo).
- `corpus/` — corpora de domínio público (baixados; fora do git).
