import crypto from 'node:crypto';
import { dbAll, dbGet, dbInsertReturningId, dbRun, parseJsonCol, toIsoString } from '../db/database.js';
import type { BilingualText, ExamTrackId, McqQuestion, QuestionArchetype } from '../types.js';
import { checkPyqSimilarity } from './pyqAntiCopyService.js';
import {
  addQuestionToSeenIndex,
  buildSeenFingerprintIndex,
  computeQuestionContentHash,
  isNearDuplicateQuestion,
  normalizeQuestionStem,
  type SeenFingerprintIndex,
} from './dedupeAndTopicSpread.js';
import {
  normalizeStemKey,
  validateMcqStructure,
  type QuestionDifficulty,
  type ValidatableMcq,
} from './questionValidator.js';

export function computeQuestionBankId(questionEn: string, questionMr: string): string {
  const key = normalizeStemKey(questionEn || questionMr);
  const hash = crypto.createHash('sha256').update(key).digest('hex').slice(0, 24);
  return `qb-${hash}`;
}

export async function saveApprovedQuestionsToBank(params: {
  questions: ValidatableMcq[];
  trackId?: ExamTrackId | 'general';
  language?: 'mr' | 'en';
  referenceMaterialId?: number | null;
}): Promise<number> {
  const {
    questions,
    trackId = 'general',
    language = 'mr',
    referenceMaterialId = null,
  } = params;
  const now = new Date().toISOString();
  let savedCount = 0;

  for (const q of questions) {
    const id = computeQuestionBankId(q.question.en, q.question.mr);
    await dbRun(
      `INSERT INTO question_bank (
        id, track_id, subject, sub_subject, topic, difficulty, question_type,
        question_en, question_mr, options_en_json, options_mr_json,
        correct_option_index, explanation_en, explanation_mr,
        source, language, source_file, source_page, verification_status, math_verified_by_code,
        reference_material_id, verified_by_second_ai, is_active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
      ON CONFLICT(id) DO UPDATE SET
        language = COALESCE(NULLIF(excluded.language, ''), question_bank.language),
        sub_subject = COALESCE(NULLIF(excluded.sub_subject, ''), question_bank.sub_subject),
        source_file = COALESCE(NULLIF(excluded.source_file, ''), question_bank.source_file),
        source_page = COALESCE(NULLIF(excluded.source_page, ''), question_bank.source_page),
        verification_status = COALESCE(NULLIF(excluded.verification_status, ''), question_bank.verification_status),
        math_verified_by_code = CASE WHEN excluded.math_verified_by_code > question_bank.math_verified_by_code THEN excluded.math_verified_by_code ELSE question_bank.math_verified_by_code END,
        verified_by_second_ai = CASE WHEN excluded.verified_by_second_ai > question_bank.verified_by_second_ai THEN excluded.verified_by_second_ai ELSE question_bank.verified_by_second_ai END`,
      [
        id,
        trackId,
        q.subject,
        q.subSubject || '',
        q.topic,
        q.difficulty || 'medium',
        q.questionType,
        q.question.en.trim(),
        q.question.mr.trim(),
        JSON.stringify(q.options.en),
        JSON.stringify(q.options.mr),
        q.correctOptionIndex,
        q.explanation.en.trim(),
        q.explanation.mr.trim(),
        q.source.trim(),
        language,
        q.sourceFile || q.source.trim() || 'MPSC Syllabus',
        q.sourcePage || 'Blueprint',
        q.verificationStatus || 'verified_syllabus',
        q.mathVerifiedByCode ? 1 : 0,
        referenceMaterialId,
        q.verifiedBySecondAi ? 1 : 0,
        now,
      ]
    );
    savedCount += 1;
  }

  return savedCount;
}

