import {
  ACCESS_RESTRICTED_MESSAGE,
  getWhitelistedMemberId,
} from '../../../server/src/config/whitelist.ts';
import { buildFallbackQuestionsFromCounts } from '../../../server/src/data/fallbackQuestionsCore.ts';
import type { McqQuestion } from '../../../server/src/types.ts';
import { supabase } from '../lib/supabase';
import { isStrictMarathiQuestion } from '../utils/marathiValidator';
import type {
  ActiveTestSession,
  AttemptHistoryItem,
  AttemptResult,
  DescriptiveTrackMeta,
  DifficultyTierInfo,
  ExamQuestion,
  ExamTrack,
  ExamTrackId,
  Language,
  MainsHubId,
  MainsHubStatusMap,
  PdfTrickCardDraft,
  PerQuestionResult,
  ReviewQuestion,
  SubjectBreakdownItem,
  TrickCardItem,
  TrickSubjectId,
  User,
  UserProgressPayload,
} from '../types';

export interface SupabaseBridgeDeps {
  sessionTokenKey: string;
  legacyStateKey: string;
  baseTrackMeta: Record<ExamTrackId, Omit<ExamTrack, 'unlockedUpTo' | 'passedCount' | 'mockTests'>>;
  difficultyTiers: DifficultyTierInfo[];
  descriptiveTrack: DescriptiveTrackMeta;
  mainsHubMeta: Record<
    MainsHubId,
    {
      id: MainsHubId;
      title: string;
      marathiTitle: string;
      subtitle: string;
      requiredPrelimsTrackId: 'group_c' | 'group_b' | 'rajya_seva' | 'tech_prelims';
      requiredPrelimsLabel: string;
    }
  >;
  prelimsToMainsHub: Partial<Record<ExamTrackId, MainsHubId>>;
  allocateSubjectCounts: (trackId: ExamTrackId, totalQuestions: number) => Record<string, number>;
  expandUnlockedLengths: (qCount: number) => number[];
  getTrackLengthChoices: (trackId: ExamTrackId) => number[];
  roundToTwo: (value: number) => number;
  sanitizeQuestions: (questions: McqQuestion[]) => ExamQuestion[];
}

interface RpcAttemptRow {
  attemptId: number;
  mockTestId: string;
  trackId: ExamTrackId;
  testNumber: number;
  testType?: 'full' | 'subject' | 'lokseva_practice';
  paperId?: string;
  subject?: string;
  topics?: string[];
  language?: Language;
  difficulty?: string;
  questionCount: number;
  totalCorrect?: number;
  totalIncorrect?: number;
  totalUnattempted?: number;
  finalScore: number;
  maxScore: number;
  scorePercentage: number;
  accuracyPercentage: number;
  passed: boolean;
  unlockedNextTest: number | null;
  subjectBreakdown: SubjectBreakdownItem[];
  perQuestionResults?: PerQuestionResult[];
  timeTakenSeconds: number;
  submittedAt: string;
  createdAt?: string;
}

interface RpcProgressPayload {
  user: User;
  attempts: RpcAttemptRow[];
  cachedTests: {
    testId: string;
    trackId: ExamTrackId;
    testNumber: number;
    questionCount: number;
    source: string;
  }[];
  trackLengthProgress: {
    trackId: ExamTrackId;
    questionCount: number;
    unlockedUpTo: number;
  }[];
  mainsHubLengthUnlocks: {
    hubId: MainsHubId;
    questionCount: number;
    unlocked: boolean;
  }[];
  mainsHubUnlocks: {
    hubId: MainsHubId;
    unlocked: boolean;
    unlockedAt: string | null;
  }[];
}

function mapRpcError(err: { message?: string }): Error {
  const msg = err?.message || 'Database sync error';
  if (msg.includes('INVALID_PHONE')) {
    return new Error(
      'कृपया वैध १०-अंकी भारतीय मोबाईल क्रमांक (+91) प्रविष्ट करा. (Enter a valid 10-digit Indian mobile number.)'
    );
  }
  if (msg.includes('ACCESS_RESTRICTED')) {
    return new Error(ACCESS_RESTRICTED_MESSAGE);
  }
  if (msg.includes('INVALID_CREDENTIALS')) {
    return new Error('चुकीचा मोबाईल क्रमांक किंवा पासवर्ड. (Invalid mobile number or password.)');
  }
  if (msg.includes('UNAUTHORIZED')) {
    return new Error('Authentication required');
  }
  if (msg.includes('NOT_FOUND')) {
    return new Error('Record not found.');
  }
  return new Error(msg);
}

async function callRpc<T>(fnName: string, params: Record<string, unknown>): Promise<T> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  const { data, error } = await supabase.rpc(fnName, params);
  if (error) {
    throw mapRpcError(error);
  }
  return data as T;
}

