export const DIFFICULTIES = Object.freeze(["facil", "medio", "dificil"]);
export const POINTS = Object.freeze({ facil: 10, medio: 20, dificil: 30 });

export function filterByDifficulty(items, difficulty) {
  return items.filter(item => item.difficulty === difficulty);
}
