import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import { randomizeQuestionsAndOptions } from './questionRandomizer.js';
import {
  extractJsonFromText,
  normalizeStemKey,
  validateAndVerifyQuestionsWithSecondAi,
  type BlindSolverInput,
  type QuestionDifficulty,
  type ValidatableMcq,
} from './questionValidator.js';
import { saveApprovedQuestionsToBank } from './questionBankService.js';
import { checkPyqSimilarity } from './pyqAntiCopyService.js';
import { buildFallbackQuestionsFromCounts } from '../data/fallbackQuestionsCore.js';
import { buildSyllabusContextPromptForTrack } from '../data/syllabusNotesReference.js';
import { buildStyleGuidePromptBlock } from '../data/styleGuideRules.js';
import { formatStyleExamplesForPrompt } from './styleExampleRetriever.js';
import {
  allocateSubjectCounts,
  EXAM_TRACKS,
  getDifficultyTierInfo,
  MPSC_QUESTION_ARCHETYPES,
  RAJYA_SEVA_MAINS_DESCRIPTIVE,
  type SubjectWeightage,
} from '../data/syllabusKnowledgeBase.js';
import type {
  DescriptivePaperId,
  ExamTrackId,
  MainsEvaluationResult,
  McqQuestion,
  PdfTrickCardDraft,
  QuestionArchetype,
  TrickCard,
  TrickSubjectId,
} from '../types.js';
import { normalizeSubjectLabel, SUBJECT_ID_TO_LABEL } from './pdfTrickParser.js';
import {
  AllAiProvidersFailedError,
  defaultCallClaudeMessagesApi,
  defaultCallOpenAiChatApi,
  executeWithProviderFallback,
  type AiProviderId,
} from './aiProviderService.js';

export const GEMINI_MODEL_CHAIN = Array.from(
  new Set([env.geminiModel, env.geminiFallbackModel].filter(Boolean))
);

const clientCache = new Map<string, GoogleGenAI>();

function getClientForKey(apiKey: string): GoogleGenAI {
  let client = clientCache.get(apiKey);
  if (!client) {
    client = new GoogleGenAI({ apiKey, httpOptions: { timeout: 65000 } });
    clientCache.set(apiKey, client);
  }
  return client;
}

export function resolveGeminiApiKey(): {
  apiKey: string | null;
  apiKeys: string[];
  source: 'env' | 'none';
} {
  if (env.geminiApiKeys.length > 0) {
    return {
      apiKey: env.geminiApiKeys[0],
      apiKeys: env.geminiApiKeys,
      source: 'env',
    };
  }
  return { apiKey: null, apiKeys: [], source: 'none' };
}

export function hasAnyAiProviderKey(explicitGeminiKey?: string): boolean {
  return Boolean(
    env.geminiApiKeys.length > 0 ||
      explicitGeminiKey?.trim() ||
      env.anthropicApiKey ||
      env.openaiApiKey
  );
}

export function formatFriendlyAiError(err: unknown, language: 'mr' | 'en' = 'mr'): string {
  if (err instanceof AllAiProvidersFailedError) {
    return language === 'mr' ? err.friendlyMessageMr : err.friendlyMessageEn;
  }
  return language === 'mr'
    ? 'AI कोटा तात्पुरता व्यस्त आहे (Gemini / Claude / OpenAI). कृपया थोड्या वेळाने पुन्हा प्रयत्न करा किंवा संकलित सराव बँकेतून सराव सुरू ठेवा.'
    : 'AI service is temporarily busy across configured providers (Gemini / Claude / OpenAI). Please retry shortly or continue using the verified practice bank.';
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: number; message?: string };
  if (record.status === 429) return true;
  const msg = String(record.message || err).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

function isTransientOverloadError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: number; message?: string };
  if (record.status === 503 || record.status === 429) return true;
  const msg = String(record.message || err).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

/**
 * Executes a Gemini SDK call across configured API keys (GEMINI_API_KEYS rotation)
 * and the active model fallback chain with transient backoff retries.
 */
async function callGeminiWithFallback<T>(
  explicitApiKey: string | undefined,
  fn: (ai: GoogleGenAI, model: string) => Promise<T>
): Promise<T> {
  const keys =
    env.geminiApiKeys.length > 0
      ? env.geminiApiKeys
      : explicitApiKey
      ? [explicitApiKey]
      : [];

  if (keys.length === 0) {
    throw new Error('No Gemini API keys configured on backend.');
  }

  const runtimeModelChain = Array.from(
    new Set([...GEMINI_MODEL_CHAIN, 'gemini-3.1-flash-lite'])
  );

  let lastError: unknown;
  for (let round = 0; round < 2; round++) {
    for (let kIdx = 0; kIdx < keys.length; kIdx++) {
      const ai = getClientForKey(keys[kIdx]);
      for (const model of runtimeModelChain) {
        try {
          return await fn(ai, model);
        } catch (err) {
          lastError = err;
          const transient = isTransientOverloadError(err);
          console.warn(
            `[Gemini Fallback] Round ${round + 1} Key #${kIdx + 1} model=${model} failed (${
              transient ? 'transient 429/503' : 'error'
            }):`,
            err instanceof Error ? err.message : String(err)
          );
          if (transient) {
            await new Promise((r) => setTimeout(r, 900 + round * 1200));
          }
        }
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('All Gemini models/keys exhausted.');
}

/**
 * Generates strict JSON across configured AI providers:
 *   Gemini (Primary) -> Claude / Anthropic (Fallback 1) -> OpenAI (Fallback 2).
 */
export async function callStructuredJsonAcrossProviders(params: {
  explicitApiKey?: string;
  prompt: string;
  geminiSchema: Record<string, unknown>;
  jsonSchemaDescription: string;
  temperature?: number;
  seed?: number;
  targetLanguage?: 'mr' | 'en';
}): Promise<{ text: string; providerUsed: AiProviderId; modelUsed: string }> {
  const {
    explicitApiKey,
    prompt,
    geminiSchema,
    jsonSchemaDescription,
    temperature = 0.25,
    seed,
    targetLanguage,
  } = params;

  const result = await executeWithProviderFallback(
    { prompt, temperature, jsonSchemaDescription, targetLanguage },
    {
      runGemini: async () => {
        let usedModel = GEMINI_MODEL_CHAIN[0] || env.geminiModel;
        const response = await callGeminiWithFallback(explicitApiKey, async (ai, model) => {
          usedModel = model;
          const config: Record<string, unknown> = {
            responseMimeType: 'application/json',
            responseJsonSchema: geminiSchema,
            temperature,
          };
          if (typeof seed === 'number') config.seed = seed;
          return ai.models.generateContent({
            model,
            contents: prompt,
            config,
          });
        });
        const text = (response.text || '').trim();
        if (!text) {
          throw new Error('Gemini returned empty JSON output.');
        }
        return { text, model: usedModel };
      },
      runClaude: defaultCallClaudeMessagesApi,
      runOpenAi: defaultCallOpenAiChatApi,
    }
  );

  return {
    text: result.rawText,
    providerUsed: result.providerUsed,
    modelUsed: result.modelUsed,
  };
}

const MCQ_BATCH_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          subject: {
            type: Type.STRING,
            description: 'Exact subject name requested in the prompt',
          },
          subSubject: {
            type: Type.STRING,
            description:
              'Sub-division tag when applicable, e.g. Maharashtra, India, Biology-Zoology, Biology-Botany, Health & Hygiene, Physics, Chemistry, Arithmetic, Reasoning',
          },
          topic: {
            type: Type.STRING,
            description: 'Specific syllabus sub-topic name',
          },
          questionType: {
            type: Type.STRING,
            description:
              'One of: direct_factual, multi_statement_ab, multi_statement_abcd, statement_pick, match_the_pairs, fill_blank, chronological_order, odd_one_out, math_reasoning, how_many_correct',
          },
          questionEn: {
            type: Type.STRING,
            description:
              'Complete MCQ stem in crisp academic English (or Marathi grammar question if Marathi-only subject)',
          },
          questionMr: {
            type: Type.STRING,
            description: 'Accurate, natural MPSC Marathi Devanagari text of the MCQ stem',
          },
          optionsEn: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exactly 4 distinct answer options in English',
          },
          optionsMr: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              'Exactly 4 matching answer options in natural Marathi Devanagari (do not leave untranslated English words/sentences)',
          },
          correctOptionIndex: {
            type: Type.INTEGER,
            description: '0-based index (0, 1, 2, or 3) of the single correct option',
          },
          difficulty: {
            type: Type.STRING,
            description: 'Strictly one of: easy, medium, hard',
          },
          source: {
            type: Type.STRING,
            description:
              'Grounded syllabus source label (e.g. reference syllabus file or External — Needs Verification; never claim PYQ and never invent fake citations)',
          },
          sourceFile: {
            type: Type.STRING,
            description:
              'Exact reference file name from the syllabus reference notes (or "needs_verification" if the fact is not from the provided syllabus files)',
          },
          sourcePage: {
            type: Type.STRING,
            description:
              'Exact reference page/note number from the syllabus reference notes (or "needs_verification" if external)',
          },
          verificationStatus: {
            type: Type.STRING,
            description: 'Strictly "verified_syllabus" or "needs_verification"',
          },
          explanationEn: {
            type: Type.STRING,
            description:
              'Detailed, exam-oriented explanation in English showing step-by-step calculation (for Maths/Reasoning) or conceptual proof eliminating MPSC traps',
          },
          explanationMr: {
            type: Type.STRING,
            description:
              'Detailed, exam-oriented explanation in clear Marathi Devanagari',
          },
        },
        required: [
          'subject',
          'topic',
          'questionType',
          'questionEn',
          'questionMr',
          'optionsEn',
          'optionsMr',
          'correctOptionIndex',
          'difficulty',
          'source',
          'sourceFile',
          'sourcePage',
          'verificationStatus',
          'explanationEn',
          'explanationMr',
        ],
      },
    },
  },
  required: ['questions'],
};

