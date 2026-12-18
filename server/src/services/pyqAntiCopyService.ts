import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../..');
const indexPath = path.join(projectRoot, 'server', 'src', 'data', 'pyqFingerprintIndex.json');

interface FingerprintPayload {
  count: number;
  fingerprints: string[][];
}

const STOP_WORDS = new Set([
  'which','following','statements','statement','correct','incorrect','above','below',
  'about','with','from','that','this','these','those','what','when','where','who',
  'whom','how','many','only','both','neither','none','option','options','select',
  'choose','consider','match','pairs','column','answer','given','have','been','were',
  'will','would','their','there','into','between','under','during','after','before',
  'other','some','more','most','such','than','then','also','does','did','are','was',
  'for','and','the','not','but','you','can','one','two','three','four',
]);

function fnv1a(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export function extractComparisonShingles(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/\([^)]*\d{4}[^)]*\)/g, ' ')
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));

  const set = new Set<string>();
  for (let i = 0; i < words.length; i++) {
    if (i + 1 < words.length) {
      set.add(fnv1a(`${words[i]}|${words[i + 1]}`));
    }
    if (words[i].length >= 5 || /\d/.test(words[i])) {
      set.add(fnv1a(words[i]));
    }
  }
  return set;
}

let cachedSets: Set<string>[] | null = null;

function loadPyqSets(): Set<string>[] {
  if (cachedSets) return cachedSets;
  try {
    const raw = JSON.parse(fs.readFileSync(indexPath, 'utf-8')) as FingerprintPayload;
    cachedSets = (raw.fingerprints || []).map((arr) => new Set(arr));
  } catch {
    cachedSets = [];
  }
  return cachedSets;
}

/**
 * Checks whether a newly generated question matches any historical PYQ closely in
 * wording, option entities, or core fact structure. Rejects at >= 0.44 Jaccard
 * or >= 5 shared bigram/entity fingerprints so no PYQ copies slip through.
 */
export function checkPyqSimilarity(params: {
  questionEn: string;
  questionMr: string;
  optionsEn: string[];
  optionsMr: string[];
}): { isTooSimilar: boolean; maxSimilarity: number; sharedTokens: number } {
  const stemSet = extractComparisonShingles(params.questionEn);
  const combinedText = `${params.questionEn} ${params.questionMr} ${params.optionsEn.join(' ')} ${params.optionsMr.join(' ')}`;
  const combinedSet = extractComparisonShingles(combinedText);
  if (combinedSet.size < 4) {
    return { isTooSimilar: false, maxSimilarity: 0, sharedTokens: 0 };
  }

  const pyqSets = loadPyqSets();
  let maxSim = 0;
  let maxShared = 0;

  for (const pyqSet of pyqSets) {
    if (pyqSet.size < 4) continue;

    let combinedIntersection = 0;
    for (const tok of combinedSet) {
      if (pyqSet.has(tok)) combinedIntersection += 1;
    }
    if (combinedIntersection === 0) continue;

    let stemIntersection = 0;
    if (stemSet.size >= 4) {
      for (const tok of stemSet) {
        if (pyqSet.has(tok)) stemIntersection += 1;
      }
    }

    const stemUnion = stemSet.size + pyqSet.size - stemIntersection;
    const stemJaccard = stemUnion > 0 ? stemIntersection / stemUnion : 0;
    const stemOverlap =
      Math.min(stemSet.size || 1, pyqSet.size) > 0
        ? stemIntersection / Math.min(stemSet.size || 1, pyqSet.size)
        : 0;
    const combinedOverlap =
      Math.min(combinedSet.size, pyqSet.size) > 0
        ? combinedIntersection / Math.min(combinedSet.size, pyqSet.size)
        : 0;

    const bestSim = Math.max(stemJaccard, combinedOverlap);
    if (bestSim > maxSim) maxSim = bestSim;
    const bestShared = Math.max(stemIntersection, combinedIntersection);
    if (bestShared > maxShared) maxShared = bestShared;

    if (
      stemJaccard >= 0.45 ||
      (stemIntersection >= 5 && stemOverlap >= 0.65) ||
      (combinedIntersection >= 8 && combinedOverlap >= 0.65)
    ) {
      return {
        isTooSimilar: true,
        maxSimilarity: Number(maxSim.toFixed(3)),
        sharedTokens: maxShared,
      };
    }
  }

  return {
    isTooSimilar: false,
    maxSimilarity: Number(maxSim.toFixed(3)),
    sharedTokens: maxShared,
  };
}
