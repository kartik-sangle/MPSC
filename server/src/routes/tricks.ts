import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import {
  dbAll,
  dbGet,
  dbInsertReturningId,
  dbRun,
  parseJsonCol,
  toIsoString,
} from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import {
  extractTricksFromPdfTextWithGemini,
  generateTrickWithGemini,
  hasAnyAiProviderKey,
  resolveGeminiApiKey,
} from '../services/geminiService.js';
import {
  customTrickRowToCard,
  normalizeSubjectLabel,
  parseRawPdfTextToTrickCards,
} from '../services/pdfTrickParser.js';
import type { PdfTrickCardDraft, TrickCard, TrickSubjectId } from '../types.js';

export const tricksRouter = Router();
tricksRouter.use(requireAuth);

const pdfMemoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
});

const VALID_SUBJECTS = new Set<TrickSubjectId>([
  'maths_reasoning',
  'marathi_grammar',
  'english_grammar',
  'geography',
  'history',
  'polity',
  'economics',
  'science',
]);

function normalizeTopicKey(topic: string, subjectId?: TrickSubjectId): string {
  const cleanTopic = topic
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  return `${subjectId ?? 'auto'}::${cleanTopic}`;
}

function inferSubjectFromTopic(topic: string): TrickSubjectId {
  const q = topic.toLowerCase();
  if (/syllog|cube|square|clock|calendar|percent|ratio|profit|train|lcm|math|reasoning|घनमूळ|वर्ग|कॅलेंडर/.test(q)) {
    return 'maths_reasoning';
  }
  if (/मराठी|प्रयोग|समास|संधी|अलंकार|विभक्ती|prayog|samas|alankar|sandhi/.test(q)) {
    return 'marathi_grammar';
  }
  if (/tense|voice|passive|conditional|article|preposition|narration|clause|idiom|grammar/.test(q)) {
    return 'english_grammar';
  }
  if (/river|नद्या|mountain|ghat|घाट|soil|monsoon|geography|भूगोल|maharashtra|sahyadri/.test(q)) {
    return 'geography';
  }
  if (/history|इतिहास|revolt|1857|reformer|phule|ambedkar|gandhi|chronology|congress/.test(q)) {
    return 'history';
  }
  if (/rbi|repo|inflation|fiscal|budget|gdp|poverty|five year|economics|अर्थशास्त्र|gst/.test(q)) {
    return 'economics';
  }
  if (/vitamin|disease|mirror|lens|acid|cell|plant|taxonomy|physics|chem|biology|science|विज्ञान/.test(q)) {
    return 'science';
  }
  return 'polity';
}

function buildFallbackTrick(
  trickId: string,
  topic: string,
  subjectId: TrickSubjectId
): TrickCard {
  const now = new Date().toISOString();
  return {
    id: trickId,
    subjectId,
    title: {
      mr: `${topic} — MPSC अभ्यास व एलिमिनेशन फ्रेमवर्क`,
      en: `${topic} — MPSC Study & Elimination Framework`,
    },
    tags: [topic.toLowerCase(), subjectId, 'custom'],
    trick: {
      mr: `१) '${topic}' या घटकाचे मूळ नियम, कलमे/सूत्रे आणि अपवाद (Exceptions) ३-बिंदू कार्डवर एकाच पानावर लिहा.\n२) समान दिसणाऱ्या संज्ञा किंवा जोड्यांमध्ये १ मुख्य फरक (Anchor Word) अधोरेखित करा.`,
      en: `1) Distill '${topic}' into Core Rule + Primary Key Figures/Articles + Exceptions on one compact 3-line note.\n2) Highlight the single differentiator (anchor keyword) between lookalike concepts.`,
    },
    example: {
      mr: `'${topic}' वर मागील ५ वर्षांचे MPSC गट-ब/क व राज्यसेवा PYQ प्रश्न सोडवताना प्रत्येक पर्याय 'का बरोबर' आणि बाकी ३ 'का चूक' ते लिहून काढा.`,
      en: `Take 3 recent MPSC Prelims/Mains PYQs on '${topic}' and note why the 1 option is right AND the exact flaw in the 3 distractors.`,
    },
    howMpscAsks: {
      mr: `MPSC बहुतांश वेळा या टॉपिकवर अ-ब बहु-विधान प्रश्न, ४ जोड्या जुळवा (Match the Pairs) किंवा 'अयोग्य विधान/जोडी ओळखा' असे प्रश्न विचारते.`,
      en: `MPSC typically tests '${topic}' via Multi-Statement (A/B/C/D), Match-the-Pairs, or 'Identify the Incorrect Statement/Pair' formats.`,
    },
    trapAlert: {
      mr: `अतिशयोक्त शब्द ('फक्त / नेहमी / सर्व'), बदललेली वर्षे किंवा उलटा क्रम (चढता vs उतरता) तपासल्याशिवाय उत्तर लॉक करू नका (-0.25/-0.50 सापळा).`,
      en: `Never lock an answer without checking extreme qualifiers ('Only/Always'), swapped dates/numbers, or reversed sequences (-0.25 / -0.50 trap).`,
    },
    source: 'curated_fallback',
    createdAt: now,
  };
}

