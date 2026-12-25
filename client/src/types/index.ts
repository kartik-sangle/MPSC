export type ExamTrackId =
  | 'group_c'
  | 'group_b'
  | 'rajya_seva'
  | 'rajya_seva_csat'
  | 'gc_clerk_p1'
  | 'gc_clerk_p2'
  | 'gc_tax_p1'
  | 'gc_tax_p2'
  | 'gc_excise_p1'
  | 'gc_excise_p2'
  | 'gc_techasst_p1'
  | 'gc_techasst_p2'
  | 'gc_talathi_p1'
  | 'gc_talathi_p2'
  | 'tech_prelims'
  | 'tech_mains_civil'
  | 'tech_mains_mech_elec'
  | 'tech_mains_agri'
  | 'tech_mains_forest'
  | 'tech_mains_amvi'
  | 'gb_psi_p1'
  | 'gb_psi_p2'
  | 'gb_sti_p1'
  | 'gb_sti_p2'
  | 'gb_aso_p1'
  | 'gb_aso_p2'
  | 'gb_sr_p1'
  | 'gb_sr_p2';

export type MainsHubId = 'group_c_mains' | 'group_b_mains' | 'rajya_seva_mains' | 'tech_mains';

export type DescriptivePaperId =
  | 'Qualifying Marathi'
  | 'Qualifying English'
  | 'Essay'
  | 'GS I'
  | 'GS II'
  | 'GS III'
  | 'GS IV'
  | 'Optional Paper 1'
  | 'Optional Paper 2';

export type Language = 'en' | 'mr';

export interface User {
  id: number;
  phone: string;
  fullName: string;
}

export interface BilingualText {
  en: string;
  mr: string;
}

export interface DifficultyTierInfo {
  tier: number;
  band: string;
  marathiBand: string;
  description: string;
  questionStyleMix: string;
  trapDensity?: string;
}

export interface SubjectWeightage {
  subject: string;
  marathiName: string;
  weightagePercent: number;
  targetQuestions: number;
  useGoogleSearch: boolean;
  highYieldTopics: string[];
  standardReferenceSources?: string[];
  commonMpscTraps?: string[];
  pyqTrendNote: string;
}

