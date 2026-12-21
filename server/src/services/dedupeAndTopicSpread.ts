import type { McqQuestion } from '../types.js';
import type { SubjectTopicMeta } from '../data/subjectTestBlueprints.js';

const STOP_WORDS = new Set([
  'which', 'following', 'statements', 'statement', 'correct', 'incorrect', 'above', 'below',
  'about', 'with', 'from', 'that', 'this', 'these', 'those', 'what', 'when', 'where', 'who',
  'whom', 'how', 'many', 'only', 'both', 'neither', 'none', 'option', 'options', 'select',
  'choose', 'consider', 'match', 'pairs', 'column', 'answer', 'given', 'have', 'been', 'were',
  'will', 'would', 'their', 'there', 'into', 'between', 'under', 'during', 'after', 'before',
  'other', 'some', 'more', 'most', 'such', 'than', 'then', 'also', 'does', 'did', 'are', 'was',
  'for', 'and', 'the', 'not', 'but', 'you', 'can', 'one', 'two', 'three', 'four', 'maharashtra',
  'india', 'indian',
  'खालील', 'पैकी', 'कोणते', 'कोणत्या', 'विधान', 'विधाने', 'बरोबर', 'चूक', 'अयोग्य', 'योग्य',
  'फक्त', 'आणि', 'वरील', 'आहेत', 'आहे', 'होते', 'होती', 'यापैकी', 'नाही', 'दोन्ही', 'विचारात', 'घ्या',
]);

