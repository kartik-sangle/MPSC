import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ValidatableMcq } from './questionValidator.js';
import { createSeededRng, shuffleArrayWithRng } from './questionRandomizer.js';
import { findSubjectStyleProfile } from '../data/styleGuideRules.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../..');
const privateTrainingBankPath = path.join(projectRoot, 'server', 'data', 'private', 'mpscPrivatePaperBank.json');

export interface PrivateBankQuestion {
  id: string;
  paperId: string;
  paperName: string;
  year: number;
  exam: string;
  heldOut: boolean;
  questionNumber: number;
  subject: string;
  subDomain?: string;
  topic: string;
  questionType: string;
  difficulty: string;
  question: string;
  options: [string, string, string, string];
  englishQuestion?: string;
  englishOptions?: string[];
  correctOptionNumber: number | null;
  correctOptionIndex: number | null;
  answerStatus: 'verified' | 'answer_unknown';
  hasVisualDiagram?: boolean;
  unreadableReason?: string;
}

interface PrivateBankPayload {
  questions?: PrivateBankQuestion[];
}

let cachedTrainingBank: PrivateBankQuestion[] | null = null;

/**
 * Loads ONLY non-held-out, verified-key, non-diagram text examples from the private bank.
 * Never loads mpscHeldOutPaperBank.json and never serves raw items to clients.
 */
export function loadPrivateTrainingStylePool(): PrivateBankQuestion[] {
  if (cachedTrainingBank) return cachedTrainingBank;
  try {
    if (!fs.existsSync(privateTrainingBankPath)) {
      cachedTrainingBank = [];
      return cachedTrainingBank;
    }
    const raw = JSON.parse(fs.readFileSync(privateTrainingBankPath, 'utf-8')) as PrivateBankPayload;
    cachedTrainingBank = (raw.questions || []).filter(
      (q) =>
        !q.heldOut &&
        q.answerStatus === 'verified' &&
        q.correctOptionIndex !== null &&
        q.correctOptionIndex >= 0 &&
        q.correctOptionIndex <= 3 &&
        !q.hasVisualDiagram &&
        !q.unreadableReason &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        String(q.question || '').trim().length >= 12 &&
        !/lokseva/i.test(String(q.paperId || '')) &&
        !/lokseva/i.test(String(q.paperName || ''))
    );
  } catch {
    cachedTrainingBank = [];
  }
  return cachedTrainingBank;
}

function normalizeSubjectTag(s: string): string {
  const prof = findSubjectStyleProfile(s);
  return prof ? prof.subject.toLowerCase() : s.trim().toLowerCase();
}

function tokenizeTopic(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3)
  );
}

/**
 * Retrieves 3–5 matching verified style-model questions from the private training bank
 * matching requested subject, optional topic(s), and optional questionType(s).
 * Respects variety across papers & questionTypes so prompts mimic authentic MPSC structure.
 */
