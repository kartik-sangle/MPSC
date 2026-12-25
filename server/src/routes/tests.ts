import { Router, type Response } from 'express';
import crypto from 'node:crypto';
import { dbAll, dbGet, dbInsertReturningId, dbRun, parseJsonCol, toIsoString } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import {
  ALL_OBJECTIVE_TRACK_IDS,
  DIFFICULTY_TIERS,
  EXAM_TRACKS,
  getDifficultyTierInfo,
  MAINS_HUB_META,
  RAJYA_SEVA_MAINS_DESCRIPTIVE,
} from '../data/syllabusKnowledgeBase.js';
import { buildFallbackQuestions } from '../data/fallbackQuestions.js';
import {
  formatFriendlyAiError,
  generateMockTestWithGemini,
  hasAnyAiProviderKey,
  resolveGeminiApiKey,
} from '../services/geminiService.js';
import { validateMcqStructure } from '../services/questionValidator.js';
import { recordUserSeenQuestions } from '../services/questionBankService.js';
import {
  computePerQuestionResults,
  evaluateAttempt,
  getDurationMinutes,
} from '../services/scoringEngine.js';
import {
  expandUnlockedLengthsFromPass,
  getLengthsForTrack,
  getMainsHubStatuses,
  getMainsHubUnlocksByLength,
  getUnlockedUpToByLength,
  isMainsHubUnlockedForLength,
  recordLengthSyncedPass,
} from '../services/unlockService.js';
import type { ExamTrackId, McqQuestion } from '../types.js';

export const testsRouter = Router();

function setNoStoreHeaders(res: Response): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
}

const VALID_TRACKS: ExamTrackId[] = ALL_OBJECTIVE_TRACK_IDS;
const VALID_QUESTION_COUNTS = new Set([25, 50, 80, 100, 150]);

function sanitizeQuestionsForExam(questions: McqQuestion[]) {
  return questions.map((q) => ({
    id: q.id,
    questionNumber: q.questionNumber,
    subject: q.subject,
    subSubject: q.subSubject,
    topic: q.topic,
    questionType: q.questionType,
    question: q.question,
    options: q.options,
    difficulty: q.difficulty,
    source: q.source,
    sourceFile: q.sourceFile,
    sourcePage: q.sourcePage,
  verificationStatus: q.verificationStatus,
  mathVerifiedByCode: q.mathVerifiedByCode,
  groundedWithSearch: Boolean(q.groundedWithSearch),
  figureUrl: q.figureUrl,
  ocrConfidence: q.ocrConfidence,
  }));
}

interface BulkProgressAttemptRow {
  id: number;
  mock_test_id: string;
  track_id: ExamTrackId;
  test_number: number;
  question_count: number;
  test_type: string;
  paper_id?: string;
  subject: string;
  topics_json: unknown;
  language: string;
  difficulty: string;
  total_correct: number;
  total_incorrect: number;
  total_unattempted: number;
  final_score: number;
  max_score: number;
  score_percentage: number;
  accuracy_percentage: number;
  passed: number;
  subject_breakdown_json: unknown;
  per_question_results_json: unknown;
  time_taken_seconds: number;
  submitted_at: string;
  created_at: string;
}