function normalizeQuestionType(raw: string): QuestionArchetype {
  const allowed: QuestionArchetype[] = [
    'direct_factual',
    'multi_statement_ab',
    'multi_statement_abcd',
    'match_the_pairs',
    'incorrect_statement_or_pair',
    'chronological_or_spatial_order',
    'odd_one_out',
    'assertion_reason',
  ];
  return allowed.includes(raw as QuestionArchetype)
    ? (raw as QuestionArchetype)
    : 'multi_statement_ab';
}

interface RawGeminiQuestion {
  subject: string;
  subSubject?: string;
  topic: string;
  questionType: string;
  questionEn: string;
  questionMr: string;
  optionsEn: string[];
  optionsMr: string[];
  correctOptionIndex: number;
  difficulty?: string;
  source?: string;
  sourceFile?: string;
  sourcePage?: string;
  verificationStatus?: string;
  explanationEn: string;
  explanationMr: string;
  groundedWithSearch?: boolean;
}

export interface BatchSubjectSlice {
  subjectMeta: SubjectWeightage;
  count: number;
}

/**
 * Splits allocated subjects into at most 50-question batches:
 * - 25 or 50 Qs -> 1 batch call (instead of 7 calls)
 * - 100 Qs -> 2 batch calls of ~50 Qs each
 * - 150 Qs -> 3 batch calls of ~50 Qs each
 */
export function buildBatchedSlices(
  subjects: SubjectWeightage[],
  counts: Record<string, number>,
  maxBatchSize = 50
): BatchSubjectSlice[][] {
  const items: BatchSubjectSlice[] = [];
  for (const subjectMeta of subjects) {
    let remaining = counts[subjectMeta.subject] || 0;
    while (remaining > 0) {
      const take = Math.min(maxBatchSize, remaining);
      items.push({ subjectMeta, count: take });
      remaining -= take;
    }
  }

  const batches: BatchSubjectSlice[][] = [];
  let currentBatch: BatchSubjectSlice[] = [];
  let currentSum = 0;

  for (const item of items) {
    if (currentSum + item.count <= maxBatchSize) {
      currentBatch.push(item);
      currentSum += item.count;
    } else {
      const spaceLeft = maxBatchSize - currentSum;
      if (spaceLeft > 0) {
        currentBatch.push({ subjectMeta: item.subjectMeta, count: spaceLeft });
        batches.push(currentBatch);
        currentBatch = [{ subjectMeta: item.subjectMeta, count: item.count - spaceLeft }];
        currentSum = item.count - spaceLeft;
      } else {
        if (currentBatch.length > 0) batches.push(currentBatch);
        currentBatch = [item];
        currentSum = item.count;
      }
    }
  }

  if (currentBatch.length > 0) {
    batches.push(currentBatch);
  }

  return batches;
}

