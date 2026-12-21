import crypto from 'node:crypto';
import { Router, type NextFunction, type Response } from 'express';
import { getWhitelistedMemberId } from '../config/whitelist.js';
import { dbAll, dbRun, parseJsonCol, toIsoString } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { ALL_OBJECTIVE_TRACK_IDS, EXAM_TRACKS, getDifficultyTierInfo } from '../data/syllabusKnowledgeBase.js';
import {
  getSubjectBlueprint,
  scaleSubjectTestMinutes,
  SUBJECT_TEST_BLUEPRINTS,
} from '../data/subjectTestBlueprints.js';
import { buildFallbackQuestionsFromCounts } from '../data/fallbackQuestionsCore.js';
import {
  formatFriendlyAiError,
  generateCustomTopicQuestionsWithGemini,
  hasAnyAiProviderKey,
  resolveGeminiApiKey,
} from '../services/geminiService.js';
import {
  createReferenceMaterial,
  deleteReferenceMaterial,
  getReferenceMaterialById,
  getUserSeenQuestionStems,
  listBankQuestionsForAdmin,
  listQuestionReportsForAdmin,
  listReferenceMaterials,
  queryReusableQuestions,
  reviewQuestionReport,
  saveApprovedQuestionsToBank,
  submitQuestionReport,
} from '../services/questionBankService.js';
import { randomizeQuestionsAndOptions } from '../services/questionRandomizer.js';
import { normalizeStemKey, type QuestionDifficulty, type ValidatableMcq } from '../services/questionValidator.js';
import type { BilingualText, ExamTrackId, McqQuestion, SubjectBreakdownItem } from '../types.js';

export const questionsRouter = Router();

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const memberId = req.user?.phone ? getWhitelistedMemberId(req.user.phone) : null;
  if (memberId !== 1) {
    res.status(403).json({
      error: 'Admin review access is restricted to the platform administrator.',
    });
    return;
  }
  next();
}

function sanitizeForExam(questions: McqQuestion[]) {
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
  }));
}

questionsRouter.get('/questions/references', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const items = await listReferenceMaterials(req.user!.id);
    res.json({ references: items });
  } catch (err) {
    console.error('List reference materials error:', err);
    res.status(500).json({ error: 'Failed to load reference materials.' });
  }
});

questionsRouter.post('/questions/references', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { title, subject, topic = '', content } = req.body as {
      title?: string;
      subject?: string;
      topic?: string;
      content?: string;
    };
    if (!title?.trim() || !subject?.trim() || !content || content.trim().length < 30) {
      res.status(400).json({
        error: 'Provide a title, subject, and at least 30 characters of factual reference material.',
      });
      return;
    }
    const created = await createReferenceMaterial(req.user!.id, {
      title,
      subject,
      topic,
      content,
    });
    res.status(201).json({ reference: created });
  } catch (err) {
    console.error('Create reference material error:', err);
    res.status(500).json({ error: 'Failed to save reference material.' });
  }
});

questionsRouter.delete(
  '/questions/references/:id',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid reference ID.' });
        return;
      }
      const deleted = await deleteReferenceMaterial(req.user!.id, id);
      res.json({ deleted, id });
    } catch (err) {
      console.error('Delete reference material error:', err);
      res.status(500).json({ error: 'Failed to delete reference material.' });
    }
  }
);

/**
 * Custom Exam / Subject / Topic / Difficulty / Language test generator:
 * 1. Reuses active verified questions from DB `question_bank` first (unless freshOnly).
 * 2. Generates missing questions via Gemini strictly grounded in reference material (no invented sources).
 * 3. Runs structural validation + 2nd-AI blind verification pass (discards mismatches).
 * 4. Saves newly approved questions into `question_bank` for future reuse and opens an ExamCBT session.
 */