export function normalizeQuestionStem(stem: string): string {
  return String(stem || '')
    .trim()
    .toLowerCase()
    .replace(/\([^)]*\d{4}[^)]*\)/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fnv1aHash(str: string, seed = 0x811c9dc5): string {
  let h = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function computeQuestionContentHash(stem: string): string {
  const norm = normalizeQuestionStem(stem);
  return `${fnv1aHash(norm, 0x811c9dc5)}${fnv1aHash(norm, 0x9e3779b9)}`;
}

export function extractStemTokens(text: string): Set<string> {
  const words = normalizeQuestionStem(text)
    .split(' ')
    .filter((w) => (w.length >= 4 || /\d/.test(w)) && !STOP_WORDS.has(w));
  return new Set<string>(words);
}

export function stemTokenSimilarity(tokensA: Set<string>, tokensB: Set<string>): number {
  if (tokensA.size < 4 || tokensB.size < 4) return 0;

  // Conflicting numbers/years/article IDs usually denote distinct MPSC facts using similar phrasing
  const numsA = Array.from(tokensA).filter((t) => /\d/.test(t));
  const numsB = Array.from(tokensB).filter((t) => /\d/.test(t));
  const hasConflictingNumbers =
    numsA.length > 0 &&
    numsB.length > 0 &&
    numsA.some((n) => !tokensB.has(n)) &&
    numsB.some((n) => !tokensA.has(n));

  let intersection = 0;
  for (const tok of tokensA) {
    if (tokensB.has(tok)) intersection += 1;
  }
  if (intersection === 0) return 0;
  const union = tokensA.size + tokensB.size - intersection;
  const jaccard = union > 0 ? intersection / union : 0;
  const overlap = intersection / Math.min(tokensA.size, tokensB.size);

  if (hasConflictingNumbers && jaccard < 0.85) {
    return jaccard * 0.5;
  }
  // Treat true paraphrased duplicates (>=6 shared distinctive content words & >=72% containment) cleanly
  if (intersection >= 6 && overlap >= 0.72) return Math.max(jaccard, overlap);
  return jaccard;
}

export interface SeenFingerprintIndex {
  normalizedStems: Set<string>;
  hashes: Set<string>;
  tokenSets: Set<string>[];
}

export function buildSeenFingerprintIndex(stems: Iterable<string>, hashes: Iterable<string> = []): SeenFingerprintIndex {
  const normalizedStems = new Set<string>();
  const hashSet = new Set<string>(hashes);
  const tokenSets: Set<string>[] = [];

  for (const s of stems) {
    const norm = normalizeQuestionStem(s);
    if (!norm) continue;
    normalizedStems.add(norm);
    hashSet.add(computeQuestionContentHash(norm));
    const toks = extractStemTokens(norm);
    if (toks.size >= 3) tokenSets.push(toks);
  }
  return { normalizedStems, hashes: hashSet, tokenSets };
}

export function isNearDuplicateQuestion(
  q: Pick<McqQuestion, 'question'>,
  seen: SeenFingerprintIndex
): boolean {
  const candidates = [q.question.en, q.question.mr].filter(Boolean);
  for (const text of candidates) {
    const norm = normalizeQuestionStem(text);
    if (!norm) continue;
    if (seen.normalizedStems.has(norm)) return true;
    if (seen.hashes.has(computeQuestionContentHash(norm))) return true;
    const toks = extractStemTokens(norm);
    if (toks.size >= 4) {
      for (const existing of seen.tokenSets) {
        if (stemTokenSimilarity(toks, existing) >= 0.55) {
          return true;
        }
      }
    }
  }
  return false;
}

export function addQuestionToSeenIndex(q: Pick<McqQuestion, 'question'>, seen: SeenFingerprintIndex): void {
  for (const text of [q.question.en, q.question.mr]) {
    const norm = normalizeQuestionStem(text);
    if (!norm) continue;
    seen.normalizedStems.add(norm);
    seen.hashes.add(computeQuestionContentHash(norm));
    const toks = extractStemTokens(norm);
    if (toks.size >= 3) seen.tokenSets.push(toks);
  }
}

/**
 * Distributes selected questions across chosen topics according to /syllabus weightPriority
 * ('high' gets 2x weight vs 'medium') while strictly avoiding exact or near-duplicates.
 */
export function selectQuestionsWithTopicSpread<T extends Pick<McqQuestion, 'question' | 'topic' | 'subSubject'>>(
  pool: T[],
  topicMetas: SubjectTopicMeta[],
  neededCount: number,
  seenIndex: SeenFingerprintIndex
): T[] {
  const selected: T[] = [];
  if (pool.length === 0 || neededCount <= 0) return selected;

  // Build weighted buckets per topicMeta
  const activeMetas = topicMetas.length > 0 ? topicMetas : [];
  if (activeMetas.length === 0) {
    for (const item of pool) {
      if (isNearDuplicateQuestion(item, seenIndex)) continue;
      addQuestionToSeenIndex(item, seenIndex);
      selected.push(item);
      if (selected.length >= neededCount) break;
    }
    return selected;
  }

  const buckets = new Map<string, T[]>();
  const unassigned: T[] = [];
  for (const m of activeMetas) buckets.set(m.id, []);

  for (const item of pool) {
    const hay = `${item.topic} ${item.subSubject ?? ''} ${item.question.en} ${item.question.mr}`.toLowerCase();
    const matched = activeMetas.find(
      (m) =>
        hay.includes(m.labelEn.toLowerCase()) ||
        m.matchKeywords.some((kw) => hay.includes(kw.toLowerCase()))
    );
    if (matched) {
      buckets.get(matched.id)!.push(item);
    } else {
      unassigned.push(item);
    }
  }

  // Build proportional round-robin schedule (high priority gets 2 turns per cycle, medium gets 1)
  const schedule: SubjectTopicMeta[] = [];
  for (const m of activeMetas) {
    schedule.push(m);
    if (m.weightPriority === 'high') schedule.push(m);
  }

  let progress = true;
  while (selected.length < neededCount && progress) {
    progress = false;
    for (const m of schedule) {
      if (selected.length >= neededCount) break;
      const b = buckets.get(m.id)!;
      while (b.length > 0) {
        const cand = b.shift()!;
        if (!isNearDuplicateQuestion(cand, seenIndex)) {
          addQuestionToSeenIndex(cand, seenIndex);
          selected.push(cand);
          progress = true;
          break;
        }
      }
    }
  }

  // Top up any shortfall from remaining bucket leftovers or unassigned items
  if (selected.length < neededCount) {
    const leftovers = [...Array.from(buckets.values()).flat(), ...unassigned];
    for (const cand of leftovers) {
      if (selected.length >= neededCount) break;
      if (isNearDuplicateQuestion(cand, seenIndex)) continue;
      addQuestionToSeenIndex(cand, seenIndex);
      selected.push(cand);
    }
  }

  return selected;
}

const POSITIONAL_OPTION_RE =
  /(above|वरील|वरीलपैकी|यापैकी नाही|यापैकी सर्व|कोणतेही नाही|both\s*\(?[ab12]\)?|दोन्ही\s*[अआकख])/i;

/**
 * Shuffles question order and option order cleanly for each test attempt,
 * recomputing `correctOptionIndex` and guarding options with positional wording ("all of the above").
 */
export function shuffleQuestionsAndOptions<T extends McqQuestion>(
  questions: T[],
  rng: () => number = Math.random
): T[] {
  const copy = [...questions];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.map((q, idx) => {
    const optsEn = q.options?.en ?? ['', '', '', ''];
    const optsMr = q.options?.mr ?? ['', '', '', ''];
    const hasPositional = [...optsEn, ...optsMr].some((opt) => POSITIONAL_OPTION_RE.test(opt || ''));

    if (hasPositional || optsEn.length !== 4 || optsMr.length !== 4) {
      return { ...q, questionNumber: idx + 1 };
    }

    const perm = [0, 1, 2, 3];
    for (let i = perm.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }

    const newEn: [string, string, string, string] = [
      optsEn[perm[0]],
      optsEn[perm[1]],
      optsEn[perm[2]],
      optsEn[perm[3]],
    ];
    const newMr: [string, string, string, string] = [
      optsMr[perm[0]],
      optsMr[perm[1]],
      optsMr[perm[2]],
      optsMr[perm[3]],
    ];
    const newCorrectIdx = perm.indexOf(q.correctOptionIndex) as 0 | 1 | 2 | 3;

    return {
      ...q,
      questionNumber: idx + 1,
      options: { en: newEn, mr: newMr },
      correctOptionIndex: newCorrectIdx >= 0 ? newCorrectIdx : q.correctOptionIndex,
    };
  });
}
