import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ExamTrackId, MainsHubId, QuestionArchetype } from '../types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../..');

const prelimsBlueprintPath = path.join(
  projectRoot,
  'backend',
  'data',
  'mpsc_pyq_weightage_blueprint.json'
);
const mainsTalathiTechBlueprintPath = path.join(
  projectRoot,
  'backend',
  'data',
  'mpsc_mains_talathi_technical_blueprint.json'
);

export const PRELIMS_TO_MAINS_HUB: Partial<Record<ExamTrackId, MainsHubId>> = {
  group_c: 'group_c_mains',
  group_b: 'group_b_mains',
  rajya_seva: 'rajya_seva_mains',
  tech_prelims: 'tech_mains',
};

export const MAINS_HUB_META: Record<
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
      'MPSC 20 May 2026 Scheme (400 Marks, +2.00 / -0.50): Talathi, Clerk-Typist, Tax Asst., Excise SI & Tech Asst.',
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

export interface SubjectWeightage {
  subject: string;
  marathiName: string;
  weightagePercent: number;
  targetQuestions: number;
  useGoogleSearch: boolean;
  highYieldTopics: string[];
  standardReferenceSources: string[];
  commonMpscTraps: string[];
  pyqTrendNote: string;
}

export interface TrackMetadata {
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
}

export interface DifficultyTierInfo {
  tier: number;
  band: string;
  marathiBand: string;
  description: string;
  questionStyleMix: string;
  archetypeMix: QuestionArchetype[];
  trapDensity: string;
}

export interface DescriptivePaperInfo {
  id: string;
  title: string;
  marathiTitle: string;
  maxMarks: number;
  paperTotalMarks?: number;
  qualifyingNote?: string;
  wordLimit: number;
  description: string;
  rubricCriteria: string[];
  samplePrompts: { en: string; mr: string }[];
}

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

interface PrelimsBlueprintJson {
  mpsc_question_archetypes: Record<
    QuestionArchetype,
    { label: string; instruction: string }
  >;
  difficulty_progression_1_to_10: {
    tier: number;
    label: string;
    marathi_label: string;
    description: string;
    archetype_mix: QuestionArchetype[];
    trap_density: string;
  }[];
  tracks: Record<string, RawTrack>;
}

interface MainsTalathiTechBlueprintJson {
  tracks: Record<string, RawTrack>;
  rajya_seva_mains_descriptive: {
    id: string;
    mains_hub: MainsHubId;
    title: string;
    marathi_title: string;
    subtitle: string;
    papers: {
      id: string;
      title: string;
      marathi_title: string;
      max_marks: number;
      paper_total_marks?: number;
      qualifying_note?: string;
      word_limit: number;
      description: string;
      rubric_criteria: string[];
      sample_prompts: { en: string; mr: string }[];
    }[];
  };
}

const prelimsJson = JSON.parse(
  fs.readFileSync(prelimsBlueprintPath, 'utf-8')
) as PrelimsBlueprintJson;
const mainsTalathiTechJson = JSON.parse(
  fs.readFileSync(mainsTalathiTechBlueprintPath, 'utf-8')
) as MainsTalathiTechBlueprintJson;

export const MPSC_QUESTION_ARCHETYPES = prelimsJson.mpsc_question_archetypes;

export const DIFFICULTY_TIERS: DifficultyTierInfo[] =
  prelimsJson.difficulty_progression_1_to_10.map((t) => ({
    tier: t.tier,
    band: t.label,
    marathiBand: t.marathi_label,
    description: t.description,
    questionStyleMix: `Trap Density: ${t.trap_density} • Archetypes: ${t.archetype_mix.join(', ')}`,
    archetypeMix: t.archetype_mix,
    trapDensity: t.trap_density,
  }));

function formatPenalty(n: number): string {
  return Math.round(n * 1000) % 10 !== 0 ? n.toFixed(3) : n.toFixed(2);
}

function convertRawTrack(raw: RawTrack): TrackMetadata {
  const negText =
    raw.negative_marks_per_incorrect === 0
      ? '0.00 (No Negative Marking)'
      : `-${formatPenalty(raw.negative_marks_per_incorrect)} Negative Marking`;
  const passLabel =
    raw.id === 'rajya_seva_csat'
      ? `Qualifying >= ${raw.passing_percentage}% (66/200)`
      : `Practice Bar >= ${raw.passing_percentage}%`;

  return {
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
    )} / ${negText} | ${passLabel}`,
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
  };
}

const allRawTracks: RawTrack[] = [
  ...Object.values(prelimsJson.tracks),
  ...Object.values(mainsTalathiTechJson.tracks),
];

export const EXAM_TRACKS: Record<ExamTrackId, TrackMetadata> = Object.fromEntries(
  allRawTracks.map((t) => [t.id, convertRawTrack(t)])
) as Record<ExamTrackId, TrackMetadata>;

export const ALL_OBJECTIVE_TRACK_IDS = Object.keys(EXAM_TRACKS) as ExamTrackId[];

export const RAJYA_SEVA_MAINS_DESCRIPTIVE = {
  id: mainsTalathiTechJson.rajya_seva_mains_descriptive.id,
  mainsHub: mainsTalathiTechJson.rajya_seva_mains_descriptive.mains_hub,
  title: mainsTalathiTechJson.rajya_seva_mains_descriptive.title,
  marathiTitle: mainsTalathiTechJson.rajya_seva_mains_descriptive.marathi_title,
  subtitle: mainsTalathiTechJson.rajya_seva_mains_descriptive.subtitle,
  papers: mainsTalathiTechJson.rajya_seva_mains_descriptive.papers.map(
    (p): DescriptivePaperInfo => ({
      id: p.id,
      title: p.title,
      marathiTitle: p.marathi_title,
      maxMarks: p.max_marks,
      paperTotalMarks: p.paper_total_marks,
      qualifyingNote: p.qualifying_note,
      wordLimit: p.word_limit,
      description: p.description,
      rubricCriteria: p.rubric_criteria,
      samplePrompts: p.sample_prompts,
    })
  ),
};

export function getDifficultyTierInfo(tier: number): DifficultyTierInfo {
  const found = DIFFICULTY_TIERS.find((t) => t.tier === tier);
  return found ?? DIFFICULTY_TIERS[0];
}

export function allocateSubjectCounts(
  trackId: ExamTrackId,
  totalQuestions: number
): Record<string, number> {
  const subjects = EXAM_TRACKS[trackId].subjects;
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
