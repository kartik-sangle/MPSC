import { Router } from 'express';
import { dbAll, dbInsertReturningId, parseJsonCol, toIsoString } from '../db/database.js';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js';
import { RAJYA_SEVA_MAINS_DESCRIPTIVE } from '../data/syllabusKnowledgeBase.js';
import {
  evaluateMainsAnswerWithGemini,
  hasAnyAiProviderKey,
  resolveGeminiApiKey,
} from '../services/geminiService.js';
import { isMainsHubUnlocked } from '../services/unlockService.js';
import type { DescriptivePaperId, MainsEvaluationResult } from '../types.js';

export const mainsRouter = Router();

const VALID_PAPERS: DescriptivePaperId[] = [
  'Qualifying Marathi',
  'Qualifying English',
  'Essay',
  'GS I',
  'GS II',
  'GS III',
  'GS IV',
  'Optional Paper 1',
  'Optional Paper 2',
];

function buildFallbackRubricEvaluation(
  paper: DescriptivePaperId,
  questionText: string,
  answerText: string,
  maxMarks: number
): MainsEvaluationResult {
  const words = answerText.trim().split(/\s+/).filter(Boolean).length;
  const hasStructure = answerText.includes('\n') || words >= 60;
  const hasConstitutionalOrData =
    /article|kalm|कलम|act|committee|समिती|maharashtra|महाराष्ट्र|sc |supreme court|sdg|niti|73rd|pesa|satyashodhak/i.test(
      answerText
    );

  let ratio = 0.35;
  if (words >= 80) ratio += 0.15;
  if (words >= 140) ratio += 0.1;
  if (hasStructure) ratio += 0.08;
  if (hasConstitutionalOrData) ratio += 0.1;

  const score = Math.min(
    maxMarks,
    Math.max(1, Math.round(maxMarks * ratio * 2) / 2)
  );

  const strengths: string[] = [];
  if (words >= 80) {
    strengths.push(`Adequate length (${words} words) covering multiple points.`);
  } else {
    strengths.push(`Concise attempt (${words} words) addressing the core theme.`);
  }
  if (hasConstitutionalOrData) {
    strengths.push('Includes domain-relevant statutory, historical, or Maharashtra-specific references.');
  }
  if (hasStructure) {
    strengths.push('Maintains multi-paragraph structure suitable for MPSC descriptive evaluation.');
  }

  const missingArticlesKeywords: string[] = [];
  if (!hasConstitutionalOrData) {
    missingArticlesKeywords.push(
      'Cite exact Constitutional Articles, Committees (e.g., Vasantrao Naik / 2nd ARC), or Maharashtra Economic Survey figures.'
    );
  }
  missingArticlesKeywords.push(
    'Include a crisp 2-line contextual Introduction, bulleted analytical Body with subheadings, and forward-looking Conclusion (Way Forward).'
  );

  return {
    score,
    maxMarks,
    gradeLabel: ratio >= 0.7 ? 'Strong' : ratio >= 0.55 ? 'Average' : 'Needs Structure',
    strengths,
    missingArticlesKeywords,
    improvementSuggestions: [
      `Target ~${maxMarks === 10 ? 150 : 250} words with clear subheadings matching the directive word in the question.`,
      'Integrate Maharashtra-specific governance case studies, SDG linkages, or Supreme Court precedents for +1.5 to +2 extra marks.',
    ],
    modelTopperAnswer: {
      en: `[Topper Structure Guide for ${paper} — "${questionText.slice(0, 90)}..."]\n\n1. Introduction (25–30 words): Define the core concept or cite a constitutional/historical anchor relevant to Maharashtra & India.\n\n2. Analytical Body (Subheadings):\n• Key Drivers / Constitutional Basis: Cite specific Articles, Acts, or historical movements.\n• Maharashtra Context & Evidence: Highlight regional examples (e.g., Western Maharashtra vs Marathwada/Vidarbha, PESA, Jalyukt Shivar / FPOs).\n• Challenges & Counter-perspectives: Address institutional, fiscal, or implementation gaps.\n\n3. Way Forward & Conclusion (30 words): Recommend actionable administrative reforms aligned with Cooperative Federalism, SDGs, and citizen-centric governance.\n\n(Note: AI Model Topper Answer generation runs automatically via the backend Gemini engine when available.)`,
      mr: `[टॉपर उत्तर आराखडा — ${paper}]\n\n१. प्रस्तावना (२५–३० शब्द): प्रश्नातील मुख्य संकल्पना स्पष्ट करा किंवा संबंधित घटनात्मक कलम / ऐतिहासिक संदर्भ द्या.\n\n२. विश्लेषणात्मक मुख्य भाग (उपशीर्षकांसह):\n• घटनात्मक व धोरणात्मक आधार: संबंधित कलमे, कायदे किंवा समित्यांचे (उदा. वसंतराव नाईक समिती, २ रा प्रशासकीय सुधारणा आयोग) संदर्भ द्या.\n• महाराष्ट्र विशेष संदर्भ: महाराष्ट्रातील प्रादेशिक उदाहरणे, आर्थिक पाहणी अहवाल आकडेवारी व योजना यांचा समावेश करा.\n• आव्हाने व त्रुटी: अंमलबजावणीतील अडचणी थोडक्यात मांडा.\n\n३. निष्कर्ष व पुढील दिशा (३० शब्द): शाश्वत विकास उद्दिष्टे (SDGs) आणि लोककेंद्रित प्रशासनाशी सुसंगत उपाययोजना सुचवा.\n\n(टीप: बॅकएंड Gemini AI इंजिन उपलब्ध असल्यास विषयानुसार सविस्तर उत्तर आपोआप तयार होते.)`,
    },
  };
}

