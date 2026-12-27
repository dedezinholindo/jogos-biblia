const memory = new Map();

function read(key) {
  const name = `jb.${key}`;
  if (memory.has(name)) return memory.get(name);
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}

function write(key, value) {
  const name = `jb.${key}`;
  const string = String(value);
  memory.set(name, string);
  try {
    window.localStorage.setItem(name, string);
  } catch {
    // The in-memory copy remains available for this page.
  }
}

export function getLang() {
  return read("lang");
}

export function setLang(lang) {
  write("lang", lang);
}

export function getDifficulty() {
  return read("difficulty");
}

export function setDifficulty(difficulty) {
  write("difficulty", difficulty);
}

export function getBestScore(gameId, difficulty, lang) {
  const score = Number(read(`best.${gameId}.${difficulty}.${lang}`));
  return Number.isFinite(score) && score > 0 ? score : 0;
}

export function setBestScore(gameId, difficulty, lang, score) {
  write(`best.${gameId}.${difficulty}.${lang}`, score);
}
