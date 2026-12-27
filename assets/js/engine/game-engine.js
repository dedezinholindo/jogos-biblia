import { POINTS, filterByDifficulty } from "./difficulty.js";
import { getGameData } from "./loader.js";
import { pickN } from "./shuffle.js";
import { getBestScore, setBestScore } from "./storage.js";

let round;
let itemStartedAt;
let summary;

export function startRound(gameId, difficulty, lang, { count = 10, seed } = {}) {
  const items = pickN(filterByDifficulty(getGameData(gameId), difficulty), count, seed);
  const startedAt = Date.now();
  round = {
    gameId, difficulty, lang, items, index: 0, score: 0, streak: 0,
    maxStreak: 0, correctCount: 0, wrongCount: 0, startedAt, answers: [],
  };
  itemStartedAt = startedAt;
  summary = undefined;
  return round;
}

export function currentItem() {
  return round?.items[round.index];
}

export function submitAnswer(result) {
  const item = currentItem();
  if (!item || summary || round.answers[round.index]) return undefined;

  const correct = Boolean(result.correct);
  let pointsEarned = 0;
  if (correct) {
    round.correctCount++;
    round.streak++;
    round.maxStreak = Math.max(round.maxStreak, round.streak);
    pointsEarned = (result.pointsBase ?? POINTS[round.difficulty]) + Math.min(25, round.streak * 5);
    round.score += pointsEarned;
  } else {
    round.wrongCount++;
    round.streak = 0;
  }
  const answer = {
    id: item.id, correct, pointsEarned, detail: result.detail,
    msToAnswer: Date.now() - itemStartedAt,
  };
  round.answers.push(answer);
  return answer;
}

export function next() {
  if (!summary && currentItem() && round.answers[round.index]) {
    round.index++;
    itemStartedAt = Date.now();
  }
  return currentItem();
}

export function isFinished() {
  return !currentItem();
}

export function finalize() {
  if (!round || !isFinished()) return undefined;
  if (summary) return summary;

  const { gameId, difficulty, lang, score, correctCount, wrongCount, items } = round;
  const previous = getBestScore(gameId, difficulty, lang);
  const isRecord = score > previous;
  if (isRecord) setBestScore(gameId, difficulty, lang, score);
  summary = { score, best: Math.max(score, previous), isRecord, correctCount, wrongCount, total: items.length };
  return summary;
}
