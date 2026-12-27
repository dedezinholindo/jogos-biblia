import { getStrings } from "./loader.js";
import { getLang as readLang, setLang as writeLang } from "./storage.js";

const strings = getStrings();
const saved = readLang();
let lang = saved === "pt" || saved === "en"
  ? saved
  : (globalThis.navigator?.language.toLowerCase().startsWith("pt") ? "pt" : "en");

export function getLang() {
  return lang;
}

export function setLang(value) {
  if ((value !== "pt" && value !== "en") || value === lang) return;
  lang = value;
  writeLang(lang);
  window.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
}

export function t(key) {
  return strings[lang][key] ?? key;
}

export function onLangChange(cb) {
  const listener = event => cb(event.detail);
  window.addEventListener("langchange", listener);
  return () => window.removeEventListener("langchange", listener);
}
