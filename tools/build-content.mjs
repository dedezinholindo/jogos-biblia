// Gerador de conteúdo dos jogos.
//
// Lê os seeds em tools/content/*.mjs (campos próprios: perguntas, pistas,
// frases, lacunas, distratores) e preenche o TEXTO DOS VERSÍCULOS direto do
// corpus de domínio público em tools/corpus/ (WEB = engwebp, BPM = porbrbsl).
// Nenhum texto bíblico é digitado à mão: vem sempre da fonte PD.
//
// Saída: data/games/*.js como `export default [ ... ];`.
//
// Uso:  node tools/build-content.mjs            (gera os arquivos)
//       node tools/build-content.mjs --check    (falha se algo divergir)

import { readFileSync, writeFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const corpus = new URL("corpus/", import.meta.url);

// books.js é ESM com `export default`; lemos e parseamos como JSON.
function readDefaultArray(url) {
  const src = readFileSync(url, "utf8");
  const json = src.replace(/^\uFEFF?\s*export default\s*/, "").replace(/;\s*$/, "");
  return JSON.parse(json);
}

const books = readDefaultArray(new URL("data/books.js", root));
const bookByCode = new Map(books.map(b => [b.code, b]));

// Código USFM (books.js) -> código do corpus VPL (ebible), só onde diferem.
const VPL = {
  SNG: "SOL", EZK: "EZE", JOL: "JOE", NAM: "NAH", MRK: "MAR", JHN: "JOH",
  PHP: "PHI", JAS: "JAM", "1JN": "1JO", "2JN": "2JO", "3JN": "3JO",
};
const vpl = code => VPL[code] ?? code;

function loadVpl(file) {
  const text = readFileSync(new URL(file, corpus), "utf8");
  const map = new Map();
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(\S+) (\d+):(\d+) (.*)$/);
    if (m) map.set(`${m[1]} ${m[2]}:${m[3]}`, m[4]);
  }
  return map;
}

const EN = loadVpl("engwebp_vpl.txt");
const PT = loadVpl("porbrbsl_vpl.txt");

function clean(text) {
  return text.replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
}

export function verseText(lang, book, chapter, verse) {
  const key = `${vpl(book)} ${chapter}:${verse}`;
  const t = (lang === "en" ? EN : PT).get(key);
  if (t == null) throw new Error(`Versículo ausente no corpus (${lang}): ${book} ${chapter}:${verse}`);
  return clean(t);
}

function verseBlock(ref) {
  const { book, chapter, verse } = ref;
  if (!bookByCode.has(book)) throw new Error(`Livro desconhecido em books.js: ${book}`);
  return {
    ref: { book, chapter, verse },
    translation_pt: "BPM-PD",
    translation_en: "WEB-PD",
    text_pt: verseText("pt", book, chapter, verse),
    text_en: verseText("en", book, chapter, verse),
  };
}

// Normalização igual à do runtime (assets/js/engine/normalize.js).
function normalize(str) {
  return String(str ?? "").toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/\p{P}/gu, "").trim().replace(/\s+/g, " ");
}