interface QuestionBankRow {
  id: string;
  track_id: string;
  subject: string;
  sub_subject?: string;
  topic: string;
  difficulty: QuestionDifficulty;
  question_type: QuestionArchetype;
  question_en: string;
  question_mr: string;
  options_en_json: unknown;
  options_mr_json: unknown;
  correct_option_index: number;
  explanation_en: string;
  explanation_mr: string;
  source: string;
  source_file?: string;
  source_page?: string;
  verification_status?: string;
  math_verified_by_code?: number;
  verified_by_second_ai: number;
  is_active: number;
  created_at: unknown;
}

function mapRowToMcq(row: QuestionBankRow, idx: number): ValidatableMcq {
  const optsEn = parseJsonCol<string[]>(row.options_en_json, []);
  const optsMr = parseJsonCol<string[]>(row.options_mr_json, []);
  return {
    id: row.id,
    questionNumber: idx + 1,
    subject: row.subject,
    subSubject: row.sub_subject || undefined,
    topic: row.topic,
    questionType: row.question_type || 'direct_factual',
    question: {
      en: row.question_en,
      mr: row.question_mr,
    },
    options: {
      en: [optsEn[0] ?? '', optsEn[1] ?? '', optsEn[2] ?? '', optsEn[3] ?? ''],
      mr: [optsMr[0] ?? '', optsMr[1] ?? '', optsMr[2] ?? '', optsMr[3] ?? ''],
    },
    correctOptionIndex: (row.correct_option_index >= 0 && row.correct_option_index <= 3
      ? row.correct_option_index
      : 0) as 0 | 1 | 2 | 3,
    explanation: {
      en: row.explanation_en,
      mr: row.explanation_mr,
    },
    difficulty: row.difficulty || 'medium',
    source: row.source,
    sourceFile: row.source_file || undefined,
    sourcePage: row.source_page || undefined,
    verificationStatus:
      row.verification_status === 'needs_verification'
        ? 'needs_verification'
        : 'verified_syllabus',
    mathVerifiedByCode: row.math_verified_by_code === 1,
    verifiedBySecondAi: row.verified_by_second_ai === 1,
  };
}

export async function getUserSeenQuestions(
  userId: number,
  subject?: string
): Promise<{
  hashes: Set<string>;
  stems: string[];
  seenCountBySubject: Record<string, number>;
}> {
  const rows = await dbAll<{
    question_id: string;
    content_hash: string;
    normalized_stem: string;
    subject: string;
  }>(
    `SELECT question_id, content_hash, normalized_stem, subject
     FROM user_seen_questions
     WHERE user_id = ?
     ORDER BY seen_at DESC
     LIMIT 1200`,
    [userId]
  );

  const hashes = new Set<string>();
  const stems: string[] = [];
  const seenCountBySubject: Record<string, number> = {};
  const cleanFilter = subject ? subject.trim().toLowerCase() : null;
  const aliases = cleanFilter ? new Set(SUBJECT_QUERY_ALIASES[cleanFilter] ?? [cleanFilter]) : null;

  for (const r of rows) {
    seenCountBySubject[r.subject] = (seenCountBySubject[r.subject] || 0) + 1;
    if (!aliases || aliases.has((r.subject || '').trim().toLowerCase())) {
      hashes.add(r.content_hash);
      if (r.normalized_stem) stems.push(r.normalized_stem);
    }
  }
  return { hashes, stems, seenCountBySubject };
}

export async function getUserSeenQuestionStems(userId: number): Promise<Set<string>> {
  const { stems } = await getUserSeenQuestions(userId);
  return new Set(stems.map((s) => normalizeStemKey(s)));
}

export async function recordUserSeenQuestions(
  userId: number,
  questions: Pick<McqQuestion, 'id' | 'subject' | 'topic' | 'question'>[]
): Promise<number> {
  if (!Array.isArray(questions) || questions.length === 0) return 0;
  const now = new Date().toISOString();
  let inserted = 0;
  for (const q of questions) {
    const rawStem = q.question?.en || q.question?.mr || '';
    const norm = normalizeQuestionStem(rawStem);
    if (!norm) continue;
    const hash = computeQuestionContentHash(norm);
    const res = await dbRun(
      `INSERT INTO user_seen_questions (
        user_id, question_id, content_hash, normalized_stem, subject, topic, seen_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, content_hash) DO NOTHING`,
      [userId, q.id || hash, hash, norm.slice(0, 500), q.subject || 'Polity', q.topic || '', now]
    );
    inserted += res.changes;
  }
  return inserted;
}

