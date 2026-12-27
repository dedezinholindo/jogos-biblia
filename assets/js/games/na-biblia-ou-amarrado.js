import { POINTS } from "../engine/difficulty.js";
import { getGameMeta } from "../engine/loader.js";
import { element, renderOptions } from "../ui/question.js";

const id = "na-biblia-ou-amarrado";

export default {
  ...getGameMeta().find(game => game.id === id),
  supportsMultipleChoice: () => true,
  renderItem(item, lang, el, ctx) {
    el.append(element("h2", { text: ctx.t("games.na-biblia-ou-amarrado.name") }),
      element("blockquote", { text: item[`phrase_${lang}`] }));
    renderOptions(el, [ctx.t("hud.inBible"), ctx.t("hud.madeUp")], ctx, ["biblia", "amarrado"], false);
  },
  validate(item, userInput, lang, ctx) {
    const expected = item.in_bible ? "biblia" : "amarrado";
    return {
      correct: userInput === expected,
      pointsBase: POINTS[ctx.difficulty],
      detail: {
        correctText: ctx.t(item.in_bible ? "hud.inBible" : "hud.madeUp"),
        explanation: item[`explanation_${lang}`],
        reference: item.in_bible ? item.verse?.ref : undefined,
      },
    };
  },
};
