import { DIFFICULTIES } from "../engine/difficulty.js";
import { getBestScore } from "../engine/storage.js";
import { button, element } from "./question.js";

export function renderHome(el, { t, lang, difficulty, games, chooseDifficulty, play }) {
  const intro = element("section", { className: "intro" });
  intro.append(element("h1", { text: t("app.title") }),
    element("p", { text: t("app.subtitle") }));

  const picker = element("fieldset", { className: "difficulty" });
  picker.append(element("legend", { text: t("hud.difficulty") }));
  for (const level of DIFFICULTIES) {
    const choice = button(t(`difficulty.${level}`), () => chooseDifficulty(level));
    choice.dataset.difficulty = level;
    choice.setAttribute("aria-pressed", String(difficulty === level));
    picker.append(choice);
  }

  const grid = element("div", { className: "grid" });
  for (const game of games) {
    const card = element("article", { className: "card" });
    const icon = element("span", { className: "game-icon" });
    icon.dataset.game = game.id;
    icon.setAttribute("aria-hidden", "true");
    const best = getBestScore(game.id, difficulty, lang);
    const playButton = button(t("home.play"), () => play(game.id), "button primary");
    playButton.setAttribute("aria-label", `${t("home.play")} — ${t(game.nameKey)}`);
    card.append(icon, element("h3", { text: t(game.nameKey) }),
      element("p", { className: "description", text: t(game.descKey) }),
      element("p", { className: "best", text: `${t("home.best")} · ${best}` }), playButton);
    card.addEventListener("click", event => {
      if (event.target !== playButton) play(game.id);
    });
    grid.append(card);
  }

  el.append(intro, picker, element("h2", { text: t("home.games") }), grid);
}
