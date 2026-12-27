import { POINTS } from "../engine/difficulty.js";
import { getBooks, getGameMeta } from "../engine/loader.js";
import { normalize } from "../engine/normalize.js";
import { element, multipleChoice, renderInput, renderOptions } from "../ui/question.js";

const id = "diga-referencia";
const books = getBooks();

export default {
  ...getGameMeta().find(game => game.id === id),
  supportsMultipleChoice: multipleChoice,
  renderItem(item, lang, el, ctx) {
    el.append(element("h2", { text: ctx.t("hud.book") }),
      element("blockquote", { text: item.verse[`text_${lang}`] }));
    if (multipleChoice(ctx.difficulty)) renderOptions(el, item[`options_${lang}`], ctx);
    else renderInput(el, ctx, ctx.t("hud.input"), ctx.t("hud.bookHint"));
  },
  validate(item, userInput, lang, ctx) {
    const book = books.find(entry => entry.code === item.verse.ref.book);
    const correctText = book[`name_${lang}`];
    const input = String(userInput ?? "").trim();
    let correct;
    let bonus = false;
    if (multipleChoice(ctx.difficulty)) {
      correct = books.find(entry => entry[`name_${lang}`] === input)?.code === book.code;
    } else {
      const suffix = /\s*(\d+)\s*:\s*(\d+)\s*[.!?]?$/u.exec(input);
      const bookInput = normalize(suffix ? input.slice(0, suffix.index) : input);
      const accepted = [correctText, ...book[`aliases_${lang}`], ...(item[`accept_book_${lang}`] ?? [])];
      correct = accepted.map(normalize).includes(bookInput);
      const target = item.bonus_ref ?? item.verse.ref;
      bonus = Boolean(correct && suffix &&
        Number(suffix[1]) === target.chapter && Number(suffix[2]) === target.verse);
    }
    return { correct, pointsBase: POINTS[ctx.difficulty] + (bonus ? 10 : 0),
      detail: { correctText, bonus, reference: item.verse.ref } };
  },
};
