// Validador dos dados dos jogos (roda sobre os arquivos já gerados).
//
// Confere: IDs únicos, dificuldades válidas, pares _pt/_en completos,
// contagem de opções, e a TRAVA DE COPYRIGHT — todo bloco `verse` precisa
// de translation_pt === "BPM-PD" e translation_en === "WEB-PD", e nenhum
// marcador NVI/NIV pode aparecer nos dados. Se o corpus PD estiver presente,
// confere ainda que cada texto de versículo bate exatamente com a fonte.
//
// Uso: node tools/validate-data.mjs

import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const corpus = new URL("corpus/", import.meta.url);

function readDefaultArray(name) {
  const src = readFileSync(new URL(name, root), "utf8");
  return JSON.parse(src.replace(/^\uFEFF?\s*export default\s*/, "").replace(/;\s*$/, ""));
}

const VPL = {
  SNG: "SOL", EZK: "EZE", JOL: "JOE", NAM: "NAH", MRK: "MAR", JHN: "JOH",
  PHP: "PHI", JAS: "JAM", "1JN": "1JO", "2JN": "2JO", "3JN": "3JO",
};
const vpl = code => VPL[code] ?? code;

let corpusMaps = null;
function loadCorpus() {
  const read = file => {
    const map = new Map();
    for (const line of readFileSync(new URL(file, corpus), "utf8").split(/\r?\n/)) {
      const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
      if (m) map.set(`${m[1]} ${m[2]}:${m[3]}`, m[4].replace(/\s+/g, " ").trim());
    }
    return map;
  };
  return { en: read("engwebp_vpl.txt"), pt: read("porbrbsl_vpl.txt") };
}
if (existsSync(new URL("engwebp_vpl.txt", corpus)) && existsSync(new URL("porbrbsl_vpl.txt", corpus))) {
  corpusMaps = loadCorpus();
} else {
  console.warn("(corpus ausente em tools/corpus/ — pulando a conferência de texto; estrutura e copyright ainda checados)");
}

const books = readDefaultArray("data/books.js");
const bookCodes = new Set(books.map(b => b.code));
const errors = [];
const fail = (where, msg) => errors.push(`[${where}] ${msg}`);

const GAME_FILES = [
  "quiz", "adivinhe-personagem", "complete-versiculo",
  "diga-referencia", "na-biblia-ou-amarrado",
];
const DIFFS = new Set(["facil", "medio", "dificil"]);
const BANNED = /\b(NVI|NIV)\b/;

function checkVerse(where, verse) {
  if (!verse) return;
  if (verse.translation_pt !== "BPM-PD") fail(where, `translation_pt deve ser "BPM-PD" (achei "${verse.translation_pt}")`);
  if (verse.translation_en !== "WEB-PD") fail(where, `translation_en deve ser "WEB-PD" (achei "${verse.translation_en}")`);
  const { book, chapter, verse: v } = verse.ref ?? {};
  if (!bookCodes.has(book)) fail(where, `livro fora de books.js: ${book}`);
  if (corpusMaps) {
    for (const lang of ["pt", "en"]) {
      const key = `${vpl(book)} ${chapter}:${v}`;
      const expected = corpusMaps[lang].get(key);
      if (expected == null) { fail(where, `corpus ${lang} não tem ${book} ${chapter}:${v}`); continue; }
      if (verse[`text_${lang}`] !== expected)
        fail(where, `text_${lang} diverge do corpus em ${book} ${chapter}:${v}`);
    }
  }
}

let total = 0;
for (const name of GAME_FILES) {
  const items = readDefaultArray(`data/games/${name}.js`);
  total += items.length;
  const ids = new Set();
  if (items.length <= 100) fail(name, `apenas ${items.length} itens (meta: > 100)`);
  const byDiff = { facil: 0, medio: 0, dificil: 0 };
  for (const it of items) {
    const where = it.id ?? `${name}?`;
    if (ids.has(it.id)) fail(where, "id duplicado");
    ids.add(it.id);
    if (!DIFFS.has(it.difficulty)) fail(where, `dificuldade inválida: ${it.difficulty}`);
    else byDiff[it.difficulty]++;

    const blob = JSON.stringify(it);
    if (BANNED.test(blob)) fail(where, "marcador NVI/NIV encontrado nos dados");

    if (name === "quiz") {
      for (const l of ["pt", "en"]) {
        if (it[`question_${l}`] == null) fail(where, `question_${l} ausente`);
        if (it[`explanation_${l}`] == null) fail(where, `explanation_${l} ausente`);
        if (!Array.isArray(it[`options_${l}`]) || it[`options_${l}`].length !== 4) fail(where, `options_${l} deve ter 4`);
      }
      if (!(it.answer_index >= 0 && it.answer_index <= 3)) fail(where, "answer_index inválido");
    }
    if (name === "adivinhe-personagem") {
      for (const l of ["pt", "en"]) {
        if (it[`answer_${l}`] == null) fail(where, `answer_${l} ausente`);
        if (!Array.isArray(it[`clues_${l}`]) || it[`clues_${l}`].length < 3) fail(where, `clues_${l} precisa de 3+`);
        if (!Array.isArray(it[`options_${l}`]) || it[`options_${l}`].length !== 4) fail(where, `options_${l} deve ter 4`);
        if (!it[`options_${l}`].includes(it[`answer_${l}`])) fail(where, `options_${l} sem a resposta`);
      }
    }
    if (name === "complete-versiculo") {
      checkVerse(where, it.verse);
      for (const l of ["pt", "en"]) {
        if (it.blank?.[`answer_${l}`] == null) fail(where, `blank.answer_${l} ausente`);
        if (!Array.isArray(it.blank?.[`options_${l}`]) || it.blank[`options_${l}`].length !== 4) fail(where, `blank.options_${l} deve ter 4`);
      }
    }
    if (name === "diga-referencia") {
      checkVerse(where, it.verse);
      for (const l of ["pt", "en"]) {
        if (!Array.isArray(it[`options_${l}`]) || it[`options_${l}`].length !== 4) fail(where, `options_${l} deve ter 4`);
      }
    }
    if (name === "na-biblia-ou-amarrado") {
      for (const l of ["pt", "en"]) {
        if (it[`phrase_${l}`] == null) fail(where, `phrase_${l} ausente`);
        if (it[`explanation_${l}`] == null) fail(where, `explanation_${l} ausente`);
      }
      if (it.in_bible) checkVerse(where, it.verse);
      else if (it.verse !== null) fail(where, "in_bible:false deve ter verse: null");
    }
  }
  console.log(`${name}: ${items.length} itens  (fácil ${byDiff.facil} / médio ${byDiff.medio} / difícil ${byDiff.dificil})`);
}

// Paridade de chaves da UI.
const strings = readDefaultArray("data/ui-strings.js");
const flat = obj => {
  const keys = [];
  const walk = (o, p) => { for (const k in o) typeof o[k] === "object" && o[k] ? walk(o[k], `${p}${k}.`) : keys.push(`${p}${k}`); };
  walk(obj, "");
  return keys.sort();
};
if (strings.pt && strings.en) {
  const pt = flat(strings.pt), en = flat(strings.en);
  if (pt.join("|") !== en.join("|")) fail("ui-strings", "chaves pt/en não batem");
}

if (errors.length) {
  console.error(`\n${errors.length} erro(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`\nOK — ${total} itens, tudo em domínio público (BPM-PD / WEB-PD), sem NVI/NIV.`);
