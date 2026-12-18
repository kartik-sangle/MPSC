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

const POSITIONAL_OPTION_RE =
  /(all of the above|none of the above|both a and b|both a & b|both 1 and 2|neither a nor b|neither 1 nor 2|both \(?a\)? and \(?b\)?|वरीलपैकी सर्व|वरील सर्व|वरीलपैकी एकही नाही|वरीलपैकी काहीही नाही|यापैकी नाही|अ आणि ब दोन्ही|अ आणि ब दोन्हीही नाही|फक्त अ आणि ब)/i;

function hasPositionalOption(q: McqQuestion): boolean {
  return [...q.options.en, ...q.options.mr].some((opt) => POSITIONAL_OPTION_RE.test(opt));
}

export interface RandomizerOptions {
  /** Keep subjects in exact official blueprint order while shuffling items within each subject. */
  subjectOrder?: string[];
  /** Balance non-positional correctOptionIndex evenly across A/B/C/D (0..3). */
  balanceAnswerKey?: boolean;
}

/**
 * Randomizes question order (optionally grouped in official subject order) and
 * A/B/C/D answer option order (in lockstep for EN and MR) while preserving
 * positional options ("All/None of the above", "Both A and B") unscrambled,
 * optionally balancing the A–D answer key distribution across the paper,
 * and accurately preserving correctOptionIndex and sequential questionNumber.
 */
export function randomizeQuestionsAndOptions(
  questions: McqQuestion[],
  seed: number,
  options?: RandomizerOptions
): McqQuestion[] {
  const rng = createSeededRng(seed);
  let orderedQuestions: McqQuestion[];

  if (options?.subjectOrder && options.subjectOrder.length > 0) {
    const remaining = [...questions];
    orderedQuestions = [];
    for (const subj of options.subjectOrder) {
      const subjLower = subj.trim().toLowerCase();
      const group: McqQuestion[] = [];
      for (let i = remaining.length - 1; i >= 0; i--) {
        if ((remaining[i].subject || '').trim().toLowerCase() === subjLower) {
          group.push(remaining[i]);
          remaining.splice(i, 1);
        }
      }
      if (group.length > 0) {
        orderedQuestions.push(...shuffleArrayWithRng(group.reverse(), rng));
      }
    }
    if (remaining.length > 0) {
      orderedQuestions.push(...shuffleArrayWithRng(remaining, rng));
    }
  } else {
    orderedQuestions = shuffleArrayWithRng(questions, rng);
  }

  const keyCounts: [number, number, number, number] = [0, 0, 0, 0];

  return orderedQuestions.map((q, idx) => {
    const safeOrig =
      q.correctOptionIndex >= 0 && q.correctOptionIndex <= 3 ? q.correctOptionIndex : 0;

    let perm: number[];
    if (hasPositionalOption(q)) {
      perm = [0, 1, 2, 3];
    } else if (options?.balanceAnswerKey) {
      const minCount = Math.min(...keyCounts);
      const leastUsedSlots = [0, 1, 2, 3].filter((slot) => keyCounts[slot] === minCount);
      const targetSlot =
        leastUsedSlots[Math.floor(rng() * leastUsedSlots.length)] ?? 0;
      const distractors = shuffleArrayWithRng(
        [0, 1, 2, 3].filter((i) => i !== safeOrig),
        rng
      );
      perm = [0, 0, 0, 0];
      let dPtr = 0;
      for (let slot = 0; slot < 4; slot++) {
        perm[slot] = slot === targetSlot ? safeOrig : distractors[dPtr++];
      }
    } else {
      perm = shuffleArrayWithRng([0, 1, 2, 3], rng);
    }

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
    const newCorrectIndex = (perm.indexOf(safeOrig) >= 0 ? perm.indexOf(safeOrig) : 0) as
      | 0
      | 1
      | 2
      | 3;
    keyCounts[newCorrectIndex] += 1;

    return {
      ...q,
      questionNumber: idx + 1,
      options: {
        en: newEn,
        mr: newMr,
      },
      correctOptionIndex: newCorrectIndex,
    };
  });
}