async function generateMultiSubjectBatch(params: {
  apiKey?: string;
  trackId: ExamTrackId;
  testNumber: number;
  targetLanguage: 'mr' | 'en';
  slices: BatchSubjectSlice[];
  pyqFocusHints: string[];
  excludedQuestions: { subject: string; topic: string; stem: string }[];
  seed: number;
}): Promise<RawGeminiQuestion[]> {
  const {
    apiKey,
    trackId,
    testNumber,
    targetLanguage,
    slices,
    pyqFocusHints,
    excludedQuestions,
    seed,
  } = params;

  const track = EXAM_TRACKS[trackId];
  const tierInfo = getDifficultyTierInfo(testNumber);
  const totalInBatch = slices.reduce((sum, s) => sum + s.count, 0);
  const needsSearch = slices.some((s) => s.subjectMeta.useGoogleSearch);

  const archetypeRules = tierInfo.archetypeMix
    .map((key) => {
      const info = MPSC_QUESTION_ARCHETYPES[key];
      return `- ${key} (${info?.label ?? key}): ${info?.instruction ?? ''}`;
    })
    .join('\n');

  const pyqContext =
    pyqFocusHints.length > 0
      ? `\nUser PYQ Analysis Insights to incorporate:\n${pyqFocusHints
          .slice(0, 5)
          .map((h) => `- ${h}`)
          .join('\n')}`
      : '';

  const searchDirective = needsSearch
    ? `\nSEARCH GROUNDING MANDATE: For Current Affairs / Budgets / Schemes / Surveys / GRs, verify facts from the latest 12–15 months.`
    : '';

  const postContext = track.postLabel
    ? `\nTarget Post / Paper: ${track.postLabel} — ${track.paperLabel ?? track.title}`
    : '';

  const subjectDistributionText = slices
    .map(
      (s, i) =>
        `${i + 1}. "${s.subjectMeta.subject}" (${s.subjectMeta.marathiName}) — EXACTLY ${
          s.count
        } questions\n   Topics: ${s.subjectMeta.highYieldTopics.slice(0, 3).join(' | ')}\n   Traps: ${
          s.subjectMeta.commonMpscTraps.slice(0, 2).join(' | ')
        }`
    )
    .join('\n');

  const sliceSubjectsLower = new Set(slices.map((s) => s.subjectMeta.subject.toLowerCase()));
  const relevantExclusions = excludedQuestions
    .filter((ex) => sliceSubjectsLower.has(ex.subject.toLowerCase()))
    .slice(0, 25);

  const exclusionList =
    relevantExclusions.length > 0
      ? `\nSTRICT ANTI-CHEAT DO NOT REPEAT / EXCLUSION LIST (Another member already received these):\nGenerate completely fresh, distinct MPSC questions testing different sub-topics, dates, articles, and numericals than the excluded list below:\n${relevantExclusions
          .map((ex, idx) => `${idx + 1}. [${ex.subject} • ${ex.topic}] ${ex.stem.slice(0, 120)}`)
          .join('\n')}`
      : '';

  const syllabusReferenceContext = buildSyllabusContextPromptForTrack(
    slices.map((s) => s.subjectMeta.subject)
  );

  const syllabusNotesSection = syllabusReferenceContext
    ? `\nPRIMARY SYLLABUS REFERENCE FACTS & TOPIC WEIGHTAGE (Use these verified facts & exact Ref filenames/pages as primary source — paraphrase freshly, NEVER copy coaching sentences or historical papers):\n${syllabusReferenceContext.slice(0, 14000)}`
    : '';

  const styleRulesBlock = buildStyleGuidePromptBlock({
    subjects: slices.map((s) => s.subjectMeta.subject),
    targetLanguage,
  });
  const styleModelsBlock = formatStyleExamplesForPrompt({
    subjects: slices.map((s) => s.subjectMeta.subject),
    perSubject: 2,
    seed,
  });

  const languageMandate =
    targetLanguage === 'mr'
      ? `\nEXPLICIT TARGET LANGUAGE = "mr" (STRICT MARATHI MEDIUM — ZERO ENGLISH PROSE ALLOWED):
- The candidate is taking this exam in MARATHI.
- "questionMr", ALL 4 "optionsMr", and "explanationMr" MUST be written in crisp, idiomatic Marathi Devanagari script (>=75% Devanagari).
- ALL organism names (e.g. मोलुस्का, आर्थ्रोपोडा, जिवाणू, विषाणू, कवक), diseases (हिवताप, क्षयरोग, स्कर्व्ही), organs (यकृत, वृक्क, मेंदू, प्लीहा), and scientific processes (प्रकाशसंश्लेषण, श्वसन, परावर्तन, अपवर्तन) MUST be written in Marathi Devanagari! Do NOT put English translations in parentheses after Marathi words, and NEVER write English options like "Liver", "Brain", "Zinc", "Only A", "Both A and B".
- Allow ONLY unavoidable items in English: SI units (m/s, km/h, Hz, dB, cm, kg), chemical formulas/symbols (CO2, H2O, NaCl, pH, Zn, Fe), and abbreviations (DNA, RNA, ATP, RBC, WBC, RBI, GST, ISRO, GDP).`
      : `\nEXPLICIT TARGET LANGUAGE = "en" (ENGLISH MEDIUM):
- Primary candidate view is English ("questionEn", "optionsEn", "explanationEn") alongside full accurate Marathi translations ("questionMr", "optionsMr", "explanationMr").`;

  const mathInBatch = slices
    .filter((s) => /math|reason/i.test(s.subjectMeta.subject))
    .reduce((sum, s) => sum + s.count, 0);
  const nonMathInBatch = Math.max(0, totalInBatch - mathInBatch);
  const quotaAbcd = Math.max(1, Math.round(nonMathInBatch * 0.24));
  const quotaAb = Math.max(1, Math.round(nonMathInBatch * 0.14));
  const quotaMatch = Math.max(1, Math.round(nonMathInBatch * 0.11));
  const quotaNegativeOrPick = Math.max(1, Math.round(nonMathInBatch * 0.14));

  const prompt = `You are a senior official paper setter for ${track.title} (${track.marathiTitle}).${postContext}
TARGET CANDIDATE LANGUAGE: ${targetLanguage === 'mr' ? 'Marathi (मराठी)' : 'English'}
Generate a single consolidated batch of EXACTLY ${totalInBatch} BRAND-NEW, ORIGINAL, factually verified, bilingual (English + Marathi Devanagari) Practice MCQs following the exact subject distribution below:
${languageMandate}

${subjectDistributionText}
${syllabusNotesSection}
${styleRulesBlock}
${styleModelsBlock}

Sub-Subject & Blueprint Proportions (Follow closely whenever the subject appears in this batch):
- History (10 in full paper): ~50% Maharashtra + ~50% India (cover social reformers, 1857, peasant/labor movements, INC, Gandhian & revolutionary movements without repeating one topic).
- Geography (10 in full paper): ~60% Maharashtra + ~40% India (rivers, valleys, peaks/ghats, climate/monsoon, soils, crops, minerals, districts, census).
- Polity (15 in full paper): Constitution making/Preamble/Articles, FR/DPSP/Duties, President/Governor/Parliament/State Legislature, Judiciary, Bodies, Panchayati Raj 73rd/74th.
- Economics (15 in full paper): Higher weight on Public Finance/Tax/FRBM/GST/Finance Commissions (~30%) and Govt Schemes (~20%), plus Poverty/Indices, Banking/RBI, National Income, Agri/Industry/Population.
- General Science (15 in full paper): ~60% Biology (Zoology ~4, Botany ~3, Health & Human Anatomy/Nutrition/Diseases ~2), ~20% Chemistry (~3), ~20% Physics (~3).
- Math & Reasoning (20 in full paper): ~50% Arithmetic (Number system, %, Profit-Loss, Ratio, Age, Time-Work, Speed-Train, SI/CI, Mensuration) + ~50% Reasoning (Series, Coding, Blood Relations, Direction, Syllogism, Clock angle, Calendar, Counting figures). Every numerical MUST be uniquely solvable and show exact steps/equations in explanationEn/explanationMr.
- Current Affairs (15 in full paper): Last 12–18 months across Awards, Sports, Appointments, Obituaries, Schemes, Indices, Defence & Space.

Difficulty & EXACT Question-Type Quotas for THIS Batch (${totalInBatch} Qs):
- Difficulty Spread: ~30% "easy", ~50% "medium", ~20% "hard".
- HARD STYLE QUOTA (DO NOT collapse non-Math items into simple 1-liners): Among the ${nonMathInBatch} GS/Current Affairs items in this batch, produce AT LEAST:
  • ${quotaAbcd} "multi_statement_abcd" items with 4 Marathi statements formatted on newlines as "अ) ... \\n ब) ... \\n क) ... \\n ड) ..." and Marathi combination options ("फक्त अ, क", "फक्त ब, ड", "वरीलपैकी सर्व", etc.)
  • ${quotaAb} "multi_statement_ab" items with 2 Marathi statements ("अ) ... \\n ब) ...") and standard pair options ("फक्त अ", "फक्त ब", "अ व ब दोन्ही", "यापैकी नाही")
  • ${quotaMatch} "match_the_pairs" items with full List-I ("अ, ब, क, ड") & List-II ("i, ii, iii, iv") columns in BOTH stems and code options ("अ-iii, ब-i, क-iv, ड-ii")
  • ${quotaNegativeOrPick} negative-polarity / "statement_pick" items ("खालीलपैकी अयोग्य / अचूक नसणारे विधान निवडा.") with balanced 4 full-sentence options
  • Remaining GS items as crisp "direct_factual" / "fill_blank" / "chronological_order".
- Use Western ASCII numerals (0-9, e.g. 1857, 2025, कलम 112, 10%) inside stems/options rather than Devanagari digits.
${archetypeRules}
- Spread correctOptionIndex cleanly across 0, 1, 2, and 3 (do NOT bias toward 0 or 1).
${searchDirective}${pyqContext}${exclusionList}

Strict Anti-Copy, Source & Language Rules:
1. Return EXACTLY ${totalInBatch} original questions matching the per-subject counts above. NEVER copy or paraphrase close historical archive items, NEVER write "PYQ" in stems/sources, and avoid repeating the same sub-topic inside one batch.
2. Provide 4 DISTINCT options in "optionsEn" (clean English) and 4 DISTINCT matching options in "optionsMr" (mostly Marathi Devanagari ONLY — ZERO Latin character bleed inside Marathi words, ZERO Arabic/Urdu digits like '۱۲', ZERO Cyrillic chars, and NEVER leave English option sentences untranslated; only standard proper nouns/acronyms like RBI, GST, ISRO, FRBM, pH may remain in English).
3. Grounding & Honesty Rule: When drawing facts from the Primary Syllabus Reference Notes above, copy the exact filename into "sourceFile" and page/note into "sourcePage" and set "verificationStatus": "verified_syllabus". If a question relies on facts NOT present in those notes (e.g. an external recent event or fact), NEVER guess dates/committees/pages — set "sourceFile": "needs_verification", "sourcePage": "needs_verification", and "verificationStatus": "needs_verification".
5. Self-Contained Columns & Topic Rule: For EVERY "match_the_pairs" question, ALWAYS include the complete List-I (A, B, C, D) and List-II (1, 2, 3, 4) items with newlines inside BOTH "questionEn" AND "questionMr" — NEVER omit the pairs table. For statement/chronological questions, include all labeled items inside BOTH stems. For "topic", always output a real MPSC syllabus sub-topic name — NEVER put trap hints like "Swapping..." in "topic".`;

  const response = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: MCQ_BATCH_SCHEMA,
    jsonSchemaDescription:
      '{"questions":[{"subject":"string","topic":"string","questionType":"string","questionEn":"string","questionMr":"string","optionsEn":["string","string","string","string"],"optionsMr":["string","string","string","string"],"correctOptionIndex":0,"explanationEn":"string","explanationMr":"string","difficulty":"easy|medium|hard","source":"string","sourceFile":"string","sourcePage":"string","verificationStatus":"verified_syllabus|needs_verification"}]}',
    temperature: 0.75,
    seed,
    targetLanguage,
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned empty output for batched mock generation.');
  }

  const parsed = extractJsonFromText<{ questions?: RawGeminiQuestion[] }>(text);
  if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
    throw new Error('Gemini returned invalid questions array for batched mock generation.');
  }

  const searchSubjectSet = new Set(
    slices.filter((s) => s.subjectMeta.useGoogleSearch).map((s) => s.subjectMeta.subject)
  );
  const canonicalSubjectNames = slices.map((s) => s.subjectMeta.subject);

  return parsed.questions.slice(0, totalInBatch).map((q, idx) => {
    const matchedSubject =
      canonicalSubjectNames.find(
        (name) => name.toLowerCase() === (q.subject || '').trim().toLowerCase()
      ) ?? canonicalSubjectNames[idx % canonicalSubjectNames.length];

    return {
      ...q,
      subject: matchedSubject,
      groundedWithSearch: searchSubjectSet.has(matchedSubject),
    };
  });
}

function normalizeDifficultyBand(raw: string | undefined, testNumber: number): QuestionDifficulty {
  const lower = (raw || '').trim().toLowerCase();
  if (lower === 'easy' || lower === 'medium' || lower === 'hard') return lower;
  return testNumber <= 3 ? 'easy' : testNumber <= 6 ? 'medium' : 'hard';
}

const BLIND_SOLVE_BATCH_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    solutions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          solvedOptionIndex: {
            type: Type.INTEGER,
            description:
              '0-based index (0, 1, 2, or 3) solved independently from the stem and 4 options alone',
          },
          ambiguousOrMultiCorrect: {
            type: Type.BOOLEAN,
            description:
              'True ONLY if zero options are correct OR two or more options could plausibly be correct',
          },
        },
        required: ['id', 'solvedOptionIndex', 'ambiguousOrMultiCorrect'],
      },
    },
  },
  required: ['solutions'],
};

/**
 * Second independent Gemini verification pass: solves every question BLINDLY
 * (receiving ONLY question stem + 4 options — never correctOptionIndex or explanation).
 * Returns Map<questionId, { solvedOptionIndex, ambiguousOrMultiCorrect }>.
 */
