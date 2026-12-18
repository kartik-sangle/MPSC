import crypto from 'node:crypto';
import { Router, type NextFunction, type Response } from 'express';
import { getWhitelistedMemberId } from '../config/whitelist.js';
import { dbRun } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { ALL_OBJECTIVE_TRACK_IDS, EXAM_TRACKS, getDifficultyTierInfo } from '../data/syllabusKnowledgeBase.js';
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
  listBankQuestionsForAdmin,
  listQuestionReportsForAdmin,
  listReferenceMaterials,
  queryReusableQuestions,
  reviewQuestionReport,
  saveApprovedQuestionsToBank,
  submitQuestionReport,
} from '../services/questionBankService.js';
import { getDurationMinutes } from '../services/scoringEngine.js';
import { randomizeQuestionsAndOptions } from '../services/questionRandomizer.js';
import { normalizeStemKey, type QuestionDifficulty, type ValidatableMcq } from '../services/questionValidator.js';
import type { BilingualText, ExamTrackId, McqQuestion } from '../types.js';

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
    topic: q.topic,
    questionType: q.questionType,
    question: q.question,
    options: q.options,
    difficulty: q.difficulty,
    source: q.source,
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
questionsRouter.post(
  '/questions/custom-generate',
  requireAuth,
  async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user!.id;
      const {
        trackId = 'group_c',
        subject,
        topic = '',
        difficulty = 'medium',
        language = 'mr',
        count = 10,
        referenceMaterialId,
        referenceTitle,
        referenceContent,
        freshOnly = false,
      } = req.body as {
        trackId?: ExamTrackId;
        subject?: string;
        topic?: string;
        difficulty?: QuestionDifficulty;
        language?: 'mr' | 'en';
        count?: number;
        referenceMaterialId?: number;
        referenceTitle?: string;
        referenceContent?: string;
        freshOnly?: boolean;
      };

      if (!ALL_OBJECTIVE_TRACK_IDS.includes(trackId)) {
        res.status(400).json({ error: 'Invalid exam track selected.' });
        return;
      }
      const resolvedSubject = (subject || EXAM_TRACKS[trackId].subjects[0]?.subject || 'Polity').trim();
      const resolvedTopic = (topic || resolvedSubject).trim();
      const validDiff: QuestionDifficulty = ['easy', 'medium', 'hard'].includes(difficulty)
        ? difficulty
        : 'medium';
      const targetCount = Math.min(25, Math.max(5, Number(count) || 10));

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
      const excludedStems = new Set<string>();
      const collected: ValidatableMcq[] = [];

      // 1. Reuse validated DB bank questions matching exact target language unless generating purely from new reference notes
      if (!freshOnly && !activeRefContent) {
        const dbMatches = await queryReusableQuestions({
          subject: resolvedSubject,
          topic: topic?.trim() || undefined,
          difficulty: validDiff,
          language: lang,
          limit: targetCount,
        });
        for (const m of dbMatches) {
          collected.push(m);
          excludedStems.add(normalizeStemKey(m.question.en));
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
              topic: resolvedTopic,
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
              }
              source = 'gemini_ai';
            }
          } catch (err) {
            console.warn('Custom AI generation failed across providers, falling back cleanly:', err);
            aiNotice = formatFriendlyAiError(err, lang);
          }
        }
      } else {
        source = collected.some((q) => q.verifiedBySecondAi) ? 'gemini_ai' : 'curated_fallback';
      }

      // 3. Fill any remaining shortfall cleanly from curated MPSC seed bank
      const stillMissing = targetCount - collected.length;
      if (stillMissing > 0) {
        const tierNum = validDiff === 'easy' ? 2 : validDiff === 'medium' ? 5 : 8;
        const fallbackQs = buildFallbackQuestionsFromCounts(
          trackId,
          tierNum,
          { [resolvedSubject]: stillMissing },
          {
            excludedStems: new Set(collected.map((c) => c.question.en.trim())),
            seed: (userId * 131 + Date.now()) % 2147483647,
          }
        );
        for (const fq of fallbackQs) {
          collected.push({
            ...fq,
            difficulty: validDiff,
            source: fq.source || 'MPSC Official Syllabus Practice Bank',
          });
        }
      }

      const finalQuestions = randomizeQuestionsAndOptions(
        collected.slice(0, targetCount),
        Math.abs((userId * 1777 + Date.now()) % 2147483647) || 1
      );

      const testId = crypto.randomUUID();
      const tierNum = validDiff === 'easy' ? 2 : validDiff === 'medium' ? 5 : 8;
      const durationMinutes = getDurationMinutes(trackId, finalQuestions.length);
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

      res.json({
        testId,
        trackId,
        trackTitle: `${EXAM_TRACKS[trackId].title} — ${resolvedTopic}`,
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
      console.error('Custom generate error:', err);
      res.status(500).json({ error: 'Failed to build custom practice test.' });
    }
  }
);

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
