import * as engine from "./engine/game-engine.js";
import { DIFFICULTIES } from "./engine/difficulty.js";
import { getLang, setLang, onLangChange, t } from "./engine/i18n.js";
import { getGameMeta } from "./engine/loader.js";
import { getDifficulty, setDifficulty } from "./engine/storage.js";
import complete from "./games/complete-versiculo.js";
import quiz from "./games/quiz.js";
import character from "./games/adivinhe-personagem.js";
import reference from "./games/diga-referencia.js";
import inBible from "./games/na-biblia-ou-amarrado.js";
import { renderHome } from "./ui/home.js";
import { renderHud } from "./ui/hud.js";
import { renderResults } from "./ui/results.js";

const games = new Map([complete, quiz, character, reference, inBible].map(game => [game.id, game]));
const app = document.querySelector("#app");
const language = document.querySelector("#language");
const savedDifficulty = getDifficulty();
let difficulty = DIFFICULTIES.includes(savedDifficulty) ? savedDifficulty : DIFFICULTIES[0];
let round;
let promptState;
let result;
let focusDifficulty = false;

export function setHash(path) {
  const hash = path.startsWith("#") ? path : `#${path}`;
  if (location.hash === hash) renderRoute();
  else location.hash = hash;
}

function prepareRound(gameId, level) {
  round = engine.startRound(gameId, level, getLang());
  result = undefined;
  preparePrompt();
}

function preparePrompt() {
  promptState = { optionSeed: Math.floor(Math.random() * 2 ** 32), cluesRevealed: 1, draft: "" };
}

function play(gameId, level = difficulty) {
  prepareRound(gameId, level);
  setHash(`game/${gameId}`);
}

function advance() {
  engine.next();
  if (engine.isFinished()) {
    result = engine.finalize();
    setHash("results");
  } else {
    preparePrompt();
    renderRoute();
    focusHeading(".panel h2");
  }
}

function focusHeading(selector = "h1") {
  const heading = app.querySelector(selector);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
}

function renderRoute(moveFocus = false) {
  const lang = getLang();
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.title = t("app.title");
  document.querySelector(".topbar").setAttribute("aria-label", t("app.navigation"));
  document.querySelector("#brand").textContent = t("app.title");
  document.querySelector("#credits").textContent = t("app.credits");
  document.querySelector("#footer").textContent = t("app.footer");
  language.textContent = lang === "pt" ? "PT / EN" : "EN / PT";
  language.setAttribute("aria-label", t("app.language.switch"));

  const hash = location.hash.slice(1) || "home";
  const [route, id] = hash.split("/");
  app.replaceChildren();
  if (route === "game" && games.has(id)) {
    if (round?.gameId !== id || result) prepareRound(id, difficulty);
    renderHud(app, { round, game: games.get(id), t, lang, promptState, advance, home: () => setHash("home") });
  } else if (route === "results" && result) {
    renderResults(app, {
      t, result,
      replay: () => play(round.gameId, round.difficulty),
      home: () => setHash("home"),
      changeDifficulty: () => {
        focusDifficulty = true;
        setHash("home");
      },
    });
  } else {
    renderHome(app, {
      t, lang, difficulty, games: getGameMeta(), play,
      chooseDifficulty(level) {
        difficulty = level;
        setDifficulty(level);
        renderRoute();
        app.querySelector(`[data-difficulty="${level}"]`)?.focus();
      },
    });
    if (focusDifficulty) {
      focusDifficulty = false;
      app.querySelector('[aria-pressed="true"]')?.focus();
      return;
    }
  }
  if (moveFocus) focusHeading();
}

language.addEventListener("click", () => setLang(getLang() === "pt" ? "en" : "pt"));
onLangChange(lang => {
  if (round && !result) round.lang = lang;
  renderRoute();
});
window.addEventListener("hashchange", () => renderRoute(true));
renderRoute();
