import type { McqQuestion } from '../types.js';
import { checkPyqSimilarity } from './pyqAntiCopyService.js';
import { verifyMathReasoningQuestion } from './mathReasoningVerifier.js';
import { validateStyleGuideConformance } from './styleExampleRetriever.js';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface ValidatableMcq extends McqQuestion {
  difficulty: QuestionDifficulty;
  source: string;
  verifiedBySecondAi?: boolean;
}

export interface BlindSolverInput {
  id: string;
  subject: string;
  topic: string;
  questionEn: string;
  questionMr: string;
  optionsEn: [string, string, string, string];
  optionsMr: [string, string, string, string];
}

export interface BlindSolverResult {
  solvedIndex: number;
  ambiguousOrMultiCorrect?: boolean;
  confidenceNote?: string;
}

export type BlindSolverFn = (input: BlindSolverInput) => Promise<BlindSolverResult>;

export function extractJsonFromText<T = unknown>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    }
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket >= 0 && lastBracket > firstBracket) {
      return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1)) as T;
    }
    throw new Error('Could not parse valid JSON from Gemini output.');
  }
}

export function hasNaturalDevanagari(text: string): boolean {
  const stripped = text.replace(/^\[MPSC PYQ[^\]]*\]\s*/i, '').trim();
  const matches = stripped.match(/[\u0900-\u097F]/g);
  return Boolean(matches && matches.length >= 4);
}

const STANDARD_MPSC_TERMS_RE =
  /\b(?:RBI|GST|ISRO|NASA|ESA|UNESCO|UNICEF|WHO|IMF|WTO|OECD|BRICS|SAARC|ASEAN|COP\d*|CBAM|GDP|GNP|NNP|NDP|FRBM|SEBI|NABARD|MPC|CPI|WPI|MCLR|SLR|CRR|UPI|CBDT|CBIC|FDI|MSME|MGNREGA|PMJDY|NITI|EU|USA|UK|UN|SC|HC|ECI|UPSC|MPSC|CAG|DPSP|RTI|RTS|IPC|BNS|BNSS|BSA|CrPC|CPC|PSI|STI|ASO|AMVI|CSAT|DNA|RNA|ATP|NADP|RBC|WBC|AIDS|HIV|TB|ECG|EEG|MRI|CT|LASER|RADAR|SONAR|LED|UV|IR|FM|AM|AC|DC|SI|CI|LCM|HCF|BODMAS|km\/?hr?|m\/?s|cm|mm|kg|mg|ml|kWh|MW|GW|Hz|dB|pH|CO2|H2O|O2|O3|N2|CH4|NH3|SO2|NO2|NaCl|HCl|H2SO4|NaOH|Fe|Mg|Cu|Zn|Pb|Sn|Cr|Ni|Ca|Na|Cl|Ag|Au|U-?235|ICGS|INS|IRBM|MIRV|AI|IT|ICT|EVM|VVPAT|NH-?\d+|SH-?\d+|Rs\.?|Cr)\b/gi;

const COMMON_ENGLISH_PROSE_WORDS_RE =
  /\b(?:the|and|for|with|only|both|neither|none|all|from|which|what|who|whom|whose|when|where|why|how|was|were|are|is|been|have|has|had|into|under|above|below|most|more|less|between|among|following|statements|statement|correct|incorrect|true|false|option|options|consider|identify|arrange|match|percentage|calculate|find|price|speed|train|work|days|years|river|constitution|article|amendment|committee)\b/i;

/**
 * Verifies that Marathi text (stem, explanation, or option) is predominantly
 * written in Devanagari script while permitting numerals, formulas, pair-codes,
 * well-known MPSC acronyms (RBI, GST, ISRO, GDP, pH, etc.) and short proper nouns.
 */
