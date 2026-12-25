import { shouldUseStaticStandalone, staticApi } from './staticStandalone';
import type {
  ActiveTestSession,
  AttemptHistoryItem,
  AttemptResult,
  DescriptivePaperId,
  DescriptiveTrackMeta,
  ExamQuestion,
  ExamTrack,
  ExamTrackId,
  MainsEvaluationRecord,
  MainsHubStatusMap,
  PdfTrickCardDraft,
  PyqAnalysisRecord,
  ReviewQuestion,
  SubjectAttemptHistoryItem,
  SubjectStatItem,
  SubjectTestBlueprint,
  TrickCardItem,
  TrickSubjectId,
  User,
  UserProgressPayload,
} from '../types';

const AUTH_TOKEN_STORAGE_KEY = 'mpsc_jwt_token';

const isCapacitorNative =
  typeof window !== 'undefined' &&
  (window.location.protocol === 'capacitor:' ||
    Boolean(
      (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
        ?.isNativePlatform?.()
    ));

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV && isCapacitorNative ? 'http://localhost:5000' : '')
).replace(/\/+$/, '');

export function getStoredAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAuthToken(): void {
  setStoredAuthToken(null);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = isFormData
    ? { 'Cache-Control': 'no-cache', Pragma: 'no-cache' }
    : { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache', Pragma: 'no-cache' };

  const bearerToken = getStoredAuthToken();
  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    cache: 'no-store',
    credentials: 'include',
    headers: {
      ...headers,
      ...(options.headers as Record<string, string> | undefined),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (
      res.status === 404 &&
      !API_BASE_URL &&
      typeof window !== 'undefined' &&
      window.location.hostname.endsWith('github.io')
    ) {
      throw new Error(
        'GitHub Pages hosts only the static UI. Deploy the backend (render.yaml) and set VITE_API_URL in GitHub Repository Variables.'
      );
    }
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  async signup(payload: { phone: string; password: string; fullName: string }) {
    if (shouldUseStaticStandalone()) return staticApi.signup(payload);
    const res = await request<{
      requiresOtp?: boolean;
      message: string;
      token?: string;
      user?: User;
    }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) setStoredAuthToken(res.token);
    return res;
  },

  async login(payload: { phone: string; password: string }) {
    if (shouldUseStaticStandalone()) return staticApi.login(payload);
    const res = await request<{
      requiresOtp?: boolean;
      message: string;
      token?: string;
      user?: User;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) setStoredAuthToken(res.token);
    return res;
  },

  async verifyOtp(payload: { phone: string; otp: string; purpose: 'signup' | 'login' }) {
    if (shouldUseStaticStandalone()) return staticApi.verifyOtp(payload);
    const res = await request<{ message: string; token?: string; user: User }>(
      '/api/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
    if (res.token) {
      setStoredAuthToken(res.token);
    }
    return res;
  },

  resendOtp(payload: { phone: string; purpose: 'signup' | 'login' }) {
    if (shouldUseStaticStandalone()) return staticApi.resendOtp(payload);
    return request<{
      message: string;
      phone: string;
      purpose: 'signup' | 'login';
      expiresInSeconds: number;
      devOtp?: string;
    }>('/api/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async requestOtp(payload: {
    phone: string;
    password?: string;
    purpose?: 'signup' | 'login';
    mode?: 'signup' | 'login';
    fullName?: string;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.requestOtp(payload);
    const res = await request<{
      requiresOtp?: boolean;
      message: string;
      token?: string;
      user?: User;
    }>('/api/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.token) setStoredAuthToken(res.token);
    return res;
  },

  async logout() {
    if (shouldUseStaticStandalone()) return staticApi.logout();
    try {
      return await request<{ message: string }>('/api/auth/logout', { method: 'POST' });
    } finally {
      clearStoredAuthToken();
    }
  },

  async me() {
    if (shouldUseStaticStandalone()) return staticApi.me();
    const res = await request<{ user: User | null }>('/api/auth/me');
    if (!res.user) {
      clearStoredAuthToken();
    }
    return res;
  },

  // Tracks & Tests
  getUserProgress() {
    if (shouldUseStaticStandalone()) return staticApi.getUserProgress();
    return request<UserProgressPayload>('/api/user/progress');
  },

  getTracks() {
    if (shouldUseStaticStandalone()) return staticApi.getTracks();
    return request<{
      tracks: ExamTrack[];
      descriptiveTrack: DescriptiveTrackMeta;
      mainsHubStatus: MainsHubStatusMap;
    }>('/api/tracks');
  },

  startTest(payload: {
    trackId: ExamTrackId;
    testNumber: number;
    questionCount: number;
    forceRegenerate?: boolean;
    language?: 'en' | 'mr';
  }) {
    if (shouldUseStaticStandalone()) return staticApi.startTest(payload);
    return request<ActiveTestSession>('/api/tests/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitTest(
    testId: string,
    payload: {
      answers: Record<string, number | null>;
      timeTakenSeconds: number;
      questionTimings?: Record<string, number>;
    }
  ) {
    if (shouldUseStaticStandalone()) return staticApi.submitTest(testId, payload);
    return request<AttemptResult>(`/api/tests/${testId}/submit`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getAttempt(attemptId: number) {
    if (shouldUseStaticStandalone()) return staticApi.getAttempt(attemptId);
    return request<AttemptResult>(`/api/attempts/${attemptId}`);
  },

  getAttempts(params?: { trackId?: ExamTrackId; testNumber?: number }) {
    if (shouldUseStaticStandalone()) return staticApi.getAttempts(params);
    const query = new URLSearchParams();
    if (params?.trackId) query.set('trackId', params.trackId);
    if (params?.testNumber !== undefined) query.set('testNumber', String(params.testNumber));
    const qs = query.toString();
    return request<{ attempts: AttemptHistoryItem[] }>(`/api/attempts${qs ? `?${qs}` : ''}`);
  },

  // PYQ Analyzer
  getPyqAnalyses() {
    if (shouldUseStaticStandalone()) return staticApi.getPyqAnalyses();
    return request<{ analyses: PyqAnalysisRecord[] }>('/api/pyq/analyses');
  },

  analyzePyq(formData: FormData) {
    if (shouldUseStaticStandalone()) return staticApi.analyzePyq(formData);
    return request<PyqAnalysisRecord>('/api/pyq/analyze', {
      method: 'POST',
      body: formData,
    });
  },

  // Rajya Seva Mains Descriptive Evaluator
  getMainsBlueprint() {
    if (shouldUseStaticStandalone()) return staticApi.getMainsBlueprint();
    return request<{
      unlocked: boolean;
      descriptiveTrack: DescriptiveTrackMeta;
      evaluations: MainsEvaluationRecord[];
    }>('/api/mains/blueprint');
  },

  evaluateMainsAnswer(payload: {
    paper: DescriptivePaperId;
    questionText: string;
    answerText: string;
    maxMarks: number;
    language: string;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.evaluateMainsAnswer(payload);
    return request<MainsEvaluationRecord>('/api/mains/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Tricks & Shortcuts Hub
  getTricks() {
    if (shouldUseStaticStandalone()) return staticApi.getTricks();
    return request<{
      customTricks: TrickCardItem[];
      bookmarkIds: string[];
    }>('/api/tricks');
  },

  toggleTrickBookmark(trickId: string, bookmarked?: boolean) {
    if (shouldUseStaticStandalone()) return staticApi.toggleTrickBookmark(trickId, bookmarked);
    return request<{
      trickId: string;
      bookmarked: boolean;
      bookmarkIds: string[];
    }>('/api/tricks/bookmarks', {
      method: 'POST',
      body: JSON.stringify({ trickId, bookmarked }),
    });
  },

  generateTrick(payload: { topic: string; subjectId?: TrickSubjectId }) {
    if (shouldUseStaticStandalone()) return staticApi.generateTrick(payload);
    return request<{
      trick: TrickCardItem;
      cached: boolean;
      source: 'gemini' | 'curated_fallback';
      aiNotice?: string;
    }>('/api/tricks/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  importTricksFromPdf(
    file: File,
    subjectFilter: TrickSubjectId | 'all' = 'all',
    saveDirectly = false
  ) {
    if (shouldUseStaticStandalone()) {
      return staticApi.importTricksFromPdf(file, subjectFilter, saveDirectly);
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('subjectFilter', subjectFilter);
    formData.append('save', saveDirectly ? 'true' : 'false');
    return request<{
      cards: PdfTrickCardDraft[];
      savedTricks?: TrickCardItem[];
      insertedCount: number;
      source: 'gemini' | 'curated_fallback';
      previewOnly?: boolean;
    }>('/api/tricks/import-pdf', {
      method: 'POST',
      body: formData,
    });
  },

  saveImportedTricks(cards: PdfTrickCardDraft[]) {
    if (shouldUseStaticStandalone()) return staticApi.saveImportedTricks(cards);
    return request<{
      savedTricks: TrickCardItem[];
      insertedCount: number;
    }>('/api/tricks/custom/bulk', {
      method: 'POST',
      body: JSON.stringify({ cards }),
    });
  },

  deleteCustomTrick(trickId: string) {
    if (shouldUseStaticStandalone()) return staticApi.deleteCustomTrick(trickId);
    return request<{ deleted: boolean; trickId: string }>(
      `/api/tricks/${encodeURIComponent(trickId)}`,
      { method: 'DELETE' }
    );
  },

  // Custom Practice & Reference Grounding
  getReferenceMaterials() {
    if (shouldUseStaticStandalone()) return staticApi.getReferenceMaterials();
    return request<{
      references: {
        id: number;
        title: string;
        subject: string;
        topic: string;
        content: string;
        createdAt: string;
      }[];
    }>('/api/questions/references');
  },

  createReferenceMaterial(payload: {
    title: string;
    subject: string;
    topic?: string;
    content: string;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.createReferenceMaterial(payload);
    return request<{
      reference: {
        id: number;
        title: string;
        subject: string;
        topic: string;
        content: string;
        createdAt: string;
      };
    }>('/api/questions/references', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteReferenceMaterial(id: number) {
    if (shouldUseStaticStandalone()) return staticApi.deleteReferenceMaterial(id);
    return request<{ deleted: boolean; id: number }>(`/api/questions/references/${id}`, {
      method: 'DELETE',
    });
  },

  getSubjectBlueprints() {
    if (shouldUseStaticStandalone()) return staticApi.getSubjectBlueprints();
    return request<{
      blueprints: SubjectTestBlueprint[];
      presetCounts: number[];
      officialMinutesPerQuestion: number;
    }>('/api/questions/subject-blueprints');
  },

  getSubjectHistory() {
    if (shouldUseStaticStandalone()) return staticApi.getSubjectHistory();
    return request<{
      subjectStats: SubjectStatItem[];
      attempts: SubjectAttemptHistoryItem[];
    }>('/api/questions/subject-history');
  },

  generateCustomTest(payload: {
    trackId: ExamTrackId;
    subject: string;
    topic?: string;
    topics?: string[];
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    language: 'mr' | 'en';
    count: number;
    useFullSubjectCount?: boolean;
    referenceMaterialId?: number;
    referenceTitle?: string;
    referenceContent?: string;
    freshOnly?: boolean;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.generateCustomTest(payload);
    return request<ActiveTestSession & { discardedBySecondAi?: number; subject?: string }>(
      '/api/questions/custom-generate',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  generateSubjectTest(payload: {
    trackId?: ExamTrackId;
    subject: string;
    topics?: string[];
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    language: 'mr' | 'en';
    count: number;
    useFullSubjectCount?: boolean;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.generateCustomTest({ trackId: 'group_b', ...payload });
    return request<ActiveTestSession & { discardedBySecondAi?: number; subject?: string }>(
      '/api/questions/subject-test',
      {
        method: 'POST',
        body: JSON.stringify({ trackId: 'group_b', ...payload }),
      }
    );
  },

  createRetryWrongSession(payload: {
    trackId: ExamTrackId;
    subjectLabel: string;
    language: 'mr' | 'en';
    questions: ReviewQuestion[];
  }) {
    if (shouldUseStaticStandalone()) return staticApi.createRetryWrongSession(payload);
    return request<ActiveTestSession>('/api/questions/retry-wrong', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getSeenSummary(): Promise<{ bySubject: Record<string, number>; totalSeen: number }> {
    if (shouldUseStaticStandalone()) return staticApi.getSeenSummary();
    const res = await request<{
      bySubject?: Record<string, number>;
      seenCountBySubject?: Record<string, number>;
      totalSeen: number;
    }>('/api/questions/seen-summary');
    return {
      bySubject: res.bySubject ?? res.seenCountBySubject ?? {},
      totalSeen: res.totalSeen ?? 0,
    };
  },

  resetSeenQuestions(subject?: string) {
    if (shouldUseStaticStandalone()) return staticApi.resetSeenQuestions(subject);
    return request<{ deletedCount: number; subject: string | null }>(
      '/api/questions/reset-seen',
      {
        method: 'POST',
        body: JSON.stringify({ subject: subject || null }),
      }
    );
  },

  // Question Reports & Admin Review
  reportQuestion(payload: {
    questionId: string;
    mockTestId?: string | null;
    attemptId?: number | null;
    trackId?: string | null;
    subject?: string | null;
    topic?: string | null;
    questionSnapshot: Record<string, unknown>;
    reason: string;
    details?: string;
  }) {
    if (shouldUseStaticStandalone()) return staticApi.reportQuestion(payload);
    return request<{ report: { id: number; status: string; createdAt: string } }>(
      '/api/questions/report',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  getAdminReports(status?: string) {
    if (shouldUseStaticStandalone()) return staticApi.getAdminReports(status);
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return request<{
      reports: {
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
        questionSnapshot: ReviewQuestion & { difficulty?: string; source?: string };
        reason: string;
        details: string;
        status: 'pending' | 'fixed' | 'dismissed';
        adminNotes: string;
        createdAt: string;
        reviewedAt: string | null;
      }[];
    }>(`/api/admin/reports${qs}`);
  },

  reviewAdminReport(
    reportId: number,
    payload: {
      action: 'fix' | 'dismiss' | 'deactivate_question';
      adminNotes?: string;
      updatedFields?: {
        question?: { en: string; mr: string };
        options?: { en: [string, string, string, string]; mr: [string, string, string, string] };
        correctOptionIndex?: 0 | 1 | 2 | 3;
        explanation?: { en: string; mr: string };
        topic?: string;
        source?: string;
      };
    }
  ) {
    if (shouldUseStaticStandalone()) return staticApi.reviewAdminReport(reportId, payload);
    return request<{ reportId: number; status: string }>(`/api/admin/reports/${reportId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getAdminQuestionBank(subject?: string) {
    if (shouldUseStaticStandalone()) return staticApi.getAdminQuestionBank(subject);
    const qs = subject && subject !== 'all' ? `?subject=${encodeURIComponent(subject)}` : '';
    return request<{
      questions: (ReviewQuestion & {
        difficulty?: string;
        source?: string;
        verifiedBySecondAi?: boolean;
        isActive?: boolean;
        createdAt?: string;
      })[];
    }>(`/api/admin/question-bank${qs}`);
  },

  createLoksevaSession(payload: {
    paperId: string;
    paperTitle: string;
    trackId?: ExamTrackId;
    questions: {
      id: string;
      questionNumber: number;
      subject: string;
      topic: string;
      questionType: string;
      question: { en: string; mr: string };
      options: { en: [string, string, string, string]; mr: [string, string, string, string] };
      correctOptionIndex: 0 | 1 | 2 | 3;
      explanation: { en: string; mr: string };
      difficulty?: 'easy' | 'medium' | 'hard';
      source?: string;
      sourceFile?: string;
      sourcePage?: string;
      verificationStatus?: 'verified_syllabus' | 'needs_verification';
      mathVerifiedByCode?: boolean;
      figureUrl?: string;
      ocrConfidence?: 'high' | 'medium' | 'low';
    }[];
    durationMinutes?: number;
    displayLanguageMode?: 'bilingual' | 'mr' | 'en';
    sourceCredit?: string;
  }) {
    if (shouldUseStaticStandalone()) {
      return staticApi.createLoksevaSession(payload as never);
    }
    return request<ActiveTestSession>('/api/tests/adhoc', {
      method: 'POST',
      body: JSON.stringify({
        trackId: payload.trackId ?? 'group_c',
        trackTitle: payload.paperTitle,
        testType: 'lokseva_practice',
        paperId: payload.paperId,
        subject: 'Comprehensive Test',
        questions: payload.questions,
        durationMinutes: payload.durationMinutes ?? 60,
        language: payload.displayLanguageMode === 'en' ? 'en' : 'mr',
      }),
    }).then((s) => ({
      ...s,
      displayLanguageMode: payload.displayLanguageMode ?? 'bilingual',
      sourceCredit: payload.sourceCredit ?? 'Source: Lokseva Academy, Pune',
    }));
  },

  getLoksevaVisibility() {
    if (shouldUseStaticStandalone()) return staticApi.getLoksevaVisibility();
    return request<{ visibility: 'private' | 'public'; canEdit: boolean; canAccess: boolean }>(
      '/api/settings/lokseva-visibility'
    );
  },

  setLoksevaVisibility(visibility: 'private' | 'public') {
    if (shouldUseStaticStandalone()) return staticApi.setLoksevaVisibility(visibility);
    return request<{ visibility: 'private' | 'public'; canEdit: boolean; canAccess: boolean }>(
      '/api/settings/lokseva-visibility',
      {
        method: 'PUT',
        body: JSON.stringify({ visibility }),
      }
    );
  },
};