export async function resetUserSeenQuestions(
  userId: number,
  subject?: string
): Promise<number> {
  if (subject && subject.trim() && subject.trim().toLowerCase() !== 'all') {
    const cleanSub = subject.trim().toLowerCase();
    const aliases = SUBJECT_QUERY_ALIASES[cleanSub] ?? [cleanSub];
    const res = await dbRun(
      `DELETE FROM user_seen_questions
       WHERE user_id = ? AND LOWER(subject) IN (${aliases.map(() => '?').join(', ')})`,
      [userId, ...aliases]
    );
    return res.changes;
  }
  const res = await dbRun(`DELETE FROM user_seen_questions WHERE user_id = ?`, [userId]);
  return res.changes;
}

const SUBJECT_QUERY_ALIASES: Record<string, string[]> = {
  economics: ['economics', 'economy', 'indian economy'],
  economy: ['economics', 'economy', 'indian economy'],
  'math & reasoning': ['math & reasoning', 'maths and reasoning', 'maths & reasoning', 'reasoning & quantitative aptitude', 'quantitative aptitude'],
  'maths and reasoning': ['math & reasoning', 'maths and reasoning', 'maths & reasoning', 'reasoning & quantitative aptitude'],
  'general science': ['general science', 'science'],
  'current affairs': ['current affairs'],
  polity: ['polity', 'indian polity', 'polity & governance'],
  history: ['history'],
  geography: ['geography'],
};

export async function queryReusableQuestions(params: {
  subject?: string;
  topic?: string;
  topics?: string[];
  difficulty?: QuestionDifficulty | 'mixed' | 'any';
  language?: 'mr' | 'en';
  excludeStems?: Set<string>;
  seenIndex?: SeenFingerprintIndex;
  limit?: number;
}): Promise<ValidatableMcq[]> {
  const {
    subject,
    topic,
    topics,
    difficulty = 'any',
    language = 'mr',
    excludeStems = new Set(),
    seenIndex,
    limit = 25,
  } = params;
  // Accept explicit target language OR bilingual legacy rows (language = '') validated for target script below
  const clauses: string[] = ['is_active = 1', "(language = ? OR language = '')"];
  const values: unknown[] = [language];

  if (subject && subject !== 'all') {
    const cleanSub = subject.trim().toLowerCase();
    const aliases = SUBJECT_QUERY_ALIASES[cleanSub] ?? [cleanSub];
    clauses.push(`LOWER(subject) IN (${aliases.map(() => '?').join(', ')})`);
    values.push(...aliases);
  }
  if (difficulty && difficulty !== 'any' && difficulty !== 'mixed') {
    clauses.push('difficulty = ?');
    values.push(difficulty);
  }

  const normalizedTopics = [
    ...(Array.isArray(topics) ? topics : []),
    ...(topic && topic.trim() ? [topic] : []),
  ]
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length >= 2 && t !== 'all topics' && t !== 'all');

  if (normalizedTopics.length > 0) {
    const orClauses = normalizedTopics.map(() => '(LOWER(topic) LIKE ? OR LOWER(question_en) LIKE ?)');
    clauses.push(`(${orClauses.join(' OR ')})`);
    for (const kw of normalizedTopics) {
      values.push(`%${kw}%`, `%${kw}%`);
    }
  }

  const rows = await dbAll<QuestionBankRow>(
    `SELECT * FROM question_bank
     WHERE ${clauses.join(' AND ')}
     ORDER BY CASE WHEN language = ? THEN 0 ELSE 1 END, verified_by_second_ai DESC, created_at DESC
     LIMIT ?`,
    [...values, language, Math.max(limit * 4, 100)]
  );

  // Clone caller seenIndex for intra-pool deduplication so caller's seenIndex is not poisoned before topic-spread selection
  const batchSeen: SeenFingerprintIndex = seenIndex
    ? {
        normalizedStems: new Set(seenIndex.normalizedStems),
        hashes: new Set(seenIndex.hashes),
        tokenSets: [...seenIndex.tokenSets],
      }
    : buildSeenFingerprintIndex(excludeStems);

  const selected: ValidatableMcq[] = [];
  for (const r of rows) {
    if (excludeStems.has(normalizeStemKey(r.question_en)) || excludeStems.has(normalizeStemKey(r.question_mr))) continue;
    if (/\[MPSC\s*PYQ\]/i.test(r.question_en) || /\[MPSC\s*PYQ\]/i.test(r.question_mr)) continue;
    const mapped = mapRowToMcq(r, selected.length);
    if (!validateMcqStructure(mapped, language).valid) continue;
    if (isNearDuplicateQuestion(mapped, batchSeen)) continue;
    if (
      checkPyqSimilarity({
        questionEn: mapped.question.en,
        questionMr: mapped.question.mr,
        optionsEn: mapped.options.en,
        optionsMr: mapped.options.mr,
      }).isTooSimilar
    ) {
      continue;
    }
    addQuestionToSeenIndex(mapped, batchSeen);
    selected.push(mapped);
    if (selected.length >= limit) break;
  }
  return selected;
}