questionsRouter.get('/questions/subject-blueprints', requireAuth, (_req: AuthenticatedRequest, res) => {
  res.json({
    blueprints: SUBJECT_TEST_BLUEPRINTS,
    presetCounts: [10, 20, 25],
    officialMinutesPerQuestion: 0.6,
  });
});

questionsRouter.get('/questions/subject-history', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const rows = await dbAll<{
      id: number;
      mock_test_id: string;
      track_id: ExamTrackId;
      question_count: number;
      total_correct: number;
      total_incorrect: number;
      total_unattempted: number;
      final_score: number;
      max_score: number;
      score_percentage: number;
      accuracy_percentage: number;
      passed: number;
      subject_breakdown_json: unknown;
      time_taken_seconds: number;
      submitted_at: unknown;
    }>(
      `SELECT id, mock_test_id, track_id, question_count,
              total_correct, total_incorrect, total_unattempted,
              final_score, max_score, score_percentage, accuracy_percentage,
              passed, subject_breakdown_json, time_taken_seconds, submitted_at
       FROM test_attempts
       WHERE user_id = ? AND test_number = 0
       ORDER BY id DESC
       LIMIT 60`,
      [userId]
    );

    const perSubjectMap = new Map<
      string,
      {
        subject: string;
        labelEn: string;
        labelMr: string;
        fullCount: number;
        attemptsCount: number;
        bestScorePct: number;
        latestScorePct: number | null;
        totalScorePct: number;
        totalAccuracyPct: number;
        totalQuestionsAttempted: number;
      }
    >();

    for (const bp of SUBJECT_TEST_BLUEPRINTS) {
      perSubjectMap.set(bp.subject, {
        subject: bp.subject,
        labelEn: bp.labelEn,
        labelMr: bp.labelMr,
        fullCount: bp.fullCount,
        attemptsCount: 0,
        bestScorePct: 0,
        latestScorePct: null,
        totalScorePct: 0,
        totalAccuracyPct: 0,
        totalQuestionsAttempted: 0,
      });
    }

    const attempts = rows.map((row) => {
      const breakdown = parseJsonCol<SubjectBreakdownItem[]>(row.subject_breakdown_json);
      const rawSubject =
        Array.isArray(breakdown) && breakdown.length > 0 ? breakdown[0].subject : 'Polity';
      const bp = getSubjectBlueprint(rawSubject);
      const stats = perSubjectMap.get(bp.subject);
      if (stats) {
        stats.attemptsCount += 1;
        stats.bestScorePct = Math.max(stats.bestScorePct, Number(row.score_percentage) || 0);
        if (stats.latestScorePct === null) {
          stats.latestScorePct = Number(row.score_percentage) || 0;
        }
        stats.totalScorePct += Number(row.score_percentage) || 0;
        stats.totalAccuracyPct += Number(row.accuracy_percentage) || 0;
        stats.totalQuestionsAttempted += Number(row.question_count) || 0;
      }

      return {
        attemptId: row.id,
        testId: row.mock_test_id,
        trackId: row.track_id,
        subject: bp.subject,
        subjectLabelEn: bp.labelEn,
        subjectLabelMr: bp.labelMr,
        questionCount: row.question_count,
        totalCorrect: row.total_correct,
        totalIncorrect: row.total_incorrect,
        totalUnattempted: row.total_unattempted,
        finalScore: Number(row.final_score),
        maxScore: Number(row.max_score),
        scorePercentage: Number(row.score_percentage),
        accuracyPercentage: Number(row.accuracy_percentage),
        passed: row.passed === 1,
        timeTakenSeconds: Number(row.time_taken_seconds) || 0,
        submittedAt: toIsoString(row.submitted_at),
      };
    });

    const subjectStats = Array.from(perSubjectMap.values()).map((s) => ({
      subject: s.subject,
      labelEn: s.labelEn,
      labelMr: s.labelMr,
      fullCount: s.fullCount,
      attemptsCount: s.attemptsCount,
      avgScorePct: s.attemptsCount > 0 ? Math.round((s.totalScorePct / s.attemptsCount) * 10) / 10 : 0,
      avgAccuracyPct: s.attemptsCount > 0 ? Math.round((s.totalAccuracyPct / s.attemptsCount) * 10) / 10 : 0,
      bestScorePct: Math.round(s.bestScorePct * 10) / 10,
      latestScorePct: s.latestScorePct,
      totalQuestionsAttempted: s.totalQuestionsAttempted,
    }));

    res.json({ subjectStats, attempts });
  } catch (err) {
    console.error('Subject history error:', err);
    res.status(500).json({ error: 'Failed to load subject test history.' });
  }
});