export interface MockTestLengthProgress {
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

export interface MockTestSummary {
  testNumber: number;
  difficultyTier: DifficultyTierInfo;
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
  byLength?: Record<number, MockTestLengthProgress>;
  cachedLengths: {
    testId: string;
    questionCount: number;
    source: string;
  }[];
}

export interface ExamTrack {
  id: ExamTrackId;
  category: 'MPSC Prelims' | 'MPSC Mains' | 'State & Technical Exams';
  mainsHub?: MainsHubId;
  postId?: string;
  postLabel?: string;
  postBadge?: string;
  paperLabel?: string;
  title: string;
  marathiTitle: string;
  subtitle: string;
  marksPerCorrect: number;
  negativeMarksPerIncorrect: number;
  defaultQuestionCount: number;
  defaultDurationMinutes: number;
  passingPercentage: number;
  examPatternNote: string;
  subjects: SubjectWeightage[];
  unlockedUpTo: number;
  unlockedUpToByLength?: Record<number, number>;
  passedCount: number;
  mockTests: MockTestSummary[];
}

export interface MainsHubStatusItem {
  id: MainsHubId;
  title: string;
  marathiTitle: string;
  subtitle: string;
  requiredPrelimsTrackId: 'group_c' | 'group_b' | 'rajya_seva' | 'tech_prelims';
  requiredPrelimsLabel: string;
  unlocked: boolean;
  unlockedByLength?: Record<number, boolean>;
  unlockedAt: string | null;
}

export type MainsHubStatusMap = Record<MainsHubId, MainsHubStatusItem>;

export interface PerQuestionResult {
  questionId: string;
  subject: string;
  topic: string;
  selectedOption: number | null;
  correctOption: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface UserProgressPayload {
  user: User;
  tracks: ExamTrack[];
  descriptiveTrack: DescriptiveTrackMeta;
  mainsHubStatus: MainsHubStatusMap;
  attempts: {
    attemptId: number;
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
    subjectBreakdown?: SubjectBreakdownItem[];
    perQuestionResults?: PerQuestionResult[];
    timeTakenSeconds: number;
    submittedAt: string;
    createdAt?: string;
  }[];
  highestScores: Record<string, number>;
  unlockedByLength: Record<string, Record<number, number>>;
  mainsHubUnlocksByLength: Record<MainsHubId, Record<number, boolean>>;
}

export interface DescriptivePaperInfo {
  id: DescriptivePaperId;
  title: string;
  marathiTitle: string;
  maxMarks: number;
  paperTotalMarks?: number;
  qualifyingNote?: string;
  wordLimit: number;
  description: string;
  rubricCriteria: string[];
  samplePrompts: BilingualText[];
}

export interface DescriptiveTrackMeta {
  id: string;
  mainsHub: MainsHubId;
  title: string;
  marathiTitle: string;
  subtitle: string;
  papers: DescriptivePaperInfo[];
}

export interface MainsEvaluationResult {
  score: number;
  maxMarks: number;
  gradeLabel: string;
  strengths: string[];
  missingArticlesKeywords: string[];
  improvementSuggestions: string[];
  modelTopperAnswer: BilingualText;
}

export interface MainsEvaluationRecord {
  id: number;
  paper: DescriptivePaperId;
  questionText: string;
  answerText: string;
  maxMarks: number;
  language: string;
  source: string;
  notice?: string;
  createdAt: string;
  evaluation: MainsEvaluationResult;
}

export interface ExamQuestion {
  id: string;
  questionNumber: number;
  subject: string;
  subSubject?: string;
  topic: string;
  questionType: string;
  question: BilingualText;
  options: {
    en: [string, string, string, string];
    mr: [string, string, string, string];
  };
  difficulty?: 'easy' | 'medium' | 'hard';
  source?: string;
  sourceFile?: string;
  sourcePage?: string;
  verificationStatus?: 'verified_syllabus' | 'needs_verification';
  mathVerifiedByCode?: boolean;
  groundedWithSearch?: boolean;
  figureUrl?: string;
  ocrConfidence?: 'high' | 'medium' | 'low';
}

export type LoksevaDisplayLanguageMode = 'bilingual' | 'mr' | 'en';
export type LoksevaVisibility = 'private' | 'public';

export interface ActiveTestSession {
  testId: string;
  trackId: ExamTrackId;
  trackTitle: string;
  testNumber: number;
  testType?: 'full' | 'subject' | 'lokseva_practice';
  paperId?: string;
  displayLanguageMode?: LoksevaDisplayLanguageMode;
  sourceCredit?: string;
  subject?: string;
  topics?: string[];
  language?: Language;
  difficulty?: 'easy' | 'medium' | 'hard' | 'mixed';
  unseenExhausted?: boolean;
  difficultyTier: DifficultyTierInfo;
  questionCount: number;
  durationMinutes: number;
  source: 'gemini_ai' | 'curated_fallback';
  cached: boolean;
  aiNotice?: string;
  questions: ExamQuestion[];
}

export interface SubjectBreakdownItem {
  subject: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracyPercentage: number;
  marksObtained: number;
  maxMarks: number;
}

export interface TopicBreakdownItem {
  topic: string;
  subject: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracyPercentage: number;
}

export interface ReviewQuestion extends ExamQuestion {
  correctOptionIndex: number;
  selectedOptionIndex: number | null;
  status: 'correct' | 'incorrect' | 'unattempted';
  explanation: BilingualText;
}

export interface AttemptResult {
  attemptId: number;
  testId: string;
  trackId: ExamTrackId;
  trackTitle: string;
  testNumber: number;
  testType?: 'full' | 'subject' | 'lokseva_practice';
  paperId?: string;
  sourceCredit?: string;
  subject?: string;
  topics?: string[];
  language?: Language;
  difficulty?: string;
  source: string;
  timeTakenSeconds: number;
  submittedAt: string;
  unlockedNextTest: number | null;
  unlockedMainsHub?: {
    id: MainsHubId;
    title: string;
    marathiTitle: string;
  } | null;
  score: {
    trackId: ExamTrackId;
    totalQuestions: number;
    totalCorrect: number;
    totalIncorrect: number;
    totalUnattempted: number;
    marksPerCorrect: number;
    negativeMarksPerIncorrect: number;
    positiveMarks: number;
    negativeMarks: number;
    finalScore: number;
    maxScore: number;
    scorePercentage: number;
    accuracyPercentage: number;
    passed: boolean;
    passingPercentage: number;
    subjectBreakdown: SubjectBreakdownItem[];
    topicBreakdown?: TopicBreakdownItem[];
    weakTopics?: TopicBreakdownItem[];
  };
  perQuestionResults?: PerQuestionResult[];
  questions: ReviewQuestion[];
}

export interface AttemptHistoryItem {
  attemptId: number;
  trackId: ExamTrackId;
  trackTitle: string;
  trackMarathiTitle?: string;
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
  subjectBreakdown: SubjectBreakdownItem[];
  perQuestionResults?: PerQuestionResult[];
  timeTakenSeconds: number;
  submittedAt: string;
  createdAt?: string;
}

export interface PyqAnalysisRecord {
  id: number;
  trackId: ExamTrackId;
  title: string;
  sourceType: 'text' | 'pdf';
  createdAt: string;
  analysis: {
    summary: string;
    highFrequencyTopics: {
      subject: string;
      topic: string;
      frequencyScore: number;
      priorityLevel: string;
      sampleQuestionPattern: string;
      studyTip: string;
    }[];
    subjectDistribution: {
      subject: string;
      estimatedPercent: number;
    }[];
    keyTrapsToWatch: string[];
  };
}

export type TrickSubjectId =
  | 'maths_reasoning'
  | 'marathi_grammar'
  | 'english_grammar'
  | 'geography'
  | 'history'
  | 'polity'
  | 'economics'
  | 'science';

export interface TrickSubjectMeta {
  id: TrickSubjectId;
  mr: string;
  en: string;
  shortMr: string;
  shortEn: string;
}

export type CustomTrickSubjectLabel =
  | 'Maths & Reasoning'
  | 'Marathi'
  | 'English'
  | 'Geography'
  | 'History'
  | 'Polity'
  | 'Economics'
  | 'Science';

export interface PdfTrickCardDraft {
  subject: CustomTrickSubjectLabel;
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
}

export interface TrickCardItem {
  id: string;
  subjectId: TrickSubjectId;
  subject?: CustomTrickSubjectLabel;
  topic?: BilingualText;
  title: BilingualText;
  tags: string[];
  concept?: BilingualText;
  trick: BilingualText;
  example: BilingualText;
  howMpscAsks: BilingualText;
  trapAlert: BilingualText;
  verificationStatus?: 'verified' | 'needs_review';
  verificationNote?: BilingualText;
  source?: 'offline_bank' | 'gemini' | 'curated_fallback' | 'pdf_import';
  createdAt?: string;
}

export interface SubjectTopicMeta {
  id: string;
  labelEn: string;
  labelMr: string;
  weightPriority: 'high' | 'medium';
  matchKeywords: string[];
}

export interface SubjectTestBlueprint {
  subject: string;
  labelEn: string;
  labelMr: string;
  fullCount: number;
  officialMinutesPerQuestion: number;
  blueprintNoteEn: string;
  blueprintNoteMr: string;
  topics: SubjectTopicMeta[];
}

export interface SubjectStatItem {
  subject: string;
  labelEn: string;
  labelMr: string;
  fullCount: number;
  attemptsCount: number;
  avgScorePct: number;
  avgAccuracyPct: number;
  bestScorePct: number;
  latestScorePct: number | null;
  totalQuestionsAttempted: number;
}

export interface SubjectAttemptHistoryItem {
  attemptId: number;
  testId: string;
  trackId: ExamTrackId;
  subject: string;
  subjectLabelEn: string;
  subjectLabelMr: string;
  topics?: string[];
  language?: Language;
  difficulty?: string;
  questionCount: number;
  totalCorrect: number;
  totalIncorrect: number;
  totalUnattempted: number;
  finalScore: number;
  maxScore: number;
  scorePercentage: number;
  accuracyPercentage: number;
  passed: boolean;
  perQuestionResults?: PerQuestionResult[];
  timeTakenSeconds: number;
  submittedAt: string;
  createdAt?: string;
}