export function retrieveStyleExamples(params: {
  subject: string;
  topics?: string[];
  questionType?: string;
  count?: number;
  seed?: number;
}): PrivateBankQuestion[] {
  const { subject, topics = [], questionType, count = 4, seed = 42 } = params;
  const pool = loadPrivateTrainingStylePool();
  if (pool.length === 0) return [];

  const targetSubjLower = normalizeSubjectTag(subject);
  const subjectMatches = pool.filter(
    (q) => normalizeSubjectTag(q.subject) === targetSubjLower
  );
  const candidates = subjectMatches.length > 0 ? subjectMatches : pool;

  const targetTokens = tokenizeTopic(topics.join(' '));
  const rng = createSeededRng(seed);
  const shuffled = shuffleArrayWithRng(candidates, rng);

  const scored = shuffled.map((q) => {
    let score = 0;
    if (questionType && q.questionType === questionType) score += 5;
    if (targetTokens.size > 0) {
      const qTokens = tokenizeTopic(`${q.topic} ${q.subDomain || ''}`);
      for (const t of targetTokens) {
        if (qTokens.has(t)) score += 3;
      }
    }
    // Prefer rich structural MPSC patterns alongside direct questions
    if (['multi_statement_abcd', 'multi_statement_ab', 'match_the_pairs', 'statement_pick'].includes(q.questionType)) {
      score += 1;
    }
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick diverse questionTypes up to `count` (3..5)
  const desiredCount = Math.min(5, Math.max(1, count));
  const picked: PrivateBankQuestion[] = [];
  const usedTypes = new Set<string>();

  for (const item of scored) {
    if (picked.length >= desiredCount) break;
    if (!usedTypes.has(item.q.questionType) || picked.length >= 2) {
      picked.push(item.q);
      usedTypes.add(item.q.questionType);
    }
  }
  if (picked.length < desiredCount) {
    for (const item of scored) {
      if (picked.length >= desiredCount) break;
      if (!picked.includes(item.q)) picked.push(item.q);
    }
  }

  return picked;
}

export function formatStyleExamplesForPrompt(params: {
  subjects: string[];
  topics?: string[];
  perSubject?: number;
  seed?: number;
}): string {
  const { subjects, topics = [], perSubject = 3, seed = 42 } = params;
  const uniqueSubjects = Array.from(new Set(subjects));
  const countPerSubj = uniqueSubjects.length === 1 ? Math.min(5, Math.max(3, perSubject)) : Math.min(2, perSubject);

  const lines: string[] = [];
  let idx = 1;
  for (let sIdx = 0; sIdx < uniqueSubjects.length; sIdx++) {
    const subj = uniqueSubjects[sIdx];
    const exs = retrieveStyleExamples({
      subject: subj,
      topics,
      count: countPerSubj,
      seed: seed + sIdx * 97,
    });
    for (const ex of exs) {
      lines.push(
        `[Style Model ${idx++} — Subject: ${ex.subject} | Type: ${ex.questionType} | Topic: ${ex.topic}]\n` +
          `Stem: ${ex.question}\n` +
          `Options: 1) ${ex.options[0]} | 2) ${ex.options[1]} | 3) ${ex.options[2]} | 4) ${ex.options[3]}`
      );
    }
  }

  if (lines.length === 0) return '';

  return (
    `\n=== AUTHENTIC MPSC STYLE MODELS (FOR STRUCTURE, TONE & PHRASING ONLY — NEVER COPY FACTS OR WORDING) ===\n` +
    `CRITICAL ORIGINALITY MANDATE: Write BRAND-NEW questions using DIFFERENT facts, years, personalities, articles, and distractors. NEVER reuse any example's sentence structure verbatim, option set, or exact fact combination.\n` +
    lines.join('\n\n')
  );
}

/**
 * Step 4 Check #2: Style Guide Conformance Validator.
 * Verifies length bounds, option length symmetry (prevents padded correct answers),
 * valid MPSC question-type structure, and absence of meta/placeholder artifacts.
 */
export function validateStyleGuideConformance(
  q: Partial<ValidatableMcq>,
  targetLanguage?: 'en' | 'mr'
): { valid: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const primaryStem =
    targetLanguage === 'en'
      ? String(q.question?.en || q.question?.mr || '').trim()
      : String(q.question?.mr || q.question?.en || '').trim();
  const primaryOpts =
    targetLanguage === 'en'
      ? (q.options?.en || []).map((o) => String(o || '').trim())
      : (q.options?.mr || []).map((o) => String(o || '').trim());

  const words = primaryStem.split(/\s+/).filter(Boolean);
  if (words.length < 4) {
    reasons.push(`Style check failed: stem too short (${words.length} words < 4 minimum).`);
  }
  if (words.length > 180) {
    reasons.push(`Style check failed: stem excessively long (${words.length} words > 180 maximum).`);
  }

  // Reject placeholder / meta leaks inside stems or options
  const combined = `${primaryStem} ${primaryOpts.join(' ')}`;
  if (/\b(TODO|TBD|Lorem ipsum|Option [A-D] here|Sample Question|Click here)\b/i.test(combined)) {
    reasons.push('Style check failed: contains template placeholder text.');
  }

  // Check option length symmetry (style guide: P75 max/min ratio <= 2.0; guard outliers > 5.0 unless 'All/None of above' or numbers)
  if (primaryOpts.length === 4) {
    const lens = primaryOpts.map((o) => o.length);
    const nonPositionalLens = primaryOpts
      .filter((o) => !/(वरीलपैकी|यापैकी|दोन्ही|all of the above|none of these|neither)/i.test(o))
      .map((o) => o.length);
    if (nonPositionalLens.length >= 3) {
      const minL = Math.max(2, Math.min(...nonPositionalLens));
      const maxL = Math.max(...nonPositionalLens);
      const avgL = nonPositionalLens.reduce((a, b) => a + b, 0) / nonPositionalLens.length;
      if (maxL / minL > 5.2 && maxL - minL > 45 && avgL > 12) {
        reasons.push(
          `Style check failed: extreme option length asymmetry (max=${maxL}, min=${minL}) violates MPSC distractor symmetry.`
        );
      }
    }
    if (lens.some((l) => l > 240)) {
      reasons.push('Style check failed: an option exceeds 240 characters.');
    }
  }

  // For Marathi combination options like 'फक्त अ' / 'अ व ब', ensure stem labels statements with अ/ब or 1/2
  const optsMr = (q.options?.mr || []).map((o) => String(o || '').trim());
  const hasMarathiComboOpt = optsMr.some((o) => /^फक्त\s+[अआबकड]/.test(o) || /^[अआबकड]\s*(?:व|आणि|,)\s*[बकड]/i.test(o));
  if (hasMarathiComboOpt && q.question?.mr) {
    const mrStem = q.question.mr;
    const hasLabels = /(?:अ|१|1)\s*[\).:-]/.test(mrStem) && /(?:ब|२|2)\s*[\).:-]/.test(mrStem);
    if (!hasLabels) {
      reasons.push('Style check failed: Marathi combination options refer to अ/ब statements missing from Marathi stem.');
    }
  }

  return {
    valid: reasons.length === 0,
    reasons,
  };
}
