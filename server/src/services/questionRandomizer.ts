import type { McqQuestion } from '../types.js';

/**
 * Mulberry32 deterministic PRNG seeded per user + mock_number + timestamp.
 */
export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArrayWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Randomizes question order and A/B/C/D answer option order (in lockstep for EN and MR)
 * while accurately preserving correctOptionIndex and sequential questionNumber.
 */
export function randomizeQuestionsAndOptions(
  questions: McqQuestion[],
  seed: number
): McqQuestion[] {
  const rng = createSeededRng(seed);
  const shuffledQuestions = shuffleArrayWithRng(questions, rng);

  return shuffledQuestions.map((q, idx) => {
    const perm = shuffleArrayWithRng([0, 1, 2, 3], rng);
    const newEn = perm.map((oldIdx) => q.options.en[oldIdx]) as [
      string,
      string,
      string,
      string,
    ];
    const newMr = perm.map((oldIdx) => q.options.mr[oldIdx]) as [
      string,
      string,
      string,
      string,
    ];
    const newCorrectIndex = perm.indexOf(q.correctOptionIndex) as 0 | 1 | 2 | 3;

    return {
      ...q,
      questionNumber: idx + 1,
      options: {
        en: newEn,
        mr: newMr,
      },
      correctOptionIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });
}