export function createSupabaseCloudApi(deps: SupabaseBridgeDeps) {
  function getToken(): string {
    const token = localStorage.getItem(deps.sessionTokenKey);
    if (!token || token.startsWith('static.')) {
      throw new Error('Authentication required');
    }
    return token;
  }

  async function migrateLegacyLocalAttempts(token: string, userPhone: string): Promise<void> {
    try {
      const raw = localStorage.getItem(deps.legacyStateKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        attempts?: Array<{
          userId: number;
          testId: string;
          trackId: ExamTrackId;
          testNumber: number;
          questionCount: number;
          submittedAt: string;
          timeTakenSeconds: number;
          score: {
            totalCorrect: number;
            totalIncorrect: number;
            totalUnattempted: number;
            positiveMarks: number;
            negativeMarks: number;
            finalScore: number;
            maxScore: number;
            scorePercentage: number;
            accuracyPercentage: number;
            passed: boolean;
            subjectBreakdown: SubjectBreakdownItem[];
          };
          questions: ReviewQuestion[];
        }>;
      };
      const memberId = getWhitelistedMemberId(userPhone);
      if (!memberId || !Array.isArray(parsed.attempts) || parsed.attempts.length === 0) {
        return;
      }

      const mine = parsed.attempts.filter((a) => a.userId === memberId);
      if (mine.length === 0) return;

      const currentProgress = await callRpc<RpcProgressPayload>('mpsc_rpc_get_progress', {
        p_token: token,
      });
      const existingKeys = new Set(
        currentProgress.attempts.map(
          (a) => `${a.trackId}:${a.testNumber}:${a.questionCount}:${a.scorePercentage}`
        )
      );

      for (const att of [...mine].reverse()) {
        const key = `${att.trackId}:${att.testNumber}:${att.questionCount}:${att.score.scorePercentage}`;
        if (existingKeys.has(key)) continue;

        const mockQuestions = att.questions.map((q) => ({
          id: q.id,
          questionNumber: q.questionNumber,
          subject: q.subject,
          topic: q.topic,
          questionType: q.questionType,
          question: q.question,
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          explanation: q.explanation,
          groundedWithSearch: q.groundedWithSearch,
        }));
        const answers: Record<string, number | null> = {};
        for (const q of att.questions) {
          if (q.selectedOptionIndex !== null && q.selectedOptionIndex !== undefined) {
            answers[q.id] = q.selectedOptionIndex;
          }
        }
        const meta = deps.baseTrackMeta[att.trackId];
        if (!meta) continue;
        const dur = Math.max(
          5,
          Math.round((meta.defaultDurationMinutes * att.questionCount) / meta.defaultQuestionCount)
        );
        const migratedTestId = att.testId || `migrated-${memberId}-${Date.now()}`;
        const started = await callRpc<{ testId: string }>('mpsc_rpc_start_test', {
          p_token: token,
          p_test_id: migratedTestId,
          p_track_id: att.trackId,
          p_test_number: att.testNumber,
          p_question_count: att.questionCount,
          p_duration_minutes: dur,
          p_source: 'curated_fallback',
          p_questions_json: mockQuestions,
          p_force_regenerate: true,
        });
        await callRpc('mpsc_rpc_submit_attempt', {
          p_token: token,
          p_mock_test_id: started.testId,
          p_track_id: att.trackId,
          p_test_number: att.testNumber,
          p_question_count: att.questionCount,
          p_answers_json: answers,
          p_total_correct: att.score.totalCorrect,
          p_total_incorrect: att.score.totalIncorrect,
          p_total_unattempted: att.score.totalUnattempted,
          p_positive_marks: att.score.positiveMarks,
          p_negative_marks: att.score.negativeMarks,
          p_final_score: att.score.finalScore,
          p_max_score: att.score.maxScore,
          p_score_percentage: att.score.scorePercentage,
          p_accuracy_percentage: att.score.accuracyPercentage,
          p_passed: att.score.passed,
          p_subject_breakdown_json: att.score.subjectBreakdown,
          p_time_taken_seconds: att.timeTakenSeconds,
          p_submitted_at: att.submittedAt,
        });
      }

      // Clear legacy standalone state once migrated so Supabase DB is single source of truth
      localStorage.removeItem(deps.legacyStateKey);
    } catch {
      // ignore non-critical legacy migration errors
    }
  }

  const sessionMetaCache = new Map<
    string,
    {
      testType: 'full' | 'subject' | 'lokseva_practice';
      paperId?: string;
      sourceCredit?: string;
      subject: string;
      topics: string[];
      language: Language;
      difficulty: string;
    }
  >();

  function buildTracksAndHubs(progress: RpcProgressPayload) {
    const unlockedMapByTrack = new Map<ExamTrackId, Record<number, number>>();
    for (const trackId of Object.keys(deps.baseTrackMeta) as ExamTrackId[]) {
      const lengths = deps.getTrackLengthChoices(trackId);
      const map: Record<number, number> = {};
      for (const len of lengths) map[len] = 1;
      unlockedMapByTrack.set(trackId, map);
    }

    for (const row of progress.trackLengthProgress) {
      const map = unlockedMapByTrack.get(row.trackId);
      if (map && row.questionCount in map) {
        map[row.questionCount] = Math.max(map[row.questionCount] ?? 1, row.unlockedUpTo);
      }
    }

    for (const a of progress.attempts) {
      if (!a.passed || a.testNumber < 1) continue;
      const map = unlockedMapByTrack.get(a.trackId);
      if (!map) continue;
      const nextTarget = Math.min(10, a.testNumber + 1);
      for (const len of deps.expandUnlockedLengths(a.questionCount)) {
        if (len in map) {
          map[len] = Math.max(map[len] ?? 1, nextTarget);
        }
      }
    }

    const tracks: ExamTrack[] = (Object.keys(deps.baseTrackMeta) as ExamTrackId[]).map(
      (trackId) => {
        const meta = deps.baseTrackMeta[trackId];
        const lengths = deps.getTrackLengthChoices(trackId);
        const unlockedUpToByLength = unlockedMapByTrack.get(trackId)!;
        const unlockedUpTo = Math.max(...Object.values(unlockedUpToByLength), 1);
        const trackAttempts = progress.attempts.filter((a) => a.trackId === trackId);
        const cachedTests = progress.cachedTests.filter((c) => c.trackId === trackId);

        const mockTests = deps.difficultyTiers.map((tierInfo) => {
          const testNumber = tierInfo.tier;
          const matching = trackAttempts.filter((a) => a.testNumber === testNumber);
          const best = matching.reduce<RpcAttemptRow | null>(
            (b, c) => (!b || c.scorePercentage > b.scorePercentage ? c : b),
            null
          );
          const latest = matching[0] ?? null;
          const byLength: ExamTrack['mockTests'][number]['byLength'] = {};

          for (const len of lengths) {
            const lenAttempts = matching.filter((a) => a.questionCount === len);
            const lenBest = lenAttempts.reduce<RpcAttemptRow | null>(
              (b, c) => (!b || c.scorePercentage > b.scorePercentage ? c : b),
              null
            );
            const lenLatest = lenAttempts[0] ?? null;
            byLength[len] = {
              unlocked: testNumber <= (unlockedUpToByLength[len] ?? 1),
              passed: lenAttempts.some((a) => a.passed),
              attemptCount: lenAttempts.length,
              bestScorePercentage: lenBest ? lenBest.scorePercentage : null,
              latestAttempt: lenLatest
                ? {
                    attemptId: lenLatest.attemptId,
                    finalScore: lenLatest.finalScore,
                    maxScore: lenLatest.maxScore,
                    scorePercentage: lenLatest.scorePercentage,
                    accuracyPercentage: lenLatest.accuracyPercentage,
                    passed: lenLatest.passed,
                    submittedAt: lenLatest.submittedAt,
                  }
                : null,
            };
          }

          return {
            testNumber,
            difficultyTier: tierInfo,
            unlocked: testNumber <= unlockedUpTo,
            passed: matching.some((a) => a.passed),
            attemptCount: matching.length,
            bestScorePercentage: best ? best.scorePercentage : null,
            latestAttempt: latest
              ? {
                  attemptId: latest.attemptId,
                  finalScore: latest.finalScore,
                  maxScore: latest.maxScore,
                  scorePercentage: latest.scorePercentage,
                  accuracyPercentage: latest.accuracyPercentage,
                  passed: latest.passed,
                  submittedAt: latest.submittedAt,
                }
              : null,
            byLength,
            cachedLengths: cachedTests
              .filter((c) => c.testNumber === testNumber)
              .map((c) => ({
                testId: c.testId,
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

    const buildHubEntry = (hubId: MainsHubId) => {
      const unlockedByLength: Record<number, boolean> = {
        25: false,
        50: false,
        80: false,
        100: false,
        150: false,
      };
      for (const row of progress.mainsHubLengthUnlocks) {
        if (row.hubId === hubId && row.unlocked) {
          unlockedByLength[row.questionCount] = true;
        }
      }
      const reqPrelims = deps.mainsHubMeta[hubId].requiredPrelimsTrackId;
      for (const a of progress.attempts) {
        if (a.trackId === reqPrelims && a.testNumber >= 1 && a.passed) {
          for (const len of deps.expandUnlockedLengths(a.questionCount)) {
            unlockedByLength[len] = true;
          }
        }
      }
      const hubRow = progress.mainsHubUnlocks.find((h) => h.hubId === hubId);
      const unlocked = Object.values(unlockedByLength).some(Boolean);
      return {
        ...deps.mainsHubMeta[hubId],
        unlocked,
        unlockedByLength,
        unlockedAt: hubRow?.unlockedAt ?? null,
      };
    };

    const mainsHubStatus: MainsHubStatusMap = {
      group_c_mains: buildHubEntry('group_c_mains'),
      group_b_mains: buildHubEntry('group_b_mains'),
      rajya_seva_mains: buildHubEntry('rajya_seva_mains'),
      tech_mains: buildHubEntry('tech_mains'),
    };

    return { tracks, mainsHubStatus };
  }

  return {
    async requestOtp(payload: {
      phone: string;
      password?: string;
      purpose?: 'signup' | 'login';
      mode?: 'signup' | 'login';
      fullName?: string;
    }) {
      const isSignup = (payload.mode ?? payload.purpose) === 'signup';
      const data = await callRpc<{ token: string; user: User }>('mpsc_rpc_login', {
        p_phone: payload.phone || '',
        p_password: payload.password || '',
        p_full_name: payload.fullName || '',
        p_is_signup: isSignup,
      });
      localStorage.setItem(deps.sessionTokenKey, data.token);
      await migrateLegacyLocalAttempts(data.token, data.user.phone);
      return {
        requiresOtp: false,
        message: 'लॉगिन यशस्वी! (Signed in successfully.)',
        phone: data.user.phone,
        purpose: (isSignup ? 'signup' : 'login') as 'signup' | 'login',
        expiresInSeconds: 0,
        token: data.token,
        user: data.user,
      };
    },

    async logout() {
      const token = localStorage.getItem(deps.sessionTokenKey);
      if (token && !token.startsWith('static.')) {
        await callRpc('mpsc_rpc_logout', { p_token: token }).catch(() => undefined);
      }
      localStorage.removeItem(deps.sessionTokenKey);
      return { message: 'Logged out' };
    },

    async me(): Promise<{ user: User | null }> {
      const token = localStorage.getItem(deps.sessionTokenKey);
      if (!token) return { user: null };
      if (token.startsWith('static.')) {
        localStorage.removeItem(deps.sessionTokenKey);
        return { user: null };
      }
      try {
        const res = await callRpc<{ user: User | null }>('mpsc_rpc_me', { p_token: token });
        if (res.user) {
          await migrateLegacyLocalAttempts(token, res.user.phone);
        }
        return res;
      } catch {
        return { user: null };
      }
    },

    async getTracks() {
      const token = getToken();
      const progress = await callRpc<RpcProgressPayload>('mpsc_rpc_get_progress', {
        p_token: token,
      });
      const { tracks, mainsHubStatus } = buildTracksAndHubs(progress);
      return {
        tracks,
        descriptiveTrack: deps.descriptiveTrack,
        mainsHubStatus,
      };
    },

    async getUserProgress(): Promise<UserProgressPayload> {
      const token = getToken();
      const progress = await callRpc<RpcProgressPayload>('mpsc_rpc_get_progress', {
        p_token: token,
      });
      const { tracks, mainsHubStatus } = buildTracksAndHubs(progress);
      const highestScores: Record<string, number> = {};
      for (const a of progress.attempts) {
        const key = `${a.trackId}:${a.testNumber}:${a.questionCount}`;
        highestScores[key] = Math.max(highestScores[key] ?? -Infinity, a.scorePercentage);
      }
      return {
        user: progress.user,
        tracks,
        descriptiveTrack: deps.descriptiveTrack,
        mainsHubStatus,
        attempts: progress.attempts.map((a) => ({
          attemptId: a.attemptId,
          trackId: a.trackId,
          testNumber: a.testNumber,
          testType: a.testType ?? (a.testNumber === 0 ? 'subject' : 'full'),
          paperId: a.paperId || (a.testType === 'lokseva_practice' ? a.topics?.[0] || '' : ''),
          subject: a.subject ?? (a.testNumber === 0 ? a.subjectBreakdown?.[0]?.subject ?? 'Polity' : 'All Subjects'),
          topics: Array.isArray(a.topics) ? a.topics : [],
          language: a.language ?? 'mr',
          difficulty: a.difficulty ?? 'mixed',
          questionCount: a.questionCount,
          totalCorrect: a.totalCorrect,
          totalIncorrect: a.totalIncorrect,
          totalUnattempted: a.totalUnattempted,
          finalScore: a.finalScore,
          maxScore: a.maxScore,
          scorePercentage: a.scorePercentage,
          accuracyPercentage: a.accuracyPercentage,
          passed: a.passed,
          subjectBreakdown: a.subjectBreakdown ?? [],
          perQuestionResults: Array.isArray(a.perQuestionResults) ? a.perQuestionResults : [],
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
      const token = getToken();
      const lang: 'en' | 'mr' = payload.language === 'en' ? 'en' : 'mr';
      const progress = await callRpc<RpcProgressPayload>('mpsc_rpc_get_progress', {
        p_token: token,
      });
      const { tracks, mainsHubStatus } = buildTracksAndHubs(progress);
      const track = tracks.find((t) => t.id === payload.trackId);
      if (!track) throw new Error('Invalid exam track.');

      if (track.mainsHub && track.id !== 'tech_prelims') {
        const hubStatus = mainsHubStatus[track.mainsHub];
        if (!hubStatus?.unlockedByLength?.[payload.questionCount]) {
          throw new Error(
            `Complete ${deps.mainsHubMeta[track.mainsHub].requiredPrelimsLabel} (${payload.questionCount} Qs or 100 Qs) Mock Test 1 (≥40%) to unlock Start Test.`
          );
        }
      }

      const unlockedUpTo = track.unlockedUpToByLength?.[payload.questionCount] ?? 1;
      if (payload.testNumber > unlockedUpTo) {
        throw new Error(
          `Pass Mock Test ${payload.testNumber - 1} (${payload.questionCount} Qs or 100 Qs, ≥40%) first to unlock.`
        );
      }

      const peerStemsArr = await callRpc<string[]>('mpsc_rpc_get_peer_stems', {
        p_token: token,
        p_track_id: payload.trackId,
        p_test_number: payload.testNumber,
        p_include_own: Boolean(payload.forceRegenerate),
      }).catch(() => []);

      const excludedStems = new Set<string>(peerStemsArr.map((s) => s.trim()));
      const counts = deps.allocateSubjectCounts(payload.trackId, payload.questionCount);
      const seed =
        progress.user.id * 9973 +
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
        Math.round((track.defaultDurationMinutes * payload.questionCount) / track.defaultQuestionCount)
      );
      const testId = `sb-${progress.user.id}-${payload.trackId}-t${payload.testNumber}-${lang}-${Date.now()}`;
      const forceForLangMismatch =
        Boolean(payload.forceRegenerate) ||
        (lang === 'mr' && questions.some((q) => !isStrictMarathiQuestion(q)));
      let saved = await callRpc<{
        testId: string;
        trackId: ExamTrackId;
        testNumber: number;
        questionCount: number;
        durationMinutes: number;
        source: 'gemini_ai' | 'curated_fallback';
        cached: boolean;
        questions: McqQuestion[];
      }>('mpsc_rpc_start_test', {
        p_token: token,
        p_test_id: testId,
        p_track_id: payload.trackId,
        p_test_number: payload.testNumber,
        p_question_count: questions.length,
        p_duration_minutes: durationMinutes,
        p_source: 'curated_fallback',
        p_questions_json: questions,
        p_force_regenerate: forceForLangMismatch,
        p_test_type: 'full',
        p_subject: 'All Subjects',
        p_topics_json: [],
        p_language: lang,
        p_difficulty: 'mixed',
      });

      // Defense-in-depth: if an older cached paper in Supabase failed strict Marathi checks, force refresh once
      if (
        lang === 'mr' &&
        saved.cached &&
        (!Array.isArray(saved.questions) || saved.questions.some((q) => !isStrictMarathiQuestion(q)))
      ) {
        saved = await callRpc<typeof saved>('mpsc_rpc_start_test', {
          p_token: token,
          p_test_id: `${testId}-mrfix`,
          p_track_id: payload.trackId,
          p_test_number: payload.testNumber,
          p_question_count: questions.length,
          p_duration_minutes: durationMinutes,
          p_source: 'curated_fallback',
          p_questions_json: questions,
          p_force_regenerate: true,
          p_test_type: 'full',
          p_subject: 'All Subjects',
          p_topics_json: [],
          p_language: lang,
          p_difficulty: 'mixed',
        });
      }

      const tierInfo =
        deps.difficultyTiers.find((t) => t.tier === payload.testNumber) ?? deps.difficultyTiers[0];

      return {
        testId: saved.testId,
        trackId: saved.trackId,
        trackTitle: track.title,
        testNumber: saved.testNumber,
        testType: 'full',
        subject: 'All Subjects',
        language: lang,
        difficulty: 'mixed',
        difficultyTier: tierInfo,
        questionCount: saved.questionCount,
        durationMinutes: saved.durationMinutes,
        source: saved.source,
        cached: saved.cached,
        questions: deps.sanitizeQuestions(saved.questions),
      };
    },

    async createAdhocTestSession(payload: {
      trackId: ExamTrackId;
      trackTitle: string;
      subject: string;
      questions: McqQuestion[];
      durationMinutes: number;
      tierNumber: number;
      testType?: 'full' | 'subject' | 'lokseva_practice';
      paperId?: string;
      displayLanguageMode?: 'bilingual' | 'mr' | 'en';
      sourceCredit?: string;
      topics?: string[];
      language?: Language;
      difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
      aiNotice?: string;
      unseenExhausted?: boolean;
    }): Promise<ActiveTestSession & { subject?: string }> {
      const token = getToken();
      const testId = `sb-adhoc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const testType = payload.testType ?? 'subject';
      const language = payload.language ?? 'mr';
      const difficulty = payload.difficulty ?? 'mixed';
      const topics =
        payload.paperId && testType === 'lokseva_practice'
          ? [payload.paperId]
          : (payload.topics ?? []);
      const saved = await callRpc<{
        testId: string;
        trackId: ExamTrackId;
        testNumber: number;
        questionCount: number;
        durationMinutes: number;
        source: 'gemini_ai' | 'curated_fallback';
        cached: boolean;
        questions: McqQuestion[];
      }>('mpsc_rpc_start_test', {
        p_token: token,
        p_test_id: testId,
        p_track_id: payload.trackId,
        p_test_number: 0,
        p_question_count: payload.questions.length,
        p_duration_minutes: payload.durationMinutes,
        p_source: 'curated_fallback',
        p_questions_json: payload.questions,
        p_force_regenerate: true,
        p_test_type: testType,
        p_subject: payload.subject,
        p_topics_json: topics,
        p_language: language,
        p_difficulty: difficulty,
      });

      sessionMetaCache.set(saved.testId, {
        testType,
        paperId: payload.paperId,
        sourceCredit: payload.sourceCredit,
        subject: payload.subject,
        topics,
        language,
        difficulty,
      });

      const tierInfo =
        deps.difficultyTiers.find((t) => t.tier === payload.tierNumber) ?? deps.difficultyTiers[4];

      return {
        testId: saved.testId,
        trackId: saved.trackId,
        trackTitle: payload.trackTitle,
        subject: payload.subject,
        testType,
        paperId: payload.paperId,
        displayLanguageMode: payload.displayLanguageMode,
        sourceCredit: payload.sourceCredit,
        topics,
        language,
        difficulty,
        unseenExhausted: payload.unseenExhausted,
        aiNotice: payload.aiNotice,
        testNumber: 0,
        difficultyTier: tierInfo,
        questionCount: saved.questionCount,
        durationMinutes: saved.durationMinutes,
        source: saved.source,
        cached: false,
        questions: deps.sanitizeQuestions(saved.questions),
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
      const token = getToken();
      const testRow = await callRpc<{
        testId: string;
        trackId: ExamTrackId;
        testNumber: number;
        questionCount: number;
        source: 'gemini_ai' | 'curated_fallback';
        questions: McqQuestion[];
      }>('mpsc_rpc_get_test', {
        p_token: token,
        p_test_id: testId,
      });

      const meta = deps.baseTrackMeta[testRow.trackId];
      let totalCorrect = 0;
      let totalIncorrect = 0;
      let totalUnattempted = 0;
      const subjectStats = new Map<
        string,
        { total: number; correct: number; incorrect: number; unattempted: number }
      >();

      const reviewQuestions: ReviewQuestion[] = testRow.questions.map((q) => {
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

      const positiveMarks = deps.roundToTwo(totalCorrect * meta.marksPerCorrect);
      const negativeMarks = deps.roundToTwo(totalIncorrect * meta.negativeMarksPerIncorrect);
      const finalScore = deps.roundToTwo(positiveMarks - negativeMarks);
      const maxScore = deps.roundToTwo(testRow.questions.length * meta.marksPerCorrect);
      const scorePercentage = maxScore > 0 ? deps.roundToTwo((finalScore / maxScore) * 100) : 0;
      const attempted = totalCorrect + totalIncorrect;
      const accuracyPercentage =
        attempted > 0 ? deps.roundToTwo((totalCorrect / attempted) * 100) : 0;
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
            accuracyPercentage:
              subAttempted > 0 ? deps.roundToTwo((s.correct / subAttempted) * 100) : 0,
            marksObtained: deps.roundToTwo(
              s.correct * meta.marksPerCorrect - s.incorrect * meta.negativeMarksPerIncorrect
            ),
            maxMarks: deps.roundToTwo(s.total * meta.marksPerCorrect),
          };
        }
      );

      const sessionMeta = sessionMetaCache.get(testRow.testId);
      const resolvedTestType: 'full' | 'subject' | 'lokseva_practice' =
        sessionMeta?.testType ?? (testRow.testNumber === 0 ? 'subject' : 'full');
      const resolvedPaperId = sessionMeta?.paperId;
      const resolvedSubject =
        sessionMeta?.subject ??
        (resolvedTestType === 'subject'
          ? reviewQuestions[0]?.subject ?? 'Polity'
          : 'All Subjects');
      const resolvedTopics = sessionMeta?.topics ?? [];
      const resolvedLang: Language = sessionMeta?.language ?? 'mr';
      const resolvedDiff = sessionMeta?.difficulty ?? 'mixed';

      const perQuestionResults: PerQuestionResult[] = reviewQuestions.map((rq) => ({
        questionId: rq.id,
        subject: rq.subject,
        topic: rq.topic || 'General',
        selectedOption: rq.selectedOptionIndex,
        correctOption: rq.correctOptionIndex,
        isCorrect: rq.status === 'correct',
        timeSpentSeconds: Math.max(0, Math.round(payload.questionTimings?.[rq.id] ?? 0)),
      }));

      const saved = await callRpc<{
        attemptId: number;
        submittedAt: string;
        unlockedNextTest: number | null;
        unlockedMainsHub: MainsHubId | null;
      }>('mpsc_rpc_submit_attempt', {
        p_token: token,
        p_mock_test_id: testRow.testId,
        p_track_id: testRow.trackId,
        p_test_number: testRow.testNumber,
        p_question_count: testRow.questionCount,
        p_answers_json: payload.answers,
        p_total_correct: totalCorrect,
        p_total_incorrect: totalIncorrect,
        p_total_unattempted: totalUnattempted,
        p_positive_marks: positiveMarks,
        p_negative_marks: negativeMarks,
        p_final_score: finalScore,
        p_max_score: maxScore,
        p_score_percentage: scorePercentage,
        p_accuracy_percentage: accuracyPercentage,
        p_passed: passed,
        p_subject_breakdown_json: subjectBreakdown,
        p_time_taken_seconds: Math.max(0, Math.round(payload.timeTakenSeconds)),
        p_test_type: resolvedTestType,
        p_subject: resolvedSubject,
        p_topics_json: resolvedTopics,
        p_language: resolvedLang,
        p_difficulty: resolvedDiff,
        p_per_question_results_json: perQuestionResults,
      });

      const unlockedMainsHub = saved.unlockedMainsHub
        ? {
            id: saved.unlockedMainsHub,
            title: deps.mainsHubMeta[saved.unlockedMainsHub].title,
            marathiTitle: deps.mainsHubMeta[saved.unlockedMainsHub].marathiTitle,
          }
        : null;

      return {
        attemptId: saved.attemptId,
        testId: testRow.testId,
        trackId: testRow.trackId,
        trackTitle: resolvedTestType === 'lokseva_practice' ? 'Lokseva Academy — Comprehensive Test 1' : meta.title,
        testNumber: testRow.testNumber,
        testType: resolvedTestType,
        paperId: resolvedPaperId,
        sourceCredit: resolvedTestType === 'lokseva_practice' ? (sessionMeta?.sourceCredit || 'Source: Lokseva Academy, Pune') : undefined,
        subject: resolvedSubject,
        topics: resolvedTopics,
        language: resolvedLang,
        difficulty: resolvedDiff,
        source: testRow.source,
        timeTakenSeconds: payload.timeTakenSeconds,
        submittedAt: saved.submittedAt,
        unlockedNextTest: saved.unlockedNextTest,
        unlockedMainsHub,
        score: {
          trackId: testRow.trackId,
          totalQuestions: testRow.questions.length,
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
    },

    async getAttempt(attemptId: number): Promise<AttemptResult> {
      const token = getToken();
      const row = await callRpc<{
        attemptId: number;
        testId: string;
        trackId: ExamTrackId;
        testNumber: number;
        questionCount: number;
        source: 'gemini_ai' | 'curated_fallback';
        answers: Record<string, number | null>;
        questions: McqQuestion[];
        totalCorrect: number;
        totalIncorrect: number;
        totalUnattempted: number;
        positiveMarks: number;
        negativeMarks: number;
        finalScore: number;
        maxScore: number;
        scorePercentage: number;
        accuracyPercentage: number;
        passed: boolean;
        unlockedNextTest: number | null;
        subjectBreakdown: SubjectBreakdownItem[];
        timeTakenSeconds: number;
        submittedAt: string;
      }>('mpsc_rpc_get_attempt', {
        p_token: token,
        p_attempt_id: attemptId,
      });

      const meta = deps.baseTrackMeta[row.trackId];
      const reviewQuestions: ReviewQuestion[] = row.questions.map((q) => {
        const selected = row.answers?.[q.id] ?? null;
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

      return {
        attemptId: row.attemptId,
        testId: row.testId,
        trackId: row.trackId,
        trackTitle: meta.title,
        testNumber: row.testNumber,
        testType: (row as { testType?: 'full' | 'subject' | 'lokseva_practice' }).testType,
        paperId: (row as { paperId?: string }).paperId,
        sourceCredit: (row as { testType?: string }).testType === 'lokseva_practice' ? 'Source: Lokseva Academy, Pune' : undefined,
        source: row.source,
        timeTakenSeconds: row.timeTakenSeconds,
        submittedAt: row.submittedAt,
        unlockedNextTest: row.unlockedNextTest,
        score: {
          trackId: row.trackId,
          totalQuestions: row.questionCount,
          totalCorrect: row.totalCorrect,
          totalIncorrect: row.totalIncorrect,
          totalUnattempted: row.totalUnattempted,
          marksPerCorrect: meta.marksPerCorrect,
          negativeMarksPerIncorrect: meta.negativeMarksPerIncorrect,
          positiveMarks: row.positiveMarks,
          negativeMarks: row.negativeMarks,
          finalScore: row.finalScore,
          maxScore: row.maxScore,
          scorePercentage: row.scorePercentage,
          accuracyPercentage: row.accuracyPercentage,
          passed: row.passed,
          passingPercentage: meta.passingPercentage,
          subjectBreakdown: row.subjectBreakdown ?? [],
        },
        questions: reviewQuestions,
      };
    },

    async getAttempts(params?: { trackId?: ExamTrackId; testNumber?: number }) {
      const token = getToken();
      const progress = await callRpc<RpcProgressPayload>('mpsc_rpc_get_progress', {
        p_token: token,
      });
      const filtered = progress.attempts.filter((a) => {
        if (params?.trackId && a.trackId !== params.trackId) return false;
        if (params?.testNumber !== undefined && a.testNumber !== params.testNumber) return false;
        return true;
      });
      const items: AttemptHistoryItem[] = filtered.map((a) => ({
        attemptId: a.attemptId,
        trackId: a.trackId,
        trackTitle: deps.baseTrackMeta[a.trackId]?.title ?? a.trackId,
        trackMarathiTitle: deps.baseTrackMeta[a.trackId]?.marathiTitle ?? a.trackId,
        testNumber: a.testNumber,
        testType: a.testType ?? (a.testNumber === 0 ? 'subject' : 'full'),
        paperId: a.paperId || (a.testType === 'lokseva_practice' ? a.topics?.[0] || '' : ''),
        subject: a.subject ?? (a.testNumber === 0 ? a.subjectBreakdown?.[0]?.subject ?? 'Polity' : 'All Subjects'),
        topics: Array.isArray(a.topics) ? a.topics : [],
        language: a.language ?? 'mr',
        difficulty: a.difficulty ?? 'mixed',
        questionCount: a.questionCount,
        totalCorrect: a.totalCorrect,
        totalIncorrect: a.totalIncorrect,
        totalUnattempted: a.totalUnattempted,
        finalScore: a.finalScore,
        maxScore: a.maxScore,
        scorePercentage: a.scorePercentage,
        accuracyPercentage: a.accuracyPercentage,
        passed: a.passed,
        subjectBreakdown: a.subjectBreakdown ?? [],
        perQuestionResults: Array.isArray(a.perQuestionResults) ? a.perQuestionResults : [],
        timeTakenSeconds: a.timeTakenSeconds,
        submittedAt: a.submittedAt,
        createdAt: a.createdAt ?? a.submittedAt,
      }));
      // mpsc_rpc_get_progress already orders DESC (newest first)
      return { attempts: items };
    },

    async getUnseenBankQuestions(subject: string, limit = 150, language: Language = 'mr') {
      const token = getToken();
      return callRpc<{
        questions: McqQuestion[];
        seenHashes: string[];
        seenStems: string[];
      }>('mpsc_rpc_get_unseen_bank_questions', {
        p_token: token,
        p_subject: subject,
        p_limit: limit,
        p_language: language,
      });
    },

    async resetSeenQuestions(subject?: string) {
      const token = getToken();
      return callRpc<{ deletedCount: number; subject: string | null }>(
        'mpsc_rpc_reset_seen_questions',
        {
          p_token: token,
          p_subject: subject ?? null,
        }
      );
    },

    async getLoksevaVisibility() {
      const token = getToken();
      return callRpc<{ visibility: 'private' | 'public'; canEdit: boolean; canAccess: boolean }>(
        'mpsc_rpc_get_lokseva_visibility',
        { p_token: token }
      );
    },

    async setLoksevaVisibility(visibility: 'private' | 'public') {
      const token = getToken();
      return callRpc<{ visibility: 'private' | 'public'; canEdit: boolean; canAccess: boolean }>(
        'mpsc_rpc_set_lokseva_visibility',
        { p_token: token, p_visibility: visibility }
      );
    },

    async getTricks() {
      const token = getToken();
      return callRpc<{ customTricks: TrickCardItem[]; bookmarkIds: string[] }>(
        'mpsc_rpc_tricks_get',
        { p_token: token }
      );
    },

    async toggleTrickBookmark(trickId: string, bookmarked?: boolean) {
      const token = getToken();
      return callRpc<{ trickId: string; bookmarked: boolean; bookmarkIds: string[] }>(
        'mpsc_rpc_tricks_bookmark',
        {
          p_token: token,
          p_trick_id: trickId,
          p_bookmarked: typeof bookmarked === 'boolean' ? bookmarked : null,
        }
      );
    },

    async generateTrick(payload: { topic: string; subjectId?: TrickSubjectId }) {
      const token = getToken();
      const clean = payload.topic.trim();
      const subjectId: TrickSubjectId = payload.subjectId ?? 'polity';
      const trick: TrickCardItem = {
        id: `sb-${Date.now()}`,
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
      await callRpc('mpsc_rpc_tricks_save', {
        p_token: token,
        p_trick_id: trick.id,
        p_subject_id: subjectId,
        p_topic: clean,
        p_trick_json: trick,
        p_source: 'curated_fallback',
      });
      return {
        trick,
        cached: false,
        source: 'curated_fallback' as const,
        aiNotice: 'curated_fallback',
      };
    },

    async deleteCustomTrick(trickId: string) {
      const token = getToken();
      return callRpc<{ deleted: boolean; trickId: string }>('mpsc_rpc_tricks_delete', {
        p_token: token,
        p_trick_id: trickId,
      });
    },

    async importTricksFromPdf(
      file: File,
      subjectFilter: TrickSubjectId | 'all' = 'all',
      saveDirectly = false
    ) {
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
      const token = getToken();
      return callRpc<{ savedTricks: TrickCardItem[]; insertedCount: number }>(
        'mpsc_rpc_custom_tricks_bulk_save',
        {
          p_token: token,
          p_cards: cards,
        }
      );
    },
  };
}
