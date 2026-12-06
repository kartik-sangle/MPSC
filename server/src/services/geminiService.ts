import { GoogleGenAI, Type } from '@google/genai';
import { env } from '../config/env.js';
import { randomizeQuestionsAndOptions } from './questionRandomizer.js';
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

export const GEMINI_MODEL_CHAIN = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-4-hydrogen',
] as const;

const clientCache = new Map<string, GoogleGenAI>();

function getClientForKey(apiKey: string): GoogleGenAI {
  let client = clientCache.get(apiKey);
  if (!client) {
    client = new GoogleGenAI({ apiKey });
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

/**
 * Executes a Gemini SDK call across configured API keys (GEMINI_API_KEYS rotation)
 * and the automatic model fallback chain (gemini-2.5-flash -> gemini-2.5-flash-lite).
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

  let lastError: unknown;
  for (let kIdx = 0; kIdx < keys.length; kIdx++) {
    const ai = getClientForKey(keys[kIdx]);
    for (const model of GEMINI_MODEL_CHAIN) {
      try {
        return await fn(ai, model);
      } catch (err) {
        lastError = err;
        const quotaHit = isQuotaOrRateLimitError(err);
        console.warn(
          `[Gemini Fallback] Key #${kIdx + 1} model=${model} failed (${
            quotaHit ? '429 quota/rate-limit' : 'error'
          }):`,
          err instanceof Error ? err.message : String(err)
        );
        // Continue to next model in chain, then rotate to next key
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error('All Gemini models/keys exhausted.');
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
          topic: {
            type: Type.STRING,
            description: 'Specific syllabus sub-topic name',
          },
          questionType: {
            type: Type.STRING,
            description:
              'One of: direct_factual, multi_statement_ab, multi_statement_abcd, match_the_pairs, incorrect_statement_or_pair, chronological_or_spatial_order, assertion_reason',
          },
          questionEn: {
            type: Type.STRING,
            description:
              'Complete MCQ stem in crisp academic English (or Marathi grammar question if Marathi-only subject)',
          },
          questionMr: {
            type: Type.STRING,
            description: 'Accurate Marathi Devanagari text of the MCQ stem',
          },
          optionsEn: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exactly 4 distinct answer options in English',
          },
          optionsMr: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exactly 4 matching answer options in Marathi Devanagari',
          },
          correctOptionIndex: {
            type: Type.INTEGER,
            description: '0-based index (0, 1, 2, or 3) of the single correct option',
          },
          explanationEn: {
            type: Type.STRING,
            description:
              'Detailed, exam-oriented explanation in English explaining why the answer is right and eliminating MPSC traps',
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
    'assertion_reason',
  ];
  return allowed.includes(raw as QuestionArchetype)
    ? (raw as QuestionArchetype)
    : 'multi_statement_ab';
}

interface RawGeminiQuestion {
  subject: string;
  topic: string;
  questionType: string;
  questionEn: string;
  questionMr: string;
  optionsEn: string[];
  optionsMr: string[];
  correctOptionIndex: number;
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
  slices: BatchSubjectSlice[];
  pyqFocusHints: string[];
  excludedQuestions: { subject: string; topic: string; stem: string }[];
  seed: number;
}): Promise<RawGeminiQuestion[]> {
  const {
    apiKey,
    trackId,
    testNumber,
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

  const prompt = `You are a senior paper setter for ${track.title} (${track.marathiTitle}).${postContext}
Generate a single consolidated batch of EXACTLY ${totalInBatch} authentic, factually verified, bilingual (English + Marathi Devanagari) MCQs following the exact subject distribution below:

${subjectDistributionText}

Difficulty Matrix (Tier ${testNumber} of 10):
- Level: ${tierInfo.band}
- Guidance: ${tierInfo.description}
- Trap Density: ${tierInfo.trapDensity}
${searchDirective}${pyqContext}${exclusionList}

Enforced Question Archetypes for Tier ${testNumber}:
${archetypeRules}

Strict Output Rules:
1. Return EXACTLY ${totalInBatch} questions matching the exact per-subject counts above. Set "subject" to the exact quoted subject string from the list.
2. Provide exactly 4 options in English ("optionsEn") and 4 matching options in Marathi Devanagari ("optionsMr").
3. Use elimination-proof "match_the_pairs" and "incorrect_statement_or_pair" ("अयोग्य विधान / जोडी ओळखा") where suited to the tier.
4. Both "explanationEn" and "explanationMr" must be detailed, exam-oriented, citing Constitutional Articles, Acts, Dates, or Formulas.`;

  const baseConfig: Record<string, unknown> = {
    responseMimeType: 'application/json',
    responseJsonSchema: MCQ_BATCH_SCHEMA,
    temperature: 0.85,
    seed,
  };

  if (needsSearch) {
    baseConfig.tools = [{ googleSearch: {} }];
  }

  const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
    return ai.models.generateContent({
      model,
      contents: prompt,
      config: baseConfig,
    });
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned empty output for batched mock generation.');
  }

  const parsed = JSON.parse(text) as { questions?: RawGeminiQuestion[] };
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

/**
 * Batched Mock Test Generation (1 call for 25/50 Qs, 2 calls of 50 Qs for 100 Qs)
 * Cuts API quota usage by ~7x with automatic model & API-key fallback.
 */
export async function generateMockTestWithGemini(params: {
  apiKey?: string;
  trackId: ExamTrackId;
  testNumber: number;
  questionCount: number;
  pyqFocusHints?: string[];
  excludedQuestions?: { subject: string; topic: string; stem: string }[];
  seed?: number;
}): Promise<McqQuestion[]> {
  const {
    apiKey,
    trackId,
    testNumber,
    questionCount,
    pyqFocusHints = [],
    excludedQuestions = [],
    seed = Math.floor(Date.now() % 2147483647),
  } = params;

  const track = EXAM_TRACKS[trackId];
  const counts = allocateSubjectCounts(trackId, questionCount);
  const batches = buildBatchedSlices(track.subjects, counts, 50);

  const combined: RawGeminiQuestion[] = [];
  for (let bIdx = 0; bIdx < batches.length; bIdx++) {
    const batchSeed = Math.abs((seed + bIdx * 313) % 2147483647) || 1;
    const batchQuestions = await generateMultiSubjectBatch({
      apiKey,
      trackId,
      testNumber,
      slices: batches[bIdx],
      pyqFocusHints,
      excludedQuestions,
      seed: batchSeed,
    });
    combined.push(...batchQuestions);
  }

  const mapped = combined.slice(0, questionCount).map((q, index): McqQuestion => {
    const safeCorrect =
      q.correctOptionIndex >= 0 && q.correctOptionIndex <= 3
        ? (q.correctOptionIndex as 0 | 1 | 2 | 3)
        : 0;

    const enOpts = (q.optionsEn || []).slice(0, 4);
    const mrOpts = (q.optionsMr || []).slice(0, 4);
    while (enOpts.length < 4) enOpts.push(`Option ${enOpts.length + 1}`);
    while (mrOpts.length < 4) mrOpts.push(enOpts[mrOpts.length] || `पर्याय ${mrOpts.length + 1}`);

    return {
      id: `${trackId}-t${testNumber}-q${index + 1}`,
      questionNumber: index + 1,
      subject: q.subject,
      topic: q.topic || q.subject,
      questionType: normalizeQuestionType(q.questionType),
      question: {
        en: q.questionEn,
        mr: q.questionMr || q.questionEn,
      },
      options: {
        en: [enOpts[0], enOpts[1], enOpts[2], enOpts[3]],
        mr: [mrOpts[0], mrOpts[1], mrOpts[2], mrOpts[3]],
      },
      correctOptionIndex: safeCorrect,
      explanation: {
        en: q.explanationEn,
        mr: q.explanationMr || q.explanationEn,
      },
      groundedWithSearch: Boolean(q.groundedWithSearch),
    };
  });

  return randomizeQuestionsAndOptions(mapped, seed);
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

  const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
    return ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: 'application/json',
        responseJsonSchema: MAINS_EVALUATION_SCHEMA,
        temperature: 0.3,
      },
    });
  });

  if (!response.text) {
    throw new Error('Gemini returned empty Mains evaluation.');
  }

  const parsed = JSON.parse(response.text) as {
    score: number;
    maxMarks: number;
    gradeLabel: string;
    strengths: string[];
    missingArticlesKeywords: string[];
    improvementSuggestions: string[];
    modelTopperAnswerEn: string;
    modelTopperAnswerMr: string;
  };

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

  const contents = pdfBuffer
    ? [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: pdfBuffer.toString('base64'),
          },
        },
        instruction,
      ]
    : `${instruction}\n\nPYQ Content:\n${textContent || ''}`;

  const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
    return ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: PYQ_ANALYSIS_SCHEMA,
        temperature: 0.3,
      },
    });
  });

  if (!response.text) {
    throw new Error('Gemini returned an empty PYQ analysis.');
  }

  return JSON.parse(response.text) as PyqAnalysisResult;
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

  const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
    return ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: TRICK_CARD_SCHEMA,
        temperature: 0.35,
      },
    });
  });

  if (!response.text) {
    throw new Error('Gemini returned an empty trick response.');
  }

  const parsed = JSON.parse(response.text) as {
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
  };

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

  const response = await callGeminiWithFallback(apiKey, async (ai, model) => {
    return ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseJsonSchema: PDF_TRICKS_EXTRACT_SCHEMA,
        temperature: 0.25,
      },
    });
  });

  if (!response.text) {
    throw new Error('Gemini returned empty PDF trick extraction output.');
  }

  const parsed = JSON.parse(response.text) as { cards?: Partial<PdfTrickCardDraft>[] };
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