async function fetchBulkUserProgressData(userId: number) {
  const [attemptRows, cachedRows, tlpRows, hubLengthRows, hubRows] = await Promise.all([
    dbAll<BulkProgressAttemptRow>(
      `SELECT id, mock_test_id, track_id, test_number, question_count,
              test_type, subject, topics_json, language, difficulty,
              total_correct, total_incorrect, total_unattempted,
              final_score, max_score, score_percentage, accuracy_percentage, passed,
              subject_breakdown_json, per_question_results_json, time_taken_seconds,
              submitted_at, created_at
       FROM test_attempts
       WHERE user_id = ?
       ORDER BY id DESC`,
      [userId]
    ),
    dbAll<{
      id: string;
      track_id: ExamTrackId;
      test_number: number;
      question_count: number;
      source: string;
      created_at: string;
    }>(
      `SELECT id, track_id, test_number, question_count, source, created_at
       FROM mock_tests
       WHERE user_id = ?`,
      [userId]
    ),
    dbAll<{ track_id: ExamTrackId; question_count: number; unlocked_up_to: number }>(
      `SELECT track_id, question_count, unlocked_up_to
       FROM track_length_progress
       WHERE user_id = ?`,
      [userId]
    ),
    dbAll<{ hub_id: string; question_count: number; unlocked: number }>(
      `SELECT hub_id, question_count, unlocked
       FROM mains_hub_length_unlocks
       WHERE user_id = ?`,
      [userId]
    ),
    dbAll<{ hub_id: string; unlocked: number; unlocked_at: string | null }>(
      `SELECT hub_id, unlocked, unlocked_at
       FROM mains_hub_unlocks
       WHERE user_id = ?`,
      [userId]
    ),
  ]);

  // Compute tracks payload in memory from bulk rows (5 DB queries instead of 180+)
  const tracks = VALID_TRACKS.map((trackId) => {
    const meta = EXAM_TRACKS[trackId];
    const lengths = getLengthsForTrack(trackId);
    const unlockedUpToByLength: Record<number, number> = {};
    for (const len of lengths) unlockedUpToByLength[len] = 1;

    for (const r of tlpRows) {
      if (r.track_id === trackId && r.question_count in unlockedUpToByLength) {
        unlockedUpToByLength[r.question_count] = Math.max(
          unlockedUpToByLength[r.question_count] ?? 1,
          r.unlocked_up_to
        );
      }
    }

    const trackAttempts = attemptRows.filter((a) => a.track_id === trackId);
    for (const a of trackAttempts) {
      if (a.passed !== 1 || a.test_number < 1) continue;
      const nextTest = Math.min(10, a.test_number + 1);
      for (const len of expandUnlockedLengthsFromPass(a.question_count)) {
        if (len in unlockedUpToByLength) {
          unlockedUpToByLength[len] = Math.max(unlockedUpToByLength[len] ?? 1, nextTest);
        }
      }
    }

    const unlockedUpTo = Math.max(...Object.values(unlockedUpToByLength), 1);
    const trackCached = cachedRows.filter((c) => c.track_id === trackId);

    const mockTests = DIFFICULTY_TIERS.map((tierInfo) => {
      const testNumber = tierInfo.tier;
      const testAttempts = trackAttempts.filter((a) => a.test_number === testNumber);
      const bestAttempt = testAttempts.reduce<BulkProgressAttemptRow | null>(
        (best, cur) => (!best || cur.score_percentage > best.score_percentage ? cur : best),
        null
      );
      const latestAttempt = testAttempts[0] ?? null;
      const cached = trackCached.filter((c) => c.test_number === testNumber);

      const byLength: Record<
        number,
        {
          unlocked: boolean;
          passed: boolean;
          attemptCount: number;
          bestScorePercentage: number | null;
          latestAttempt: {
            attemptId: number;
            finalScore: number;
            maxScore: number;
            scorePercentage: number;
            accuracyPercentage: number;
            passed: boolean;
            submittedAt: string;
          } | null;
        }
      > = {};

      for (const len of lengths) {
        const lenAttempts = testAttempts.filter((a) => a.question_count === len);
        const lenBest = lenAttempts.reduce<BulkProgressAttemptRow | null>(
          (best, cur) => (!best || cur.score_percentage > best.score_percentage ? cur : best),
          null
        );
        const lenLatest = lenAttempts[0] ?? null;
        byLength[len] = {
          unlocked: testNumber <= (unlockedUpToByLength[len] ?? 1),
          passed: lenAttempts.some((a) => a.passed === 1),
          attemptCount: lenAttempts.length,
          bestScorePercentage: lenBest ? lenBest.score_percentage : null,
          latestAttempt: lenLatest
            ? {
                attemptId: lenLatest.id,
                finalScore: lenLatest.final_score,
                maxScore: lenLatest.max_score,
                scorePercentage: lenLatest.score_percentage,
                accuracyPercentage: lenLatest.accuracy_percentage,
                passed: lenLatest.passed === 1,
                submittedAt: toIsoString(lenLatest.submitted_at),
              }
            : null,
        };
      }

      return {
        testNumber,
        difficultyTier: tierInfo,
        unlocked: testNumber <= unlockedUpTo,
        passed: testAttempts.some((a) => a.passed === 1),
        attemptCount: testAttempts.length,
        bestScorePercentage: bestAttempt ? bestAttempt.score_percentage : null,
        latestAttempt: latestAttempt
          ? {
              attemptId: latestAttempt.id,
              finalScore: latestAttempt.final_score,
              maxScore: latestAttempt.max_score,
              scorePercentage: latestAttempt.score_percentage,
              accuracyPercentage: latestAttempt.accuracy_percentage,
              passed: latestAttempt.passed === 1,
              submittedAt: toIsoString(latestAttempt.submitted_at),
            }
          : null,
        byLength,
        cachedLengths: cached.map((c) => ({
          testId: c.id,
          questionCount: c.question_count,
          source: c.source,
        })),
      };
    });

    return {
      ...meta,
      unlockedUpTo,
      unlockedUpToByLength,
      passedCount: mockTests.filter((m) => m.passed).length,
      mockTests,
    };
  });

  // Build Mains Hub unlock status & lengths in memory
  const hubIds = ['group_c_mains', 'group_b_mains', 'rajya_seva_mains', 'tech_mains'] as const;
  const mainsHubUnlocksByLength: Record<(typeof hubIds)[number], Record<number, boolean>> = {
    group_c_mains: { 25: false, 50: false, 80: false, 100: false, 150: false },
    group_b_mains: { 25: false, 50: false, 80: false, 100: false, 150: false },
    rajya_seva_mains: { 25: false, 50: false, 80: false, 100: false, 150: false },
    tech_mains: { 25: false, 50: false, 80: false, 100: false, 150: false },
  };

  for (const r of hubLengthRows) {
    if (r.hub_id in mainsHubUnlocksByLength && r.unlocked === 1) {
      mainsHubUnlocksByLength[r.hub_id as (typeof hubIds)[number]][r.question_count] = true;
    }
  }
  for (const hubId of hubIds) {
    const reqPrelims = MAINS_HUB_META[hubId].requiredPrelimsTrackId;
    for (const a of attemptRows) {
      if (a.track_id === reqPrelims && a.test_number >= 1 && a.passed === 1) {
        for (const len of expandUnlockedLengthsFromPass(a.question_count)) {
          mainsHubUnlocksByLength[hubId][len] = true;
        }
      }
    }
  }

  const mainsHubStatus = Object.fromEntries(
    hubIds.map((hubId) => {
      const hubRow = hubRows.find((h) => h.hub_id === hubId);
      const unlockedByLength = mainsHubUnlocksByLength[hubId];
      return [
        hubId,
        {
          ...MAINS_HUB_META[hubId],
          unlocked: Object.values(unlockedByLength).some(Boolean),
          unlockedByLength,
          unlockedAt: hubRow?.unlocked_at ? toIsoString(hubRow.unlocked_at) : null,
        },
      ];
    })
  );

  return { tracks, mainsHubStatus, mainsHubUnlocksByLength, attemptRows };
}

