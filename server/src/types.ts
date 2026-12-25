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

export type QuestionArchetype =
  | 'direct_factual'
  | 'multi_statement_ab'
  | 'multi_statement_abcd'
  | 'match_the_pairs'
  | 'incorrect_statement_or_pair'
  | 'chronological_or_spatial_order'
  | 'assertion_reason'
  | 'odd_one_out';

export interface BilingualText {
  en: string;
  mr: string;
}

export interface McqQuestion {
  id: string;
  questionNumber: number;
  subject: string;
  subSubject?: string;
  topic: string;
  questionType: QuestionArchetype;
  question: BilingualText;
  options: {
    en: [string, string, string, string];
    mr: [string, string, string, string];
  };
  correctOptionIndex: 0 | 1 | 2 | 3;
  explanation: BilingualText;
  difficulty?: 'easy' | 'medium' | 'hard';
  source?: string;
  sourceFile?: string;
  sourcePage?: string;
  verificationStatus?: 'verified_syllabus' | 'needs_verification';
  mathVerifiedByCode?: boolean;
  groundedWithSearch?: boolean;
  verifiedBySecondAi?: boolean;
  figureUrl?: string;
  ocrConfidence?: 'high' | 'medium' | 'low';
}

export interface MarkingRule {
  trackId: ExamTrackId;
  marksPerCorrect: number;
  negativeMarksPerIncorrect: number;
  defaultDurationMinutesFor100Q: number;
  passingPercentage: number;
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

export interface PerQuestionResult {
  questionId: string;
  subject: string;
  topic: string;
  selectedOption: number | null;
  correctOption: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface ScoreResult {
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

export type TrickSubjectId =
  | 'maths_reasoning'
  | 'marathi_grammar'
  | 'english_grammar'
  | 'geography'
  | 'history'
  | 'polity'
  | 'economics'
  | 'science';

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
  tags?: string[];
}

export interface TrickCard {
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