export interface ReferenceMaterialItem {
  id: number;
  title: string;
  subject: string;
  topic: string;
  content: string;
  createdAt: string;
}

export async function listReferenceMaterials(userId: number): Promise<ReferenceMaterialItem[]> {
  const rows = await dbAll<{
    id: number;
    title: string;
    subject: string;
    topic: string;
    content: string;
    created_at: unknown;
  }>(
    `SELECT id, title, subject, topic, content, created_at
     FROM reference_materials
     WHERE user_id = ?
     ORDER BY id DESC
     LIMIT 30`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    subject: r.subject,
    topic: r.topic,
    content: r.content,
    createdAt: toIsoString(r.created_at),
  }));
}

export async function createReferenceMaterial(
  userId: number,
  payload: { title: string; subject: string; topic?: string; content: string }
): Promise<ReferenceMaterialItem> {
  const now = new Date().toISOString();
  const id = await dbInsertReturningId(
    `INSERT INTO reference_materials (user_id, title, subject, topic, content, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     RETURNING id`,
    [
      userId,
      payload.title.trim(),
      payload.subject.trim(),
      (payload.topic || '').trim(),
      payload.content.trim().slice(0, 24000),
      now,
    ]
  );
  return {
    id,
    title: payload.title.trim(),
    subject: payload.subject.trim(),
    topic: (payload.topic || '').trim(),
    content: payload.content.trim().slice(0, 24000),
    createdAt: now,
  };
}

