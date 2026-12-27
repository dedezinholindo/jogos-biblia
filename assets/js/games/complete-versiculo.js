import { POINTS } from "../engine/difficulty.js";
import { getGameMeta } from "../engine/loader.js";
import { normalize } from "../engine/normalize.js";
import { element, multipleChoice, renderInput, renderOptions } from "../ui/question.js";

const id = "complete-versiculo";

export default {
  ...getGameMeta().find(game => game.id === id),
  supportsMultipleChoice: multipleChoice,
  renderItem(item, lang, el, ctx) {
    const answer = item.blank[`answer_${lang}`];
    const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const word = new RegExp(`(?<![\\p{L}\\p{M}])${escaped}(?![\\p{L}\\p{M}])`, "iu");
    const text = item.verse[`text_${lang}`].replace(word, "_____");
    el.append(element("h2", { text: ctx.t("hud.complete") }), element("blockquote", { text }));
    if (multipleChoice(ctx.difficulty)) renderOptions(el, item.blank[`options_${lang}`], ctx);
    else renderInput(el, ctx);
  },
  validate(item, userInput, lang, ctx) {
    const correctText = item.blank[`answer_${lang}`];
    return { correct: normalize(userInput) === normalize(correctText),
      pointsBase: POINTS[ctx.difficulty], detail: { correctText } };
  },
};