// GET /api/tricks — load user's saved PDF-imported + AI custom tricks & DB bookmarks
tricksRouter.get('/', async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;

  const pdfTrickRows = await dbAll<{
    id: number;
    subject: string;
    title_mr: string;
    title_en: string;
    trick_mr: string;
    trick_en: string;
    example_mr: string;
    example_en: string;
    mpsc_pattern_mr: string;
    mpsc_pattern_en: string;
    trap_alert_mr: string;
    trap_alert_en: string;
    created_at: string;
  }>(
    `SELECT id, subject, title_mr, title_en, trick_mr, trick_en,
            example_mr, example_en, mpsc_pattern_mr, mpsc_pattern_en,
            trap_alert_mr, trap_alert_en, created_at
     FROM custom_tricks
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );

  const importedCards: TrickCard[] = pdfTrickRows.map((row) =>
    customTrickRowToCard({
      ...row,
      created_at: toIsoString(row.created_at),
    })
  );

  const customRows = await dbAll<{
    trick_json: string;
    source: string;
    created_at: string;
  }>(
    `SELECT trick_json, source, created_at
     FROM user_custom_tricks
     WHERE user_id = ?
     ORDER BY id DESC`,
    [userId]
  );

  const aiTricks: TrickCard[] = customRows.map((row) => {
    const parsed = parseJsonCol<TrickCard>(row.trick_json);
    return {
      ...parsed,
      source: (row.source as TrickCard['source']) || parsed.source || 'gemini',
      createdAt: parsed.createdAt || toIsoString(row.created_at),
    };
  });

  const bookmarkRows = await dbAll<{ trick_id: string }>(
    'SELECT trick_id FROM user_trick_bookmarks WHERE user_id = ?',
    [userId]
  );

  res.json({
    customTricks: [...importedCards, ...aiTricks],
    bookmarkIds: bookmarkRows.map((b) => b.trick_id),
  });
});

async function bulkInsertCustomTricks(
  userId: number,
  drafts: PdfTrickCardDraft[]
): Promise<TrickCard[]> {
  const saved: TrickCard[] = [];
  const now = new Date().toISOString();

  for (const d of drafts) {
    const subject = normalizeSubjectLabel(d.subject);
    const titleMr = (d.title_mr || d.title_en || 'MPSC Trick').trim().slice(0, 240);
    const titleEn = (d.title_en || d.title_mr || 'MPSC Trick').trim().slice(0, 240);
    const trickMr = (d.trick_mr || d.trick_en || '').trim();
    const trickEn = (d.trick_en || d.trick_mr || '').trim();
    if (!trickMr && !trickEn) continue;

    const exampleMr = (d.example_mr || d.example_en || trickMr).trim();
    const exampleEn = (d.example_en || d.example_mr || trickEn).trim();
    const patternMr = (d.mpsc_pattern_mr || d.mpsc_pattern_en || '').trim();
    const patternEn = (d.mpsc_pattern_en || d.mpsc_pattern_mr || '').trim();
    const trapMr = (d.trap_alert_mr || d.trap_alert_en || '').trim();
    const trapEn = (d.trap_alert_en || d.trap_alert_mr || '').trim();

    const newId = await dbInsertReturningId(
      `INSERT INTO custom_tricks (
        user_id, subject, title_mr, title_en, trick_mr, trick_en,
        example_mr, example_en, mpsc_pattern_mr, mpsc_pattern_en,
        trap_alert_mr, trap_alert_en, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING id`,
      [
        userId,
        subject,
        titleMr,
        titleEn,
        trickMr,
        trickEn,
        exampleMr,
        exampleEn,
        patternMr,
        patternEn,
        trapMr,
        trapEn,
        now,
      ]
    );

    saved.push(
      customTrickRowToCard({
        id: newId,
        subject,
        title_mr: titleMr,
        title_en: titleEn,
        trick_mr: trickMr,
        trick_en: trickEn,
        example_mr: exampleMr,
        example_en: exampleEn,
        mpsc_pattern_mr: patternMr,
        mpsc_pattern_en: patternEn,
        trap_alert_mr: trapMr,
        trap_alert_en: trapEn,
        created_at: now,
      })
    );
  }

  return saved;
}

// POST /api/tricks/import-pdf — extract raw text in memory (NO PDF stored), convert to bilingual cards
tricksRouter.post(
  '/import-pdf',
  pdfMemoryUpload.single('file'),
  async (req: AuthenticatedRequest, res) => {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'Please select a .pdf file to import tricks from.' });
        return;
      }

      const isPdf =
        file.mimetype === 'application/pdf' ||
        file.originalname.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        res.status(400).json({ error: 'Only .pdf files are supported.' });
        return;
      }

      const rawSubject = typeof req.body.subjectFilter === 'string' ? req.body.subjectFilter : 'all';
      const subjectFilter: TrickSubjectId | 'all' = VALID_SUBJECTS.has(
        rawSubject as TrickSubjectId
      )
        ? (rawSubject as TrickSubjectId)
        : 'all';
      const shouldSaveDirectly = req.body.save !== 'false' && req.query.preview !== 'true';

      let extractedText = '';
      const parser = new PDFParse({ data: file.buffer });
      try {
        const result = await parser.getText();
        extractedText = (result.text || '').trim();
      } finally {
        await parser.destroy().catch(() => {});
      }

      if (extractedText.length < 30) {
        res.status(422).json({
          error:
            'Could not extract selectable text from this PDF. Please upload a text-based PDF (not a blank scan).',
        });
        return;
      }

      const { apiKey } = resolveGeminiApiKey();
      let cards: PdfTrickCardDraft[] = [];
      let source: 'gemini' | 'curated_fallback' = 'curated_fallback';

      if (hasAnyAiProviderKey(apiKey ?? undefined)) {
        try {
          cards = await extractTricksFromPdfTextWithGemini({
            apiKey: apiKey ?? undefined,
            rawText: extractedText,
            subjectFilter,
          });
          source = 'gemini';
        } catch (geminiErr) {
          console.warn('AI PDF trick extraction fallback triggered:', geminiErr);
        }
      }

      if (cards.length === 0) {
        cards = parseRawPdfTextToTrickCards(extractedText, subjectFilter);
        source = 'curated_fallback';
      }

      if (cards.length === 0) {
        res.status(422).json({
          error: 'No structured tricks or study notes could be extracted from this PDF.',
        });
        return;
      }

      if (!shouldSaveDirectly) {
        res.json({
          cards,
          insertedCount: 0,
          source,
          previewOnly: true,
        });
        return;
      }

      const savedTricks = await bulkInsertCustomTricks(req.user!.id, cards);
      res.json({
        cards,
        savedTricks,
        insertedCount: savedTricks.length,
        source,
        previewOnly: false,
      });
    } catch (err) {
      console.error('Tricks PDF import error:', err);
      res.status(500).json({ error: 'Failed to extract tricks from PDF.' });
    }
  }
);

// POST /api/tricks/custom/bulk — persist reviewed/edited PDF trick checklist cards
tricksRouter.post('/custom/bulk', async (req: AuthenticatedRequest, res) => {
  try {
    const bodyCards = (req.body as { cards?: PdfTrickCardDraft[] }).cards;
    if (!Array.isArray(bodyCards) || bodyCards.length === 0) {
      res.status(400).json({ error: 'At least one trick card must be selected to save.' });
      return;
    }

    const savedTricks = await bulkInsertCustomTricks(req.user!.id, bodyCards.slice(0, 30));
    res.json({
      savedTricks,
      insertedCount: savedTricks.length,
    });
  } catch (err) {
    console.error('Tricks custom bulk save error:', err);
    res.status(500).json({ error: 'Could not save imported trick cards.' });
  }
});

// POST /api/tricks/bookmarks — toggle or explicitly set bookmark in DB
tricksRouter.post('/bookmarks', async (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { trickId, bookmarked } = req.body as {
    trickId?: string;
    bookmarked?: boolean;
  };

  if (!trickId || typeof trickId !== 'string' || trickId.trim().length === 0) {
    res.status(400).json({ error: 'trickId is required.' });
    return;
  }

  const cleanId = trickId.trim().slice(0, 120);
  const existing = await dbGet<{ trick_id?: string }>(
    'SELECT trick_id FROM user_trick_bookmarks WHERE user_id = ? AND trick_id = ?',
    [userId, cleanId]
  );

  const shouldBookmark =
    typeof bookmarked === 'boolean' ? bookmarked : !Boolean(existing);

  if (shouldBookmark && !existing) {
    await dbRun(
      `INSERT INTO user_trick_bookmarks (user_id, trick_id, created_at)
       VALUES (?, ?, ?)
       ON CONFLICT(user_id, trick_id) DO NOTHING`,
      [userId, cleanId, new Date().toISOString()]
    );
  } else if (!shouldBookmark && existing) {
    await dbRun(
      'DELETE FROM user_trick_bookmarks WHERE user_id = ? AND trick_id = ?',
      [userId, cleanId]
    );
  }

  const bookmarkRows = await dbAll<{ trick_id: string }>(
    'SELECT trick_id FROM user_trick_bookmarks WHERE user_id = ?',
    [userId]
  );

  res.json({
    trickId: cleanId,
    bookmarked: shouldBookmark,
    bookmarkIds: bookmarkRows.map((b) => b.trick_id),
  });
});

// POST /api/tricks/generate — generate & SQLite-cache a bilingual MPSC trick card
tricksRouter.post('/generate', async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    const { topic, subjectId } = req.body as {
      topic?: string;
      subjectId?: TrickSubjectId;
    };

    const cleanTopic = typeof topic === 'string' ? topic.trim() : '';
    if (cleanTopic.length < 2 || cleanTopic.length > 160) {
      res.status(400).json({
        error: 'Please enter a valid MPSC topic (2 to 160 characters).',
      });
      return;
    }

    const requestedSubject =
      subjectId && VALID_SUBJECTS.has(subjectId) ? subjectId : undefined;
    const cacheKey = normalizeTopicKey(cleanTopic, requestedSubject);

    // 1. Strict cache lookup first (avoids duplicate Gemini calls)
    const cachedRow = await dbGet<{ trick_json: string; source: string; created_at: string }>(
      'SELECT trick_json, source, created_at FROM ai_trick_cache WHERE cache_key = ?',
      [cacheKey]
    );

    if (cachedRow) {
      const cachedTrick = parseJsonCol<TrickCard>(cachedRow.trick_json);
      const now = new Date().toISOString();
      await dbRun(
        `INSERT INTO user_custom_tricks
         (user_id, trick_id, subject_id, topic, trick_json, source, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(user_id, trick_id) DO NOTHING`,
        [
          userId,
          cachedTrick.id,
          cachedTrick.subjectId,
          cleanTopic,
          JSON.stringify(cachedTrick),
          cachedRow.source,
          now,
        ]
      );

      res.json({
        trick: cachedTrick,
        cached: true,
        source: cachedRow.source,
      });
      return;
    }

    const trickId = `ai-${crypto
      .createHash('sha1')
      .update(`${cacheKey}:${Date.now()}`)
      .digest('hex')
      .slice(0, 12)}`;

    const resolvedKey = resolveGeminiApiKey();
    let generatedTrick: TrickCard;
    let source: 'gemini' | 'curated_fallback' = 'curated_fallback';
    let aiNotice: string | undefined;

    if (hasAnyAiProviderKey(resolvedKey.apiKey ?? undefined)) {
      try {
        generatedTrick = await generateTrickWithGemini({
          apiKey: resolvedKey.apiKey ?? undefined,
          topic: cleanTopic,
          subjectId: requestedSubject,
          trickId,
        });
        source = 'gemini';

        // Cache successful Gemini generations globally in DB
        await dbRun(
          `INSERT INTO ai_trick_cache
           (cache_key, subject_id, topic, trick_json, source, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(cache_key) DO UPDATE SET
             subject_id = excluded.subject_id,
             topic = excluded.topic,
             trick_json = excluded.trick_json,
             source = excluded.source,
             created_at = excluded.created_at`,
          [
            cacheKey,
            generatedTrick.subjectId,
            cleanTopic,
            JSON.stringify(generatedTrick),
            'gemini',
            generatedTrick.createdAt || new Date().toISOString(),
          ]
        );
      } catch (geminiErr) {
        console.error(
          'Gemini trick generation error, falling back to structured template:',
          geminiErr
        );
        const inferredSubject =
          requestedSubject ?? inferSubjectFromTopic(cleanTopic);
        generatedTrick = buildFallbackTrick(
          trickId,
          cleanTopic,
          inferredSubject
        );
        source = 'curated_fallback';
        aiNotice = 'curated_fallback';
      }
    } else {
      const inferredSubject =
        requestedSubject ?? inferSubjectFromTopic(cleanTopic);
      generatedTrick = buildFallbackTrick(trickId, cleanTopic, inferredSubject);
      source = 'curated_fallback';
      aiNotice = 'curated_fallback';
    }

    await dbRun(
      `INSERT INTO user_custom_tricks
       (user_id, trick_id, subject_id, topic, trick_json, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, trick_id) DO UPDATE SET
         subject_id = excluded.subject_id,
         topic = excluded.topic,
         trick_json = excluded.trick_json,
         source = excluded.source,
         created_at = excluded.created_at`,
      [
        userId,
        generatedTrick.id,
        generatedTrick.subjectId,
        cleanTopic,
        JSON.stringify(generatedTrick),
        source,
        generatedTrick.createdAt || new Date().toISOString(),
      ]
    );

    res.json({
      trick: generatedTrick,
      cached: false,
      source,
      aiNotice,
    });
  } catch (err) {
    console.error('Tricks generate endpoint error:', err);
    res.status(500).json({ error: 'Could not generate trick card.' });
  }
});

async function deleteUserTrickById(userId: number, rawTrickId: string): Promise<void> {
  const trimmed = rawTrickId.trim();
  const numericPart = trimmed.startsWith('ct-') ? trimmed.slice(3) : trimmed;
  if (/^\d+$/.test(numericPart)) {
    await dbRun('DELETE FROM custom_tricks WHERE user_id = ? AND id = ?', [
      userId,
      Number(numericPart),
    ]);
  }
  await dbRun(
    'DELETE FROM user_custom_tricks WHERE user_id = ? AND trick_id = ?',
    [userId, trimmed]
  );
  await dbRun(
    'DELETE FROM user_trick_bookmarks WHERE user_id = ? AND trick_id = ?',
    [userId, trimmed]
  );
}

// DELETE /api/tricks/custom/:trickId — remove a custom trick from user's library
tricksRouter.delete('/custom/:trickId', async (req: AuthenticatedRequest, res) => {
  const trickId = String(req.params.trickId ?? '');
  await deleteUserTrickById(req.user!.id, trickId);
  res.json({ deleted: true, trickId });
});

// DELETE /api/tricks/:id — remove either a PDF-imported custom_tricks card or AI custom trick
tricksRouter.delete('/:id', async (req: AuthenticatedRequest, res) => {
  const trickId = String(req.params.id ?? '');
  await deleteUserTrickById(req.user!.id, trickId);
  res.json({ deleted: true, trickId });
});