export async function blindSolveBatchWithSecondAi(
  apiKey: string | undefined,
  inputs: BlindSolverInput[]
): Promise<Map<string, { solvedOptionIndex: number; ambiguousOrMultiCorrect: boolean }>> {
  const solvedMap = new Map<
    string,
    { solvedOptionIndex: number; ambiguousOrMultiCorrect: boolean }
  >();
  const CHUNK = 25;

  for (let start = 0; start < inputs.length; start += CHUNK) {
    const chunk = inputs.slice(start, start + CHUNK).map((item) => ({
      id: item.id,
      subject: item.subject,
      topic: item.topic,
      questionEn: item.questionEn,
      questionMr: item.questionMr,
      optionsEn: item.optionsEn,
      optionsMr: item.optionsMr,
    }));

    const prompt = `You are an independent MPSC subject-matter expert solving questions blind without seeing any answer key.
For EACH question below, carefully evaluate both English and Marathi text, calculate any Maths/Reasoning steps from scratch, check whether zero or 2+ options could plausibly be correct (set ambiguousOrMultiCorrect=true if so), and determine the single exact correct 0-based option index (0, 1, 2, or 3).

QUESTIONS (WITHOUT ANSWER KEYS):
${JSON.stringify(chunk)}`;

    const res = await callStructuredJsonAcrossProviders({
      explicitApiKey: apiKey,
      prompt,
      geminiSchema: BLIND_SOLVE_BATCH_SCHEMA,
      jsonSchemaDescription:
        '{"solutions":[{"id":"string","solvedOptionIndex":0,"ambiguousOrMultiCorrect":false,"briefReason":"string"}]}',
      temperature: 0.05,
    });

    if (res.text) {
      const parsed = extractJsonFromText<{
        solutions?: {
          id: string;
          solvedOptionIndex: number;
          ambiguousOrMultiCorrect?: boolean;
        }[];
      }>(res.text);
      for (const s of parsed.solutions || []) {
        if (s && s.id && Number.isInteger(s.solvedOptionIndex)) {
          solvedMap.set(s.id, {
            solvedOptionIndex: s.solvedOptionIndex,
            ambiguousOrMultiCorrect: Boolean(s.ambiguousOrMultiCorrect),
          });
        }
      }
    }
  }

  return solvedMap;
}

function mapRawToValidatableMcq(
  q: RawGeminiQuestion,
  id: string,
  idx: number,
  fallbackDifficulty: QuestionDifficulty,
  defaultSource: string
): ValidatableMcq {
  const safeCorrect =
    q.correctOptionIndex >= 0 && q.correctOptionIndex <= 3
      ? (q.correctOptionIndex as 0 | 1 | 2 | 3)
      : 0;
  const enOpts = (q.optionsEn || []).slice(0, 4);
  const mrOpts = (q.optionsMr || []).slice(0, 4);
  while (enOpts.length < 4) enOpts.push('');
  while (mrOpts.length < 4) mrOpts.push('');

  const rawSourceFile = (q.sourceFile || '').trim();
  const rawSourcePage = (q.sourcePage || '').trim();
  const isExternalNeedsVerify =
    (q.verificationStatus || '').trim().toLowerCase() === 'needs_verification' ||
    !rawSourceFile ||
    /needs_verification|external/i.test(rawSourceFile);

  return {
    id,
    questionNumber: idx + 1,
    subject: q.subject,
    subSubject: q.subSubject?.trim() || undefined,
    topic: (q.topic || q.subject).trim(),
    questionType: normalizeQuestionType(q.questionType),
    question: {
      en: (q.questionEn || '').trim(),
      mr: (q.questionMr || '').trim(),
    },
    options: {
      en: [enOpts[0].trim(), enOpts[1].trim(), enOpts[2].trim(), enOpts[3].trim()],
      mr: [mrOpts[0].trim(), mrOpts[1].trim(), mrOpts[2].trim(), mrOpts[3].trim()],
    },
    correctOptionIndex: safeCorrect,
    explanation: {
      en: (q.explanationEn || '').trim(),
      mr: (q.explanationMr || '').trim(),
    },
    difficulty: (['easy', 'medium', 'hard'].includes((q.difficulty || '').toLowerCase())
      ? (q.difficulty || '').toLowerCase()
      : fallbackDifficulty) as QuestionDifficulty,
    source: (q.source || defaultSource).trim(),
    sourceFile: rawSourceFile || 'needs_verification',
    sourcePage: rawSourcePage || 'needs_verification',
    verificationStatus: isExternalNeedsVerify ? 'needs_verification' : 'verified_syllabus',
    groundedWithSearch: Boolean(q.groundedWithSearch),
  };
}

const MARATHI_REWRITE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    rewrites: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          questionMr: { type: Type.STRING },
          optionsMr: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          explanationMr: { type: Type.STRING },
        },
        required: ['id', 'questionMr', 'optionsMr', 'explanationMr'],
      },
    },
  },
  required: ['rewrites'],
};

function isMarathiLanguageFailureReason(reason: string): boolean {
  return /devanagari|marathi|latin token bleed/i.test(reason);
}

/**
 * Single-pass Marathi regeneration helper: when Marathi candidates fail the
 * Devanagari majority check, asks a single repair call to translate/rewrite ONLY
 * the Marathi stem, 4 options, and explanation into clean Marathi Devanagari.
 * Re-checks via `validateAndVerifyQuestionsWithSecondAi`; items still failing are discarded.
 */
export async function retryMarathiValidationOnce(params: {
  failedCandidates: ValidatableMcq[];
  rewriteBatchFn: (
    items: ValidatableMcq[]
  ) => Promise<
    Map<string, { questionMr: string; optionsMr: string[]; explanationMr: string }>
  >;
  excludedStemSet: Set<string>;
  solvedMap?: Map<string, { solvedOptionIndex: number; ambiguousOrMultiCorrect: boolean }>;
  requireSecondAi?: boolean;
}): Promise<{ recovered: ValidatableMcq[]; stillDiscarded: { id: string; stem: string; reason: string }[] }> {
  const { failedCandidates, rewriteBatchFn, excludedStemSet, solvedMap, requireSecondAi = false } =
    params;
  if (failedCandidates.length === 0) {
    return { recovered: [], stillDiscarded: [] };
  }

  let rewrites: Map<
    string,
    { questionMr: string; optionsMr: string[]; explanationMr: string }
  >;
  try {
    rewrites = await rewriteBatchFn(failedCandidates);
  } catch (err) {
    console.warn('[MarathiRegen] Single-retry rewrite failed:', err);
    return {
      recovered: [],
      stillDiscarded: failedCandidates.map((c) => ({
        id: c.id,
        stem: c.question.en.slice(0, 80),
        reason: 'Marathi Devanagari regeneration failed.',
      })),
    };
  }

  const repairedCandidates: ValidatableMcq[] = failedCandidates.map((orig) => {
    const rw = rewrites.get(orig.id);
    if (!rw) return orig;
    const opts = (rw.optionsMr || []).slice(0, 4);
    while (opts.length < 4) opts.push(orig.options.mr[opts.length] || '');
    return {
      ...orig,
      question: {
        ...orig.question,
        mr: (rw.questionMr || '').trim(),
      },
      options: {
        ...orig.options,
        mr: [opts[0].trim(), opts[1].trim(), opts[2].trim(), opts[3].trim()],
      },
      explanation: {
        ...orig.explanation,
        mr: (rw.explanationMr || '').trim(),
      },
    };
  });

  const { approved, discarded } = await validateAndVerifyQuestionsWithSecondAi({
    candidates: repairedCandidates,
    excludedStems: excludedStemSet,
    blindSolverFn:
      solvedMap && solvedMap.size > 0
        ? async (input) => {
            const entry = solvedMap.get(input.id);
            if (!entry) {
              return { solvedIndex: -1, ambiguousOrMultiCorrect: true };
            }
            return {
              solvedIndex: entry.solvedOptionIndex,
              ambiguousOrMultiCorrect: entry.ambiguousOrMultiCorrect,
            };
          }
        : undefined,
    requireSecondAi,
    rejectPyqCopies: true,
    targetLanguage: 'mr',
  });

  return { recovered: approved, stillDiscarded: discarded };
}

async function rewriteCandidatesToMarathiWithGemini(
  apiKey: string | undefined,
  items: ValidatableMcq[]
): Promise<Map<string, { questionMr: string; optionsMr: string[]; explanationMr: string }>> {
  const out = new Map<
    string,
    { questionMr: string; optionsMr: string[]; explanationMr: string }
  >();
  if (items.length === 0) return out;

  const payload = items.map((q) => ({
    id: q.id,
    subject: q.subject,
    questionEn: q.question.en,
    optionsEn: q.options.en,
    explanationEn: q.explanation.en,
  }));

  const prompt = `Translate and rewrite the Marathi fields ("questionMr", all 4 "optionsMr", "explanationMr") for each MPSC MCQ below into natural, idiomatic Marathi Devanagari script.
Rules:
- Question, all 4 options, and explanation MUST be predominantly Devanagari Marathi script.
- Only well-known acronyms/proper nouns/numerals/units (e.g. RBI, GST, ISRO, NASA, pH, GDP, km/h) may stay in English.
- Zero mixed Latin characters inside Devanagari words and zero Arabic digits.
- Preserve exact meaning and 1-to-1 order of the 4 options.

ITEMS:
${JSON.stringify(payload)}`;

  const res = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: MARATHI_REWRITE_SCHEMA,
    jsonSchemaDescription:
      '{"rewrites":[{"id":"string","questionMr":"string","optionsMr":["string","string","string","string"],"explanationMr":"string"}]}',
    temperature: 0.2,
    targetLanguage: 'mr',
  });

  if (res.text) {
    const parsed = extractJsonFromText<{
      rewrites?: {
        id: string;
        questionMr: string;
        optionsMr: string[];
        explanationMr: string;
      }[];
    }>(res.text);
    for (const r of parsed.rewrites || []) {
      if (r && r.id) {
        out.set(r.id, {
          questionMr: r.questionMr || '',
          optionsMr: Array.isArray(r.optionsMr) ? r.optionsMr : [],
          explanationMr: r.explanationMr || '',
        });
      }
    }
  }
  return out;
}