async function handleSubjectOrCustomGenerate(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const {
      trackId = 'group_b',
      subject,
      topic = '',
      topics = [],
      difficulty = 'mixed',
      language = 'mr',
      count = 15,
      useFullSubjectCount = false,
      referenceMaterialId,
      referenceTitle,
      referenceContent,
      freshOnly = false,
    } = req.body as {
      trackId?: ExamTrackId;
      subject?: string;
      topic?: string;
      topics?: string[];
      difficulty?: QuestionDifficulty | 'mixed';
      language?: 'mr' | 'en';
      count?: number;
      useFullSubjectCount?: boolean;
      referenceMaterialId?: number;
      referenceTitle?: string;
      referenceContent?: string;
      freshOnly?: boolean;
    };

    if (!ALL_OBJECTIVE_TRACK_IDS.includes(trackId)) {
      res.status(400).json({ error: 'Invalid exam track selected.' });
      return;
    }

    const blueprint = getSubjectBlueprint(subject || EXAM_TRACKS[trackId].subjects[0]?.subject || 'Polity');
    const resolvedSubject = blueprint.subject;

    const selectedTopicsInput = Array.isArray(topics)
      ? topics.map((t) => String(t).trim()).filter(Boolean)
      : [];
    if (topic && topic.trim() && !selectedTopicsInput.includes(topic.trim())) {
      selectedTopicsInput.push(topic.trim());
    }

    const matchedTopicMetas = blueprint.topics.filter(
      (meta) =>
        selectedTopicsInput.includes(meta.id) ||
        selectedTopicsInput.includes(meta.labelEn) ||
        selectedTopicsInput.includes(meta.labelMr)
    );
    const topicLabelsForPrompt =
      matchedTopicMetas.length > 0
        ? matchedTopicMetas.map((m) => m.labelEn)
        : selectedTopicsInput.length > 0
        ? selectedTopicsInput
        : blueprint.topics.filter((t) => t.weightPriority === 'high').map((t) => t.labelEn);
    const topicKeywords = Array.from(
      new Set(
        matchedTopicMetas.length > 0
          ? matchedTopicMetas.flatMap((m) => m.matchKeywords)
          : selectedTopicsInput.flatMap((t) => t.toLowerCase().split(/[\s,/&]+/).filter((w) => w.length >= 3))
      )
    );

    const resolvedTopicLabel =
      matchedTopicMetas.length > 0
        ? matchedTopicMetas.map((m) => (language === 'en' ? m.labelEn : m.labelMr)).join(', ')
        : selectedTopicsInput.join(', ') || (language === 'en' ? blueprint.labelEn : blueprint.labelMr);

    const validDiff: QuestionDifficulty | 'mixed' = ['easy', 'medium', 'hard', 'mixed'].includes(difficulty)
      ? difficulty
      : 'mixed';
    const targetCount = useFullSubjectCount
      ? blueprint.fullCount
      : Math.min(25, Math.max(5, Number(count) || blueprint.fullCount));

    let activeRefTitle = referenceTitle?.trim();
    let activeRefContent = referenceContent?.trim();
    let resolvedRefId: number | null = null;

    if (referenceMaterialId) {
      const storedRef = await getReferenceMaterialById(userId, Number(referenceMaterialId));
      if (storedRef) {
        activeRefTitle = storedRef.title;
        activeRefContent = storedRef.content;
        resolvedRefId = storedRef.id;
      }
    }

    const lang: 'mr' | 'en' = language === 'en' ? 'en' : 'mr';
    const excludedStems = await getUserSeenQuestionStems(userId);
    const collected: ValidatableMcq[] = [];

    // 1. Reuse validated DB bank questions matching exact target language & topic keywords (excluding seen questions)
    if (!freshOnly && !activeRefContent) {
      const dbMatches = await queryReusableQuestions({
        subject: resolvedSubject,
        topics: topicKeywords.length > 0 ? topicKeywords : undefined,
        difficulty: validDiff,
        language: lang,
        excludeStems: excludedStems,
        limit: targetCount,
      });
      for (const m of dbMatches) {
        collected.push(m);
        excludedStems.add(normalizeStemKey(m.question.en));
        excludedStems.add(normalizeStemKey(m.question.mr));
      }
    }

    const missing = targetCount - collected.length;
    let discardedCount = 0;
    let source: 'gemini_ai' | 'curated_fallback' = 'curated_fallback';
    let aiNotice: string | undefined;

    // 2. Generate any remaining questions via AI fallback chain (Gemini -> Claude -> OpenAI) + 2nd-AI blind verification
    if (missing > 0) {
      const { apiKey } = resolveGeminiApiKey();
      if (hasAnyAiProviderKey(apiKey ?? undefined)) {
        try {
          const genRes = await generateCustomTopicQuestionsWithGemini({
            apiKey: apiKey ?? undefined,
            trackId,
            subject: resolvedSubject,
            topic: topicLabelsForPrompt.join(', ') || resolvedSubject,
            topics: topicLabelsForPrompt,
            difficulty: validDiff,
            count: missing,
            language: lang,
            referenceTitle: activeRefTitle,
            referenceContent: activeRefContent,
            excludedStems,
            seed: (userId * 997 + Date.now()) % 2147483647,
          });
          discardedCount = genRes.discardedCount;

          if (genRes.approved.length > 0) {
            await saveApprovedQuestionsToBank({
              questions: genRes.approved,
              trackId,
              language: lang,
              referenceMaterialId: resolvedRefId,
            });
            collected.push(...genRes.approved);
            for (const q of genRes.approved) {
              excludedStems.add(normalizeStemKey(q.question.en));
              excludedStems.add(normalizeStemKey(q.question.mr));
            }
            source = 'gemini_ai';
          }
        } catch (err) {
          console.warn('Subject AI generation failed across providers, falling back cleanly:', err);
          aiNotice = formatFriendlyAiError(err, lang);
        }
      }
    } else {
      source = collected.some((q) => q.verifiedBySecondAi) ? 'gemini_ai' : 'curated_fallback';
    }

    // 3. Fill any remaining shortfall cleanly from curated /syllabus seed bank with seen exclusion
    const stillMissing = targetCount - collected.length;
    if (stillMissing > 0) {
      const tierNum = validDiff === 'easy' ? 2 : validDiff === 'hard' ? 8 : 5;
      const fallbackQs = buildFallbackQuestionsFromCounts(
        trackId,
        tierNum,
        { [resolvedSubject]: stillMissing },
        {
          excludedStems,
          topicKeywords,
          difficultyMode: validDiff,
          seed: (userId * 131 + Date.now()) % 2147483647,
        }
      );
      for (const fq of fallbackQs) {
        collected.push({
          ...fq,
          subject: resolvedSubject,
          difficulty: fq.difficulty || (validDiff === 'mixed' ? 'medium' : validDiff),
          source: fq.source || 'MPSC Official Syllabus Practice Bank',
        });
      }
    }

    const finalQuestions = randomizeQuestionsAndOptions(
      collected.slice(0, targetCount),
      Math.abs((userId * 1777 + Date.now()) % 2147483647) || 1,
      { balanceAnswerKey: true }
    );

    const testId = crypto.randomUUID();
    const tierNum = validDiff === 'easy' ? 2 : validDiff === 'hard' ? 8 : 5;
    const durationMinutes = scaleSubjectTestMinutes(finalQuestions.length);
    const now = new Date().toISOString();

    await dbRun(
      `INSERT INTO mock_tests (
        id, user_id, track_id, test_number, question_count, language, difficulty_tier,
        duration_minutes, source, questions_json, created_at
      ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
      [
        testId,
        userId,
        trackId,
        finalQuestions.length,
        lang,
        tierNum,
        durationMinutes,
        source,
        JSON.stringify(finalQuestions),
        now,
      ]
    );

    const trackTitleLabel = `${lang === 'en' ? blueprint.labelEn : blueprint.labelMr} — ${resolvedTopicLabel}`;
    res.json({
      testId,
      trackId,
      trackTitle: trackTitleLabel,
      subject: resolvedSubject,
      testNumber: 0,
      difficultyTier: getDifficultyTierInfo(tierNum),
      questionCount: finalQuestions.length,
      durationMinutes,
      source,
      cached: false,
      discardedBySecondAi: discardedCount,
      aiNotice,
      questions: sanitizeForExam(finalQuestions),
    });
  } catch (err) {
    console.error('Subject/Custom generate error:', err);
    res.status(500).json({ error: 'Failed to build subject-wise practice test.' });
  }
}

questionsRouter.post('/questions/custom-generate', requireAuth, handleSubjectOrCustomGenerate);
questionsRouter.post('/questions/subject-test', requireAuth, handleSubjectOrCustomGenerate);

questionsRouter.post('/questions/retry-wrong', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const {
      trackId = 'group_b',
      subjectLabel = 'Retry Wrong Questions',
      language = 'mr',
      questions = [],
    } = req.body as {
      trackId?: ExamTrackId;
      subjectLabel?: string;
      language?: 'mr' | 'en';
      questions?: McqQuestion[];
    };

    if (!ALL_OBJECTIVE_TRACK_IDS.includes(trackId)) {
      res.status(400).json({ error: 'Invalid exam track selected.' });
      return;
    }
    if (!Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ error: 'No wrong questions provided to retry.' });
      return;
    }

    const sanitizedList: McqQuestion[] = questions
      .slice(0, 50)
      .filter(
        (q) =>
          q &&
          q.question &&
          q.options &&
          Array.isArray(q.options.en) &&
          q.options.en.length === 4 &&
          q.correctOptionIndex >= 0 &&
          q.correctOptionIndex <= 3
      )
      .map((q, idx) => ({
        ...q,
        id: `retry-${Date.now()}-${idx + 1}`,
        questionNumber: idx + 1,
      }));

    if (sanitizedList.length === 0) {
      res.status(400).json({ error: 'Valid wrong questions are required for retry.' });
      return;
    }

    const randomized = randomizeQuestionsAndOptions(
      sanitizedList,
      Math.abs((userId * 313 + Date.now()) % 2147483647) || 1,
      { balanceAnswerKey: true }
    );
    const testId = crypto.randomUUID();
    const durationMinutes = Math.max(2, scaleSubjectTestMinutes(randomized.length));
    const now = new Date().toISOString();
    const lang: 'mr' | 'en' = language === 'en' ? 'en' : 'mr';

    await dbRun(
      `INSERT INTO mock_tests (
        id, user_id, track_id, test_number, question_count, language, difficulty_tier,
        duration_minutes, source, questions_json, created_at
      ) VALUES (?, ?, ?, 0, ?, ?, 5, ?, 'curated_fallback', ?, ?)`,
      [
        testId,
        userId,
        trackId,
        randomized.length,
        lang,
        durationMinutes,
        JSON.stringify(randomized),
        now,
      ]
    );

    res.json({
      testId,
      trackId,
      trackTitle:
        lang === 'en'
          ? `Retry Mistakes — ${subjectLabel}`
          : `चुकीच्या प्रश्नांचा पुन्हा सराव — ${subjectLabel}`,
      testNumber: 0,
      difficultyTier: getDifficultyTierInfo(5),
      questionCount: randomized.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeForExam(randomized),
    });
  } catch (err) {
    console.error('Retry wrong questions error:', err);
    res.status(500).json({ error: 'Failed to create retry test session.' });
  }
});

questionsRouter.post('/questions/report', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const {
      questionId,
      mockTestId = null,
      attemptId = null,
      trackId = null,
      subject = null,
      topic = null,
      questionSnapshot,
      reason,
      details = '',
    } = req.body as {
      questionId?: string;
      mockTestId?: string | null;
      attemptId?: number | null;
      trackId?: string | null;
      subject?: string | null;
      topic?: string | null;
      questionSnapshot?: Record<string, unknown>;
      reason?: string;
      details?: string;
    };

    if (!questionId || !reason?.trim() || !questionSnapshot) {
      res.status(400).json({ error: 'questionId, reason, and questionSnapshot are required.' });
      return;
    }

    const report = await submitQuestionReport({
      userId: req.user!.id,
      questionId,
      mockTestId,
      attemptId,
      trackId,
      subject,
      topic,
      questionSnapshot,
      reason,
      details,
    });

    res.status(201).json({ report });
  } catch (err) {
    console.error('Question report submit error:', err);
    res.status(500).json({ error: 'Failed to submit question report.' });
  }
});

questionsRouter.get(
  '/admin/reports',
  requireAuth,
  requireAdmin,
  async (req: AuthenticatedRequest, res) => {
    try {
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      const reports = await listQuestionReportsForAdmin(status);
      res.json({ reports });
    } catch (err) {
      console.error('Admin list reports error:', err);
      res.status(500).json({ error: 'Failed to load reported questions.' });
    }
  }
);

questionsRouter.patch(
  '/admin/reports/:id',
  requireAuth,
  requireAdmin,
  async (req: AuthenticatedRequest, res) => {
    try {
      const reportId = Number(req.params.id);
      if (!Number.isInteger(reportId) || reportId <= 0) {
        res.status(400).json({ error: 'Invalid report ID.' });
        return;
      }
      const { action, adminNotes, updatedFields } = req.body as {
        action?: 'fix' | 'dismiss' | 'deactivate_question';
        adminNotes?: string;
        updatedFields?: {
          question?: BilingualText;
          options?: { en: [string, string, string, string]; mr: [string, string, string, string] };
          correctOptionIndex?: 0 | 1 | 2 | 3;
          explanation?: BilingualText;
          topic?: string;
          source?: string;
        };
      };

      if (!action || !['fix', 'dismiss', 'deactivate_question'].includes(action)) {
        res.status(400).json({ error: 'Valid action (fix | dismiss | deactivate_question) required.' });
        return;
      }

      const result = await reviewQuestionReport({
        reportId,
        reviewerUserId: req.user!.id,
        action,
        adminNotes,
        updatedFields,
      });

      res.json(result);
    } catch (err) {
      console.error('Admin review report error:', err);
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update report.' });
    }
  }
);

questionsRouter.get(
  '/admin/question-bank',
  requireAuth,
  requireAdmin,
  async (req: AuthenticatedRequest, res) => {
    try {
      const subject = typeof req.query.subject === 'string' ? req.query.subject : undefined;
      const questions = await listBankQuestionsForAdmin(subject);
      res.json({ questions });
    } catch (err) {
      console.error('Admin question bank error:', err);
      res.status(500).json({ error: 'Failed to load question bank.' });
    }
  }
);