export async function getReferenceMaterialById(
  userId: number,
  id: number
): Promise<ReferenceMaterialItem | null> {
  const row = await dbGet<{
    id: number;
    title: string;
    subject: string;
    topic: string;
    content: string;
    created_at: unknown;
  }>(
    `SELECT id, title, subject, topic, content, created_at
     FROM reference_materials
     WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    topic: row.topic,
    content: row.content,
    createdAt: toIsoString(row.created_at),
  };
}

export async function deleteReferenceMaterial(userId: number, id: number): Promise<boolean> {
  const res = await dbRun(`DELETE FROM reference_materials WHERE id = ? AND user_id = ?`, [
    id,
    userId,
  ]);
  return res.changes > 0;
}

export async function submitQuestionReport(params: {
  userId: number;
  questionId: string;
  mockTestId?: string | null;
  attemptId?: number | null;
  trackId?: string | null;
  subject?: string | null;
  topic?: string | null;
  questionSnapshot: Record<string, unknown>;
  reason: string;
  details?: string;
}): Promise<{ id: number; status: string; createdAt: string }> {
  const now = new Date().toISOString();
  const id = await dbInsertReturningId(
    `INSERT INTO question_reports (
      user_id, question_id, mock_test_id, attempt_id, track_id,
      subject, topic, question_snapshot_json, reason, details, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    RETURNING id`,
    [
      params.userId,
      params.questionId,
      params.mockTestId ?? null,
      params.attemptId ?? null,
      params.trackId ?? null,
      params.subject ?? null,
      params.topic ?? null,
      JSON.stringify(params.questionSnapshot),
      params.reason.trim(),
      (params.details || '').trim(),
      now,
    ]
  );
  return { id, status: 'pending', createdAt: now };
}

export interface QuestionReportRecord {
  id: number;
  userId: number;
  reporterName: string;
  reporterPhone: string;
  questionId: string;
  mockTestId: string | null;
  attemptId: number | null;
  trackId: string | null;
  subject: string | null;
  topic: string | null;
  questionSnapshot: McqQuestion & { difficulty?: string; source?: string };
  reason: string;
  details: string;
  status: 'pending' | 'fixed' | 'dismissed';
  adminNotes: string;
  createdAt: string;
  reviewedAt: string | null;
}

export async function listQuestionReportsForAdmin(
  statusFilter?: string
): Promise<QuestionReportRecord[]> {
  const hasFilter = statusFilter && ['pending', 'fixed', 'dismissed'].includes(statusFilter);
  const rows = await dbAll<{
    id: number;
    user_id: number;
    full_name: string;
    phone: string;
    question_id: string;
    mock_test_id: string | null;
    attempt_id: number | null;
    track_id: string | null;
    subject: string | null;
    topic: string | null;
    question_snapshot_json: unknown;
    reason: string;
    details: string;
    status: 'pending' | 'fixed' | 'dismissed';
    admin_notes: string;
    created_at: unknown;
    reviewed_at: unknown;
  }>(
    `SELECT r.*, u.full_name, u.phone
     FROM question_reports r
     JOIN users u ON u.id = r.user_id
     ${hasFilter ? 'WHERE r.status = ?' : ''}
     ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.id DESC
     LIMIT 100`,
    hasFilter ? [statusFilter] : []
  );

  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    reporterName: r.full_name,
    reporterPhone: r.phone,
    questionId: r.question_id,
    mockTestId: r.mock_test_id,
    attemptId: r.attempt_id,
    trackId: r.track_id,
    subject: r.subject,
    topic: r.topic,
    questionSnapshot: parseJsonCol(r.question_snapshot_json),
    reason: r.reason,
    details: r.details,
    status: r.status,
    adminNotes: r.admin_notes || '',
    createdAt: toIsoString(r.created_at),
    reviewedAt: r.reviewed_at ? toIsoString(r.reviewed_at) : null,
  }));
}

export async function reviewQuestionReport(params: {
  reportId: number;
  reviewerUserId: number;
  action: 'fix' | 'dismiss' | 'deactivate_question';
  adminNotes?: string;
  updatedFields?: {
    question?: BilingualText;
    options?: { en: [string, string, string, string]; mr: [string, string, string, string] };
    correctOptionIndex?: 0 | 1 | 2 | 3;
    explanation?: BilingualText;
    topic?: string;
    source?: string;
  };
}): Promise<{ reportId: number; status: 'fixed' | 'dismissed'; deactivatedQuestionId?: string }> {
  const report = await dbGet<{
    id: number;
    question_id: string;
    question_snapshot_json: unknown;
  }>(`SELECT id, question_id, question_snapshot_json FROM question_reports WHERE id = ?`, [
    params.reportId,
  ]);
  if (!report) {
    throw new Error('Report not found.');
  }

  const now = new Date().toISOString();
  const nextStatus: 'fixed' | 'dismissed' =
    params.action === 'dismiss' ? 'dismissed' : 'fixed';
  const snapshot = parseJsonCol<Partial<McqQuestion> & { difficulty?: QuestionDifficulty; source?: string }>(
    report.question_snapshot_json,
    {}
  );

  if (params.action === 'deactivate_question') {
    await dbRun(`UPDATE question_bank SET is_active = 0 WHERE id = ?`, [report.question_id]);
    if (snapshot.question?.en) {
      const bankId = computeQuestionBankId(snapshot.question.en, snapshot.question.mr || '');
      await dbRun(`UPDATE question_bank SET is_active = 0 WHERE id = ?`, [bankId]);
    }
  } else if (params.action === 'fix' && params.updatedFields) {
    const u = params.updatedFields;
    const mergedQuestion = u.question ?? snapshot.question;
    const mergedOptions = u.options ?? snapshot.options;
    const mergedExp = u.explanation ?? snapshot.explanation;
    const mergedCorrect =
      typeof u.correctOptionIndex === 'number'
        ? u.correctOptionIndex
        : snapshot.correctOptionIndex ?? 0;
    const mergedTopic = u.topic ?? snapshot.topic ?? 'General';
    const mergedSource = u.source ?? snapshot.source ?? 'Admin Reviewed & Corrected';

    if (mergedQuestion?.en && mergedOptions && mergedExp) {
      const bankId = snapshot.question?.en
        ? computeQuestionBankId(snapshot.question.en, snapshot.question.mr || '')
        : report.question_id;
      await dbRun(
        `INSERT INTO question_bank (
          id, track_id, subject, topic, difficulty, question_type,
          question_en, question_mr, options_en_json, options_mr_json,
          correct_option_index, explanation_en, explanation_mr,
          source, verified_by_second_ai, is_active, created_at
        ) VALUES (?, 'general', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
        ON CONFLICT(id) DO UPDATE SET
          question_en = excluded.question_en,
          question_mr = excluded.question_mr,
          options_en_json = excluded.options_en_json,
          options_mr_json = excluded.options_mr_json,
          correct_option_index = excluded.correct_option_index,
          explanation_en = excluded.explanation_en,
          explanation_mr = excluded.explanation_mr,
          topic = excluded.topic,
          source = excluded.source,
          is_active = 1`,
        [
          bankId,
          snapshot.subject || 'General Studies',
          mergedTopic,
          snapshot.difficulty || 'medium',
          snapshot.questionType || 'direct_factual',
          mergedQuestion.en,
          mergedQuestion.mr,
          JSON.stringify(mergedOptions.en),
          JSON.stringify(mergedOptions.mr),
          mergedCorrect,
          mergedExp.en,
          mergedExp.mr,
          mergedSource,
          now,
        ]
      );
    }
  }

  await dbRun(
    `UPDATE question_reports
     SET status = ?, admin_notes = ?, reviewed_by_user_id = ?, reviewed_at = ?
     WHERE id = ?`,
    [nextStatus, (params.adminNotes || '').trim(), params.reviewerUserId, now, params.reportId]
  );

  return {
    reportId: params.reportId,
    status: nextStatus,
    deactivatedQuestionId:
      params.action === 'deactivate_question' ? report.question_id : undefined,
  };
}

export async function listBankQuestionsForAdmin(subjectFilter?: string) {
  const hasSubj = subjectFilter && subjectFilter !== 'all';
  const rows = await dbAll<QuestionBankRow>(
    `SELECT * FROM question_bank
     ${hasSubj ? 'WHERE LOWER(subject) = LOWER(?)' : ''}
     ORDER BY is_active DESC, verified_by_second_ai DESC, created_at DESC
     LIMIT 80`,
    hasSubj ? [subjectFilter!] : []
  );
  return rows.map((r, i) => ({
    ...mapRowToMcq(r, i),
    isActive: r.is_active === 1,
    createdAt: toIsoString(r.created_at),
  }));
}