async function runBlindSolveAndValidateBatch(params: {
  apiKey?: string;
  candidates: ValidatableMcq[];
  excludedStemSet: Set<string>;
  targetLanguage?: 'en' | 'mr';
  requireSecondAi?: boolean;
}): Promise<{ approved: ValidatableMcq[]; discarded: { id: string; stem: string; reason: string }[] }> {
  const {
    apiKey,
    candidates,
    excludedStemSet,
    targetLanguage = 'mr',
    requireSecondAi = false,
  } = params;
  if (candidates.length === 0) return { approved: [], discarded: [] };

  let solvedMap = new Map<
    string,
    { solvedOptionIndex: number; ambiguousOrMultiCorrect: boolean }
  >();
  try {
    solvedMap = await blindSolveBatchWithSecondAi(
      apiKey,
      candidates.map((m) => ({
        id: m.id,
        subject: m.subject,
        topic: m.topic,
        questionEn: m.question.en,
        questionMr: m.question.mr,
        optionsEn: m.options.en,
        optionsMr: m.options.mr,
      }))
    );
  } catch (err) {
    console.warn('[2nd-AI Blind Solver] Skipping batch solver due to transient error:', err);
    if (requireSecondAi) throw err;
  }

  const firstPass = await validateAndVerifyQuestionsWithSecondAi({
    candidates,
    excludedStems: excludedStemSet,
    blindSolverFn:
      solvedMap.size > 0
        ? async (input) => {
            const entry = solvedMap.get(input.id);
            if (!entry) {
              return { solvedIndex: input ? -1 : -1, ambiguousOrMultiCorrect: true };
            }
            return {
              solvedIndex: entry.solvedOptionIndex,
              ambiguousOrMultiCorrect: entry.ambiguousOrMultiCorrect,
            };
          }
        : undefined,
    requireSecondAi,
    rejectPyqCopies: true,
    targetLanguage,
  });

  if (targetLanguage !== 'mr') {
    return firstPass;
  }

  // Regenerate ONCE any item discarded purely or partly for failing Devanagari Marathi check
  const marathiFailIds = new Set(
    firstPass.discarded
      .filter((d) => isMarathiLanguageFailureReason(d.reason))
      .map((d) => d.id)
  );
  if (marathiFailIds.size === 0) {
    return firstPass;
  }

  const failedItems = candidates.filter((c) => marathiFailIds.has(c.id));
  const { recovered, stillDiscarded } = await retryMarathiValidationOnce({
    failedCandidates: failedItems,
    rewriteBatchFn: (items) => rewriteCandidatesToMarathiWithGemini(apiKey, items),
    excludedStemSet,
    solvedMap,
    requireSecondAi,
  });

  const nonMarathiDiscarded = firstPass.discarded.filter((d) => !marathiFailIds.has(d.id));
  return {
    approved: [...firstPass.approved, ...recovered],
    discarded: [...nonMarathiDiscarded, ...stillDiscarded],
  };
}

/**
 * Batched Mock Test Generation with PYQ anti-copy + language/math checks +
 * 2nd-AI blind verification + targeted refill loop + DB persistence
 */
export async function generateMockTestWithGemini(params: {
  apiKey?: string;
  trackId: ExamTrackId;
  testNumber: number;
  questionCount: number;
  targetLanguage?: 'en' | 'mr';
  pyqFocusHints?: string[];
  excludedQuestions?: { subject: string; topic: string; stem: string }[];
  seed?: number;
}): Promise<McqQuestion[]> {
  const {
    apiKey,
    trackId,
    testNumber,
    questionCount,
    targetLanguage = 'mr',
    pyqFocusHints = [],
    excludedQuestions = [],
    seed = Math.floor(Date.now() % 2147483647),
  } = params;

  const track = EXAM_TRACKS[trackId];
  const counts = allocateSubjectCounts(trackId, questionCount);
  const batches = buildBatchedSlices(track.subjects, counts, 35);
  const defaultDiff = normalizeDifficultyBand(undefined, testNumber);
  const excludedStemSet = new Set(excludedQuestions.map((e) => normalizeStemKey(e.stem)));
  const runningExclusions = [...excludedQuestions];

  const approvedBySubject = new Map<string, ValidatableMcq[]>();
  for (const s of track.subjects) {
    approvedBySubject.set(s.subject, []);
  }

  const processBatch = async (
    slices: BatchSubjectSlice[],
    batchTag: string,
    batchSeed: number
  ) => {
    const rawList = await generateMultiSubjectBatch({
      apiKey,
      trackId,
      testNumber,
      targetLanguage,
      slices,
      pyqFocusHints,
      excludedQuestions: runningExclusions,
      seed: batchSeed,
    });

    const mapped = rawList.map((q, index) =>
      mapRawToValidatableMcq(
        q,
        `${trackId}-t${testNumber}-${batchTag}-q${index + 1}`,
        index,
        defaultDiff,
        `${track.title} Syllabus Blueprint`
      )
    );

    const { approved, discarded } = await runBlindSolveAndValidateBatch({
      apiKey,
      candidates: mapped,
      excludedStemSet,
      targetLanguage,
    });

    if (discarded.length > 0) {
      console.warn(
        `[QuestionValidator] (${batchTag}) Discarded ${discarded.length}/${mapped.length}:`,
        discarded.slice(0, 5).map((d) => `${d.id}: ${d.reason}`).join(' | ')
      );
    }

    for (const item of approved) {
      const targetCap = counts[item.subject] ?? 0;
      const bucket = approvedBySubject.get(item.subject) ?? [];
      if (bucket.length < targetCap) {
        bucket.push(item);
        approvedBySubject.set(item.subject, bucket);
        const key = normalizeStemKey(item.question.en || item.question.mr);
        if (key) excludedStemSet.add(key);
        runningExclusions.push({
          subject: item.subject,
          topic: item.topic,
          stem: item.question.en,
        });
      }
    }
    for (const disc of discarded) {
      const key = normalizeStemKey(disc.stem);
      if (key) excludedStemSet.add(key);
    }
  };

  const generationStartedAt = Date.now();
  const refillDeadlineMs = generationStartedAt + 155_000;

  // Pass 1: Initial batched generation
  for (let bIdx = 0; bIdx < batches.length; bIdx++) {
    const batchSeed = Math.abs((seed + bIdx * 313) % 2147483647) || 1;
    await processBatch(batches[bIdx], `p1b${bIdx + 1}`, batchSeed);
  }

  // Pass 2, 3 & 4: Automatic targeted regeneration for any subject slices left short after rejection
  for (let retryRound = 1; retryRound <= 3; retryRound++) {
    if (Date.now() >= refillDeadlineMs) {
      console.info(
        `[QuestionGenerator] Refill time budget reached after ${Math.round(
          (Date.now() - generationStartedAt) / 1000
        )}s; filling remaining slots cleanly.`
      );
      break;
    }
    const missingCounts: Record<string, number> = {};
    let totalMissing = 0;
    for (const subj of track.subjects) {
      const targetCap = counts[subj.subject] || 0;
      const currentLen = (approvedBySubject.get(subj.subject) ?? []).length;
      if (currentLen < targetCap) {
        const deficit = targetCap - currentLen;
        missingCounts[subj.subject] = deficit;
        totalMissing += deficit;
      }
    }
    if (totalMissing === 0) break;

    console.info(
      `[QuestionGenerator] Refill pass #${retryRound}: regenerating ${totalMissing} rejected/short slots...`
    );
    const refillBatches = buildBatchedSlices(track.subjects, missingCounts, 35);
    for (let rIdx = 0; rIdx < refillBatches.length; rIdx++) {
      const retrySeed = Math.abs((seed + retryRound * 997 + rIdx * 401) % 2147483647) || 1;
      try {
        await processBatch(refillBatches[rIdx], `r${retryRound}b${rIdx + 1}`, retrySeed);
      } catch (retryErr) {
        console.warn(`[QuestionGenerator] Non-fatal refill batch warning:`, retryErr);
      }
    }
  }

  // Emergency per-slot fill from original syllabus-grounded bank if Gemini rejected > retry budget
  const finalMissingCounts: Record<string, number> = {};
  let finalMissingTotal = 0;
  for (const subj of track.subjects) {
    const targetCap = counts[subj.subject] || 0;
    const currentLen = (approvedBySubject.get(subj.subject) ?? []).length;
    if (currentLen < targetCap) {
      finalMissingCounts[subj.subject] = targetCap - currentLen;
      finalMissingTotal += targetCap - currentLen;
    }
  }

  const allApproved: ValidatableMcq[] = [];
  for (const subj of track.subjects) {
    allApproved.push(...(approvedBySubject.get(subj.subject) ?? []));
  }

  if (allApproved.length > 0) {
    await saveApprovedQuestionsToBank({
      questions: allApproved,
      trackId,
      language: targetLanguage,
    }).catch((err) => console.warn('[QuestionBank] Non-fatal save warning:', err));
  }

  const fallbackFillers: McqQuestion[] =
    finalMissingTotal > 0
      ? buildFallbackQuestionsFromCounts(trackId, testNumber, finalMissingCounts, {
          excludedStems: excludedStemSet,
          seed: seed + 777,
          language: targetLanguage,
          excludePredicate: (q) => checkPyqSimilarity(q).isTooSimilar,
        })
      : [];

  const assembled = [...allApproved, ...fallbackFillers].slice(0, questionCount);
  return randomizeQuestionsAndOptions(assembled, seed, {
    subjectOrder: track.subjects.map((s) => s.subject),
    balanceAnswerKey: true,
  });
}

