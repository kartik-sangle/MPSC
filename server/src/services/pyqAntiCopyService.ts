import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../..');
const indexPath = path.join(projectRoot, 'server', 'src', 'data', 'pyqFingerprintIndex.json');
const privatePapersIndexPath = path.join(
  projectRoot,
  'server',
  'src',
  'data',
  'privatePaperFingerprints.json'
);

interface FingerprintPayload {
  count: number;
  stemHashes?: string[];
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
  'खालीलपैकी','कोणते','विधान','विधाने','योग्य','अयोग्य','बरोबर','चूक','निवडा','ओळखा',
  'फक्त','दोन्ही','वरीलपैकी','सर्व','एकही','नाही','यापैकी','आहे','आहेत','होते','असते','कधी','कोणी','कोणत्या'
]);

function normalizeExactStem(s: string): string {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]/g, '');
}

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
let cachedStemHashes: Set<string> | null = null;

function loadBankFingerprints(): { sets: Set<string>[]; stemHashes: Set<string> } {
  if (cachedSets && cachedStemHashes) {
    return { sets: cachedSets, stemHashes: cachedStemHashes };
  }
  const sets: Set<string>[] = [];
  const hashes = new Set<string>();
  for (const p of [indexPath, privatePapersIndexPath]) {
    try {
      if (!fs.existsSync(p)) continue;
      const raw = JSON.parse(fs.readFileSync(p, 'utf-8')) as FingerprintPayload;
      for (const arr of raw.fingerprints || []) {
        sets.push(new Set(arr));
      }
      for (const h of raw.stemHashes || []) {
        hashes.add(h);
      }
    } catch {
      // Ignore optional missing index
    }
  }
  cachedSets = sets;
  cachedStemHashes = hashes;
  return { sets, stemHashes: hashes };
}

/**
 * Checks whether a newly generated question matches any historical/private bank question
 * closely in normalized stem hash, wording, option entities, or core fact structure.
 * Rejects exact normalized matches, >= 0.45 stem Jaccard, or >= 5/8 shared shingles.
 */
export function checkPyqSimilarity(params: {
  questionEn: string;
  questionMr: string;
  optionsEn: string[];
  optionsMr: string[];
}): { isTooSimilar: boolean; maxSimilarity: number; sharedTokens: number } {
  const { sets: pyqSets, stemHashes } = loadBankFingerprints();
  const enNorm = normalizeExactStem(params.questionEn);
  const mrNorm = normalizeExactStem(params.questionMr);
  if (
    (enNorm.length >= 16 && stemHashes.has(fnv1a(enNorm))) ||
    (mrNorm.length >= 16 && stemHashes.has(fnv1a(mrNorm)))
  ) {
    return { isTooSimilar: true, maxSimilarity: 1.0, sharedTokens: 99 };
  }

  const stemSet = extractComparisonShingles(`${params.questionEn} ${params.questionMr}`);
  const combinedText = `${params.questionEn} ${params.questionMr} ${params.optionsEn.join(' ')} ${params.optionsMr.join(' ')}`;
  const combinedSet = extractComparisonShingles(combinedText);
  if (combinedSet.size < 4) {
    return { isTooSimilar: false, maxSimilarity: 0, sharedTokens: 0 };
  }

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
