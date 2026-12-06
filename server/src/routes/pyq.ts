import { Router } from 'express';
import multer from 'multer';
import { dbAll, dbInsertReturningId, parseJsonCol, toIsoString } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { DIFFICULTY_TIERS, EXAM_TRACKS } from '../data/syllabusKnowledgeBase.js';
import { analyzePyqWithGemini, resolveGeminiApiKey } from '../services/geminiService.js';
import type { ExamTrackId } from '../types.js';

export const pyqRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

pyqRouter.get('/syllabus', (_req, res) => {
  res.json({
    tracks: Object.values(EXAM_TRACKS),
    difficultyTiers: DIFFICULTY_TIERS,
  });
});

pyqRouter.get('/analyses', requireAuth, async (req: AuthenticatedRequest, res) => {
  const rows = await dbAll<{
    id: number;
    track_id: string;
    title: string;
    source_type: string;
    analysis_json: string;
    created_at: string;
  }>(
    `SELECT id, track_id, title, source_type, analysis_json, created_at
     FROM pyq_analyses
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 10`,
    [req.user!.id]
  );

  res.json({
    analyses: rows.map((r) => ({
      id: r.id,
      trackId: r.track_id,
      title: r.title,
      sourceType: r.source_type,
      analysis: parseJsonCol(r.analysis_json),
      createdAt: toIsoString(r.created_at),
    })),
  });
});

pyqRouter.post('/analyze', requireAuth, upload.single('file'), async (req: AuthenticatedRequest, res) => {
  try {
    const trackId = (req.body.trackId || 'group_b') as ExamTrackId;
    if (!EXAM_TRACKS[trackId]) {
      res.status(400).json({ error: 'Invalid exam track selected.' });
      return;
    }

    const { apiKey } = resolveGeminiApiKey();
    if (!apiKey) {
      res.status(503).json({
        error: 'Server Gemini AI service is not configured.',
      });
      return;
    }

    const textContent = (req.body.textContent || '').trim();
    const file = req.file;

    if (!file && textContent.length < 30) {
      res.status(400).json({
        error: 'Please upload a PYQ PDF or paste at least 30 characters of PYQ text.',
      });
      return;
    }

    let sourceType: 'pdf' | 'text' = 'text';
    let pdfBuffer: Buffer | undefined;
    let effectiveText: string | undefined = textContent;
    let title = (req.body.title || '').trim();

    if (file) {
      if (file.mimetype === 'application/pdf') {
        sourceType = 'pdf';
        pdfBuffer = file.buffer;
        title = title || file.originalname;
      } else if (file.mimetype.startsWith('text/')) {
        sourceType = 'text';
        effectiveText = file.buffer.toString('utf-8');
        title = title || file.originalname;
      } else {
        res.status(400).json({ error: 'Only PDF or plain text files are supported.' });
        return;
      }
    } else {
      title = title || `${EXAM_TRACKS[trackId].title} PYQ Snippet`;
    }

    const analysis = await analyzePyqWithGemini({
      apiKey,
      trackId,
      textContent: effectiveText,
      pdfBuffer,
    });

    const now = new Date().toISOString();
    const id = await dbInsertReturningId(
      `INSERT INTO pyq_analyses (user_id, track_id, title, source_type, analysis_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       RETURNING id`,
      [req.user!.id, trackId, title, sourceType, JSON.stringify(analysis), now]
    );

    res.json({
      id,
      trackId,
      title,
      sourceType,
      analysis,
      createdAt: now,
    });
  } catch (err) {
    console.error('PYQ analysis error:', err);
    const message = err instanceof Error ? err.message : 'Failed to analyze PYQ content.';
    res.status(500).json({ error: message });
  }
});