// Confere que a palavra da lacuna aparece como palavra inteira no texto
// (mesma regra do renderItem de complete-versiculo).
function blankMatches(answer, text) {
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?<![\\p{L}\\p{M}])${escaped}(?![\\p{L}\\p{M}])`, "iu");
  return re.test(text);
}

const DIFFS = new Set(["facil", "medio", "dificil"]);
const errors = [];
const fail = (where, msg) => errors.push(`[${where}] ${msg}`);

function pad(prefix, n) {
  return `${prefix}-${String(n).padStart(3, "0")}`;
}

// Distratores de livro determinísticos: livros do mesmo testamento,
// percorrendo a ordem canônica a partir de um deslocamento fixo.
const OT = books.slice(0, 39).map(b => b.code);
const NT = books.slice(39).map(b => b.code);
function autoBookOptions(correct, salt) {
  const pool = (OT.includes(correct) ? OT : NT).filter(c => c !== correct);
  const picks = [];
  let i = salt % pool.length;
  while (picks.length < 3) {
    const c = pool[i % pool.length];
    if (!picks.includes(c)) picks.push(c);
    i += 7;
  }
  return [correct, ...picks];
}

async function loadSeed(name) {
  const url = new URL(`content/${name}.mjs`, import.meta.url);
  if (!existsSync(url)) { console.warn(`(seed ausente: ${name})`); return null; }
  return (await import(url)).default;
}

function requirePair(where, obj, base) {
  for (const lang of ["pt", "en"]) {
    if (obj[`${base}_${lang}`] == null) fail(where, `faltando ${base}_${lang}`);
  }
}

// ---- Jogos ----

function buildQuiz(seed) {
  return seed.map((s, i) => {
    const id = pad("qz", i + 1);
    if (!DIFFS.has(s.difficulty)) fail(id, `dificuldade inválida: ${s.difficulty}`);
    for (const lang of ["pt", "en"]) {
      const opts = s[`options_${lang}`];
      if (!Array.isArray(opts) || opts.length !== 4) fail(id, `options_${lang} deve ter 4`);
      if (new Set(opts).size !== opts.length) fail(id, `options_${lang} com repetição`);
    }
    requirePair(id, s, "question");
    requirePair(id, s, "explanation");
    if (!(s.answer_index >= 0 && s.answer_index <= 3)) fail(id, `answer_index inválido`);
    return {
      id, difficulty: s.difficulty,
      question_pt: s.question_pt, question_en: s.question_en,
      options_pt: s.options_pt, options_en: s.options_en,
      answer_index: s.answer_index,
      explanation_pt: s.explanation_pt, explanation_en: s.explanation_en,
    };
  });
}

function buildCharacter(seed) {
  return seed.map((s, i) => {
    const id = pad("ap", i + 1);
    if (!DIFFS.has(s.difficulty)) fail(id, `dificuldade inválida`);
    requirePair(id, s, "answer");
    for (const lang of ["pt", "en"]) {
      const clues = s[`clues_${lang}`];
      if (!Array.isArray(clues) || clues.length < 3) fail(id, `clues_${lang} precisa de 3+`);
      const opts = s[`options_${lang}`];
      if (!Array.isArray(opts) || opts.length !== 4) fail(id, `options_${lang} deve ter 4`);
      if (!opts.includes(s[`answer_${lang}`])) fail(id, `options_${lang} não contém a resposta`);
    }
    return {
      id, difficulty: s.difficulty,
      answer_pt: s.answer_pt, answer_en: s.answer_en,
      accept_pt: s.accept_pt ?? [s.answer_pt], accept_en: s.accept_en ?? [s.answer_en],
      clues_pt: s.clues_pt, clues_en: s.clues_en,
      options_pt: s.options_pt, options_en: s.options_en,
    };
  });
}

function buildComplete(seed) {
  return seed.map((s, i) => {
    const id = pad("cv", i + 1);
    if (!DIFFS.has(s.difficulty)) fail(id, `dificuldade inválida`);
    const verse = verseBlock(s.ref);
    for (const lang of ["pt", "en"]) {
      const answer = s[`answer_${lang}`];
      if (!answer) { fail(id, `answer_${lang} ausente`); continue; }
      if (!blankMatches(answer, verse[`text_${lang}`]))
        fail(id, `lacuna "${answer}" não aparece em ${lang} ${s.ref.book} ${s.ref.chapter}:${s.ref.verse}`);
      const distract = s[`distractors_${lang}`] ?? [];
      if (distract.length !== 3) fail(id, `distractors_${lang} deve ter 3`);
      const options = [answer, ...distract];
      if (new Set(options.map(normalize)).size !== 4) fail(id, `options_${lang} com repetição`);
    }
    return {
      id, difficulty: s.difficulty, verse,
      blank: {
        answer_pt: s.answer_pt, answer_en: s.answer_en,
        options_pt: [s.answer_pt, ...s.distractors_pt],
        options_en: [s.answer_en, ...s.distractors_en],
      },
    };
  });
}

function buildReference(seed) {
  return seed.map((s, i) => {
    const id = pad("dr", i + 1);
    if (!DIFFS.has(s.difficulty)) fail(id, `dificuldade inválida`);
    const verse = verseBlock(s.ref);
    const codes = s.options ?? autoBookOptions(s.ref.book, i + 3);
    if (!codes.includes(s.ref.book)) fail(id, `options sem o livro correto`);
    if (new Set(codes).size !== codes.length) fail(id, `options com repetição`);
    const book = bookByCode.get(s.ref.book);
    return {
      id, difficulty: s.difficulty, verse,
      accept_book_pt: s.accept_book_pt ?? [], accept_book_en: s.accept_book_en ?? [],
      options_pt: codes.map(c => bookByCode.get(c).name_pt),
      options_en: codes.map(c => bookByCode.get(c).name_en),
      bonus_ref: { chapter: s.ref.chapter, verse: s.ref.verse },
    };
  });
}

function buildInBible(seed) {
  return seed.map((s, i) => {
    const id = pad("nb", i + 1);
    if (!DIFFS.has(s.difficulty)) fail(id, `dificuldade inválida`);
    requirePair(id, s, "explanation");
    if (s.in_bible) {
      const verse = verseBlock(s.ref);
      return {
        id, difficulty: s.difficulty, in_bible: true,
        phrase_pt: verse.text_pt, phrase_en: verse.text_en,
        explanation_pt: s.explanation_pt, explanation_en: s.explanation_en, verse,
      };
    }
    requirePair(id, s, "phrase");
    return {
      id, difficulty: s.difficulty, in_bible: false,
      phrase_pt: s.phrase_pt, phrase_en: s.phrase_en,
      explanation_pt: s.explanation_pt, explanation_en: s.explanation_en, verse: null,
    };
  });
}

const GAMES = [
  ["quiz", buildQuiz],
  ["adivinhe-personagem", buildCharacter],
  ["complete-versiculo", buildComplete],
  ["diga-referencia", buildReference],
  ["na-biblia-ou-amarrado", buildInBible],
];

const check = process.argv.includes("--check");
let changed = 0;

for (const [name, build] of GAMES) {
  const seed = await loadSeed(name);
  if (!seed) continue;
  const items = build(seed);
  const out = `export default ${JSON.stringify(items, null, 2)};\n`;
  const target = new URL(`data/games/${name}.js`, root);
  const current = existsSync(target) ? readFileSync(target, "utf8") : "";
  const counts = ["facil", "medio", "dificil"].map(d => items.filter(x => x.difficulty === d).length);
  console.log(`${name}: ${items.length} itens  (fácil ${counts[0]} / médio ${counts[1]} / difícil ${counts[2]})`);
  if (out !== current) {
    changed++;
    if (check) fail(name, "arquivo desatualizado — rode tools/build-content.mjs");
    else writeFileSync(target, out, "utf8");
  }
}

if (errors.length) {
  console.error(`\n${errors.length} erro(s):`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(check ? "\nOK (em dia)." : `\nOK (${changed} arquivo(s) gravado(s)).`);