testsRouter.get('/tracks', requireAuth, async (req: AuthenticatedRequest, res) => {
  setNoStoreHeaders(res);
  const { tracks, mainsHubStatus } = await fetchBulkUserProgressData(req.user!.id);
  res.json({
    tracks,
    descriptiveTrack: RAJYA_SEVA_MAINS_DESCRIPTIVE,
    mainsHubStatus,
  });
});

testsRouter.get('/user/progress', requireAuth, async (req: AuthenticatedRequest, res) => {
  setNoStoreHeaders(res);
  const userId = req.user!.id;
  const { tracks, mainsHubStatus, mainsHubUnlocksByLength, attemptRows } =
    await fetchBulkUserProgressData(userId);

  const highestScores: Record<string, number> = {};
  for (const row of attemptRows) {
    const key = `${row.track_id}:${row.test_number}:${row.question_count}`;
    highestScores[key] = Math.max(highestScores[key] ?? -Infinity, row.score_percentage);
  }

  const unlockedByLength = Object.fromEntries(
    tracks.map((t) => [t.id, t.unlockedUpToByLength])
  );

  res.json({
    user: req.user,
    tracks,
    descriptiveTrack: RAJYA_SEVA_MAINS_DESCRIPTIVE,
    mainsHubStatus,
    attempts: attemptRows.map((a) => {
      const breakdown = parseJsonCol<Array<{ subject?: string }>>(a.subject_breakdown_json, []);
      const resolvedSubject =
        a.subject ||
        (a.test_number === 0 ? breakdown[0]?.subject || 'Polity' : 'All Subjects');
      return {
        attemptId: a.id,
        mockTestId: a.mock_test_id,
        trackId: a.track_id,
        testNumber: a.test_number,
        testType: (a.test_type || (a.test_number === 0 ? 'subject' : 'full')) as 'full' | 'subject' | 'lokseva_practice',
        paperId: a.paper_id || (a.test_type === 'lokseva_practice' ? parseJsonCol<string[]>(a.topics_json, [])[0] || '' : ''),
        subject: resolvedSubject,
        topics: parseJsonCol<string[]>(a.topics_json, []),
        language: a.language || 'mr',
        difficulty: a.difficulty || 'mixed',
        questionCount: a.question_count,
        totalCorrect: a.total_correct,
        totalIncorrect: a.total_incorrect,
        totalUnattempted: a.total_unattempted,
        finalScore: a.final_score,
        maxScore: a.max_score,
        scorePercentage: a.score_percentage,
        accuracyPercentage: a.accuracy_percentage,
        passed: a.passed === 1,
        subjectBreakdown: breakdown,
        perQuestionResults: parseJsonCol(a.per_question_results_json, []),
        timeTakenSeconds: a.time_taken_seconds,
        submittedAt: toIsoString(a.submitted_at),
        createdAt: toIsoString(a.created_at || a.submitted_at),
      };
    }),
    highestScores,
    unlockedByLength,
    mainsHubUnlocksByLength,
  });
});

