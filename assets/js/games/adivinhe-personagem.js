import { POINTS } from "../engine/difficulty.js";
import { getGameMeta } from "../engine/loader.js";
import { normalize } from "../engine/normalize.js";
import { button, element, multipleChoice, renderInput, renderOptions } from "../ui/question.js";

const id = "adivinhe-personagem";

export default {
  ...getGameMeta().find(game => game.id === id),
  supportsMultipleChoice: multipleChoice,
  renderItem(item, lang, el, ctx) {
    const clues = item[`clues_${lang}`];
    const list = element("ol", { className: "clues" });
    list.setAttribute("aria-live", "polite");
    for (const clue of clues.slice(0, ctx.cluesRevealed)) {
      list.append(element("li", { text: clue }));
    }
    const reveal = button(ctx.t("hud.clue"), () => {
      list.append(element("li", { text: clues[ctx.cluesRevealed] }));
      ctx.cluesRevealed++;
      if (ctx.cluesRevealed === clues.length) {
        reveal.disabled = true;
        el.querySelector(".option, input")?.focus();
      }
    });
    reveal.disabled = ctx.cluesRevealed >= clues.length;
    el.append(element("h2", { text: ctx.t("hud.character") }), list, reveal);
    if (multipleChoice(ctx.difficulty)) renderOptions(el, item[`options_${lang}`], ctx);
    else renderInput(el, ctx);
  },
  validate(item, userInput, lang, ctx) {
    const correctText = item[`answer_${lang}`];
    const accepted = [correctText, ...(item[`accept_${lang}`] ?? [])].map(normalize);
    const pointsBase = Math.max(10, POINTS[ctx.difficulty] - ((ctx.cluesRevealed ?? 1) - 1) * 10);
    return { correct: accepted.includes(normalize(userInput)), pointsBase, detail: { correctText } };
  },
};
