import * as engine from "../engine/game-engine.js";
import { getBooks } from "../engine/loader.js";
import { button, element } from "./question.js";

export function renderHud(el, { round, game, t, lang, promptState, advance, home }) {
  const item = engine.currentItem();
  if (home) el.append(button(`\u2190 ${t("hud.menu")}`, home, "button back"));
  const heading = element("h1", { text: t(game.nameKey) });
  el.append(heading);
  if (!item) {
    el.append(element("p", { text: t("hud.noQuestions") }), button(t("hud.finish"), advance, "button primary"));
    return;
  }

  const stats = element("dl", { className: "stats" });
  const stat = (key, value) => {
    const cell = element("div");
    const display = element("dd", { text: value });
    cell.append(element("dt", { text: t(key) }), display);
    stats.append(cell);
    return display;
  };
  stat("hud.difficulty", t(`difficulty.${round.difficulty}`));
  stat("hud.language", t(`app.language.${lang}`));
  const score = stat("hud.points", round.score);
  const streak = stat("hud.streak", round.streak);
  stat("hud.progress", `${round.index + 1}/${round.items.length}`);

  const panel = element("section", { className: "panel" });
  const feedback = element("div");
  feedback.setAttribute("aria-live", "polite");

  const ctx = {
    difficulty: round.difficulty,
    t,
    optionSeed: promptState.optionSeed,
    get cluesRevealed() { return promptState.cluesRevealed; },
    set cluesRevealed(count) { promptState.cluesRevealed = count; },
    get draft() { return promptState.draft; },
    set draft(value) { promptState.draft = value; },
    submit(userInput) {
      if (engine.currentItem() !== item || round.answers[round.index]) return;
      const answer = engine.submitAnswer(game.validate(item, userInput, lang, ctx));
      if (answer) showFeedback(answer, answer.detail, true);
    },
  };

  function showFeedback(answer, detail, focusNext) {
    score.textContent = round.score;
    streak.textContent = round.streak;
    panel.querySelectorAll("button, input").forEach(control => { control.disabled = true; });
    feedback.className = `feedback ${answer.correct ? "correct" : "incorrect"}`;
    feedback.append(element("strong", { text: t(answer.correct ? "hud.correct" : "hud.wrong") }),
      element("p", { text: `${t("hud.correctAnswer")} ${detail.correctText}` }));
    if (detail.explanation) {
      feedback.append(element("p", { text: `${t("hud.explanation")} · ${detail.explanation}` }));
    }
    if (detail.reference) {
      const { book, chapter, verse } = detail.reference;
      const name = getBooks().find(entry => entry.code === book)?.[`name_${lang}`] ?? book;
      feedback.append(element("p", { text: `${t("hud.reference")} · ${name} ${chapter}:${verse}` }));
    }
    if (answer.detail?.bonus) {
      feedback.append(element("p", { text: t("hud.referenceBonus") }));
    }
    const last = round.index === round.items.length - 1;
    const nextButton = button(t(last ? "hud.finish" : "hud.next"), advance, "button primary next");
    panel.append(nextButton);
    if (focusNext) nextButton.focus();
  }

  game.renderItem(item, lang, panel, ctx);
  panel.append(feedback);
  el.append(stats, panel);

  const answer = round.answers[round.index];
  if (answer) showFeedback(answer, game.validate(item, undefined, lang, ctx).detail, false);
}
