import complete from "../../../data/games/complete-versiculo.js";
import quiz from "../../../data/games/quiz.js";
import character from "../../../data/games/adivinhe-personagem.js";
import reference from "../../../data/games/diga-referencia.js";
import inBible from "../../../data/games/na-biblia-ou-amarrado.js";
import books from "../../../data/books.js";
import strings from "../../../data/ui-strings.js";

const games = new Map([
  ["complete-versiculo", complete],
  ["quiz", quiz],
  ["adivinhe-personagem", character],
  ["diga-referencia", reference],
  ["na-biblia-ou-amarrado", inBible],
]);

const icons = ["✍️", "💡", "🔎", "📖", "💬"];
const meta = [...games.keys()].map((id, index) => ({
  id, icon: icons[index], nameKey: `games.${id}.name`, descKey: `games.${id}.desc`,
}));

export function getGameData(gameId) {
  return games.get(gameId) ?? [];
}

export function getBooks() {
  return books;
}

export function getGameMeta() {
  return meta;
}

export function getStrings() {
  return strings;
}