/**
 * Generates topic-targeted MCQs grounded strictly in user-provided reference material (or MPSC syllabus),
 * validates structure + natural Marathi, verifies with a blind 2nd AI call (discarding mismatches),
 * and persists approved questions to question_bank for reuse.
 */
export async function generateCustomTopicQuestionsWithGemini(params: {
  apiKey?: string;
  trackId: ExamTrackId;
  subject: string;
  topic: string;
  topics?: string[];
  difficulty: QuestionDifficulty | 'mixed';
  language: 'mr' | 'en';
  count: number;
  referenceTitle?: string;
  referenceContent?: string;
  excludedStems?: Set<string>;
  seed?: number;
}): Promise<{ approved: ValidatableMcq[]; discardedCount: number }> {
  const {
    apiKey,
    trackId,
    subject,
    topic,
    topics,
    difficulty,
    language,
    count,
    referenceTitle,
    referenceContent,
    excludedStems = new Set<string>(),
    seed = Math.floor(Date.now() % 2147483647),
  } = params;

  const track = EXAM_TRACKS[trackId];
  const hasReference = Boolean(referenceContent && referenceContent.trim().length >= 30);
  const syllabusContext = buildSyllabusContextPromptForTrack([subject]);
  const groundedSourceLabel = hasReference
    ? `Reference: ${(referenceTitle || 'User Study Notes').trim()}`
    : `${track.title} Official Syllabus (${subject})`;

  const refBlock = hasReference
    ? `\nMANDATORY FACTUAL REFERENCE MATERIAL ("${referenceTitle || 'Provided Notes'}"):\n"""\n${referenceContent!.trim().slice(0, 16000)}\n"""\nSTRICT GROUNDING RULE: Base factual questions ONLY on the reference material above. Set "source" to "${groundedSourceLabel}" and verificationStatus to "verified_syllabus". Never invent statistics, dates, or external citations.`
    : `\nPRIMARY SYLLABUS FACTS FROM /syllabus NOTES & STRATEGY:\n"""\n${syllabusContext.slice(0, 9000)}\n"""\nGROUNDING & ACCURACY RULE: Generate ORIGINAL MPSC Combine Group B & C questions from the syllabus notes above (do NOT copy PYQ wording or label anything as PYQ). If a factual claim is NOT explicitly verified in the syllabus notes above, set verificationStatus to "needs_verification" instead of guessing dates/articles/committees.`;

  const selectedTopicsLabel =
    topics && topics.length > 0 ? topics.join(', ') : topic;
  const difficultyInstruction =
    difficulty === 'mixed'
      ? 'Spread difficulty like a real MPSC exam: ~30% easy, ~50% medium, ~20% hard.'
      : `Match overall "${difficulty}" difficulty cleanly while keeping MPSC Combine Prelims depth.`;

  // Request slight buffer (+2) so even if 2nd-AI solver discards a question, we meet count cleanly
  const requestCount = Math.min(25, count + (count >= 5 ? 2 : 1));
  const sampleAvoidStems = Array.from(excludedStems)
    .map((s) => String(s).trim())
    .filter((s) => s.length >= 12)
    .slice(0, 15);
  const avoidBlock =
    sampleAvoidStems.length > 0
      ? `\nDO NOT REPEAT OR PARAPHRASE ANY OF THESE PREVIOUSLY SEEN QUESTIONS/FACTS:\n${sampleAvoidStems
          .map((s, idx) => `  ${idx + 1}. ${s.slice(0, 140)}`)
          .join('\n')}\nPick completely distinct facts, angles, and scenarios within the target syllabus.`
      : '';

  const styleRulesBlock = buildStyleGuidePromptBlock({
    subjects: [subject],
    targetLanguage: language,
    requestedDifficulty: difficulty,
  });
  const styleModelsBlock = formatStyleExamplesForPrompt({
    subjects: [subject],
    topics: topics && topics.length > 0 ? topics : [topic],
    perSubject: 4,
    seed,
  });

  const prompt = `You are a senior paper setter for ${track.title} (${track.marathiTitle}).
Generate ${requestCount} ORIGINAL, high-yield bilingual (English + Marathi Devanagari) MCQs for Subject-wise MPSC Prelims Practice:
- Subject: "${subject}"
- Focus Topic(s): "${selectedTopicsLabel}"
- Difficulty Mix: ${difficultyInstruction}
- Primary Candidate Language Focus: ${
    language === 'mr'
      ? 'Marathi ONLY (questionMr, ALL 4 optionsMr, and explanationMr MUST be written in pure Marathi Devanagari script. Organism names, diseases, organs, and scientific processes MUST be in Marathi — NO English parenthetical translations; ONLY unavoidable SI units, chemical formulas like CO2/H2O/NaCl, and abbreviations like DNA, RNA, pH, ATP, RBI, GST may stay in English!)'
      : 'English primary ("questionEn", "optionsEn", "explanationEn") + Marathi translations'
  }
- Blueprint Archetypes to mix across the batch matching the MPSC style guide proportions below.
${refBlock}
${styleRulesBlock}
${styleModelsBlock}${avoidBlock}

Strict Output Rules:
1. Return ${requestCount} unique NEW MCQs (NO "PYQ" tags, NO verbatim copies of past papers) with subject = "${subject}", topic set to the exact matched sub-topic name, source = "${groundedSourceLabel}".
2. Include "sourceFile" and "sourcePage" citing the matched syllabus ref when grounded, plus verificationStatus ("verified_syllabus" or "needs_verification").
3. Every MCQ MUST have exactly 4 DISTINCT non-empty options in BOTH "optionsEn" and "optionsMr", and a SINGLE valid correctOptionIndex (0, 1, 2, or 3), balanced across A-D.
4. Maths & Reasoning problems MUST have an exact mathematically verified answer with step-by-step calculation in the explanation.
5. Marathi text ("questionMr", "optionsMr", "explanationMr") must be natural, idiomatic MPSC-grade Marathi Devanagari (ZERO Latin bleed inside Marathi words, ZERO Arabic/Cyrillic chars).
6. Every "match_the_pairs" or statement-based MCQ MUST embed all List-I (A..D) / List-II (1..4) items or numbered statements inside BOTH "questionEn" and "questionMr". Never output a bare "Match the following:" prompt without the two lists, and never put trap descriptions (like "Swapping...") in "topic".`;

  const res = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: MCQ_BATCH_SCHEMA,
    jsonSchemaDescription:
      '{"questions":[{"subject":"string","topic":"string","questionType":"string","questionEn":"string","questionMr":"string","optionsEn":["string","string","string","string"],"optionsMr":["string","string","string","string"],"correctOptionIndex":0,"explanationEn":"string","explanationMr":"string","difficulty":"easy|medium|hard","source":"string","sourceFile":"string","sourcePage":"string","verificationStatus":"verified_syllabus|needs_verification"}]}',
    temperature: hasReference ? 0.35 : 0.65,
    seed,
    targetLanguage: language,
  });

  if (!res.text) {
    throw new Error('Gemini returned empty output for custom question generation.');
  }

  const parsed = extractJsonFromText<{ questions?: RawGeminiQuestion[] }>(res.text);
  const rawList = Array.isArray(parsed.questions) ? parsed.questions : [];
  if (rawList.length === 0) {
    throw new Error('Gemini returned 0 custom questions.');
  }

  const defaultDiff: QuestionDifficulty = difficulty === 'mixed' ? 'medium' : difficulty;
  const candidates = rawList.map((q, idx) =>
    mapRawToValidatableMcq(
      {
        ...q,
        subject,
        topic: q.topic || selectedTopicsLabel || subject,
        difficulty:
          difficulty === 'mixed' && (q.difficulty === 'easy' || q.difficulty === 'medium' || q.difficulty === 'hard')
            ? q.difficulty
            : defaultDiff,
        source: groundedSourceLabel,
        sourceFile: hasReference ? (referenceTitle || 'User Study Notes') : q.sourceFile,
        sourcePage: hasReference ? 'Uploaded Reference' : q.sourcePage,
        verificationStatus: hasReference ? 'verified_syllabus' : q.verificationStatus,
      },
      `custom-${seed}-${idx + 1}`,
      idx,
      defaultDiff,
      groundedSourceLabel
    )
  );

  const { approved, discarded } = await runBlindSolveAndValidateBatch({
    apiKey,
    candidates,
    excludedStemSet: excludedStems,
    targetLanguage: language,
    requireSecondAi: true,
  });

  return {
    approved: approved.slice(0, count),
    discardedCount: discarded.length,
  };
}

