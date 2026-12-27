import { button, element } from "./question.js";

export function renderResults(el, { t, result, replay, home, changeDifficulty }) {
  const panel = element("section", { className: "panel results" });
  panel.append(element("h1", { text: t("results.title") }),
    element("p", { className: "final-score", text: result.score }));
  if (result.isRecord) panel.append(element("p", { className: "record", text: t("results.record") }));

  const stats = element("dl", { className: "stats" });
  for (const [key, value] of [
    ["results.correct", result.correctCount], ["results.wrong", result.wrongCount], ["home.best", result.best],
  ]) {
    const stat = element("div");
    stat.append(element("dt", { text: t(key) }), element("dd", { text: value }));
    stats.append(stat);
  }

  const actions = element("div", { className: "actions" });
  actions.append(button(t("results.replay"), replay, "button primary"),
    button(t("results.difficulty"), changeDifficulty), button(t("results.home"), home));
  panel.append(stats, actions);
  el.append(panel);
}
