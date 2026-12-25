import prelimsBlueprint from '../../../backend/data/mpsc_pyq_weightage_blueprint.json';
import mainsBlueprint from '../../../backend/data/mpsc_mains_talathi_technical_blueprint.json';
import {
  ACCESS_RESTRICTED_MESSAGE,
  getDefaultDisplayName,
  getWhitelistedMemberId,
  verifyFixedCredential,
} from '../../../server/src/config/whitelist.ts';
import { buildFallbackQuestionsFromCounts } from '../../../server/src/data/fallbackQuestionsCore.ts';
import {
  addQuestionToSeenIndex,
  buildSeenFingerprintIndex,
  computeQuestionContentHash,
  isNearDuplicateQuestion,
  normalizeQuestionStem,
  selectQuestionsWithTopicSpread,
  shuffleQuestionsAndOptions,
} from '../../../server/src/services/dedupeAndTopicSpread.ts';
import type { McqQuestion } from '../../../server/src/types.ts';
import { supabase } from '../lib/supabase';
import { isStrictMarathiQuestion } from '../utils/marathiValidator';
import { createSupabaseCloudApi } from './supabaseRpc';
import {
  getSubjectBlueprint,
  scaleSubjectTestMinutes,
  SUBJECT_TEST_BLUEPRINTS,
} from '../data/subjectTestBlueprints';
import type {
  ActiveTestSession,
  AttemptHistoryItem,
  AttemptResult,
  DescriptivePaperId,
  DescriptiveTrackMeta,
  DifficultyTierInfo,
  ExamQuestion,
  ExamTrack,
  ExamTrackId,
  Language,
  MainsEvaluationRecord,
  MainsEvaluationResult,
  MainsHubId,
  MainsHubStatusMap,
  PdfTrickCardDraft,
  PerQuestionResult,
  PyqAnalysisRecord,
  ReviewQuestion,
  SubjectAttemptHistoryItem,
  SubjectBreakdownItem,
  SubjectStatItem,
  TrickCardItem,
  TrickSubjectId,
  User,
  UserProgressPayload,
} from '../types';

const STATE_KEY = 'minus025_standalone_state_v1';
const SESSION_TOKEN_KEY = 'mpsc_jwt_token';

interface RawSubject {
  subject: string;
  marathi_name: string;
  target_questions: number;
  use_google_search?: boolean;
  high_frequency_topics: string[];
  standard_reference_sources: string[];
  common_mpsc_traps: string[];
  pyq_trend_note: string;
}

interface RawTrack {
  id: ExamTrackId;
  category: 'MPSC Prelims' | 'MPSC Mains' | 'State & Technical Exams';
  mains_hub?: MainsHubId;
  post_id?: string;
  post_label?: string;
  post_badge?: string;
  paper_label?: string;
  title: string;
  marathi_title: string;
  subtitle: string;
  marks_per_correct: number;
  negative_marks_per_incorrect: number;
  default_question_count: number;
  default_duration_minutes: number;
  passing_percentage: number;
  subjects: RawSubject[];
}

interface StoredUserRecord {
  id: number;
  phone: string;
  fullName: string;
  passwordHash: string;
  isVerified: boolean;
}

interface StoredOtpRecord {
  phone: string;
  purpose: 'signup' | 'login';
  code: string;
  expiresAt: number;
  attempts: number;
}

interface StoredMockTest {
  id: string;
  userId: number;
  trackId: ExamTrackId;
  testNumber: number;
  testType?: 'full' | 'subject' | 'lokseva_practice';
  paperId?: string;
  sourceCredit?: string;
  subject?: string;
  topics?: string[];
  language?: Language;
  difficulty?: string;
  questionCount: number;
  difficultyTier: number;
  durationMinutes: number;
  source: 'curated_fallback';
  questions: McqQuestion[];
  createdAt: string;
}

interface StoredAttemptRecord extends AttemptResult {
  userId: number;
  questionCount: number;
  createdAt?: string;
}

interface LocalSeenEntry {
  questionId: string;
  contentHash: string;
  normalizedStem: string;
  subject: string;
  topic: string;
  seenAt: string;
}

interface StandaloneState {
  users: Record<string, StoredUserRecord>;
  otps: Record<string, StoredOtpRecord>;
  unlockedUpTo: Record<string, number>;
  mainsHubUnlockedAt: Record<string, string>;
  mockTests: Record<string, StoredMockTest>;
  attempts: StoredAttemptRecord[];
  pyqAnalyses: (PyqAnalysisRecord & { userId: number })[];
  mainsEvaluations: (MainsEvaluationRecord & { userId: number })[];
  trickBookmarks: Record<number, string[]>;
  customTricks: Record<number, TrickCardItem[]>;
  seenQuestions?: Record<number, LocalSeenEntry[]>;
  nextAttemptId: number;
  nextRecordId: number;
}

function defaultState(): StandaloneState {
  return {
    users: {},
    otps: {},
    unlockedUpTo: {},
    mainsHubUnlockedAt: {},
    mockTests: {},
    attempts: [],
    pyqAnalyses: [],
    mainsEvaluations: [],
    trickBookmarks: {},
    customTricks: {},
    nextAttemptId: 1,
    nextRecordId: 1,
  };
}

function loadState(): StandaloneState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...(JSON.parse(raw) as Partial<StandaloneState>) };
  } catch {
    return defaultState();
  }
}