testsRouter.post('/tests/start', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const {
      trackId,
      testNumber,
      questionCount = 100,
      forceRegenerate = false,
      language = 'mr',
    } = req.body as {
      trackId?: ExamTrackId;
      testNumber?: number;
      questionCount?: number;
      forceRegenerate?: boolean;
      language?: 'en' | 'mr';
    };

    if (!trackId || !VALID_TRACKS.includes(trackId)) {
      res.status(400).json({ error: 'Invalid exam track selected.' });
      return;
    }

    const num = Number(testNumber);
    if (!Number.isInteger(num) || num < 1 || num > 10) {
      res.status(400).json({ error: 'Mock test number must be between 1 and 10.' });
      return;
    }

    const qCount = Number(questionCount);
    if (!VALID_QUESTION_COUNTS.has(qCount)) {
      res.status(400).json({ error: 'Question count must be 25, 50, 80, 100, or 150.' });
      return;
    }

    const trackMeta = EXAM_TRACKS[trackId];
    if (
      trackMeta.mainsHub &&
      trackId !== 'tech_prelims' &&
      !(await isMainsHubUnlockedForLength(userId, trackMeta.mainsHub, qCount))
    ) {
      const hubMeta = MAINS_HUB_META[trackMeta.mainsHub];
      res.status(403).json({
        error: `Locked — Clear ${hubMeta.requiredPrelimsLabel} (${qCount} Qs or 100 Qs) Mock Test 1 (≥40%) to unlock ${hubMeta.title} (${qCount} Qs).`,
      });
      return;
    }

    const unlockedMap = await getUnlockedUpToByLength(userId, trackId);
    const unlockedUpTo = unlockedMap[qCount] ?? 1;
    if (num > unlockedUpTo) {
      const passReq = EXAM_TRACKS[trackId].passingPercentage;
      res.status(403).json({
        error: `Mock Test ${num} (${qCount} Qs) is locked. Score at least ${passReq}% in Mock Test ${num - 1} (${qCount} Qs or 100 Qs) to unlock it.`,
      });
      return;
    }

    const { apiKey } = resolveGeminiApiKey();

    const lang: 'mr' | 'en' = language === 'en' ? 'en' : 'mr';

    const existing = await dbGet<{
      id: string;
      duration_minutes: number;
      source: string;
      questions_json: string;
      created_at: string;
    }>(
      `SELECT id, duration_minutes, source, questions_json, created_at
       FROM mock_tests
       WHERE user_id = ? AND track_id = ? AND test_number = ? AND question_count = ? AND language = ?
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, trackId, num, qCount, lang]
    );

    if (existing && !forceRegenerate) {
      const cachedQuestions = parseJsonCol<McqQuestion[]>(existing.questions_json);
      const allValidForLang =
        Array.isArray(cachedQuestions) &&
        cachedQuestions.length > 0 &&
        cachedQuestions.every((q) => validateMcqStructure(q as never, lang).valid);

      if (allValidForLang) {
        res.json({
          testId: existing.id,
          trackId,
          trackTitle: EXAM_TRACKS[trackId].title,
          testNumber: num,
          difficultyTier: getDifficultyTierInfo(num),
          questionCount: qCount,
          durationMinutes: existing.duration_minutes,
          source: existing.source,
          cached: true,
          questions: sanitizeQuestionsForExam(cachedQuestions),
        });
        return;
      }
    }

    let questions: McqQuestion[];
    let source: 'gemini_ai' | 'curated_fallback';
    let aiNotice: string | undefined;

    // Anti-cheat + zero-repeat retake exclusion:
    // Exclude peer users' stems for this test AND (when regenerating/retaking) ALL prior papers generated for this user on this track & test!
    const excludedStems = new Set<string>();
    const excludedQuestions: { subject: string; topic: string; stem: string }[] = [];

    const historicalPapers = await dbAll<{ questions_json: string }>(
      forceRegenerate
        ? `SELECT questions_json FROM mock_tests
           WHERE track_id = ? AND test_number = ?
           ORDER BY created_at DESC`
        : `SELECT questions_json FROM mock_tests
           WHERE user_id != ? AND track_id = ? AND test_number = ?
           ORDER BY created_at DESC`,
      forceRegenerate ? [trackId, num] : [userId, trackId, num]
    );

    for (const row of historicalPapers) {
      try {
        const peerQs = parseJsonCol<McqQuestion[]>(row.questions_json);
        for (const pq of peerQs) {
          const stem = pq.question?.en?.trim();
          if (stem && !excludedStems.has(stem)) {
            excludedStems.add(stem);
            excludedQuestions.push({
              subject: pq.subject,
              topic: pq.topic,
              stem,
            });
          }
        }
      } catch {
        // ignore malformed paper JSON
      }
    }

    const generationSeed =
      Math.abs((userId * 1000003 + num * 7919 + Date.now()) % 2147483647) || 1;

    if (hasAnyAiProviderKey(apiKey ?? undefined)) {
      // Pull recent PYQ focus hints if user analyzed any PYQs for this track
      const pyqRows = await dbAll<{ analysis_json: string }>(
        `SELECT analysis_json FROM pyq_analyses WHERE user_id = ? AND track_id = ? ORDER BY id DESC LIMIT 2`,
        [userId, trackId]
      );

      const hints: string[] = [];
      for (const r of pyqRows) {
        try {
          const parsed = parseJsonCol<{
            highFrequencyTopics?: { subject: string; topic: string }[];
          }>(r.analysis_json);
          for (const t of parsed.highFrequencyTopics || []) {
            hints.push(`${t.subject}: ${t.topic}`);
          }
        } catch {
          // ignore malformed saved analysis
        }
      }

      try {
        questions = await generateMockTestWithGemini({
          apiKey: apiKey ?? undefined,
          trackId,
          testNumber: num,
          questionCount: qCount,
          targetLanguage: lang,
          pyqFocusHints: hints,
          excludedQuestions,
          seed: generationSeed,
        });
        source = 'gemini_ai';
      } catch (aiErr) {
        // Log detailed provider/quota error ONLY in backend terminal console — never send raw JSON to client UI
        console.error('AI provider fallback exhausted, falling back to syllabus practice bank:', aiErr);
        questions = buildFallbackQuestions(trackId, num, qCount, {
          excludedStems,
          seed: generationSeed,
          language: lang,
        });
        source = 'curated_fallback';
        aiNotice = formatFriendlyAiError(aiErr, lang);
      }
    } else {
      questions = buildFallbackQuestions(trackId, num, qCount, {
        excludedStems,
        seed: generationSeed,
        language: lang,
      });
      source = 'curated_fallback';
    }

    const testId = crypto.randomUUID();
    const durationMinutes = getDurationMinutes(trackId, qCount);
    const now = new Date().toISOString();

    if (existing) {
      // Keep older attempts linked to previous testId; simply insert fresh testId or reuse if unattempted
      const attemptExists = await dbGet<{ id: number }>(
        `SELECT id FROM test_attempts WHERE mock_test_id = ? LIMIT 1`,
        [existing.id]
      );

      if (!attemptExists) {
        await dbRun(`DELETE FROM mock_tests WHERE id = ?`, [existing.id]);
      }
    }

    await dbRun(
      `INSERT INTO mock_tests (id, user_id, track_id, test_number, question_count, language, difficulty_tier, duration_minutes, source, questions_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        testId,
        userId,
        trackId,
        num,
        qCount,
        lang,
        num,
        durationMinutes,
        source,
        JSON.stringify(questions),
        now,
      ]
    );

    res.json({
      testId,
      trackId,
      trackTitle: EXAM_TRACKS[trackId].title,
      testNumber: num,
      difficultyTier: getDifficultyTierInfo(num),
      questionCount: qCount,
      durationMinutes,
      source,
      cached: false,
      ...(aiNotice ? { aiNotice } : {}),
      questions: sanitizeQuestionsForExam(questions),
    });
  } catch (err) {
    console.error('Start test error:', err);
    res.status(500).json({ error: 'Failed to prepare mock test.' });
  }
});