const MAINS_EVALUATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.NUMBER,
      description: 'Awarded score out of maxMarks (can use .5 increments)',
    },
    maxMarks: {
      type: Type.INTEGER,
      description: 'Maximum marks for the question (10 or 15)',
    },
    gradeLabel: {
      type: Type.STRING,
      description: 'One of: Topper-Grade, Strong, Average, Needs Structure',
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '2-4 specific strengths observed in the candidate answer',
    },
    missingArticlesKeywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'Constitutional Articles, Acts, Committees, SC Judgments, Data, or Keywords missing from the answer',
    },
    improvementSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Actionable structural and content improvements',
    },
    modelTopperAnswerEn: {
      type: Type.STRING,
      description:
        'Well-structured MPSC Mains Model Topper Answer in English with Intro, Body subheadings, and Conclusion',
    },
    modelTopperAnswerMr: {
      type: Type.STRING,
      description:
        'Well-structured MPSC Mains Model Topper Answer in Marathi (Anek Devanagari) with Intro, Body subheadings, and Conclusion',
    },
  },
  required: [
    'score',
    'maxMarks',
    'gradeLabel',
    'strengths',
    'missingArticlesKeywords',
    'improvementSuggestions',
    'modelTopperAnswerEn',
    'modelTopperAnswerMr',
  ],
};

export async function evaluateMainsAnswerWithGemini(params: {
  apiKey?: string;
  paper: DescriptivePaperId;
  questionText: string;
  answerText: string;
  maxMarks: number;
}): Promise<MainsEvaluationResult> {
  const { apiKey, paper, questionText, answerText, maxMarks } = params;

  const paperMeta =
    RAJYA_SEVA_MAINS_DESCRIPTIVE.papers.find((p) => p.id === paper) ??
    RAJYA_SEVA_MAINS_DESCRIPTIVE.papers[0];

  const prompt = `You are a senior MPSC Rajya Seva Mains (Descriptive Pattern) Examiner evaluating a candidate's written answer.
Paper: ${paperMeta.title} (${paperMeta.marathiTitle})
Rubric Criteria:
${paperMeta.rubricCriteria.map((c) => `- ${c}`).join('\n')}

Question (Max Marks: ${maxMarks}):
${questionText}

Candidate Answer:
${answerText}

Evaluate strictly like an MPSC/UPSC Mains examiner:
1. Score realistically out of ${maxMarks} (typical good answers get 50%-70%, topper-grade 70%+).
2. Identify concrete strengths.
3. List exact missing Constitutional Articles, Statutes, Committee names, Supreme Court judgments, Economic Survey statistics, or Maharashtra-specific keywords.
4. Provide actionable suggestions for Intro/Body/Conclusion and directive adherence.
5. Write a crisp, high-scoring Model Topper Answer in BOTH English ("modelTopperAnswerEn") and Marathi Devanagari ("modelTopperAnswerMr").`;

  const response = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: MAINS_EVALUATION_SCHEMA,
    jsonSchemaDescription:
      '{"score":0,"maxMarks":10,"gradeLabel":"Strong","strengths":["string"],"missingArticlesKeywords":["string"],"improvementSuggestions":["string"],"modelTopperAnswerEn":"string","modelTopperAnswerMr":"string"}',
    temperature: 0.3,
  });

  if (!response.text) {
    throw new Error('Gemini returned empty Mains evaluation.');
  }

  const parsed = extractJsonFromText<{
    score: number;
    maxMarks: number;
    gradeLabel: string;
    strengths: string[];
    missingArticlesKeywords: string[];
    improvementSuggestions: string[];
    modelTopperAnswerEn: string;
    modelTopperAnswerMr: string;
  }>(response.text);

  const clampedScore = Math.max(0, Math.min(maxMarks, Math.round(parsed.score * 2) / 2));

  return {
    score: clampedScore,
    maxMarks,
    gradeLabel: parsed.gradeLabel || 'Evaluated',
    strengths: parsed.strengths || [],
    missingArticlesKeywords: parsed.missingArticlesKeywords || [],
    improvementSuggestions: parsed.improvementSuggestions || [],
    modelTopperAnswer: {
      en: parsed.modelTopperAnswerEn,
      mr: parsed.modelTopperAnswerMr,
    },
  };
}

const PYQ_ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: 'Concise strategic summary of the analyzed PYQ paper or notes',
    },
    highFrequencyTopics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          topic: { type: Type.STRING },
          frequencyScore: {
            type: Type.INTEGER,
            description: 'Relative importance score from 1 to 100',
          },
          priorityLevel: {
            type: Type.STRING,
            description: 'High, Medium, or Emerging',
          },
          sampleQuestionPattern: { type: Type.STRING },
          studyTip: { type: Type.STRING },
        },
        required: [
          'subject',
          'topic',
          'frequencyScore',
          'priorityLevel',
          'sampleQuestionPattern',
          'studyTip',
        ],
      },
    },
    subjectDistribution: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          estimatedPercent: { type: Type.NUMBER },
        },
        required: ['subject', 'estimatedPercent'],
      },
    },
    keyTrapsToWatch: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'summary',
    'highFrequencyTopics',
    'subjectDistribution',
    'keyTrapsToWatch',
  ],
};

export interface PyqAnalysisResult {
  summary: string;
  highFrequencyTopics: {
    subject: string;
    topic: string;
    frequencyScore: number;
    priorityLevel: string;
    sampleQuestionPattern: string;
    studyTip: string;
  }[];
  subjectDistribution: {
    subject: string;
    estimatedPercent: number;
  }[];
  keyTrapsToWatch: string[];
}

export async function analyzePyqWithGemini(params: {
  apiKey?: string;
  trackId: ExamTrackId;
  textContent?: string;
  pdfBuffer?: Buffer;
}): Promise<PyqAnalysisResult> {
  const { apiKey, trackId, textContent, pdfBuffer } = params;
  const track = EXAM_TRACKS[trackId];

  const instruction = `Analyze the provided Maharashtra Exam Past Year Question Paper (PYQ) content for ${track.title}.
Identify the highest-frequency topics, subject-wise distribution, recurring question patterns (e.g., statement traps, pair matching, Maharashtra-specific focus), and actionable study recommendations.`;

  let rawText: string | undefined;
  if (pdfBuffer) {
    try {
      const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
        return ai.models.generateContent({
          model,
          contents: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: pdfBuffer.toString('base64'),
              },
            },
            instruction,
          ],
          config: {
            responseMimeType: 'application/json',
            responseJsonSchema: PYQ_ANALYSIS_SCHEMA,
            temperature: 0.3,
          },
        });
      });
      rawText = response.text;
    } catch (pdfErr) {
      if (!textContent?.trim()) throw pdfErr;
      const fallbackRes = await callStructuredJsonAcrossProviders({
        explicitApiKey: apiKey,
        prompt: `${instruction}\n\nPYQ Content:\n${textContent}`,
        geminiSchema: PYQ_ANALYSIS_SCHEMA,
        jsonSchemaDescription:
          '{"summary":"string","highFrequencyTopics":[{"subject":"string","topic":"string","frequencyScore":80,"priorityLevel":"High","sampleQuestionPattern":"string","studyTip":"string"}],"subjectDistribution":[{"subject":"string","estimatedPercent":15}],"keyTrapsToWatch":["string"]}',
        temperature: 0.3,
      });
      rawText = fallbackRes.text;
    }
  } else {
    const res = await callStructuredJsonAcrossProviders({
      explicitApiKey: apiKey,
      prompt: `${instruction}\n\nPYQ Content:\n${textContent || ''}`,
      geminiSchema: PYQ_ANALYSIS_SCHEMA,
      jsonSchemaDescription:
        '{"summary":"string","highFrequencyTopics":[{"subject":"string","topic":"string","frequencyScore":80,"priorityLevel":"High","sampleQuestionPattern":"string","studyTip":"string"}],"subjectDistribution":[{"subject":"string","estimatedPercent":15}],"keyTrapsToWatch":["string"]}',
      temperature: 0.3,
    });
    rawText = res.text;
  }

  if (!rawText) {
    throw new Error('AI returned an empty PYQ analysis.');
  }

  return extractJsonFromText<PyqAnalysisResult>(rawText);
}

const TRICK_CARD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    subjectId: {
      type: Type.STRING,
      description:
        'One of: maths_reasoning, marathi_grammar, english_grammar, geography, history, polity, economics, science',
    },
    titleEn: { type: Type.STRING },
    titleMr: { type: Type.STRING },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    trickEn: { type: Type.STRING },
    trickMr: { type: Type.STRING },
    exampleEn: { type: Type.STRING },
    exampleMr: { type: Type.STRING },
    howMpscAsksEn: { type: Type.STRING },
    howMpscAsksMr: { type: Type.STRING },
    trapAlertEn: { type: Type.STRING },
    trapAlertMr: { type: Type.STRING },
  },
  required: [
    'subjectId',
    'titleEn',
    'titleMr',
    'tags',
    'trickEn',
    'trickMr',
    'exampleEn',
    'exampleMr',
    'howMpscAsksEn',
    'howMpscAsksMr',
    'trapAlertEn',
    'trapAlertMr',
  ],
};