export function isMostlyDevanagariText(
  text: string,
  mode: 'stem_or_exp' | 'option'
): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (hasCorruptedMarathiScript(trimmed)) return false;

  // Remove list markers like "A.", "B.", "I.", "II.", "अ.", "1." and short parenthetical terms inside Marathi context
  const hasAnyDevanagari = /[\u0900-\u097F]/.test(trimmed);
  let cleaned = trimmed
    .replace(/(?:^|\n)\s*(?:[A-Da-d1-4]|I{1,3}|IV)[.)]\s*/g, ' ')
    .replace(STANDARD_MPSC_TERMS_RE, ' ');

  if (mode === 'option') {
    // Allow pair-matching tokens like "1-b, 2-c, 3-d, 4-a" or "१-i, २-ii, ३-iii, ४-iv"
    cleaned = cleaned.replace(
      /(?:^|[\s,(])(?:[1-4\u0967-\u096A]|[a-dA-D]|[अ-ड])\s*[-:]\s*(?:iv|i{1,3}|[1-4\u0967-\u096A]|[a-dA-D]|[अ-ड])(?=$|[\s,)])/gi,
      ' '
    );
  }

  if (hasAnyDevanagari) {
    // Allow short bracketed technical/formula glosses e.g. "(Copper + Zinc)", "(Resistivity ρ)"
    cleaned = cleaned.replace(/\([A-Za-z0-9\u0370-\u03FF\s.,+\-/%&']{1,36}\)/g, ' ');
  }

  const devChars = (cleaned.match(/[\u0900-\u097F]/g) || []).length;
  const latinWords = cleaned.match(/[A-Za-z]{2,}/g) || [];
  const latinChars = latinWords.join('').length;

  // Reject multi-word English prose clauses inside Marathi fields
  if (/\b[a-z]{3,}\s+[a-z]{2,}\s+[a-z]{2,}\b/.test(cleaned)) {
    return false;
  }

  if (mode === 'stem_or_exp') {
    if (devChars < 8) return false;
    const total = devChars + latinChars;
    return total > 0 && devChars / total >= 0.65;
  }

  // Option validation
  if (devChars >= 2) {
    if (/\b[a-z]{3,}\s+[a-z]{3,}\b/.test(cleaned)) return false;
    const total = devChars + latinChars;
    return total > 0 && devChars / total >= 0.58;
  }

  // Pure numeric / unit / formula / match-pair code (e.g. "41%", "a-2, b-1", "1873", "pH < 7")
  if (latinWords.length === 0) return true;
  if (COMMON_ENGLISH_PROSE_WORDS_RE.test(trimmed)) return false;

  // Short standalone proper noun / scientific term (<= 2 words, <= 26 chars, e.g. "NITI Aayog", "Homo sapiens")
  const rawWords = trimmed.split(/\s+/).filter(Boolean);
  return rawWords.length <= 2 && trimmed.length <= 26;
}

/**
 * Checks whether a Marathi option string is genuinely Marathi (or an acceptable
 * numeric/symbol/pair-code/short standard acronym expression like "41%", "a-II, b-I",
 * "GDP", "RBI", "GST"). Rejects untranslated multi-word English prose inside Marathi options.
 */
export function isValidMarathiOption(opt: string): boolean {
  return isMostlyDevanagariText(opt, 'option');
}

/**
 * Rejects token-bleed glitches commonly seen in multilingual LLM outputs:
 * - Other Indic scripts leaking into Marathi (e.g. Kannada/Telugu/Tamil/Bengali)
 * - Cyrillic or Arabic/Persian characters/digits (e.g. "विकраўंचे", "۱۲")
 * - Random Latin characters spliced inside or glued directly onto a Devanagari word (e.g. "कोणokताही", "महत्त्oli", "कुशavati")
 */
export function hasCorruptedMarathiScript(text: string): boolean {
  const otherIndic = /[\u0980-\u0DFF]/;
  const cyrillic = /[\u0400-\u04FF]/;
  const arabicScript = /[\u0600-\u06FF]/;
  const embeddedOrTrailingLowerLatin = /[\u0900-\u097F][A-Za-z]*[a-z][A-Za-z]*|[A-Za-z]+[\u0900-\u097F]/;
  return (
    otherIndic.test(text) ||
    cyrillic.test(text) ||
    arabicScript.test(text) ||
    embeddedOrTrailingLowerLatin.test(text)
  );
}

function isEnglishLanguageSubject(subject: string): boolean {
  return /^english/i.test(subject.trim());
}

function isMarathiLanguageSubject(subject: string): boolean {
  return /^marathi|^qualifying marathi/i.test(subject.trim());
}

export function normalizeOptionKey(opt: string): string {
  return opt.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizeStemKey(stem: string): string {
  return stem.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Validates that an MCQ has:
 * - non-empty stems in EN and MR
 * - natural Marathi Devanagari in question, ALL 4 options, & explanation (for non-English subjects)
 * - strict English script in EN fields (no accidental Devanagari leak outside Marathi language papers)
 * - zero non-Devanagari / Cyrillic / embedded Latin token-bleed corruption
 * - exactly 4 distinct non-empty options in both EN and MR
 * - a single integer correctOptionIndex in 0..3
 * - valid difficulty, grounded source, and passes deterministic Math & Reasoning check
 */
export function validateMcqStructure(
  q: Partial<ValidatableMcq>,
  targetLanguage?: 'en' | 'mr'
): {
  valid: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const subject = String(q.subject || '').trim();
  const topic = String(q.topic || '').trim();
  const qEn = String(q.question?.en || '').trim();
  const qMr = String(q.question?.mr || '').trim();
  const expEn = String(q.explanation?.en || '').trim();
  const expMr = String(q.explanation?.mr || '').trim();
  const source = String(q.source || '').trim();

  if (!subject) reasons.push('Missing subject.');
  if (!topic) reasons.push('Missing topic.');
  if (/^(?:swapping|changing|replacing|mixing|reversing|confusing|altering|modifying|trap|distractor)\b/i.test(topic)) {
    reasons.push('Topic contains internal trap/distractor instruction instead of a syllabus topic.');
  }
  if (qEn.length < 10) reasons.push('English question stem too short.');
  if (qMr.length < 10) reasons.push('Marathi question stem too short.');

  // Reject any "[MPSC PYQ]" labels
  if (/mpsc\s*pyq/i.test(qEn) || /mpsc\s*pyq/i.test(qMr) || /mpsc\s*pyq/i.test(source)) {
    reasons.push('Question contains prohibited PYQ label.');
  }

  // Ensure Match-the-Pairs & code-based questions include full List I & List II inside BOTH stems
  const optsEnList = Array.isArray(q.options?.en) ? q.options!.en.map((o) => String(o || '')) : [];
  const optsEnStr = optsEnList.join(' | ');
  const isMatchQuestion =
    q.questionType === 'match_the_pairs' ||
    optsEnList.some((o) => /\b[A-D]\s*-\s*[1-4IivV]+\b/.test(o) || /\b[1-4]\s*-\s*[a-dA-D]\b/.test(o));

  if (isMatchQuestion) {
    const enHasLeft = /(?:^|\n|\s)(?:[A-Da-d][.)\s:-]|\([A-Da-d]\)|I{1,3}[.)]|1[.)])\s*\S+.*(?:B[.)\s:-]|b[.)\s:-]|\([Bb]\)|II[.)]|2[.)])/s.test(qEn);
    const enHasRight = /(?:1[.)\s:-]|i[.)\s:-]|I[.)\s:-]|a[.)\s:-]).*(?:2[.)\s:-]|ii[.)\s:-]|II[.)\s:-]|b[.)\s:-])/s.test(qEn);
    const mrHasLeft = /(?:^|\n|\s)(?:[A-Da-dअ-ड][.)\s:-]|\([A-Da-dअ-ड]\)|I{1,3}[.)]|[1१][.)])\s*\S+.*(?:B[.)\s:-]|b[.)\s:-]|ब[.)\s:-]|\([Bbब]\)|II[.)]|[2२][.)])/s.test(qMr);
    const mrHasRight = /(?:[1१][.)\s:-]|i[.)\s:-]|I[.)\s:-]|[aअ][.)\s:-]).*(?:[2२][.)\s:-]|ii[.)\s:-]|II[.)\s:-]|[bब][.)\s:-])/s.test(qMr);
    if (!enHasLeft || !enHasRight || !mrHasLeft || !mrHasRight) {
      reasons.push('Match-the-pairs stem is missing full List-I / List-II items in English or Marathi.');
    }
  }

  // Ensure Statement/Combination options include labeled statements in BOTH stems
  const hasStmtRefOptions = optsEnList.some((o) =>
    /^(Only\s+(?:[A-D1-4]|I{1,3}|IV)|Both\s+(?:[A-D1-4]|I|statements|1\s+and\s+2))$/i.test(o.trim())
  );
  if (hasStmtRefOptions || /\bOnly [A-D1-4] and [A-D1-4]\b/i.test(optsEnStr)) {
    const enHasStmts = /(?:A[.)]|1[.)]|I[.)]|a[.)]|\(a\)|Statement\s*I).*(?:B[.)]|2[.)]|II[.)]|b[.)]|\(b\)|Statement\s*II)/s.test(qEn);
    const mrHasStmts = /(?:[Aअ1१][.)]|I[.)]|\([aअ1१]\)|विधान).*(?:[Bब2२][.)]|II[.)]|\([bब2२]\)|विधान)/s.test(qMr);
    if (!enHasStmts || !mrHasStmts) {
      reasons.push('Statement-evaluation stem is missing labeled statements (A/B or 1/2) in English or Marathi.');
    }
  }

  if (!isEnglishLanguageSubject(subject)) {
    if (!isMostlyDevanagariText(qMr, 'stem_or_exp')) {
      reasons.push('Marathi stem must be predominantly natural Devanagari script.');
    }
    if (!isMostlyDevanagariText(expMr, 'stem_or_exp')) {
      reasons.push('Marathi explanation must be predominantly natural Devanagari script.');
    }
    if (
      hasCorruptedMarathiScript(qMr) ||
      hasCorruptedMarathiScript(expMr) ||
      (Array.isArray(q.options?.mr) && q.options.mr.some((o) => hasCorruptedMarathiScript(String(o))))
    ) {
      reasons.push('Marathi text contains non-Devanagari/Cyrillic script corruption or embedded Latin token bleed.');
    }
  }

  if (!isMarathiLanguageSubject(subject) && targetLanguage === 'en') {
    if (/[\u0900-\u097F]{4,}/.test(qEn) || /[\u0900-\u097F]{4,}/.test(expEn)) {
      reasons.push('English question or explanation contains unintended Devanagari script.');
    }
  }

  const optsEn = q.options?.en;
  const optsMr = q.options?.mr;
  if (!Array.isArray(optsEn) || optsEn.length !== 4) {
    reasons.push('English options must have exactly 4 entries.');
  } else {
    if (optsEn.some((o) => !String(o || '').trim())) {
      reasons.push('English options contain blank item.');
    }
    if (new Set(optsEn.map((o) => normalizeOptionKey(String(o || '')))).size < 4) {
      reasons.push('English options contain duplicates.');
    }
    if (!isMarathiLanguageSubject(subject) && targetLanguage === 'en') {
      if (optsEn.some((o) => /[\u0900-\u097F]{3,}/.test(String(o || '')))) {
        reasons.push('English options contain unintended Devanagari text.');
      }
    }
  }

  if (!Array.isArray(optsMr) || optsMr.length !== 4) {
    reasons.push('Marathi options must have exactly 4 entries.');
  } else {
    if (optsMr.some((o) => !String(o || '').trim())) {
      reasons.push('Marathi options contain blank item.');
    }
    if (new Set(optsMr.map((o) => normalizeOptionKey(String(o || '')))).size < 4) {
      reasons.push('Marathi options contain duplicates.');
    }
    if (!isEnglishLanguageSubject(subject) && optsMr.some((o) => !isValidMarathiOption(String(o || '')))) {
      reasons.push('Marathi option(s) remain untranslated in multi-word English prose.');
    }
  }

  if (
    typeof q.correctOptionIndex !== 'number' ||
    !Number.isInteger(q.correctOptionIndex) ||
    q.correctOptionIndex < 0 ||
    q.correctOptionIndex > 3
  ) {
    reasons.push('correctOptionIndex must be a single integer 0..3.');
  }

  if (expEn.length < 10 || expMr.length < 10) {
    reasons.push('Explanation must be complete in both English and Marathi.');
  }

  // Reject LLM scratchpad hesitation / mid-explanation recalculation
  if (
    /(\?\s*let'?s\b|\blet'?s\s+(re-?calculate|adjust|fix|change|assume)\b|\bwait:\s|typo in (the )?question)/i.test(
      `${qEn} ${expEn}`
    )
  ) {
    reasons.push('Stem or explanation contains unresolved scratchpad hesitation / recalculation.');
  }

  if (!q.difficulty || !['easy', 'medium', 'hard'].includes(q.difficulty)) {
    reasons.push('Invalid difficulty band (expected easy | medium | hard).');
  }

  if (!source) {
    reasons.push('Missing grounded source.');
  }

  if (reasons.length === 0 && q.subject && q.question && q.options && typeof q.correctOptionIndex === 'number') {
    const mathRes = verifyMathReasoningQuestion(q as ValidatableMcq);
    if (mathRes.applicable && !mathRes.verified) {
      reasons.push(mathRes.reason || 'Failed programmatic Maths & Reasoning verification.');
    }
  }

  return {
    valid: reasons.length === 0,
    reasons,
  };
}