testsRouter.post('/tests/adhoc', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const {
      trackId = 'group_c',
      trackTitle,
      testType = 'lokseva_practice',
      paperId = '',
      subject = 'Comprehensive Test',
      questions = [],
      durationMinutes = 60,
      language = 'mr',
    } = req.body as {
      trackId?: ExamTrackId;
      trackTitle?: string;
      testType?: 'full' | 'subject' | 'lokseva_practice';
      paperId?: string;
      subject?: string;
      questions?: McqQuestion[];
      durationMinutes?: number;
      language?: 'mr' | 'en';
    };

    if (!Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ error: 'Questions array is required.' });
      return;
    }

    const safeTrack: ExamTrackId = VALID_TRACKS.includes(trackId) ? trackId : 'group_c';
    const testId = `adhoc-${userId}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const now = new Date().toISOString();

    await dbRun(
      `INSERT INTO mock_tests (
         id, user_id, track_id, test_number, question_count, language,
         test_type, paper_id, subject, topics_json, difficulty, difficulty_tier,
         duration_minutes, source, questions_json, created_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        testId,
        userId,
        safeTrack,
        0,
        questions.length,
        language,
        testType,
        paperId,
        subject,
        JSON.stringify(paperId ? [paperId] : []),
        'mixed',
        5,
        durationMinutes,
        'curated_fallback',
        JSON.stringify(questions),
        now,
      ]
    );

    res.json({
      testId,
      trackId: safeTrack,
      trackTitle: trackTitle || EXAM_TRACKS[safeTrack].title,
      testNumber: 0,
      testType,
      paperId,
      sourceCredit: testType === 'lokseva_practice' ? 'Source: Lokseva Academy, Pune' : undefined,
      subject,
      difficultyTier: getDifficultyTierInfo(5),
      questionCount: questions.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeQuestionsForExam(questions),
    });
  } catch (err) {
    console.error('Start adhoc test error:', err);
    res.status(500).json({ error: 'Failed to prepare fixed practice session.' });
  }
});

testsRouter.get('/settings/lokseva-visibility', requireAuth, async (req: AuthenticatedRequest, res) => {
  setNoStoreHeaders(res);
  const row = await dbGet<{ value: string }>(
    `SELECT value FROM app_settings WHERE key = 'lokseva_visibility'`
  );
  const vis: 'private' | 'public' = row?.value === 'public' ? 'public' : 'private';
  const isOwner = req.user!.phone === '+917350170707';
  res.json({
    visibility: vis,
    canEdit: isOwner,
    canAccess: vis === 'public' || isOwner,
  });
});