const VALID_TRICK_SUBJECTS = new Set<TrickSubjectId>([
  'maths_reasoning',
  'marathi_grammar',
  'english_grammar',
  'geography',
  'history',
  'polity',
  'economics',
  'science',
]);

export async function generateTrickWithGemini(params: {
  apiKey?: string;
  topic: string;
  subjectId?: TrickSubjectId;
  trickId: string;
}): Promise<TrickCard> {
  const { apiKey, topic, subjectId, trickId } = params;

  const subjectHint = subjectId
    ? `Classify this under subjectId "${subjectId}".`
    : 'Pick the best matching subjectId from: maths_reasoning, marathi_grammar, english_grammar, geography, history, polity, economics, science.';

  const prompt = `You are a top Maharashtra Public Service Commission (MPSC 2026 Prelims & Mains) mentor.
Create a crisp, high-yield exam trick / mnemonic / formula card for the topic: "${topic}".
${subjectHint}

Requirements:
1. Both English AND natural, accurate Marathi Devanagari (मराठी) versions must be complete and practical (no machine-translated fluff).
2. Structure strictly into 4 high-utility sections:
   - trick: Fast formula, mnemonic, decision rule, or memory code.
   - example: Concrete worked step-by-step example or classic MPSC illustration.
   - howMpscAsks: Specific MPSC 2026 Prelims/Mains question archetypes (pair-matching, multi-statement AB/ABCD, chronology, incorrect pair).
   - trapAlert: Exact -0.25 / -0.50 negative marking trap students fall into on this topic.
3. Include 3-5 lowercase/Marathi search tags.`;

  const response = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: TRICK_CARD_SCHEMA,
    jsonSchemaDescription:
      '{"subjectId":"polity","titleEn":"string","titleMr":"string","tags":["string"],"trickEn":"string","trickMr":"string","exampleEn":"string","exampleMr":"string","howMpscAsksEn":"string","howMpscAsksMr":"string","trapAlertEn":"string","trapAlertMr":"string"}',
    temperature: 0.35,
  });

  if (!response.text) {
    throw new Error('Gemini returned an empty trick response.');
  }

  const parsed = extractJsonFromText<{
    subjectId: string;
    titleEn: string;
    titleMr: string;
    tags: string[];
    trickEn: string;
    trickMr: string;
    exampleEn: string;
    exampleMr: string;
    howMpscAsksEn: string;
    howMpscAsksMr: string;
    trapAlertEn: string;
    trapAlertMr: string;
  }>(response.text);

  const resolvedSubject: TrickSubjectId =
    subjectId && VALID_TRICK_SUBJECTS.has(subjectId)
      ? subjectId
      : VALID_TRICK_SUBJECTS.has(parsed.subjectId as TrickSubjectId)
      ? (parsed.subjectId as TrickSubjectId)
      : 'polity';

  return {
    id: trickId,
    subjectId: resolvedSubject,
    title: { en: parsed.titleEn, mr: parsed.titleMr },
    tags: Array.isArray(parsed.tags) ? parsed.tags.slice(0, 8) : [topic],
    trick: { en: parsed.trickEn, mr: parsed.trickMr },
    example: { en: parsed.exampleEn, mr: parsed.exampleMr },
    howMpscAsks: { en: parsed.howMpscAsksEn, mr: parsed.howMpscAsksMr },
    trapAlert: { en: parsed.trapAlertEn, mr: parsed.trapAlertMr },
    source: 'gemini',
    createdAt: new Date().toISOString(),
  };
}

const PDF_TRICKS_EXTRACT_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    cards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          subject: {
            type: Type.STRING,
            description:
              'Strictly one of: Maths & Reasoning, Marathi, English, Geography, History, Polity, Economics, Science',
          },
          title_mr: { type: Type.STRING },
          title_en: { type: Type.STRING },
          trick_mr: { type: Type.STRING },
          trick_en: { type: Type.STRING },
          example_mr: { type: Type.STRING },
          example_en: { type: Type.STRING },
          mpsc_pattern_mr: { type: Type.STRING },
          mpsc_pattern_en: { type: Type.STRING },
          trap_alert_mr: { type: Type.STRING },
          trap_alert_en: { type: Type.STRING },
        },
        required: [
          'subject',
          'title_mr',
          'title_en',
          'trick_mr',
          'trick_en',
          'example_mr',
          'example_en',
          'mpsc_pattern_mr',
          'mpsc_pattern_en',
          'trap_alert_mr',
          'trap_alert_en',
        ],
      },
    },
  },
  required: ['cards'],
};

/**
 * Converts extracted raw PDF text (in memory, zero disk storage) into bilingual MPSC Trick Cards
 * using the configured Gemini fallback model chain & multi-key rotation.
 */
export async function extractTricksFromPdfTextWithGemini(params: {
  apiKey?: string;
  rawText: string;
  subjectFilter?: TrickSubjectId | 'all';
}): Promise<PdfTrickCardDraft[]> {
  const { apiKey, rawText, subjectFilter } = params;
  const trimmed = rawText.trim().slice(0, 32000);
  const forcedLabel =
    subjectFilter && subjectFilter !== 'all' ? SUBJECT_ID_TO_LABEL[subjectFilter] : undefined;

  const subjectDirective = forcedLabel
    ? `Classify ALL extracted trick cards strictly under subject "${forcedLabel}".`
    : 'Classify each card strictly under one of: "Maths & Reasoning", "Marathi", "English", "Geography", "History", "Polity", "Economics", "Science".';

  const prompt = `You are a top Maharashtra Public Service Commission (MPSC Prelims & Mains 2026) mentor.
Extract all useful MPSC study tricks, mnemonics, shortcuts, memory formulas, chronological sequences, and key revision facts from the following raw PDF text into 3 to 15 structured bilingual MPSC Trick Cards.

Rules:
1. ${subjectDirective}
2. Preserve EVERY real mnemonic phrase, formula, date, amendment, river/peak order, and numerical table faithfully from the PDF text. Fix any minor PDF Devanagari/OCR glyph noise naturally.
3. Provide complete, idiomatic Marathi (मराठी देवनागरी) AND clean English in every field:
   - title_mr / title_en: Concise trick title
   - trick_mr / trick_en: Exact shortcut, mnemonic verse, formula, or revision list from the PDF
   - example_mr / example_en: Worked step-by-step example or concrete MPSC illustration
   - mpsc_pattern_mr / mpsc_pattern_en: How MPSC frames MCQs on this topic
   - trap_alert_mr / trap_alert_en: Common -0.25 / -0.50 negative-marking mistake students must avoid
4. Ignore academy promotional phone numbers, ads, or page footers.

RAW PDF TEXT:
${trimmed}`;

  const response = await callStructuredJsonAcrossProviders({
    explicitApiKey: apiKey,
    prompt,
    geminiSchema: PDF_TRICKS_EXTRACT_SCHEMA,
    jsonSchemaDescription:
      '{"cards":[{"subject":"Polity","title_mr":"string","title_en":"string","trick_mr":"string","trick_en":"string","example_mr":"string","example_en":"string","mpsc_pattern_mr":"string","mpsc_pattern_en":"string","trap_alert_mr":"string","trap_alert_en":"string"}]}',
    temperature: 0.25,
  });

  if (!response.text) {
    throw new Error('Gemini returned empty PDF trick extraction output.');
  }

  const parsed = extractJsonFromText<{ cards?: Partial<PdfTrickCardDraft>[] }>(response.text);
  const rawCards = Array.isArray(parsed.cards) ? parsed.cards : [];
  if (rawCards.length === 0) {
    throw new Error('Gemini extracted 0 trick cards from PDF text.');
  }

  return rawCards
    .filter((c) => (c.title_mr || c.title_en) && (c.trick_mr || c.trick_en))
    .slice(0, 18)
    .map((c) => ({
      subject: forcedLabel ?? normalizeSubjectLabel(c.subject),
      title_mr: (c.title_mr || c.title_en || '').trim(),
      title_en: (c.title_en || c.title_mr || '').trim(),
      trick_mr: (c.trick_mr || c.trick_en || '').trim(),
      trick_en: (c.trick_en || c.trick_mr || '').trim(),
      example_mr: (c.example_mr || c.example_en || '').trim(),
      example_en: (c.example_en || c.example_mr || '').trim(),
      mpsc_pattern_mr: (c.mpsc_pattern_mr || c.mpsc_pattern_en || '').trim(),
      mpsc_pattern_en: (c.mpsc_pattern_en || c.mpsc_pattern_mr || '').trim(),
      trap_alert_mr: (c.trap_alert_mr || c.trap_alert_en || '').trim(),
      trap_alert_en: (c.trap_alert_en || c.trap_alert_mr || '').trim(),
    }));
}