export async function validateAndVerifyQuestionsWithSecondAi(params: {
  candidates: ValidatableMcq[];
  excludedStems?: Set<string>;
  blindSolverFn?: BlindSolverFn;
  requireSecondAi?: boolean;
  rejectPyqCopies?: boolean;
  targetLanguage?: 'en' | 'mr';
}): Promise<{
  approved: ValidatableMcq[];
  discarded: { id: string; stem: string; reason: string }[];
}> {
  const {
    candidates,
    excludedStems = new Set<string>(),
    blindSolverFn,
    requireSecondAi = Boolean(blindSolverFn),
    rejectPyqCopies = true,
    targetLanguage,
  } = params;

  const seenInBatch = new Set<string>();
  const approved: ValidatableMcq[] = [];
  const discarded: { id: string; stem: string; reason: string }[] = [];

  for (const cand of candidates) {
    const stemKey = normalizeStemKey(cand.question?.en || '');
    const mrKey = normalizeStemKey(cand.question?.mr || '');
    if (
      (stemKey && (excludedStems.has(stemKey) || seenInBatch.has(stemKey))) ||
      (mrKey && seenInBatch.has(mrKey))
    ) {
      discarded.push({
        id: cand.id,
        stem: cand.question?.en?.slice(0, 80) || '',
        reason: 'Duplicate question stem.',
      });
      continue;
    }

    const struct = validateMcqStructure(cand, targetLanguage);
    if (!struct.valid) {
      discarded.push({
        id: cand.id,
        stem: cand.question?.en?.slice(0, 80) || '',
        reason: struct.reasons.join('; '),
      });
      continue;
    }

    const styleCheck = validateStyleGuideConformance(cand, targetLanguage);
    if (!styleCheck.valid) {
      discarded.push({
        id: cand.id,
        stem: cand.question?.en?.slice(0, 80) || '',
        reason: styleCheck.reasons.join('; '),
      });
      continue;
    }

    if (rejectPyqCopies) {
      const pyqCheck = checkPyqSimilarity({
        questionEn: cand.question.en,
        questionMr: cand.question.mr,
        optionsEn: cand.options.en,
        optionsMr: cand.options.mr,
      });
      if (pyqCheck.isTooSimilar) {
        discarded.push({
          id: cand.id,
          stem: cand.question.en.slice(0, 80),
          reason: `Too similar to PYQ archive (similarity=${pyqCheck.maxSimilarity}, shared=${pyqCheck.sharedTokens}).`,
        });
        continue;
      }
    }

    const mathCheck = verifyMathReasoningQuestion(cand);
    if (mathCheck.applicable) {
      if (!mathCheck.verified) {
        discarded.push({
          id: cand.id,
          stem: cand.question.en.slice(0, 80),
          reason: mathCheck.reason || 'Failed code verification for Maths/Reasoning.',
        });
        continue;
      }
      cand.mathVerifiedByCode = true;
    }

    // Ensure syllabus grounding metadata is never guessed
    if (!cand.sourceFile || /external|web|not in syllabus|needs_verification/i.test(cand.sourceFile)) {
      cand.verificationStatus = 'needs_verification';
      if (!cand.sourceFile) cand.sourceFile = 'needs_verification';
      if (!cand.sourcePage) cand.sourcePage = 'needs_verification';
    } else {
      cand.verificationStatus = cand.verificationStatus || 'verified_syllabus';
    }

    if (blindSolverFn) {
      try {
        // Notice: ONLY the stem and 4 options are passed — NEVER correctOptionIndex or explanation.
        const blindResult = await blindSolverFn({
          id: cand.id,
          subject: cand.subject,
          topic: cand.topic,
          questionEn: cand.question.en,
          questionMr: cand.question.mr,
          optionsEn: cand.options.en,
          optionsMr: cand.options.mr,
        });
        if (
          blindResult.ambiguousOrMultiCorrect ||
          blindResult.solvedIndex < 0 ||
          blindResult.solvedIndex > 3 ||
          blindResult.solvedIndex !== cand.correctOptionIndex
        ) {
          discarded.push({
            id: cand.id,
            stem: cand.question.en.slice(0, 80),
            reason: blindResult.ambiguousOrMultiCorrect
              ? '2nd AI detected zero or 2+ plausible correct options.'
              : `2nd AI blind solver mismatch: original=${cand.correctOptionIndex}, solved=${blindResult.solvedIndex}`,
          });
          continue;
        }
        cand.verifiedBySecondAi = true;
      } catch (err) {
        if (requireSecondAi) {
          discarded.push({
            id: cand.id,
            stem: cand.question.en.slice(0, 80),
            reason: `2nd AI verification failed: ${err instanceof Error ? err.message : 'unknown error'}`,
          });
          continue;
        }
      }
    }

    if (stemKey) seenInBatch.add(stemKey);
    if (mrKey) seenInBatch.add(mrKey);
    approved.push(cand);
  }

  return { approved, discarded };
}