mainsRouter.get('/blueprint', requireAuth, async (req: AuthenticatedRequest, res) => {
  const rows = await dbAll<{
    id: number;
    paper: DescriptivePaperId;
    question_text: string;
    answer_text: string;
    max_marks: number;
    language: string;
    evaluation_json: string;
    source: string;
    created_at: string;
  }>(
    `SELECT id, paper, question_text, answer_text, max_marks, language, evaluation_json, source, created_at
     FROM mains_evaluations
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 15`,
    [req.user!.id]
  );

  res.json({
    unlocked: await isMainsHubUnlocked(req.user!.id, 'rajya_seva_mains'),
    descriptiveTrack: RAJYA_SEVA_MAINS_DESCRIPTIVE,
    evaluations: rows.map((r) => ({
      id: r.id,
      paper: r.paper,
      questionText: r.question_text,
      answerText: r.answer_text,
      maxMarks: r.max_marks,
      language: r.language,
      source: r.source,
      createdAt: toIsoString(r.created_at),
      evaluation: parseJsonCol<MainsEvaluationResult>(r.evaluation_json),
    })),
  });
});

mainsRouter.post('/evaluate', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const userId = req.user!.id;
    if (!(await isMainsHubUnlocked(userId, 'rajya_seva_mains'))) {
      res.status(403).json({
        error:
          'Rajya Seva Mains Hub is locked. Clear MPSC Rajya Seva Prelims Mock Test 1 (≥40%) to unlock.',
      });
      return;
    }
    const {
      paper,
      questionText,
      answerText,
      maxMarks = 10,
      language = 'en',
    } = req.body as {
      paper?: DescriptivePaperId;
      questionText?: string;
      answerText?: string;
      maxMarks?: number;
      language?: string;
    };

    if (!paper || !VALID_PAPERS.includes(paper)) {
      res.status(400).json({ error: 'Select a valid Rajya Seva Mains paper.' });
      return;
    }

    const qText = (questionText || '').trim();
    const aText = (answerText || '').trim();
    if (qText.length < 10) {
      res.status(400).json({ error: 'Please provide or select a Mains question.' });
      return;
    }
    if (aText.length < 20) {
      res.status(400).json({ error: 'Please write at least 20 characters for evaluation.' });
      return;
    }

    const VALID_MAX_MARKS = new Set([10, 15, 20, 250, 300]);
    const validMaxMarks = VALID_MAX_MARKS.has(Number(maxMarks)) ? Number(maxMarks) : 10;
    const { apiKey } = resolveGeminiApiKey();

    let evaluation: MainsEvaluationResult;
    let source: 'gemini_ai' | 'curated_rubric_fallback';
    let notice: string | undefined;

    if (hasAnyAiProviderKey(apiKey ?? undefined)) {
      try {
        evaluation = await evaluateMainsAnswerWithGemini({
          apiKey: apiKey ?? undefined,
          paper,
          questionText: qText,
          answerText: aText,
          maxMarks: validMaxMarks,
        });
        source = 'gemini_ai';
      } catch (err) {
        console.error('Gemini Mains evaluation error, falling back to rubric:', err);
        evaluation = buildFallbackRubricEvaluation(paper, qText, aText, validMaxMarks);
        source = 'curated_rubric_fallback';
        notice = 'Evaluated using structured MPSC Mains rubric.';
      }
    } else {
      evaluation = buildFallbackRubricEvaluation(paper, qText, aText, validMaxMarks);
      source = 'curated_rubric_fallback';
      notice = 'Evaluated using structured MPSC Mains rubric.';
    }

    const createdAt = new Date().toISOString();
    const id = await dbInsertReturningId(
      `INSERT INTO mains_evaluations (
        user_id, paper, question_text, answer_text, max_marks, language, evaluation_json, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      RETURNING id`,
      [
        userId,
        paper,
        qText,
        aText,
        validMaxMarks,
        language,
        JSON.stringify(evaluation),
        source,
        createdAt,
      ]
    );

    res.json({
      id,
      paper,
      questionText: qText,
      answerText: aText,
      maxMarks: validMaxMarks,
      language,
      source,
      notice,
      createdAt,
      evaluation,
    });
  } catch (err) {
    console.error('Mains evaluation error:', err);
    res.status(500).json({ error: 'Failed to evaluate Mains answer.' });
  }
});