function saveState(state: StandaloneState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function normalizeIndianPhone(input: string): string | null {
  if (typeof input !== 'string') return null;
  let digits = input.replace(/\D/g, '');
  digits = digits.replace(/^0+/, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(digits.length - 10);
  }
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

function encodeStaticToken(user: User): string {
  return `static.${btoa(unescape(encodeURIComponent(JSON.stringify(user))))}`;
}

function decodeStaticToken(token: string | null): User | null {
  if (!token || !token.startsWith('static.')) return null;
  try {
    const json = decodeURIComponent(escape(atob(token.slice(7))));
    const parsed = JSON.parse(json) as User;
    if (parsed && typeof parsed.id === 'number' && typeof parsed.phone === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function getCurrentStaticUser(): User {
  const token = localStorage.getItem(SESSION_TOKEN_KEY);
  const user = decodeStaticToken(token);
  if (!user || getWhitelistedMemberId(user.phone) === null) {
    throw new Error('Authentication required');
  }
  return user;
}

// Build Track Blueprints from JSON
const DIFFICULTY_TIERS: DifficultyTierInfo[] =
  prelimsBlueprint.difficulty_progression_1_to_10.map((t) => ({
    tier: t.tier,
    band: t.label,
    marathiBand: t.marathi_label,
    description: t.description,
    questionStyleMix: `Trap Density: ${t.trap_density} • Archetypes: ${t.archetype_mix.join(', ')}`,
    trapDensity: t.trap_density,
  }));

const RAW_TRACKS: RawTrack[] = [
  ...(Object.values(prelimsBlueprint.tracks) as RawTrack[]),
  ...(Object.values(mainsBlueprint.tracks) as RawTrack[]),
];

const BASE_TRACK_META: Record<
  ExamTrackId,
  Omit<ExamTrack, 'unlockedUpTo' | 'passedCount' | 'mockTests'>
> = Object.fromEntries(
  RAW_TRACKS.map((raw) => {
    const negText =
      raw.negative_marks_per_incorrect === 0
        ? '0.00 (No Negative Marking)'
        : `-${raw.negative_marks_per_incorrect.toFixed(2)} Negative Marking`;
    return [
      raw.id,
      {
        id: raw.id,
        category: raw.category,
        mainsHub: raw.mains_hub,
        postId: raw.post_id,
        postLabel: raw.post_label,
        postBadge: raw.post_badge,
        paperLabel: raw.paper_label,
        title: raw.title,
        marathiTitle: raw.marathi_title,
        subtitle: raw.subtitle,
        marksPerCorrect: raw.marks_per_correct,
        negativeMarksPerIncorrect: raw.negative_marks_per_incorrect,
        defaultQuestionCount: raw.default_question_count,
        defaultDurationMinutes: raw.default_duration_minutes,
        passingPercentage: raw.passing_percentage,
        examPatternNote: `${raw.default_question_count} Questions | ${
          raw.default_question_count * raw.marks_per_correct
        } Marks | ${raw.default_duration_minutes} Minutes | +${raw.marks_per_correct.toFixed(
          2
        )} / ${negText} | Pass >= ${raw.passing_percentage}%`,
        subjects: raw.subjects.map((s) => ({
          subject: s.subject,
          marathiName: s.marathi_name,
          weightagePercent: s.target_questions,
          targetQuestions: s.target_questions,
          useGoogleSearch: Boolean(s.use_google_search),
          highYieldTopics: s.high_frequency_topics,
          standardReferenceSources: s.standard_reference_sources,
          commonMpscTraps: s.common_mpsc_traps,
          pyqTrendNote: s.pyq_trend_note,
        })),
      },
    ];
  })
) as Record<
  ExamTrackId,
  Omit<ExamTrack, 'unlockedUpTo' | 'passedCount' | 'mockTests'>
>;

const DESCRIPTIVE_TRACK = {
  id: mainsBlueprint.rajya_seva_mains_descriptive.id,
  mainsHub: mainsBlueprint.rajya_seva_mains_descriptive.mains_hub as MainsHubId,
  title: mainsBlueprint.rajya_seva_mains_descriptive.title,
  marathiTitle: mainsBlueprint.rajya_seva_mains_descriptive.marathi_title,
  subtitle: mainsBlueprint.rajya_seva_mains_descriptive.subtitle,
  papers: mainsBlueprint.rajya_seva_mains_descriptive.papers.map((p) => ({
    id: p.id as DescriptivePaperId,
    title: p.title,
    marathiTitle: p.marathi_title,
    maxMarks: p.max_marks,
    paperTotalMarks: p.paper_total_marks,
    qualifyingNote: p.qualifying_note,
    wordLimit: p.word_limit,
    description: p.description,
    rubricCriteria: p.rubric_criteria,
    samplePrompts: p.sample_prompts,
  })),
} satisfies DescriptiveTrackMeta;

const MAINS_HUB_META: Record<
  MainsHubId,
  {
    id: MainsHubId;
    title: string;
    marathiTitle: string;
    subtitle: string;
    requiredPrelimsTrackId: 'group_c' | 'group_b' | 'rajya_seva' | 'tech_prelims';
    requiredPrelimsLabel: string;
  }
> = {
  group_c_mains: {
    id: 'group_c_mains',
    title: 'MPSC Group C Mains Hub',
    marathiTitle: 'MPSC गट-क मुख्य परीक्षा हब',
    subtitle:
      'MPSC 20 May 2026 Scheme (400 Marks, +2.00 / -0.50): Talathi, Clerk-Typist, Tax Asst., Excise SI, Tech Asst. & AMVI/Technical',
    requiredPrelimsTrackId: 'group_c',
    requiredPrelimsLabel: 'Group C Prelims',
  },
  group_b_mains: {
    id: 'group_b_mains',
    title: 'MPSC Group B Mains Hub',
    marathiTitle: 'MPSC गट-ब मुख्य परीक्षा हब',
    subtitle:
      'Official 400-Mark Post-Wise Series: PSI, STI, ASO & Sub-Registrar / Stamp Inspector',
    requiredPrelimsTrackId: 'group_b',
    requiredPrelimsLabel: 'Group B Prelims',
  },
  rajya_seva_mains: {
    id: 'rajya_seva_mains',
    title: 'MPSC Rajya Seva Mains Hub',
    marathiTitle: 'MPSC राज्यसेवा मुख्य परीक्षा हब (वर्णनात्मक)',
    subtitle:
      'Qualifying Marathi & English (300 each, 25%) + Essay (250) + GS I–IV (250 each) + Optional (500)',
    requiredPrelimsTrackId: 'rajya_seva',
    requiredPrelimsLabel: 'Rajya Seva Prelims',
  },
  tech_mains: {
    id: 'tech_mains',
    title: 'MPSC Technical Services & AMVI Hub',
    marathiTitle: 'MPSC तांत्रिक सेवा व AMVI हब',
    subtitle:
      'Technical Prelims (Open) → Civil, Mech/Elec, Agri, Forest & AMVI Mains (300 Marks, +2.00 / -0.50)',
    requiredPrelimsTrackId: 'tech_prelims',
    requiredPrelimsLabel: 'Technical Prelims',
  },
};

const PRELIMS_TO_MAINS_HUB: Partial<Record<ExamTrackId, MainsHubId>> = {
  group_c: 'group_c_mains',
  group_b: 'group_b_mains',
  rajya_seva: 'rajya_seva_mains',
  tech_prelims: 'tech_mains',
};

function allocateSubjectCountsClient(
  trackId: ExamTrackId,
  totalQuestions: number
): Record<string, number> {
  const subjects = BASE_TRACK_META[trackId].subjects;
  const totalBlueprintCount = subjects.reduce((sum, s) => sum + s.targetQuestions, 0);
  const result: Record<string, number> = {};
  let allocated = 0;

  const remainders: { subject: string; frac: number }[] = [];
  for (const s of subjects) {
    const exact = (s.targetQuestions / totalBlueprintCount) * totalQuestions;
    const floored = Math.floor(exact);
    result[s.subject] = floored;
    allocated += floored;
    remainders.push({ subject: s.subject, frac: exact - floored });
  }

  remainders.sort((a, b) => b.frac - a.frac);
  let idx = 0;
  while (allocated < totalQuestions) {
    result[remainders[idx % remainders.length].subject] += 1;
    allocated += 1;
    idx += 1;
  }
  return result;
}

function expandUnlockedLengthsClient(qCount: number): number[] {
  if (qCount >= 100) return [25, 50, 100, 150];
  if (qCount === 80) return [25, 50, 80];
  if (qCount === 50) return [50];
  return [25];
}

function getTrackLengthChoicesClient(trackId: ExamTrackId): number[] {
  if (BASE_TRACK_META[trackId]?.defaultQuestionCount === 150) return [25, 50, 100, 150];
  if (BASE_TRACK_META[trackId]?.defaultQuestionCount === 80) return [25, 50, 80];
  return [25, 50, 100];
}

function getUnlockedByLengthClient(
  state: StandaloneState,
  userId: number,
  trackId: ExamTrackId
): Record<number, number> {
  const lengths = getTrackLengthChoicesClient(trackId);
  const map: Record<number, number> = {};
  for (const len of lengths) map[len] = 1;

  for (const a of state.attempts) {
    if (a.userId !== userId || a.trackId !== trackId || !a.score.passed) continue;
    const nextTest = Math.min(10, a.testNumber + 1);
    for (const len of expandUnlockedLengthsClient(a.questionCount)) {
      if (lengths.includes(len)) {
        map[len] = Math.max(map[len] ?? 1, nextTest);
      }
    }
  }
  return map;
}

function getMainsHubUnlocksByLengthClient(
  state: StandaloneState,
  userId: number,
  hubId: MainsHubId
): Record<number, boolean> {
  const map: Record<number, boolean> = { 25: false, 50: false, 100: false, 150: false };
  const reqPrelims = MAINS_HUB_META[hubId].requiredPrelimsTrackId;
  for (const a of state.attempts) {
    if (a.userId === userId && a.trackId === reqPrelims && a.testNumber >= 1 && a.score.passed) {
      for (const len of expandUnlockedLengthsClient(a.questionCount)) {
        map[len] = true;
      }
    }
  }
  return map;
}

function getMainsHubStatusesClient(state: StandaloneState, userId: number): MainsHubStatusMap {
  const buildEntry = (hubId: MainsHubId) => {
    const unlockedByLength = getMainsHubUnlocksByLengthClient(state, userId, hubId);
    const unlocked = Object.values(unlockedByLength).some(Boolean);
    return {
      ...MAINS_HUB_META[hubId],
      unlocked,
      unlockedByLength,
      unlockedAt: state.mainsHubUnlockedAt[`${userId}:${hubId}`] ?? null,
    };
  };
  return {
    group_c_mains: buildEntry('group_c_mains'),
    group_b_mains: buildEntry('group_b_mains'),
    rajya_seva_mains: buildEntry('rajya_seva_mains'),
    tech_mains: buildEntry('tech_mains'),
  };
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function sanitizeQuestionsForExam(questions: McqQuestion[]): ExamQuestion[] {
  return questions.map((q) => ({
    id: q.id,
    questionNumber: q.questionNumber,
    subject: q.subject,
    topic: q.topic,
    questionType: q.questionType,
    question: q.question,
    options: q.options,
    source: q.source,
    sourceFile: q.sourceFile,
    sourcePage: q.sourcePage,
    verificationStatus: q.verificationStatus,
    mathVerifiedByCode: q.mathVerifiedByCode,
    difficulty: q.difficulty,
    groundedWithSearch: Boolean(q.groundedWithSearch),
    figureUrl: q.figureUrl,
    ocrConfidence: q.ocrConfidence,
  }));
}

export function shouldUseStaticStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  const isCapacitor =
    window.location.protocol === 'capacitor:' ||
    Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        ?.isNativePlatform?.()
    );
  if (isCapacitor) return false;
  const configuredApi = (import.meta.env.VITE_API_URL || '').trim();
  if (configuredApi) return false;
  return host !== 'localhost' && host !== '127.0.0.1';
}

const supabaseCloud = supabase
  ? createSupabaseCloudApi({
      sessionTokenKey: SESSION_TOKEN_KEY,
      legacyStateKey: STATE_KEY,
      baseTrackMeta: BASE_TRACK_META,
      difficultyTiers: DIFFICULTY_TIERS,
      descriptiveTrack: DESCRIPTIVE_TRACK,
      mainsHubMeta: MAINS_HUB_META,
      prelimsToMainsHub: PRELIMS_TO_MAINS_HUB,
      allocateSubjectCounts: allocateSubjectCountsClient,
      expandUnlockedLengths: expandUnlockedLengthsClient,
      getTrackLengthChoices: getTrackLengthChoicesClient,
      roundToTwo,
      sanitizeQuestions: sanitizeQuestionsForExam,
    })
  : null;

export const staticApi = {
  async requestOtp(payload: {
    phone: string;
    password?: string;
    purpose?: 'signup' | 'login';
    mode?: 'signup' | 'login';
    fullName?: string;
  }) {
    if (supabaseCloud) return supabaseCloud.requestOtp(payload);
    const phone = normalizeIndianPhone(payload.phone || '');
    if (!phone) {
      throw new Error(
        'कृपया वैध १०-अंकी भारतीय मोबाईल क्रमांक (+91) प्रविष्ट करा. (Enter a valid 10-digit Indian mobile number.)'
      );
    }
    const userId = getWhitelistedMemberId(phone);
    if (userId === null) {
      throw new Error(ACCESS_RESTRICTED_MESSAGE);
    }

    const password = payload.password || '';
    if (!password || !verifyFixedCredential(phone, password)) {
      throw new Error(
        'चुकीचा मोबाईल क्रमांक किंवा पासवर्ड. (Invalid mobile number or password.)'
      );
    }

    const state = loadState();
    const existing = state.users[phone];
    const isSignup = (payload.mode ?? payload.purpose) === 'signup';
    const cleanInputName = (payload.fullName || '').trim();
    const resolvedName =
      isSignup && cleanInputName
        ? cleanInputName
        : getDefaultDisplayName(phone);

    state.users[phone] = {
      id: userId,
      phone,
      fullName: resolvedName,
      passwordHash: 'verified-fixed',
      isVerified: true,
    };
    saveState(state);

    const user: User = { id: userId, phone, fullName: resolvedName };
    const token = encodeStaticToken(user);
    localStorage.setItem(SESSION_TOKEN_KEY, token);

    return {
      requiresOtp: false,
      message: 'लॉगिन यशस्वी! (Signed in successfully.)',
      phone,
      purpose: (isSignup ? 'signup' : 'login') as 'signup' | 'login',
      expiresInSeconds: 0,
      token,
      user,
    };
  },

  async signup(payload: { phone: string; password: string; fullName: string }) {
    return this.requestOtp({ ...payload, mode: 'signup' });
  },

  async login(payload: { phone: string; password: string }) {
    return this.requestOtp({ ...payload, mode: 'login' });
  },

  async resendOtp(_payload: { phone: string; purpose: 'signup' | 'login' }) {
    throw new Error('OTP is disabled; sign in directly with mobile & password.');
  },

  async verifyOtp(_payload: { phone: string; otp: string; purpose: 'signup' | 'login' }) {
    throw new Error('OTP is disabled; sign in directly with mobile & password.');
  },

  async logout() {
    if (supabaseCloud) return supabaseCloud.logout();
    localStorage.removeItem(SESSION_TOKEN_KEY);
    return { message: 'Logged out' };
  },

  async me() {
    if (supabaseCloud) return supabaseCloud.me();
    const user = decodeStaticToken(localStorage.getItem(SESSION_TOKEN_KEY));
    if (!user || getWhitelistedMemberId(user.phone) === null) {
      return { user: null };
    }
    return { user };
  },

  async getTracks() {
    if (supabaseCloud) return supabaseCloud.getTracks();
    const user = getCurrentStaticUser();
    const state = loadState();

    const tracks: ExamTrack[] = (Object.keys(BASE_TRACK_META) as ExamTrackId[]).map(
      (trackId) => {
        const meta = BASE_TRACK_META[trackId];
        const lengths = getTrackLengthChoicesClient(trackId);
        const unlockedUpToByLength = getUnlockedByLengthClient(state, user.id, trackId);
        const unlockedUpTo = Math.max(...Object.values(unlockedUpToByLength), 1);
        const trackAttempts = state.attempts.filter(
          (a) => a.userId === user.id && a.trackId === trackId
        );
        const cachedTests = Object.values(state.mockTests).filter(
          (m) => m.userId === user.id && m.trackId === trackId
        );

        const mockTests = DIFFICULTY_TIERS.map((tierInfo) => {
          const testNumber = tierInfo.tier;
          const matchingAttempts = trackAttempts
            .filter((a) => a.testNumber === testNumber)
            .sort((a, b) => b.attemptId - a.attemptId);
          const bestAttempt = matchingAttempts.reduce<StoredAttemptRecord | null>(
            (best, cur) =>
              !best || cur.score.scorePercentage > best.score.scorePercentage ? cur : best,
            null
          );
          const latest = matchingAttempts[0] ?? null;

          const byLength: ExamTrack['mockTests'][number]['byLength'] = {};
          for (const len of lengths) {
            const lenAttempts = matchingAttempts.filter((a) => a.questionCount === len);
            const lenBest = lenAttempts.reduce<StoredAttemptRecord | null>(
              (best, cur) =>
                !best || cur.score.scorePercentage > best.score.scorePercentage ? cur : best,
              null
            );
            const lenLatest = lenAttempts[0] ?? null;
            byLength[len] = {
              unlocked: testNumber <= (unlockedUpToByLength[len] ?? 1),
              passed: lenAttempts.some((a) => a.score.passed),
              attemptCount: lenAttempts.length,
              bestScorePercentage: lenBest ? lenBest.score.scorePercentage : null,
              latestAttempt: lenLatest
                ? {
                    attemptId: lenLatest.attemptId,
                    finalScore: lenLatest.score.finalScore,
                    maxScore: lenLatest.score.maxScore,
                    scorePercentage: lenLatest.score.scorePercentage,
                    accuracyPercentage: lenLatest.score.accuracyPercentage,
                    passed: lenLatest.score.passed,
                    submittedAt: lenLatest.submittedAt,
                  }
                : null,
            };
          }

          return {
            testNumber,
            difficultyTier: tierInfo,
            unlocked: testNumber <= unlockedUpTo,
            passed: matchingAttempts.some((a) => a.score.passed),
            attemptCount: matchingAttempts.length,
            bestScorePercentage: bestAttempt ? bestAttempt.score.scorePercentage : null,
            latestAttempt: latest
              ? {
                  attemptId: latest.attemptId,
                  finalScore: latest.score.finalScore,
                  maxScore: latest.score.maxScore,
                  scorePercentage: latest.score.scorePercentage,
                  accuracyPercentage: latest.score.accuracyPercentage,
                  passed: latest.score.passed,
                  submittedAt: latest.submittedAt,
                }
              : null,
            byLength,
            cachedLengths: cachedTests
              .filter((c) => c.testNumber === testNumber)
              .map((c) => ({
                testId: c.id,
                questionCount: c.questionCount,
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
      }
    );

    return {
      tracks,
      descriptiveTrack: DESCRIPTIVE_TRACK,
      mainsHubStatus: getMainsHubStatusesClient(state, user.id),
    };
  },

  async getUserProgress(): Promise<UserProgressPayload> {
    if (supabaseCloud) return supabaseCloud.getUserProgress();
    const user = getCurrentStaticUser();
    const state = loadState();
    const { tracks, descriptiveTrack, mainsHubStatus } = await this.getTracks();
    const userAttempts = state.attempts
      .filter((a) => a.userId === user.id)
      .sort((a, b) => b.attemptId - a.attemptId);

    const highestScores: Record<string, number> = {};
    for (const a of userAttempts) {
      const key = `${a.trackId}:${a.testNumber}:${a.questionCount}`;
      highestScores[key] = Math.max(highestScores[key] ?? -Infinity, a.score.scorePercentage);
    }

    return {
      user,
      tracks,
      descriptiveTrack,
      mainsHubStatus,
      attempts: userAttempts.map((a) => ({
        attemptId: a.attemptId,
        trackId: a.trackId,
        testNumber: a.testNumber,
        testType: a.testType ?? (a.testNumber === 0 ? 'subject' : 'full'),
        subject:
          a.subject ??
          (a.testNumber === 0 ? a.score.subjectBreakdown?.[0]?.subject ?? 'Polity' : 'All Subjects'),
        topics: a.topics ?? [],
        language: a.language ?? 'mr',
        difficulty: a.difficulty ?? 'mixed',
        questionCount: a.questionCount,
        totalCorrect: a.score.totalCorrect,
        totalIncorrect: a.score.totalIncorrect,
        totalUnattempted: a.score.totalUnattempted,
        finalScore: a.score.finalScore,
        maxScore: a.score.maxScore,
        scorePercentage: a.score.scorePercentage,
        accuracyPercentage: a.score.accuracyPercentage,
        passed: a.score.passed,
        subjectBreakdown: a.score.subjectBreakdown ?? [],
        perQuestionResults: a.perQuestionResults ?? [],
        timeTakenSeconds: a.timeTakenSeconds,
        submittedAt: a.submittedAt,
        createdAt: a.createdAt ?? a.submittedAt,
      })),
      highestScores,
      unlockedByLength: Object.fromEntries(
        tracks.map((t) => [t.id, t.unlockedUpToByLength ?? { 25: 1, 50: 1, 100: 1 }])
      ),
      mainsHubUnlocksByLength: {
        group_c_mains: mainsHubStatus.group_c_mains.unlockedByLength ?? {},
        group_b_mains: mainsHubStatus.group_b_mains.unlockedByLength ?? {},
        rajya_seva_mains: mainsHubStatus.rajya_seva_mains.unlockedByLength ?? {},
        tech_mains: mainsHubStatus.tech_mains.unlockedByLength ?? {},
      },
    };
  },

  async startTest(payload: {
    trackId: ExamTrackId;
    testNumber: number;
    questionCount: number;
    forceRegenerate?: boolean;
    language?: 'en' | 'mr';
  }): Promise<ActiveTestSession> {
    if (supabaseCloud) return supabaseCloud.startTest(payload);
    const user = getCurrentStaticUser();
    const state = loadState();
    const meta = BASE_TRACK_META[payload.trackId];
    const lang: 'en' | 'mr' = payload.language === 'en' ? 'en' : 'mr';
    if (!meta) throw new Error('Invalid exam track.');

    if (meta.mainsHub && payload.trackId !== 'tech_prelims') {
      const hubByLen = getMainsHubUnlocksByLengthClient(state, user.id, meta.mainsHub);
      if (!hubByLen[payload.questionCount]) {
        throw new Error(
          `Complete ${MAINS_HUB_META[meta.mainsHub].requiredPrelimsLabel} (${payload.questionCount} Qs or 100 Qs) Mock Test 1 (≥40%) to unlock Start Test.`
        );
      }
    }

    const unlockedMap = getUnlockedByLengthClient(state, user.id, payload.trackId);
    const unlockedUpTo = unlockedMap[payload.questionCount] ?? 1;
    if (payload.testNumber > unlockedUpTo) {
      throw new Error(
        `Pass Mock Test ${payload.testNumber - 1} (${payload.questionCount} Qs or 100 Qs, ≥40%) first to unlock.`
      );
    }

    const cacheKey = `${user.id}:${payload.trackId}:${payload.testNumber}:${payload.questionCount}:${lang}`;
    const existing = state.mockTests[cacheKey];
    const tierInfo =
      DIFFICULTY_TIERS.find((t) => t.tier === payload.testNumber) ?? DIFFICULTY_TIERS[0];

    const hasValidMarathiCache =
      lang !== 'mr' ||
      Boolean(existing?.questions?.length && existing.questions.every((q) => isStrictMarathiQuestion(q)));

    if (existing && !payload.forceRegenerate && hasValidMarathiCache) {
      return {
        testId: existing.id,
        trackId: existing.trackId,
        trackTitle: meta.title,
        testNumber: existing.testNumber,
        difficultyTier: tierInfo,
        questionCount: existing.questionCount,
        durationMinutes: existing.durationMinutes,
        source: 'curated_fallback',
        cached: true,
        questions: sanitizeQuestionsForExam(existing.questions),
      };
    }

    // Anti-cheat + zero-repeat retake: exclude peer user stems AND (when regenerating) all prior papers for this user on this track & test
    const excludedStems = new Set<string>();
    for (const stored of Object.values(state.mockTests)) {
      if (stored.trackId !== payload.trackId || stored.testNumber !== payload.testNumber) {
        continue;
      }
      if (stored.userId !== user.id || payload.forceRegenerate) {
        for (const q of stored.questions ?? []) {
          const stem = q.question?.en?.trim();
          if (stem) excludedStems.add(stem);
        }
      }
    }
    if (payload.forceRegenerate && existing) {
      state.mockTests[`${cacheKey}:hist:${existing.id}`] = existing;
    }

    const counts = allocateSubjectCountsClient(payload.trackId, payload.questionCount);
    const seed =
      user.id * 9973 +
      payload.testNumber * 131 +
      (payload.forceRegenerate ? Date.now() % 1000003 : 17);
    const questions = buildFallbackQuestionsFromCounts(
      payload.trackId,
      payload.testNumber,
      counts,
      { excludedStems, seed, language: lang }
    );

    const durationMinutes = Math.max(
      5,
      Math.round((meta.defaultDurationMinutes * payload.questionCount) / meta.defaultQuestionCount)
    );
    const testId = `static-${user.id}-${payload.trackId}-t${payload.testNumber}-${Date.now()}`;

    const record: StoredMockTest = {
      id: testId,
      userId: user.id,
      trackId: payload.trackId,
      testNumber: payload.testNumber,
      questionCount: questions.length,
      difficultyTier: payload.testNumber,
      durationMinutes,
      source: 'curated_fallback',
      questions,
      createdAt: new Date().toISOString(),
    };
    state.mockTests[cacheKey] = record;
    saveState(state);

    return {
      testId,
      trackId: payload.trackId,
      trackTitle: meta.title,
      testNumber: payload.testNumber,
      difficultyTier: tierInfo,
      questionCount: questions.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeQuestionsForExam(questions),
    };
  },

  async submitTest(
    testId: string,
    payload: {
      answers: Record<string, number | null>;
      timeTakenSeconds: number;
      questionTimings?: Record<string, number>;
    }
  ): Promise<AttemptResult> {
    if (supabaseCloud) return supabaseCloud.submitTest(testId, payload);
    const user = getCurrentStaticUser();
    const state = loadState();
    const mock = Object.values(state.mockTests).find(
      (m) => m.id === testId && m.userId === user.id
    );
    if (!mock) throw new Error('Mock test session not found.');

    const meta = BASE_TRACK_META[mock.trackId];
    let totalCorrect = 0;
    let totalIncorrect = 0;
    let totalUnattempted = 0;

    const subjectStats = new Map<
      string,
      { total: number; correct: number; incorrect: number; unattempted: number }
    >();

    const reviewQuestions: ReviewQuestion[] = mock.questions.map((q) => {
      const selected = payload.answers[q.id] ?? null;
      const cur = subjectStats.get(q.subject) ?? {
        total: 0,
        correct: 0,
        incorrect: 0,
        unattempted: 0,
      };
      cur.total += 1;

      let status: 'correct' | 'incorrect' | 'unattempted' = 'unattempted';
      if (selected === null || selected === undefined) {
        totalUnattempted += 1;
        cur.unattempted += 1;
      } else if (selected === q.correctOptionIndex) {
        totalCorrect += 1;
        cur.correct += 1;
        status = 'correct';
      } else {
        totalIncorrect += 1;
        cur.incorrect += 1;
        status = 'incorrect';
      }
      subjectStats.set(q.subject, cur);

      return {
        id: q.id,
        questionNumber: q.questionNumber,
        subject: q.subject,
        topic: q.topic,
        questionType: q.questionType,
        question: q.question,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        selectedOptionIndex: selected,
        status,
        explanation: q.explanation,
        source: q.source,
        sourceFile: q.sourceFile,
        sourcePage: q.sourcePage,
        verificationStatus: q.verificationStatus,
        mathVerifiedByCode: q.mathVerifiedByCode,
        figureUrl: q.figureUrl,
        ocrConfidence: q.ocrConfidence,
      };
    });

    const positiveMarks = roundToTwo(totalCorrect * meta.marksPerCorrect);
    const negativeMarks = roundToTwo(totalIncorrect * meta.negativeMarksPerIncorrect);
    const finalScore = roundToTwo(positiveMarks - negativeMarks);
    const maxScore = roundToTwo(mock.questions.length * meta.marksPerCorrect);
    const scorePercentage = maxScore > 0 ? roundToTwo((finalScore / maxScore) * 100) : 0;
    const attempted = totalCorrect + totalIncorrect;
    const accuracyPercentage = attempted > 0 ? roundToTwo((totalCorrect / attempted) * 100) : 0;
    const passed = scorePercentage >= meta.passingPercentage;

    const subjectBreakdown: SubjectBreakdownItem[] = Array.from(subjectStats.entries()).map(
      ([subject, s]) => {
        const subAttempted = s.correct + s.incorrect;
        return {
          subject,
          total: s.total,
          correct: s.correct,
          incorrect: s.incorrect,
          unattempted: s.unattempted,
          accuracyPercentage: subAttempted > 0 ? roundToTwo((s.correct / subAttempted) * 100) : 0,
          marksObtained: roundToTwo(
            s.correct * meta.marksPerCorrect - s.incorrect * meta.negativeMarksPerIncorrect
          ),
          maxMarks: roundToTwo(s.total * meta.marksPerCorrect),
        };
      }
    );

    const now = new Date().toISOString();
    let unlockedNextTest: number | null = null;
    let unlockedMainsHub: AttemptResult['unlockedMainsHub'] = null;

    const resolvedTestType: 'full' | 'subject' | 'lokseva_practice' =
      mock.testType ?? (mock.testNumber === 0 ? 'subject' : 'full');

    if (passed && mock.testNumber >= 1 && resolvedTestType !== 'lokseva_practice') {
      const prevByLen = getUnlockedByLengthClient(state, user.id, mock.trackId);
      const prevForLen = prevByLen[mock.questionCount] ?? 1;
      if (mock.testNumber >= prevForLen && mock.testNumber < 10) {
        unlockedNextTest = mock.testNumber + 1;
      }
      state.unlockedUpTo[`${user.id}:${mock.trackId}`] = Math.max(
        state.unlockedUpTo[`${user.id}:${mock.trackId}`] ?? 1,
        Math.min(10, mock.testNumber + 1)
      );
      const targetHub = PRELIMS_TO_MAINS_HUB[mock.trackId];
      if (targetHub && mock.testNumber >= 1) {
        const hubByLen = getMainsHubUnlocksByLengthClient(state, user.id, targetHub);
        if (!hubByLen[mock.questionCount]) {
          state.mainsHubUnlockedAt[`${user.id}:${targetHub}`] =
            state.mainsHubUnlockedAt[`${user.id}:${targetHub}`] ?? now;
          unlockedMainsHub = {
            id: targetHub,
            title: MAINS_HUB_META[targetHub].title,
            marathiTitle: MAINS_HUB_META[targetHub].marathiTitle,
          };
        }
      }
    }

    const perQuestionResults: PerQuestionResult[] = reviewQuestions.map((rq) => ({
      questionId: rq.id,
      subject: rq.subject,
      topic: rq.topic || 'General',
      selectedOption: rq.selectedOptionIndex,
      correctOption: rq.correctOptionIndex,
      isCorrect: rq.status === 'correct',
      timeSpentSeconds: Math.max(0, Math.round(payload.questionTimings?.[rq.id] ?? 0)),
    }));

    const resolvedPaperId = mock.paperId;
    const resolvedSubject =
      mock.subject ??
      (resolvedTestType === 'subject'
        ? reviewQuestions[0]?.subject ?? 'Polity'
        : resolvedTestType === 'lokseva_practice'
          ? 'Comprehensive Test'
          : 'All Subjects');

    const attemptId = state.nextAttemptId++;
    const result: StoredAttemptRecord = {
      userId: user.id,
      questionCount: mock.questionCount,
      attemptId,
      testId: mock.id,
      trackId: mock.trackId,
      trackTitle:
        resolvedTestType === 'lokseva_practice'
          ? 'Lokseva Academy — Comprehensive Test 1'
          : meta.title,
      testNumber: mock.testNumber,
      testType: resolvedTestType,
      paperId: resolvedPaperId,
      sourceCredit: mock.sourceCredit,
      subject: resolvedSubject,
      topics: mock.topics ?? [],
      language: mock.language ?? 'mr',
      difficulty: mock.difficulty ?? 'mixed',
      source: mock.source,
      timeTakenSeconds: payload.timeTakenSeconds,
      submittedAt: now,
      createdAt: now,
      unlockedNextTest,
      unlockedMainsHub,
      score: {
        trackId: mock.trackId,
        totalQuestions: mock.questions.length,
        totalCorrect,
        totalIncorrect,
        totalUnattempted,
        marksPerCorrect: meta.marksPerCorrect,
        negativeMarksPerIncorrect: meta.negativeMarksPerIncorrect,
        positiveMarks,
        negativeMarks,
        finalScore,
        maxScore,
        scorePercentage,
        accuracyPercentage,
        passed,
        passingPercentage: meta.passingPercentage,
        subjectBreakdown,
      },
      perQuestionResults,
      questions: reviewQuestions,
    };

    state.attempts.unshift(result);
    saveState(state);
    return result;
  },

  async getAttempt(attemptId: number): Promise<AttemptResult> {
    if (supabaseCloud) return supabaseCloud.getAttempt(attemptId);
    const user = getCurrentStaticUser();
    const state = loadState();
    const found = state.attempts.find(
      (a) => a.attemptId === attemptId && a.userId === user.id
    );
    if (!found) throw new Error('Attempt not found.');
    return found;
  },

  async getAttempts(params?: { trackId?: ExamTrackId; testNumber?: number }) {
    if (supabaseCloud) return supabaseCloud.getAttempts(params);
    const user = getCurrentStaticUser();
    const state = loadState();
    const filtered = state.attempts.filter((a) => {
      if (a.userId !== user.id) return false;
      if (params?.trackId && a.trackId !== params.trackId) return false;
      if (params?.testNumber !== undefined && a.testNumber !== params.testNumber) return false;
      return true;
    });

    const items: AttemptHistoryItem[] = filtered.map((a) => ({
      attemptId: a.attemptId,
      trackId: a.trackId,
      trackTitle: a.trackTitle,
      trackMarathiTitle: BASE_TRACK_META[a.trackId]?.marathiTitle,
      testNumber: a.testNumber,
      testType: a.testType ?? (a.testNumber === 0 ? 'subject' : 'full'),
      paperId: a.paperId || (a.testType === 'lokseva_practice' ? a.topics?.[0] || '' : ''),
      subject:
        a.subject ??
        (a.testNumber === 0 ? a.score.subjectBreakdown?.[0]?.subject ?? 'Polity' : 'All Subjects'),
      topics: a.topics ?? [],
      language: a.language ?? 'mr',
      difficulty: a.difficulty ?? 'mixed',
      questionCount: a.questionCount,
      totalCorrect: a.score.totalCorrect,
      totalIncorrect: a.score.totalIncorrect,
      totalUnattempted: a.score.totalUnattempted,
      finalScore: a.score.finalScore,
      maxScore: a.score.maxScore,
      scorePercentage: a.score.scorePercentage,
      accuracyPercentage: a.score.accuracyPercentage,
      passed: a.score.passed,
      subjectBreakdown: a.score.subjectBreakdown,
      perQuestionResults: a.perQuestionResults ?? [],
      timeTakenSeconds: a.timeTakenSeconds,
      submittedAt: a.submittedAt,
      createdAt: a.createdAt ?? a.submittedAt,
    }));

    return { attempts: items };
  },

  async getPyqAnalyses() {
    const user = getCurrentStaticUser();
    const state = loadState();
    return {
      analyses: state.pyqAnalyses.filter((a) => a.userId === user.id),
    };
  },

  async analyzePyq(formData: FormData): Promise<PyqAnalysisRecord> {
    const user = getCurrentStaticUser();
    const state = loadState();
    const trackId = (String(formData.get('trackId') || 'group_c') as ExamTrackId) || 'group_c';
    const title = String(formData.get('title') || 'Syllabus Weightage & Pattern Analysis');
    const meta = BASE_TRACK_META[trackId] ?? BASE_TRACK_META.group_c;

    const record: PyqAnalysisRecord & { userId: number } = {
      id: state.nextRecordId++,
      userId: user.id,
      trackId,
      title,
      sourceType: formData.get('pdf') ? 'pdf' : 'text',
      createdAt: new Date().toISOString(),
      analysis: {
        summary: `Structured MPSC 2026 weightage analysis for ${meta.title} based on official commission trends.`,
        highFrequencyTopics: meta.subjects.slice(0, 6).map((s, idx) => ({
          subject: s.subject,
          topic: s.highYieldTopics[0] ?? s.subject,
          frequencyScore: Math.max(70, 95 - idx * 4),
          priorityLevel: idx < 3 ? 'High' : 'Medium',
          sampleQuestionPattern: s.pyqTrendNote,
          studyTip: `Focus on ${s.highYieldTopics.slice(0, 2).join(', ')}.`,
        })),
        subjectDistribution: meta.subjects.map((s) => ({
          subject: s.subject,
          estimatedPercent: s.weightagePercent,
        })),
        keyTrapsToWatch: meta.subjects.flatMap((s) => s.commonMpscTraps ?? []).slice(0, 5),
      },
    };
    state.pyqAnalyses.unshift(record);
    saveState(state);
    return record;
  },

  async getMainsBlueprint() {
    if (supabaseCloud) {
      const prog = await supabaseCloud.getUserProgress();
      const state = loadState();
      return {
        unlocked: Boolean(prog.mainsHubStatus.rajya_seva_mains.unlocked),
        descriptiveTrack: DESCRIPTIVE_TRACK,
        evaluations: state.mainsEvaluations.filter((e) => e.userId === prog.user.id),
      };
    }
    const user = getCurrentStaticUser();
    const state = loadState();
    return {
      unlocked: Boolean(state.mainsHubUnlockedAt[`${user.id}:rajya_seva_mains`]),
      descriptiveTrack: DESCRIPTIVE_TRACK,
      evaluations: state.mainsEvaluations.filter((e) => e.userId === user.id),
    };
  },

  async evaluateMainsAnswer(payload: {
    paper: DescriptivePaperId;
    questionText: string;
    answerText: string;
    maxMarks: number;
    language: string;
  }): Promise<MainsEvaluationRecord> {
    const user = getCurrentStaticUser();
    const state = loadState();
    const words = payload.answerText.trim().split(/\s+/).filter(Boolean).length;
    const hasRefs =
      /article|कलम|act|committee|समिती|maharashtra|महाराष्ट्र|73rd|pesa|satyashodhak/i.test(
        payload.answerText
      );
    let ratio = 0.35;
    if (words >= 80) ratio += 0.15;
    if (words >= 140) ratio += 0.1;
    if (payload.answerText.includes('\n')) ratio += 0.08;
    if (hasRefs) ratio += 0.1;

    const score = Math.min(payload.maxMarks, Math.max(1, Math.round(payload.maxMarks * ratio * 2) / 2));
    const evaluation: MainsEvaluationResult = {
      score,
      maxMarks: payload.maxMarks,
      gradeLabel: ratio >= 0.7 ? 'Strong' : ratio >= 0.55 ? 'Average' : 'Needs Structure',
      strengths: [
        `Attempted ${words} words covering core requirements of ${payload.paper}.`,
        hasRefs
          ? 'Includes relevant constitutional, statutory, or Maharashtra-specific references.'
          : 'Clear attempt at addressing the prompt.',
      ],
      missingArticlesKeywords: [
        'Cite exact Constitutional Articles, Committees, and Maharashtra Economic Survey figures.',
        'Use structured Introduction → Analytical Body with subheadings → Way Forward.',
      ],
      improvementSuggestions: [
        `Target ~${payload.maxMarks === 10 ? 150 : 250} words aligned with the directive term.`,
      ],
      modelTopperAnswer: {
        en: `Introduction: Contextualize "${payload.questionText.slice(0, 70)}..." with constitutional/historical framing. Body: Analyze administrative, economic, and Maharashtra dimensions with data. Conclusion: Balanced administrative way forward.`,
        mr: `प्रस्तावना: "${payload.questionText.slice(0, 70)}..." ची घटनात्मक/ऐतिहासिक पार्श्वभूमी मांडा. मुख्य भाग: महाराष्ट्र-केंद्रित उदाहरणे व आकडेवारी द्या. निष्कर्ष: सकारात्मक प्रशासकीय उपाययोजना सुचवा.`,
      },
    };

    const record: MainsEvaluationRecord & { userId: number } = {
      id: state.nextRecordId++,
      userId: user.id,
      ...payload,
      source: 'curated_rubric',
      createdAt: new Date().toISOString(),
      evaluation,
    };
    state.mainsEvaluations.unshift(record);
    saveState(state);
    return record;
  },

  async getTricks() {
    if (supabaseCloud) return supabaseCloud.getTricks();
    const user = getCurrentStaticUser();
    const state = loadState();
    return {
      customTricks: state.customTricks[user.id] ?? [],
      bookmarkIds: state.trickBookmarks[user.id] ?? [],
    };
  },

  async toggleTrickBookmark(trickId: string, bookmarked?: boolean) {
    if (supabaseCloud) return supabaseCloud.toggleTrickBookmark(trickId, bookmarked);
    const user = getCurrentStaticUser();
    const state = loadState();
    const current = new Set(state.trickBookmarks[user.id] ?? []);
    const nextSaved = typeof bookmarked === 'boolean' ? bookmarked : !current.has(trickId);
    if (nextSaved) current.add(trickId);
    else current.delete(trickId);
    const list = Array.from(current);
    state.trickBookmarks[user.id] = list;
    saveState(state);
    return { trickId, bookmarked: nextSaved, bookmarkIds: list };
  },

  async generateTrick(payload: { topic: string; subjectId?: TrickSubjectId }) {
    if (supabaseCloud) return supabaseCloud.generateTrick(payload);
    const user = getCurrentStaticUser();
    const state = loadState();
    const clean = payload.topic.trim();
    const subjectId: TrickSubjectId = payload.subjectId ?? 'polity';
    const trick: TrickCardItem = {
      id: `local-${Date.now()}`,
      subjectId,
      title: {
        mr: `${clean} — MPSC अभ्यास व एलिमिनेशन फ्रेमवर्क`,
        en: `${clean} — MPSC Study & Elimination Framework`,
      },
      tags: [clean.toLowerCase(), subjectId, 'custom'],
      trick: {
        mr: `१) '${clean}' चे मुख्य नियम, कलमे/सूत्रे आणि अपवाद ३-बिंदू कार्डवर एकाच जागी लिहा.\n२) समान दिसणाऱ्या जोड्यांमधील मुख्य फरक (Anchor Word) अधोरेखित करा.`,
        en: `1) Condense '${clean}' into Core Rule + Key Articles/Formulas + Exceptions on a 3-line card.\n2) Highlight the single anchor difference between lookalike facts.`,
      },
      example: {
        mr: `'${clean}' वरील सराव प्रश्नांमध्ये प्रत्येक पर्याय 'का बरोबर' व इतर ३ 'का चूक' ते तपासा.`,
        en: `Compare 3 practice questions on '${clean}' and note why 1 option fits AND the exact flaw in the 3 distractors.`,
      },
      howMpscAsks: {
        mr: `MPSC '${clean}' वर अ-ब बहु-विधान प्रश्न, ४ जोड्या जुळवा किंवा 'अयोग्य जोडी ओळखा' विचारते.`,
        en: `MPSC commonly tests '${clean}' via Multi-Statement (A/B/C/D), Match-the-Pairs, or Incorrect Pair formats.`,
      },
      trapAlert: {
        mr: `अतिशयोक्त शब्द ('फक्त / नेहमी / सर्व') किंवा उलटा क्रम तपासल्याशिवाय उत्तर लॉक करू नका (-0.25 सापळा).`,
        en: `Check extreme qualifiers ('Only/Always') and swapped dates/orders before locking your answer (-0.25 trap).`,
      },
      source: 'curated_fallback',
      createdAt: new Date().toISOString(),
    };
    state.customTricks[user.id] = [trick, ...(state.customTricks[user.id] ?? [])];
    saveState(state);
    return {
      trick,
      cached: false,
      source: 'curated_fallback' as const,
      aiNotice: 'curated_fallback',
    };
  },

  async deleteCustomTrick(trickId: string) {
    if (supabaseCloud) return supabaseCloud.deleteCustomTrick(trickId);
    const user = getCurrentStaticUser();
    const state = loadState();
    state.customTricks[user.id] = (state.customTricks[user.id] ?? []).filter(
      (t) => t.id !== trickId
    );
    state.trickBookmarks[user.id] = (state.trickBookmarks[user.id] ?? []).filter(
      (id) => id !== trickId
    );
    saveState(state);
    return { deleted: true, trickId };
  },

  async importTricksFromPdf(
    file: File,
    subjectFilter: TrickSubjectId | 'all' = 'all',
    saveDirectly = false
  ) {
    if (supabaseCloud) return supabaseCloud.importTricksFromPdf(file, subjectFilter, saveDirectly);
    const { extractTrickCardsInBrowser } = await import('../utils/pdfTrickExtractor');
    const cards = await extractTrickCardsInBrowser(file, subjectFilter);
    if (!saveDirectly) {
      return {
        cards,
        insertedCount: 0,
        source: 'curated_fallback' as const,
        previewOnly: true,
      };
    }
    const saved = await this.saveImportedTricks(cards);
    return {
      cards,
      savedTricks: saved.savedTricks,
      insertedCount: saved.insertedCount,
      source: 'curated_fallback' as const,
      previewOnly: false,
    };
  },

  async saveImportedTricks(cards: PdfTrickCardDraft[]) {
    if (supabaseCloud) return supabaseCloud.saveImportedTricks(cards);
    const user = getCurrentStaticUser();
    const state = loadState();
    const { customTrickRowToCard } = await import('../utils/pdfTrickExtractor');
    const savedTricks: TrickCardItem[] = cards.map((d, idx) =>
      customTrickRowToCard({
        id: `${Date.now()}${idx}`,
        ...d,
        created_at: new Date().toISOString(),
      })
    );
    state.customTricks[user.id] = [...savedTricks, ...(state.customTricks[user.id] ?? [])];
    saveState(state);
    return {
      savedTricks,
      insertedCount: savedTricks.length,
    };
  },

  async getReferenceMaterials() {
    return { references: [] as { id: number; title: string; subject: string; topic: string; content: string; createdAt: string }[] };
  },

  async createReferenceMaterial(payload: { title: string; subject: string; topic?: string; content: string }) {
    return {
      reference: {
        id: Date.now(),
        title: payload.title,
        subject: payload.subject,
        topic: payload.topic || '',
        content: payload.content,
        createdAt: new Date().toISOString(),
      },
    };
  },

  async deleteReferenceMaterial(id: number) {
    return { deleted: true, id };
  },

  async getSubjectBlueprints() {
    return {
      blueprints: SUBJECT_TEST_BLUEPRINTS,
      presetCounts: [10, 20, 25],
      officialMinutesPerQuestion: 0.6,
    };
  },

  async getSubjectHistory(): Promise<{
    subjectStats: SubjectStatItem[];
    attempts: SubjectAttemptHistoryItem[];
  }> {
    let rawAttempts: AttemptHistoryItem[] = [];
    if (supabaseCloud) {
      rawAttempts = (await supabaseCloud.getAttempts({ testNumber: 0 })).attempts.filter(
        (a) => a.testType === 'subject' || (!a.testType && a.testNumber === 0)
      );
    } else {
      const user = getCurrentStaticUser();
      rawAttempts = loadState().attempts
        .filter(
          (a) =>
            a.userId === user.id &&
            a.testType !== 'lokseva_practice' &&
            (a.testType === 'subject' || (!a.testType && a.testNumber === 0))
        )
        .map((a) => ({
          attemptId: a.attemptId,
          trackId: a.trackId,
          trackTitle: BASE_TRACK_META[a.trackId]?.title ?? a.trackId,
          trackMarathiTitle: BASE_TRACK_META[a.trackId]?.marathiTitle ?? a.trackId,
          testNumber: a.testNumber,
          testType: a.testType ?? 'subject',
          subject: a.subject ?? a.score.subjectBreakdown?.[0]?.subject ?? 'Polity',
          topics: a.topics ?? [],
          language: a.language ?? 'mr',
          difficulty: a.difficulty ?? 'mixed',
          questionCount: a.questionCount,
          totalCorrect: a.score.totalCorrect,
          totalIncorrect: a.score.totalIncorrect,
          totalUnattempted: a.score.totalUnattempted,
          finalScore: a.score.finalScore,
          maxScore: a.score.maxScore,
          scorePercentage: a.score.scorePercentage,
          accuracyPercentage: a.score.accuracyPercentage,
          passed: a.score.passed,
          subjectBreakdown: a.score.subjectBreakdown ?? [],
          perQuestionResults: a.perQuestionResults ?? [],
          timeTakenSeconds: a.timeTakenSeconds,
          submittedAt: a.submittedAt,
          createdAt: a.createdAt ?? a.submittedAt,
        }));
    }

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

    const attempts: SubjectAttemptHistoryItem[] = rawAttempts.map((row) => {
      const rawSubject =
        (row.subject && row.subject !== 'All Subjects' ? row.subject : undefined) ??
        row.subjectBreakdown?.[0]?.subject ??
        'Polity';
      const bp = getSubjectBlueprint(rawSubject);
      const st = perSubjectMap.get(bp.subject);
      if (st) {
        st.attemptsCount += 1;
        st.bestScorePct = Math.max(st.bestScorePct, row.scorePercentage || 0);
        if (st.latestScorePct === null) st.latestScorePct = row.scorePercentage || 0;
        st.totalScorePct += row.scorePercentage || 0;
        st.totalAccuracyPct += row.accuracyPercentage || 0;
        st.totalQuestionsAttempted += row.questionCount || 0;
      }
      return {
        attemptId: row.attemptId,
        testId: `attempt-${row.attemptId}`,
        trackId: row.trackId,
        subject: bp.subject,
        subjectLabelEn: bp.labelEn,
        subjectLabelMr: bp.labelMr,
        topics: row.topics ?? [],
        language: row.language ?? 'mr',
        difficulty: row.difficulty ?? 'mixed',
        questionCount: row.questionCount,
        totalCorrect:
          row.totalCorrect ?? row.subjectBreakdown.reduce((acc, s) => acc + s.correct, 0),
        totalIncorrect:
          row.totalIncorrect ?? row.subjectBreakdown.reduce((acc, s) => acc + s.incorrect, 0),
        totalUnattempted:
          row.totalUnattempted ?? row.subjectBreakdown.reduce((acc, s) => acc + s.unattempted, 0),
        finalScore: row.finalScore,
        maxScore: row.maxScore,
        scorePercentage: row.scorePercentage,
        accuracyPercentage: row.accuracyPercentage,
        passed: row.passed,
        perQuestionResults: row.perQuestionResults ?? [],
        timeTakenSeconds: row.timeTakenSeconds,
        submittedAt: row.submittedAt,
        createdAt: row.createdAt ?? row.submittedAt,
      };
    });

    const subjectStats: SubjectStatItem[] = Array.from(perSubjectMap.values()).map((s) => ({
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

    return { subjectStats, attempts };
  },

  async generateCustomTest(payload: {
    trackId: ExamTrackId;
    subject: string;
    topic?: string;
    topics?: string[];
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    language: 'mr' | 'en';
    count: number;
    useFullSubjectCount?: boolean;
  }): Promise<ActiveTestSession & { discardedBySecondAi?: number; subject?: string }> {
    const bp = getSubjectBlueprint(payload.subject);
    const resolvedSubject = bp.subject;
    const count = payload.useFullSubjectCount ? bp.fullCount : payload.count;
    const seed = Math.abs((Date.now() + Math.floor(Math.random() * 99999)) % 2147483647) || 1;
    const topicInputs = [
      ...(payload.topics ?? []),
      ...(payload.topic ? [payload.topic] : []),
    ];
    const matched = bp.topics.filter(
      (t) =>
        topicInputs.includes(t.id) ||
        topicInputs.includes(t.labelEn) ||
        topicInputs.includes(t.labelMr)
    );
    const activeTopicMetas = matched.length > 0 ? matched : bp.topics;
    const topicKeywords = Array.from(
      new Set(matched.length > 0 ? matched.flatMap((m) => m.matchKeywords) : [])
    );
    const tierNum =
      payload.difficulty === 'easy' ? 2 : payload.difficulty === 'hard' ? 8 : 5;

    let remoteBank: McqQuestion[] = [];
    let seenStems: string[] = [];
    let seenHashes: string[] = [];

    if (supabaseCloud) {
      const unseenData = await supabaseCloud.getUnseenBankQuestions(
        resolvedSubject,
        250,
        payload.language
      );
      remoteBank = unseenData.questions ?? [];
      seenStems = unseenData.seenStems ?? [];
      seenHashes = unseenData.seenHashes ?? [];
    } else {
      const user = getCurrentStaticUser();
      const state = loadState();
      const seenEntries = (state.seenQuestions?.[user.id] ?? []).filter(
        (s) => s.subject.toLowerCase() === resolvedSubject.toLowerCase()
      );
      seenStems = seenEntries.map((s) => s.normalizedStem);
      seenHashes = seenEntries.map((s) => s.contentHash);
    }

    const seenIndex = buildSeenFingerprintIndex(seenStems, seenHashes);

    const languageFilter = (q: McqQuestion) => {
      if (payload.language === 'mr') {
        return isStrictMarathiQuestion(q);
      }
      return Boolean((q.question?.en || '').trim().length >= 8);
    };

    const topicMatchFilter = (q: McqQuestion) => {
      if (topicKeywords.length === 0) return true;
      const hay = `${q.topic} ${q.subSubject ?? ''} ${q.question?.en ?? ''} ${q.question?.mr ?? ''}`.toLowerCase();
      return topicKeywords.some((kw) => hay.includes(kw.toLowerCase()));
    };

    const filteredRemote = remoteBank.filter((q) => languageFilter(q) && topicMatchFilter(q));
    const localPool = buildFallbackQuestionsFromCounts(
      payload.trackId,
      tierNum,
      { [resolvedSubject]: Math.max(count * 6, 80) },
      { seed, topicKeywords, difficultyMode: payload.difficulty, language: payload.language }
    ).filter((q) => languageFilter(q));

    // Combine Supabase unseen bank first, then unseen local fallback candidates
    const combinedUnseen: McqQuestion[] = [];
    const previewIndex = buildSeenFingerprintIndex(seenStems, seenHashes);
    for (const candidate of [...filteredRemote, ...localPool]) {
      if (!isNearDuplicateQuestion(candidate, previewIndex)) {
        addQuestionToSeenIndex(candidate, previewIndex);
        combinedUnseen.push(candidate);
      }
    }

    const picked = selectQuestionsWithTopicSpread(
      combinedUnseen,
      activeTopicMetas,
      count,
      seenIndex
    );

    if (picked.length === 0) {
      const msg =
        payload.language === 'mr'
          ? `"${bp.labelMr}" मधील सर्व उपलब्ध न पाहिलेले प्रश्न पूर्ण झाले आहेत. पुन्हा नवीन सराव सुरू करण्यासाठी "पाहिलेले प्रश्न रीसेट करा" बटणावर क्लिक करा.`
          : `You have solved all available unseen questions in ${bp.labelEn}. Click "Reset Seen Questions" to practice fresh attempts again.`;
      throw new Error(`UNSEEN_EXHAUSTED: ${msg}`);
    }

    const shuffled = shuffleQuestionsAndOptions(picked);
    const unseenExhausted = shuffled.length < count;
    const aiNotice = unseenExhausted
      ? payload.language === 'mr'
        ? `नोट: निवडलेल्या घटकात फक्त ${shuffled.length} न पाहिलेले प्रश्न उपलब्ध होते. अधिक प्रश्नांसाठी "पाहिलेले प्रश्न रीसेट करा" वापरता येईल.`
        : `Note: Only ${shuffled.length} unseen questions remained for the selected topic filter. Use "Reset Seen Questions" when ready.`
      : undefined;

    const durationMinutes = scaleSubjectTestMinutes(shuffled.length);

    if (supabaseCloud) {
      return supabaseCloud.createAdhocTestSession({
        trackId: payload.trackId,
        trackTitle: `${payload.language === 'en' ? bp.labelEn : bp.labelMr}`,
        subject: resolvedSubject,
        questions: shuffled,
        durationMinutes,
        tierNumber: tierNum,
        testType: 'subject',
        topics: matched.map((m) => m.labelEn),
        language: payload.language,
        difficulty: payload.difficulty,
        aiNotice,
        unseenExhausted,
      });
    }

    const user = getCurrentStaticUser();
    const state = loadState();
    const testId = `custom-${Date.now()}`;
    const now = new Date().toISOString();
    state.seenQuestions = state.seenQuestions ?? {};
    const existingSeen = state.seenQuestions[user.id] ?? [];
    for (const q of shuffled) {
      const stemText = q.question?.en || q.question?.mr || '';
      const norm = normalizeQuestionStem(stemText);
      const hash = computeQuestionContentHash(stemText);
      if (!existingSeen.some((s) => s.contentHash === hash)) {
        existingSeen.push({
          questionId: q.id,
          contentHash: hash,
          normalizedStem: norm,
          subject: resolvedSubject,
          topic: q.topic || 'General',
          seenAt: now,
        });
      }
    }
    state.seenQuestions[user.id] = existingSeen;
    state.mockTests[`${user.id}:custom:${testId}`] = {
      id: testId,
      userId: user.id,
      trackId: payload.trackId,
      testNumber: 0,
      testType: 'subject',
      subject: resolvedSubject,
      topics: matched.map((m) => m.labelEn),
      language: payload.language,
      difficulty: payload.difficulty,
      questionCount: shuffled.length,
      difficultyTier: tierNum,
      durationMinutes,
      source: 'curated_fallback',
      questions: shuffled,
      createdAt: now,
    };
    saveState(state);
    return {
      testId,
      trackId: payload.trackId,
      trackTitle: `${payload.language === 'en' ? bp.labelEn : bp.labelMr}`,
      subject: resolvedSubject,
      testType: 'subject',
      topics: matched.map((m) => m.labelEn),
      language: payload.language,
      difficulty: payload.difficulty,
      unseenExhausted,
      aiNotice,
      testNumber: 0,
      difficultyTier: DIFFICULTY_TIERS[tierNum - 1] ?? DIFFICULTY_TIERS[4],
      questionCount: shuffled.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeQuestionsForExam(shuffled),
    };
  },

  async getSeenSummary(): Promise<{ bySubject: Record<string, number>; totalSeen: number }> {
    const bySubject: Record<string, number> = {};
    let totalSeen = 0;
    if (supabaseCloud) {
      const results = await Promise.all(
        SUBJECT_TEST_BLUEPRINTS.map(async (bp) => {
          try {
            const res = await supabaseCloud!.getUnseenBankQuestions(bp.subject, 1);
            return { subject: bp.subject, count: res.seenStems?.length ?? 0 };
          } catch {
            return { subject: bp.subject, count: 0 };
          }
        })
      );
      for (const r of results) {
        bySubject[r.subject] = r.count;
        totalSeen += r.count;
      }
      return { bySubject, totalSeen };
    }
    const user = getCurrentStaticUser();
    const entries = loadState().seenQuestions?.[user.id] ?? [];
    for (const e of entries) {
      bySubject[e.subject] = (bySubject[e.subject] ?? 0) + 1;
      totalSeen += 1;
    }
    return { bySubject, totalSeen };
  },

  async resetSeenQuestions(
    subject?: string
  ): Promise<{ deletedCount: number; subject: string | null }> {
    if (supabaseCloud) {
      return supabaseCloud.resetSeenQuestions(subject);
    }
    const user = getCurrentStaticUser();
    const state = loadState();
    state.seenQuestions = state.seenQuestions ?? {};
    const current = state.seenQuestions[user.id] ?? [];
    if (!subject) {
      state.seenQuestions[user.id] = [];
      saveState(state);
      return { deletedCount: current.length, subject: null };
    }
    const remaining = current.filter(
      (s) => s.subject.toLowerCase() !== subject.toLowerCase()
    );
    state.seenQuestions[user.id] = remaining;
    saveState(state);
    return { deletedCount: current.length - remaining.length, subject };
  },

  async createRetryWrongSession(payload: {
    trackId: ExamTrackId;
    subjectLabel: string;
    language: 'mr' | 'en';
    questions: ReviewQuestion[];
  }): Promise<ActiveTestSession> {
    const questions: McqQuestion[] = payload.questions.map((q, idx) => ({
      ...q,
      questionType: (q.questionType || 'direct_factual') as McqQuestion['questionType'],
      correctOptionIndex: (q.correctOptionIndex as 0 | 1 | 2 | 3),
      id: `retry-${Date.now()}-${idx + 1}`,
      questionNumber: idx + 1,
    }));
    const durationMinutes = Math.max(2, scaleSubjectTestMinutes(questions.length));
    const trackTitle =
      payload.language === 'en'
        ? `Retry Mistakes — ${payload.subjectLabel}`
        : `चुकीच्या प्रश्नांचा पुन्हा सराव — ${payload.subjectLabel}`;

    if (supabaseCloud) {
      return supabaseCloud.createAdhocTestSession({
        trackId: payload.trackId,
        trackTitle,
        subject: questions[0]?.subject ?? 'Polity',
        questions,
        durationMinutes,
        tierNumber: 5,
      });
    }

    const user = getCurrentStaticUser();
    const state = loadState();
    const testId = `retry-${Date.now()}`;
    state.mockTests[`${user.id}:custom:${testId}`] = {
      id: testId,
      userId: user.id,
      trackId: payload.trackId,
      testNumber: 0,
      questionCount: questions.length,
      difficultyTier: 5,
      durationMinutes,
      source: 'curated_fallback',
      questions,
      createdAt: new Date().toISOString(),
    };
    saveState(state);
    return {
      testId,
      trackId: payload.trackId,
      trackTitle,
      testNumber: 0,
      difficultyTier: DIFFICULTY_TIERS[4],
      questionCount: questions.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeQuestionsForExam(questions),
    };
  },

  async reportQuestion(_payload: Record<string, unknown>) {
    return {
      report: {
        id: Date.now(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    };
  },

  async getAdminReports(_status?: string) {
    return { reports: [] };
  },

  async reviewAdminReport(reportId: number, payload: { action: string }) {
    return { reportId, status: payload.action === 'dismiss' ? 'dismissed' : 'fixed' };
  },

  async getAdminQuestionBank(_subject?: string) {
    return { questions: [] };
  },

  async createLoksevaSession(payload: {
    paperId: string;
    paperTitle: string;
    trackId?: ExamTrackId;
    questions: McqQuestion[];
    durationMinutes?: number;
    displayLanguageMode?: 'bilingual' | 'mr' | 'en';
    sourceCredit?: string;
  }): Promise<ActiveTestSession> {
    const trackId: ExamTrackId = payload.trackId ?? 'group_c';
    const durationMinutes = payload.durationMinutes ?? 60;
    const displayLanguageMode = payload.displayLanguageMode ?? 'bilingual';
    const sourceCredit = payload.sourceCredit ?? 'Source: Lokseva Academy, Pune';
    const uiLang: Language = displayLanguageMode === 'en' ? 'en' : 'mr';

    if (supabaseCloud) {
      return supabaseCloud.createAdhocTestSession({
        trackId,
        trackTitle: payload.paperTitle,
        subject: 'Comprehensive Test',
        questions: payload.questions,
        durationMinutes,
        tierNumber: 5,
        testType: 'lokseva_practice',
        paperId: payload.paperId,
        displayLanguageMode,
        sourceCredit,
        topics: [payload.paperId],
        language: uiLang,
        difficulty: 'mixed',
      });
    }

    const user = getCurrentStaticUser();
    const state = loadState();
    const testId = `lokseva-${user.id}-${payload.paperId}-${Date.now()}`;
    state.mockTests[`${user.id}:lokseva:${testId}`] = {
      id: testId,
      userId: user.id,
      trackId,
      testNumber: 0,
      testType: 'lokseva_practice',
      paperId: payload.paperId,
      sourceCredit,
      subject: 'Comprehensive Test',
      topics: [payload.paperId],
      language: uiLang,
      difficulty: 'mixed',
      questionCount: payload.questions.length,
      difficultyTier: 5,
      durationMinutes,
      source: 'curated_fallback',
      questions: payload.questions,
      createdAt: new Date().toISOString(),
    };
    saveState(state);
    return {
      testId,
      trackId,
      trackTitle: payload.paperTitle,
      testNumber: 0,
      testType: 'lokseva_practice',
      paperId: payload.paperId,
      displayLanguageMode,
      sourceCredit,
      subject: 'Comprehensive Test',
      topics: [payload.paperId],
      language: uiLang,
      difficulty: 'mixed',
      difficultyTier: DIFFICULTY_TIERS[4],
      questionCount: payload.questions.length,
      durationMinutes,
      source: 'curated_fallback',
      cached: false,
      questions: sanitizeQuestionsForExam(payload.questions),
    };
  },

  async getLoksevaVisibility(): Promise<{
    visibility: 'private' | 'public';
    canEdit: boolean;
    canAccess: boolean;
  }> {
    if (supabaseCloud) {
      try {
        return await supabaseCloud.getLoksevaVisibility();
      } catch {
        // Fallback safely if RPC not yet synced
      }
    }
    const user = getCurrentStaticUser();
    const isOwner = user.phone === '+917350170707';
    let vis: 'private' | 'public' = 'private';
    try {
      if (localStorage.getItem('mpsc_lokseva_visibility') === 'public') vis = 'public';
    } catch {}
    return {
      visibility: vis,
      canEdit: isOwner,
      canAccess: vis === 'public' || isOwner,
    };
  },

  async setLoksevaVisibility(visibility: 'private' | 'public'): Promise<{
    visibility: 'private' | 'public';
    canEdit: boolean;
    canAccess: boolean;
  }> {
    if (supabaseCloud) {
      return supabaseCloud.setLoksevaVisibility(visibility);
    }
    const user = getCurrentStaticUser();
    if (user.phone !== '+917350170707') {
      throw new Error('Only owner can change Lokseva visibility.');
    }
    try {
      localStorage.setItem('mpsc_lokseva_visibility', visibility);
    } catch {}
    return { visibility, canEdit: true, canAccess: true };
  },
};
