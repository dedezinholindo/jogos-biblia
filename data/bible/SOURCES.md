# Fontes dos versículos

Todo texto bíblico do app vem de edições em **domínio público**, baixadas da
[eBible.org](https://ebible.org). Nenhum texto é digitado à mão: o gerador
(`tools/build-content.mjs`) extrai cada versículo usado direto do corpus e grava
nos arquivos de dados. O validador (`tools/validate-data.mjs`) confere que cada
`text_pt`/`text_en` bate **exatamente** com o corpus.

| Idioma | Edição | Identificador | Pacote | Situação |
| --- | --- | --- | --- | --- |
| Português | Bíblia Portuguesa Mundial (derivada de Almeida) | `BPM-PD` | [porbrbsl](https://ebible.org/Scriptures/details.php?id=porbrbsl) | Domínio público |
| Inglês | World English Bible | `WEB-PD` | [engwebp](https://ebible.org/Scriptures/details.php?id=engwebp) | Domínio público |

- **Baixado em:** 27/12/2026, dos pacotes `*_vpl.txt` (verso por linha) da eBible.org.
- **Licença (EN):** o arquivo `engwebp_about.htm` declara "The World English Bible is in the Public Domain."
- **Licença (PT):** o arquivo `porbrbsl_about.htm` declara "Public Domain". É uma tradução em revisão (rascunho), com data de tradução 2026-10-08. Por ser domínio público, o uso é livre.
- **Marca registrada:** "World English Bible" é marca registrada. O texto é usado **sem alterações**; a lacuna do jogo "complete o versículo" é derivada em tempo de execução e o texto de origem permanece intacto no bloco `verse`.
- **NVI / NIV** (© Biblica) **nunca** são embutidas. Há uma trava automática no validador que rejeita esses marcadores e exige `translation_pt: "BPM-PD"` e `translation_en: "WEB-PD"` em todo bloco `verse`.

## Como regenerar

Os corpora (`tools/corpus/*.txt`, ~10 MB) não entram no repositório (ver `.gitignore`).
Para regenerar o conteúdo, baixe-os de novo e rode o pipeline — veja
[tools/README.md](../../tools/README.md).