testsRouter.put('/settings/lokseva-visibility', requireAuth, async (req: AuthenticatedRequest, res) => {
  if (req.user!.phone !== '+917350170707') {
    res.status(403).json({ error: 'Only the owner account can change Lokseva visibility.' });
    return;
  }
  const vis: 'private' | 'public' =
    req.body?.visibility === 'public' ? 'public' : 'private';
  const now = new Date().toISOString();
  await dbRun(
    `INSERT INTO app_settings (key, value, updated_at)
     VALUES ('lokseva_visibility', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [vis, now]
  );
  res.json({ visibility: vis, canEdit: true, canAccess: true });
});

testsRouter.get('/tests/:testId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const testId = String(req.params.testId);
  const row = await dbGet<{
    id: string;
    track_id: ExamTrackId;
    test_number: number;
    question_count: number;
    duration_minutes: number;
    source: string;
    questions_json: string;
  }>(
    `SELECT id, track_id, test_number, question_count, duration_minutes, source, questions_json
     FROM mock_tests
     WHERE id = ? AND user_id = ?`,
    [testId, req.user!.id]
  );

  if (!row) {
    res.status(404).json({ error: 'Mock test not found.' });
    return;
  }

  const trackMeta = EXAM_TRACKS[row.track_id];
  if (
    trackMeta?.mainsHub &&
    row.track_id !== 'tech_prelims' &&
    !(await isMainsHubUnlockedForLength(req.user!.id, trackMeta.mainsHub, row.question_count))
  ) {
    const hubMeta = MAINS_HUB_META[trackMeta.mainsHub];
    res.status(403).json({
      error: `Locked — Clear ${hubMeta.requiredPrelimsLabel} (${row.question_count} Qs or 100 Qs) Mock Test 1 (≥40%) to unlock ${hubMeta.title}.`,
    });
    return;
  }

  const questions = parseJsonCol<McqQuestion[]>(row.questions_json);
  res.json({
    testId: row.id,
    trackId: row.track_id,
    trackTitle: EXAM_TRACKS[row.track_id].title,
    testNumber: row.test_number,
    difficultyTier: getDifficultyTierInfo(row.test_number),
    questionCount: row.question_count,
    durationMinutes: row.duration_minutes,
    source: row.source,
    cached: true,
    questions: sanitizeQuestionsForExam(questions),
  });
});

async function handleSubmitAttempt(
  userId: number,
  testId: string,
  answers: Record<string, number | null>,
  timeTakenSeconds: number,
  res: Response,
  questionTimings?: Record<string, number>
): Promise<void> {
  const testRow = await dbGet<{
    id: string;
    track_id: ExamTrackId;
    test_number: number;
    question_count: number;
    language?: string;
    test_type?: string;
    paper_id?: string;
    subject?: string;
    topics_json?: unknown;
    difficulty?: string;
    duration_minutes: number;
    source: string;
    questions_json: string;
  }>(
    `SELECT id, track_id, test_number, question_count, language, test_type, paper_id, subject,
            topics_json, difficulty, duration_minutes, source, questions_json
     FROM mock_tests
     WHERE id = ? AND user_id = ?`,
    [testId, userId]
  );

  if (!testRow) {
    res.status(404).json({ error: 'Mock test not found.' });
    return;
  }

  const trackMeta = EXAM_TRACKS[testRow.track_id];
  if (
    trackMeta?.mainsHub &&
    testRow.track_id !== 'tech_prelims' &&
    !(await isMainsHubUnlockedForLength(userId, trackMeta.mainsHub, testRow.question_count))
  ) {
    const hubMeta = MAINS_HUB_META[trackMeta.mainsHub];
    res.status(403).json({
      error: `Locked — Clear ${hubMeta.requiredPrelimsLabel} (${testRow.question_count} Qs or 100 Qs) Mock Test 1 (≥40%) to unlock ${hubMeta.title}.`,
    });
    return;
  }

  const questions = parseJsonCol<McqQuestion[]>(testRow.questions_json);
  const score = evaluateAttempt(testRow.track_id, questions, answers);
  const perQuestionResults = computePerQuestionResults(questions, answers, questionTimings);
  const resolvedTestType =
    testRow.test_type === 'lokseva_practice'
      ? 'lokseva_practice'
      : testRow.test_type === 'subject' || testRow.test_number === 0
      ? 'subject'
      : 'full';
  const resolvedTopics = parseJsonCol<string[]>(
    testRow.topics_json,
    Array.from(new Set(questions.map((q) => q.topic).filter(Boolean))).slice(0, 8)
  );
  const resolvedPaperId =
    testRow.paper_id || (resolvedTestType === 'lokseva_practice' ? resolvedTopics[0] || '' : '');
  const resolvedSubject =
    testRow.subject ||
    (resolvedTestType === 'subject'
      ? score.subjectBreakdown[0]?.subject || questions[0]?.subject || 'Polity'
      : resolvedTestType === 'lokseva_practice'
      ? 'Comprehensive Test'
      : 'All Subjects');
  const resolvedLang = testRow.language || 'mr';
  const resolvedDifficulty = testRow.difficulty || 'mixed';

  const submittedAt = new Date().toISOString();
  const attemptId = await dbInsertReturningId(
    `INSERT INTO test_attempts (
      user_id, mock_test_id, track_id, test_number, question_count,
      test_type, paper_id, subject, topics_json, language, difficulty,
      answers_json, total_correct, total_incorrect, total_unattempted,
      positive_marks, negative_marks, final_score, max_score,
      score_percentage, accuracy_percentage, passed, unlocked_next_test,
      subject_breakdown_json, per_question_results_json, time_taken_seconds, submitted_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING id`,
    [
      userId,
      testRow.id,
      testRow.track_id,
      testRow.test_number,
      testRow.question_count,
      resolvedTestType,
      resolvedPaperId,
      resolvedSubject,
      JSON.stringify(resolvedTopics),
      resolvedLang,
      resolvedDifficulty,
      JSON.stringify(answers),
      score.totalCorrect,
      score.totalIncorrect,
      score.totalUnattempted,
      score.positiveMarks,
      score.negativeMarks,
      score.finalScore,
      score.maxScore,
      score.scorePercentage,
      score.accuracyPercentage,
      score.passed ? 1 : 0,
      null,
      JSON.stringify(score.subjectBreakdown),
      JSON.stringify(perQuestionResults),
      Math.max(0, Math.round(timeTakenSeconds)),
      submittedAt,
      submittedAt,
    ]
  );

  // Never add Lokseva practice questions to the user_seen_questions pool
  if (resolvedTestType !== 'lokseva_practice') {
    await recordUserSeenQuestions(userId, questions).catch(() => {});
  }

  let unlockedNextTest: number | null = null;
  let unlockedMainsHub: {
    id: string;
    title: string;
    marathiTitle: string;
  } | null = null;

  if (score.passed && testRow.test_number >= 1 && resolvedTestType !== 'lokseva_practice') {
    const passRes = await recordLengthSyncedPass(
      userId,
      testRow.track_id,
      testRow.test_number,
      testRow.question_count,
      attemptId
    );
    unlockedNextTest = passRes.unlockedNextTest;
    if (unlockedNextTest !== null) {
      await dbRun(`UPDATE test_attempts SET unlocked_next_test = ? WHERE id = ?`, [
        unlockedNextTest,
        attemptId,
      ]);
    }
    if (passRes.unlockedMainsHub) {
      const hubMeta = MAINS_HUB_META[passRes.unlockedMainsHub];
      unlockedMainsHub = {
        id: hubMeta.id,
        title: hubMeta.title,
        marathiTitle: hubMeta.marathiTitle,
      };
    }
  }

  const reviewQuestions = questions.map((q) => {
    const selected = answers[q.id] ?? null;
    const status =
      selected === null || selected === undefined
        ? 'unattempted'
        : selected === q.correctOptionIndex
        ? 'correct'
        : 'incorrect';
    return {
      ...q,
      selectedOptionIndex: selected,
      status,
    };
  });

  res.json({
    attemptId,
    testId: testRow.id,
    trackId: testRow.track_id,
    trackTitle: EXAM_TRACKS[testRow.track_id].title,
    testNumber: testRow.test_number,
    testType: resolvedTestType,
    paperId: resolvedPaperId,
    sourceCredit: resolvedTestType === 'lokseva_practice' ? 'Source: Lokseva Academy, Pune' : undefined,
    subject: resolvedSubject,
    source: testRow.source,
    timeTakenSeconds: Math.max(0, Math.round(timeTakenSeconds)),
    submittedAt,
    unlockedNextTest,
    unlockedMainsHub,
    score,
    questions: reviewQuestions,
  });
}

testsRouter.post('/tests/:testId/submit', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const testId = String(req.params.testId);
    const { answers = {}, timeTakenSeconds = 0, questionTimings } = req.body as {
      answers?: Record<string, number | null>;
      timeTakenSeconds?: number;
      questionTimings?: Record<string, number>;
    };
    await handleSubmitAttempt(userId, testId, answers, timeTakenSeconds, res, questionTimings);
  } catch (err) {
    console.error('Submit attempt error:', err);
    res.status(500).json({ error: 'Failed to submit test attempt.' });
  }
});

testsRouter.post('/attempts', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { testId, mockTestId, answers = {}, timeTakenSeconds = 0, questionTimings } = req.body as {
      testId?: string;
      mockTestId?: string;
      answers?: Record<string, number | null>;
      timeTakenSeconds?: number;
      questionTimings?: Record<string, number>;
    };
    const resolvedTestId = String(testId || mockTestId || '').trim();
    if (!resolvedTestId) {
      res.status(400).json({ error: 'testId is required.' });
      return;
    }
    await handleSubmitAttempt(userId, resolvedTestId, answers, timeTakenSeconds, res, questionTimings);
  } catch (err) {
    console.error('POST /attempts error:', err);
    res.status(500).json({ error: 'Failed to save test attempt.' });
  }
});

testsRouter.get('/attempts/:attemptId', requireAuth, async (req: AuthenticatedRequest, res) => {
  setNoStoreHeaders(res);
  const attemptId = Number(req.params.attemptId);
  const row = await dbGet<{
    id: number;
    mock_test_id: string;
    track_id: ExamTrackId;
    test_number: number;
    question_count: number;
    answers_json: string;
    total_correct: number;
    total_incorrect: number;
    total_unattempted: number;
    positive_marks: number;
    negative_marks: number;
    final_score: number;
    max_score: number;
    score_percentage: number;
    accuracy_percentage: number;
    passed: number;
    unlocked_next_test: number | null;
    subject_breakdown_json: string;
    time_taken_seconds: number;
    submitted_at: string;
    questions_json: string;
    source: string;
  }>(
    `SELECT a.*, m.questions_json, m.source
     FROM test_attempts a
     JOIN mock_tests m ON m.id = a.mock_test_id
     WHERE a.id = ? AND a.user_id = ?`,
    [attemptId, req.user!.id]
  );

  if (!row) {
    res.status(404).json({ error: 'Attempt not found.' });
    return;
  }

  const questions = parseJsonCol<McqQuestion[]>(row.questions_json);
  const answers = parseJsonCol<Record<string, number | null>>(row.answers_json);
  const trackMeta = EXAM_TRACKS[row.track_id];
  const recomputedScore = evaluateAttempt(row.track_id, questions, answers);

  const reviewQuestions = questions.map((q) => {
    const selected = answers[q.id] ?? null;
    const status =
      selected === null || selected === undefined
        ? 'unattempted'
        : selected === q.correctOptionIndex
        ? 'correct'
        : 'incorrect';
    return {
      ...q,
      selectedOptionIndex: selected,
      status,
    };
  });

  res.json({
    attemptId: row.id,
    testId: row.mock_test_id,
    trackId: row.track_id,
    trackTitle: trackMeta.title,
    testNumber: row.test_number,
    source: row.source,
    timeTakenSeconds: row.time_taken_seconds,
    submittedAt: toIsoString(row.submitted_at),
    unlockedNextTest: row.unlocked_next_test,
    score: {
      trackId: row.track_id,
      totalQuestions: row.question_count,
      totalCorrect: row.total_correct,
      totalIncorrect: row.total_incorrect,
      totalUnattempted: row.total_unattempted,
      marksPerCorrect: trackMeta.marksPerCorrect,
      negativeMarksPerIncorrect: trackMeta.negativeMarksPerIncorrect,
      positiveMarks: row.positive_marks,
      negativeMarks: row.negative_marks,
      finalScore: row.final_score,
      maxScore: row.max_score,
      scorePercentage: row.score_percentage,
      accuracyPercentage: row.accuracy_percentage,
      passed: row.passed === 1,
      passingPercentage: trackMeta.passingPercentage,
      subjectBreakdown: parseJsonCol(row.subject_breakdown_json, recomputedScore.subjectBreakdown),
      topicBreakdown: recomputedScore.topicBreakdown,
      weakTopics: recomputedScore.weakTopics,
    },
    questions: reviewQuestions,
  });
});

testsRouter.get('/attempts', requireAuth, async (req: AuthenticatedRequest, res) => {
  setNoStoreHeaders(res);
  const trackId = typeof req.query.trackId === 'string' ? req.query.trackId.trim() : '';
  const testNumberParam =
    typeof req.query.testNumber === 'string' && req.query.testNumber.trim()
      ? Number(req.query.testNumber)
      : null;

  let sql = `
    SELECT id, mock_test_id, track_id, test_number, question_count,
           test_type, paper_id, subject, topics_json, language, difficulty,
           total_correct, total_incorrect, total_unattempted,
           final_score, max_score, score_percentage, accuracy_percentage, passed,
           subject_breakdown_json, per_question_results_json, time_taken_seconds,
           submitted_at, created_at
    FROM test_attempts
    WHERE user_id = ?`;
  const params: (string | number)[] = [req.user!.id];

  if (trackId) {
    sql += ` AND track_id = ?`;
    params.push(trackId);
  }
  if (testNumberParam !== null && Number.isInteger(testNumberParam)) {
    sql += ` AND test_number = ?`;
    params.push(testNumberParam);
  }

  sql += ` ORDER BY id DESC LIMIT 200`;

  const rows = await dbAll<{
    id: number;
    mock_test_id: string;
    track_id: ExamTrackId;
    test_number: number;
    question_count: number;
    test_type: string;
    paper_id?: string;
    subject: string;
    topics_json: unknown;
    language: string;
    difficulty: string;
    total_correct: number;
    total_incorrect: number;
    total_unattempted: number;
    final_score: number;
    max_score: number;
    score_percentage: number;
    accuracy_percentage: number;
    passed: number;
    subject_breakdown_json: unknown;
    per_question_results_json: unknown;
    time_taken_seconds: number;
    submitted_at: string;
    created_at: string;
  }>(sql, params);

  res.json({
    attempts: rows.map((r) => {
      let subjectBreakdown: Array<{ subject?: string }> = [];
      try {
        subjectBreakdown = parseJsonCol(r.subject_breakdown_json, []);
      } catch {
        subjectBreakdown = [];
      }
      const resolvedSubject =
        r.subject ||
        (r.test_number === 0 ? subjectBreakdown[0]?.subject || 'Polity' : 'All Subjects');
      return {
        attemptId: r.id,
        mockTestId: r.mock_test_id,
        trackId: r.track_id,
        trackTitle: EXAM_TRACKS[r.track_id]?.title ?? r.track_id,
        trackMarathiTitle: EXAM_TRACKS[r.track_id]?.marathiTitle ?? r.track_id,
        testNumber: r.test_number,
        testType: (r.test_type || (r.test_number === 0 ? 'subject' : 'full')) as 'full' | 'subject' | 'lokseva_practice',
        paperId: r.paper_id || (r.test_type === 'lokseva_practice' ? parseJsonCol<string[]>(r.topics_json, [])[0] || '' : ''),
        subject: resolvedSubject,
        topics: parseJsonCol<string[]>(r.topics_json, []),
        language: r.language || 'mr',
        difficulty: r.difficulty || 'mixed',
        questionCount: r.question_count,
        totalCorrect: r.total_correct,
        totalIncorrect: r.total_incorrect,
        totalUnattempted: r.total_unattempted,
        finalScore: r.final_score,
        maxScore: r.max_score,
        scorePercentage: r.score_percentage,
        accuracyPercentage: r.accuracy_percentage,
        passed: r.passed === 1,
        subjectBreakdown,
        perQuestionResults: parseJsonCol(r.per_question_results_json, []),
        timeTakenSeconds: r.time_taken_seconds,
        submittedAt: toIsoString(r.submitted_at),
        createdAt: toIsoString(r.created_at || r.submitted_at),
      };
    }),
  });
});
