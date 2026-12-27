import { POINTS } from "../engine/difficulty.js";
import { getGameMeta } from "../engine/loader.js";
import { element, renderOptions } from "../ui/question.js";

const id = "quiz";

export default {
  ...getGameMeta().find(game => game.id === id),
  supportsMultipleChoice: () => true,
  renderItem(item, lang, el, ctx) {
    const options = item[`options_${lang}`];
    el.append(element("h2", { text: item[`question_${lang}`] }));
    renderOptions(el, options, ctx, options.map((_, index) => index));
  },
  validate(item, userInput, lang, ctx) {
    return {
      correct: userInput === item.answer_index,
      pointsBase: POINTS[ctx.difficulty],
      detail: {
        correctText: item[`options_${lang}`][item.answer_index],
        explanation: item[`explanation_${lang}`],
      },
    };
  },
};
