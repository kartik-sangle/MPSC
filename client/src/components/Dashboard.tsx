import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Building2,
  Calculator,
  Car,
  CheckCircle2,
  Clock,
  FileEdit,
  FileSearch,
  History,
  Keyboard,
  Landmark,
  Lock,
  Map as MapIcon,
  Play,
  Receipt,
  RefreshCw,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Unlock,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  EXAM_TRACK_PATTERN_NOTE,
  getPaperLabel,
  I18N,
  MAINS_HUB_COPY,
  PRELIMS_TRACK_COPY,
  TIER_DESCRIPTIONS_MR,
  TO_DEVANAGARI_DIGITS,
} from '../i18n/translations';
import { MainsDescriptivePractice } from './MainsDescriptivePractice';
import { SubjectTestPanel } from './SubjectTestPanel';
import type {
  ActiveTestSession,
  DescriptiveTrackMeta,
  ExamTrack,
  ExamTrackId,
  MainsHubId,
  MainsHubStatusMap,
} from '../types';

interface DashboardProps {
  tracks: ExamTrack[];
  descriptiveTrack: DescriptiveTrackMeta | null;
  mainsHubStatus: MainsHubStatusMap | null;
  selectedTrackId: ExamTrackId;
  onSelectTrack: (trackId: ExamTrackId) => void;
  questionCount: 25 | 50 | 80 | 100 | 150;
  onChangeQuestionCount: (count: 25 | 50 | 80 | 100 | 150) => void;
  onStartTest: (trackId: ExamTrackId, testNumber: number, forceRegenerate?: boolean) => void;
  onStartSubjectSession: (session: ActiveTestSession) => void;
  onViewAttempt: (attemptId: number) => void;
  onOpenPyqAnalyzer: () => void;
  onOpenTricks: () => void;
  onOpenMaps?: () => void;
  onOpenCharts?: () => void;
  onOpenCustomBuilder?: () => void;
  onSyncProgress?: () => void;
  syncingProgress?: boolean;
  refreshKey?: number;
  startingTestKey: string | null;
  error: string | null;
}

const PRELIMS_IDS: ExamTrackId[] = ['group_c', 'group_b', 'rajya_seva', 'rajya_seva_csat'];
const MAINS_HUB_ORDER: MainsHubId[] = [
  'group_c_mains',
  'group_b_mains',
  'tech_mains',
  'rajya_seva_mains',
];

const GROUP_C_POST_ORDER = [
  'talathi_mpsc',
  'clerk_bailiff',
  'tax_assistant',
  'excise_industry',
  'technical_assistant',
];

const TECH_POST_ORDER = ['technical_services'];

const GROUP_B_POST_ORDER = ['psi', 'sti', 'aso', 'sub_registrar'];

const COMPACT_POST_COPY: Record<
  string,
  { mr: string; en: string; meta: string; shortMeta: string }
> = {
  talathi_mpsc: {
    mr: 'ग्राम महसूल अधिकारी / तलाठी',
    en: 'Talathi (Gram Mahasul)',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
    shortMeta: '+2 / -0.50',
  },
  clerk_bailiff: {
    mr: 'लिपिक-टंकलेखक व बेलिफ',
    en: 'Clerk-Typist & Bailiff',
    meta: 'Paper 1 & 2 | +2.00 / -0.50 | Typing',
    shortMeta: '+2 / -0.50',
  },
  tax_assistant: {
    mr: 'कर सहाय्यक',
    en: 'Tax Assistant',
    meta: 'Paper 1 & 2 | +2.00 / -0.50 | Typing',
    shortMeta: '+2 / -0.50',
  },
  excise_industry: {
    mr: 'दुय्यम निरीक्षक (उत्पादन/उद्योग)',
    en: 'Excise SI & Industry',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
    shortMeta: '+2 / -0.50',
  },
  technical_assistant: {
    mr: 'तांत्रिक सहाय्यक',
    en: 'Technical Assistant',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
    shortMeta: '+2 / -0.50',
  },
  technical_services: {
    mr: 'AMVI व तांत्रिक सेवा',
    en: 'AMVI & Technical Services',
    meta: 'AMVI: 150 Qs, 300M, 90m | +2.00 / -0.50',
    shortMeta: '+2 / -0.50',
  },
  psi: {
    mr: 'PSI (पोलीस उपनिरीक्षक)',
    en: 'PSI (Police Sub-Inspector)',
    meta: '400M + 100 Physical & 40 Interview',
    shortMeta: '+2 / -0.50',
  },
  sti: {
    mr: 'STI (राज्य कर निरीक्षक)',
    en: 'STI (State Tax Inspector)',
    meta: 'Economy & GST Focus | 400 Marks',
    shortMeta: '+2 / -0.50',
  },
  aso: {
    mr: 'ASO (सहायक कक्ष अधिकारी)',
    en: 'ASO (Assistant Section Officer)',
    meta: 'Polity & Admin Focus | 400 Marks',
    shortMeta: '+2 / -0.50',
  },
  sub_registrar: {
    mr: 'दुय्यम निबंधक / मुद्रांक',
    en: 'Sub-Registrar / Stamp Insp.',
    meta: 'Acts & Governance | 400 Marks',
    shortMeta: '+2 / -0.50',
  },
};

function getPostIcon(postId: string) {
  switch (postId) {
    case 'talathi_mpsc':
      return Landmark;
    case 'clerk_bailiff':
      return Keyboard;
    case 'tax_assistant':
      return Calculator;
    case 'excise_industry':
      return Shield;
    case 'technical_assistant':
      return Wrench;
    case 'technical_services':
      return Car;
    case 'psi':
      return ShieldCheck;
    case 'sti':
      return Receipt;
    case 'aso':
      return Building2;
    default:
      return Scale;
  }
}

interface PostGroup {
  postId: string;
  postLabel: string;
  postBadge?: string;
  tracks: ExamTrack[];
}

function getTierBadgeColor(tier: number): string {
  if (tier <= 3) {
    return 'border-[#1F6F50]/30 bg-[#1F6F50]/10 text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]';
  }
  if (tier <= 6) {
    return 'border-[#002B5B]/25 bg-[#002B5B]/8 text-[#002B5B] dark:border-[#ECDBBA]/25 dark:bg-[#ECDBBA]/10 dark:text-[#ECDBBA]';
  }
  if (tier <= 8) {
    return 'border-[#EA5455]/35 bg-[#EA5455]/10 text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]';
  }
  return 'border-[#EA5455] bg-[#EA5455] text-white dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]';
}

export function Dashboard({
  tracks,
  descriptiveTrack,
  mainsHubStatus,
  selectedTrackId,
  onSelectTrack,
  questionCount,
  onChangeQuestionCount,
  onStartTest,
  onStartSubjectSession,
  onViewAttempt,
  onOpenPyqAnalyzer,
  onOpenTricks,
  onOpenMaps,
  onOpenCharts,
  onOpenCustomBuilder,
  onSyncProgress,
  syncingProgress = false,
  refreshKey = 0,
  startingTestKey,
  error,
}: DashboardProps) {
  const { user } = useAuth();
  const { language, darkMode } = useTheme();
  const t = I18N[language].dashboard;
  const isMr = language === 'mr';

  // Top-level 3-option Stage Switcher: Prelims (default) | Subject-wise | Mains
  const [stageTab, setStageTab] = useState<'prelims' | 'subject_wise' | 'mains'>('prelims');
  const [activeMainsHub, setActiveMainsHub] = useState<MainsHubId>('group_c_mains');
  const [selectedPostByHub, setSelectedPostByHub] = useState<{
    group_c_mains: string;
    group_b_mains: string;
    tech_mains: string;
  }>({
    group_c_mains: 'talathi_mpsc',
    group_b_mains: 'psi',
    tech_mains: 'technical_services',
  });

  const trackById = (id: ExamTrackId) => tracks.find((tItem) => tItem.id === id);

  // Group Mains objective tracks into ordered Posts per Hub
  const postsByHub = useMemo(() => {
    const buildPosts = (
      hubId: 'group_c_mains' | 'group_b_mains' | 'tech_mains',
      order: string[]
    ): PostGroup[] => {
      const hubTracks = tracks.filter((tItem) => tItem.mainsHub === hubId);
      const map = new Map<string, PostGroup>();
      for (const tItem of hubTracks) {
        const postId = tItem.postId || tItem.id;
        const existing = map.get(postId);
        if (existing) {
          existing.tracks.push(tItem);
        } else {
          map.set(postId, {
            postId,
            postLabel: tItem.postLabel || tItem.title,
            postBadge: tItem.postBadge,
            tracks: [tItem],
          });
        }
      }
      return Array.from(map.values()).sort((a, b) => {
        const ia = order.indexOf(a.postId);
        const ib = order.indexOf(b.postId);
        return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      });
    };
    return {
      group_c_mains: buildPosts('group_c_mains', GROUP_C_POST_ORDER),
      group_b_mains: buildPosts('group_b_mains', GROUP_B_POST_ORDER),
      tech_mains: buildPosts('tech_mains', TECH_POST_ORDER),
    };
  }, [tracks]);

  // Keep selectedTrackId synced with current stageTab & active hub/post
  useEffect(() => {
    if (stageTab === 'prelims') {
      if (!PRELIMS_IDS.includes(selectedTrackId)) {
        onSelectTrack('group_c');
      }
    } else if (
      activeMainsHub === 'group_c_mains' ||
      activeMainsHub === 'group_b_mains' ||
      activeMainsHub === 'tech_mains'
    ) {
      const posts = postsByHub[activeMainsHub];
      const chosenPostId = selectedPostByHub[activeMainsHub];
      const postGroup = posts.find((p) => p.postId === chosenPostId) ?? posts[0];
      if (postGroup && !postGroup.tracks.some((tr) => tr.id === selectedTrackId)) {
        onSelectTrack(postGroup.tracks[0].id);
      }
    }
  }, [stageTab, activeMainsHub, selectedPostByHub, postsByHub, selectedTrackId, onSelectTrack]);

  const activeTrack = trackById(selectedTrackId) ?? tracks[0];

  // Auto-clamp 150 or 80 Qs back to default when switching tracks
  useEffect(() => {
    if (!activeTrack) return;
    if (activeTrack.defaultQuestionCount !== 150 && questionCount === 150) {
      onChangeQuestionCount(activeTrack.defaultQuestionCount === 80 ? 80 : 100);
    } else if (activeTrack.defaultQuestionCount !== 80 && questionCount === 80) {
      onChangeQuestionCount(100);
    }
  }, [activeTrack, questionCount, onChangeQuestionCount]);

  if (!activeTrack) return null;

  const activeHubInfo = mainsHubStatus?.[activeMainsHub];
  const isActiveHubUnlocked = Boolean(
    activeHubInfo?.unlockedByLength?.[questionCount] ?? activeHubInfo?.unlocked
  );

  const handleJumpToPrelims = (
    prelimsTrackId: 'group_c' | 'group_b' | 'rajya_seva' | 'tech_prelims'
  ) => {
    if (prelimsTrackId === 'tech_prelims') {
      setStageTab('mains');
      setActiveMainsHub('tech_mains');
      onSelectTrack('tech_prelims');
      return;
    }
    setStageTab('prelims');
    onSelectTrack(prelimsTrackId);
  };

  const renderMockSeriesPanel = (track: ExamTrack, isMainsStage: boolean, hubUnlocked: boolean) => {
    const lengthChoices: (25 | 50 | 80 | 100 | 150)[] =
      track.defaultQuestionCount === 150
        ? [25, 50, 100, 150]
        : track.defaultQuestionCount === 80
        ? [25, 50, 80]
        : [25, 50, 100];

    const scaledDuration = Math.max(
      5,
      Math.round((track.defaultDurationMinutes * questionCount) / track.defaultQuestionCount)
    );

    const requiresPrelimsClear = isMainsStage && !hubUnlocked;
    const hubCopy = MAINS_HUB_COPY[activeMainsHub][language];
    const prelimsTrackCopy =
      track.id === 'group_c' ||
      track.id === 'group_b' ||
      track.id === 'rajya_seva' ||
      track.id === 'rajya_seva_csat'
        ? PRELIMS_TRACK_COPY[track.id][language]
        : null;

    const localizedTitle = prelimsTrackCopy
      ? prelimsTrackCopy.title
      : isMr
      ? track.marathiTitle
      : track.title;

    const localizedPatternNote = EXAM_TRACK_PATTERN_NOTE(
      track.defaultQuestionCount,
      track.marksPerCorrect,
      track.negativeMarksPerIncorrect,
      track.defaultDurationMinutes,
      track.passingPercentage,
      language
    );

    return (
      <section
        data-testid="mock-series-panel"
        className="paper-card rounded-xl p-4 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-[#E4DCCF] pb-4 dark:border-[#333333] sm:pb-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-xl ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                {localizedTitle}
              </h2>
              <span
                className={`rounded border border-[#1F6F50]/30 bg-[#1F6F50]/10 px-2.5 py-0.5 text-xs font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${
                  isMr ? 'font-marathi' : 'font-mono-tabular'
                }`}
              >
                {t.passThreshold(track.passingPercentage)}
              </span>
            </div>
            <p
              className={`mt-1 hidden text-xs text-[#57534E] dark:text-[#A89F91] sm:block ${
                isMr ? 'font-marathi' : 'font-mono-tabular'
              }`}
            >
              {localizedPatternNote}
            </p>
            {track.postBadge && (
              <div
                data-testid="post-exam-info-badge"
                className="mt-2 hidden items-center gap-1.5 rounded-md border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] sm:inline-flex"
              >
                <Award className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                <span>{track.postBadge}</span>
              </div>
            )}
          </div>

          {/* Configurable Test Length (Sleek Full-Width Pill Bar on Mobile, ThreeUI Rocker on Desktop) */}
          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto">
            <span className={`hidden text-xs font-semibold text-[#57534E] dark:text-[#A89F91] sm:inline ${isMr ? 'font-marathi' : ''}`}>
              {t.lengthLabel}
            </span>
            <div
              className={`threeui-rocker grid w-full rounded-xl p-1 sm:inline-flex sm:w-auto sm:rounded-lg ${
                lengthChoices.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
              }`}
            >
              {lengthChoices.map((len) => (
                <button
                  key={len}
                  type="button"
                  data-testid={`qcount-${len}`}
                  onClick={() => onChangeQuestionCount(len)}
                  className={`min-h-[40px] rounded-lg px-2 py-1 text-xs font-semibold transition sm:min-h-0 sm:rounded-md sm:px-3 ${
                    isMr ? 'font-marathi' : 'font-mono-tabular'
                  } ${
                    questionCount === len
                      ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
                  }`}
                >
                  {t.questionsShort(len)}
                  <span className="hidden sm:inline">
                    {' '}
                    {len === track.defaultQuestionCount ? t.officialTag : ''}
                  </span>
                </button>
              ))}
            </div>
            <span
              className={`hidden items-center gap-1 rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1.5 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] sm:inline-flex ${
                isMr ? 'font-marathi' : 'font-mono-tabular'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
              {t.minutesShort(scaledDuration)}
            </span>
          </div>
        </div>

        {/* 10 Progressive Mock Tests Bento Grid (2-col Square Tiles on Mobile, 2-col Cards on Desktop) */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4">
          {track.mockTests.map((mt) => {
            const isStarting = startingTestKey === `${track.id}-${mt.testNumber}`;
            const cachedForLen = mt.cachedLengths.find(
              (c) => c.questionCount === questionCount
            );
            const bandColor = getTierBadgeColor(mt.testNumber);

            const lenProg = mt.byLength?.[questionCount];
            const testUnlocked = lenProg ? lenProg.unlocked : mt.unlocked;
            const testPassed = lenProg ? lenProg.passed : mt.passed;
            const testBestPct = lenProg ? lenProg.bestScorePercentage : mt.bestScorePercentage;
            const testLatest = lenProg ? lenProg.latestAttempt : mt.latestAttempt;
            const testAttemptsCount = lenProg ? lenProg.attemptCount : mt.attemptCount;

            const canStart = (!isMainsStage || hubUnlocked) && testUnlocked;
            const lockTooltip = requiresPrelimsClear
              ? t.lockTooltipPrelims(hubCopy.requiredPrelimsLabel)
              : !testUnlocked
              ? t.lockTooltipPrev(mt.testNumber - 1, track.passingPercentage)
              : undefined;

            const tierDesc = isMr
              ? TIER_DESCRIPTIONS_MR[mt.testNumber] ?? mt.difficultyTier.description
              : mt.difficultyTier.description;

            const paddedMockNum = String(mt.testNumber).padStart(2, '0');

            return (
              <div
                key={mt.testNumber}
                data-testid={`mock-test-card-${mt.testNumber}`}
                className="flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E4DCCF] bg-[#FFFFFF]/95 p-3 transition active:scale-[0.97] hover:border-[#002B5B]/50 dark:border-[#333333] dark:bg-[#222222]/95 dark:hover:border-[#C84B31]/60 sm:aspect-auto sm:rounded-xl sm:p-5 sm:active:scale-100"
              >
                <div className="flex flex-col gap-1.5 sm:gap-0">
                  <div className="flex items-center justify-between gap-1.5 sm:flex-wrap sm:gap-2">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <span className="font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#001A38] bg-[#002B5B] text-xs font-bold text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA] sm:h-8 sm:w-8 sm:rounded-md sm:text-sm">
                        {paddedMockNum}
                      </span>
                      <div className="hidden sm:block">
                        <div
                          className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          {t.mockTestTitle(mt.testNumber)}
                        </div>
                        <div
                          className={`text-[11px] text-[#57534E] dark:text-[#A89F91] ${
                            isMr ? 'font-marathi' : 'font-mono-tabular'
                          }`}
                        >
                          +
                          {track.marksPerCorrect.toFixed(2)} / -
                          {Math.round(track.negativeMarksPerIncorrect * 1000) % 10 !== 0
                            ? track.negativeMarksPerIncorrect.toFixed(3)
                            : track.negativeMarksPerIncorrect.toFixed(2)}{' '}
                          • {t.tierLabel(mt.testNumber)}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {testPassed ? (
                        <span
                          data-testid={`mock-test-passed-${mt.testNumber}`}
                          onClick={() => {
                            if (testLatest) onViewAttempt(testLatest.attemptId);
                          }}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] sm:rounded sm:px-2 sm:text-[11px] ${
                            isMr ? 'font-marathi' : 'font-mono-tabular'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
                          <span className="sm:hidden">{Math.round(testBestPct ?? 0)}%</span>
                          <span className="hidden sm:inline">{t.passedLabel(testBestPct)}</span>
                        </span>
                      ) : testUnlocked && !requiresPrelimsClear ? (
                        <span
                          data-testid={`mock-test-unlocked-${mt.testNumber}`}
                          className={`inline-flex items-center gap-1 rounded-md border border-[#002B5B]/25 bg-[#F9F5EB] px-1.5 py-0.5 text-[10px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] sm:rounded sm:px-2 sm:text-[11px] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <Unlock className="h-2.5 w-2.5 shrink-0 text-[#1F6F50] dark:text-[#52A882] sm:h-3 sm:w-3" />
                          <span>{t.readyLabel}</span>
                        </span>
                      ) : (
                        <span
                          data-testid={`mock-test-locked-${mt.testNumber}`}
                          className={`inline-flex items-center gap-1 rounded-md border border-[#E4DCCF] bg-[#F9F5EB] px-1.5 py-0.5 text-[10px] font-semibold text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] sm:rounded sm:px-2 sm:text-[11px] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <Lock className="h-2.5 w-2.5 shrink-0 text-[#EA5455] dark:text-[#C84B31] sm:h-3 sm:w-3" />
                          <span className="sm:hidden">{t.lockedLabel}</span>
                          <span className="hidden sm:inline">
                            {requiresPrelimsClear ? t.prelimsReqLabel : t.lockedLabel}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mobile Square Middle Content */}
                  <div className="mt-1 sm:hidden">
                    <div
                      className={`line-clamp-2 text-sm font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {t.mockTestTitle(mt.testNumber)}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span
                        className={`inline-flex rounded border border-[#E4DCCF] bg-[#F9F5EB] px-1.5 py-0.5 text-[10px] font-semibold text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] ${
                          isMr ? 'font-marathi' : 'font-mono-tabular'
                        }`}
                      >
                        {t.questionsShort(questionCount)}
                      </span>
                      {testLatest && !testPassed && (
                        <button
                          type="button"
                          onClick={() => onViewAttempt(testLatest.attemptId)}
                          className="font-mono-tabular text-[10px] font-bold text-[#EA5455] underline dark:text-[#C84B31]"
                        >
                          {testLatest.scorePercentage}%
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 hidden flex-wrap items-center gap-2 sm:flex">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${bandColor} ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr ? mt.difficultyTier.marathiBand : mt.difficultyTier.band}
                    </span>
                    {cachedForLen && (
                      <span className="inline-flex items-center gap-1 rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-medium text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]">
                        <Sparkles className="h-3 w-3 text-[#EA5455] dark:text-[#C84B31]" />
                        {cachedForLen.source === 'gemini_ai' ? 'Gemini AI' : 'Curated'}
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-2 hidden text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] sm:block ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {tierDesc}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 sm:mt-4 sm:border-t sm:border-[#E4DCCF] sm:pt-3.5 dark:sm:border-[#333333]">
                  {testLatest ? (
                    <button
                      type="button"
                      onClick={() => onViewAttempt(testLatest.attemptId)}
                      className="font-mono-tabular hidden items-center gap-1 text-xs font-semibold text-[#002B5B] underline-offset-2 hover:underline dark:text-[#ECDBBA] sm:inline-flex"
                    >
                      <History className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                      {testLatest.finalScore.toFixed(2)}/{testLatest.maxScore} (
                      {testLatest.scorePercentage}%)
                    </button>
                  ) : (
                    <span
                      className={`hidden text-xs text-[#57534E] dark:text-[#A89F91] sm:inline ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {requiresPrelimsClear
                        ? t.clearPrelimsMock1First
                        : testUnlocked
                        ? t.readyToAttempt
                        : t.passPrevMock(mt.testNumber - 1, track.passingPercentage)}
                    </span>
                  )}

                  <div className="flex w-full items-center gap-1.5 sm:w-auto sm:gap-2">
                    {canStart && cachedForLen && (
                      <button
                        type="button"
                        disabled={Boolean(startingTestKey)}
                        onClick={() => onStartTest(track.id, mt.testNumber, true)}
                        title="Regenerate fresh AI questions"
                        className="threeui-tideform-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl disabled:opacity-50 sm:h-8 sm:w-8 sm:rounded-lg"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${isStarting ? 'animate-spin' : ''}`} />
                      </button>
                    )}

                    {/* ONLY the Start Test button is disabled/locked until Prelims cleared */}
                    <button
                      type="button"
                      disabled={!canStart || Boolean(startingTestKey)}
                      data-testid={`start-test-${mt.testNumber}`}
                      title={lockTooltip}
                      onClick={() => onStartTest(track.id, mt.testNumber, testAttemptsCount > 0)}
                      className={`inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold sm:min-h-0 sm:flex-initial sm:gap-1.5 sm:rounded-lg sm:px-4 sm:py-2 ${
                        canStart
                          ? 'threeui-keycap-primary disabled:opacity-60'
                          : 'threeui-keycap-locked'
                      }`}
                    >
                      {canStart ? (
                        <>
                          {isStarting ? (
                            <RefreshCw className="h-3 w-3 animate-spin sm:h-3.5 sm:w-3.5" />
                          ) : (
                            <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          )}
                          <span className={isMr ? 'font-marathi leading-none' : ''}>
                            {isStarting
                              ? t.preparing
                              : testAttemptsCount > 0
                              ? t.retakeTest
                              : t.startTest}
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          <span className={isMr ? 'font-marathi leading-none' : ''}>
                            {t.startTest}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  const activeHubCopy = MAINS_HUB_COPY[activeMainsHub][language];

  // Compute Active Track stats for Mobile Bento Progress Square (Row 1)
  const activeUnlockedCount =
    activeTrack.unlockedUpToByLength?.[questionCount] ?? activeTrack.unlockedUpTo;
  const activeAttemptedScores = activeTrack.mockTests
    .map((m) => m.byLength?.[questionCount]?.bestScorePercentage ?? m.bestScorePercentage)
    .filter((v): v is number => typeof v === 'number');
  const activeBestOrAvgPct =
    activeAttemptedScores.length > 0
      ? Math.round(Math.max(...activeAttemptedScores))
      : Math.round((activeUnlockedCount / 10) * 100);
  const ringPct = Math.max(0, Math.min(100, activeBestOrAvgPct));
  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference * (1 - ringPct / 100);

  const activeShortTitle = (() => {
    if (activeTrack.id === 'group_c') return isMr ? 'गट-क' : 'Group C';
    if (activeTrack.id === 'group_b') return isMr ? 'गट-ब' : 'Group B';
    if (activeTrack.id === 'rajya_seva') return isMr ? 'राज्यसेवा GS-१' : 'Rajya Seva GS-1';
    if (activeTrack.id === 'rajya_seva_csat') return isMr ? 'राज्यसेवा CSAT' : 'Rajya Seva CSAT';
    return isMr ? activeTrack.postLabel || 'मुख्य परीक्षा' : activeTrack.postLabel || 'Mains';
  })();

  const attemptedTrackMocks = activeTrack.mockTests
    .map((m) => {
      const score = m.byLength?.[questionCount]?.bestScorePercentage ?? m.bestScorePercentage;
      return score !== null && score !== undefined
        ? {
            name: isMr ? `चा${TO_DEVANAGARI_DIGITS(m.testNumber)}` : `M${m.testNumber}`,
            score: Math.round(score * 10) / 10,
          }
        : null;
    })
    .filter((pt): pt is { name: string; score: number } => pt !== null);

  const mobileChartData =
    attemptedTrackMocks.length > 0
      ? attemptedTrackMocks
      : [1, 2, 3, 4].map((num) => ({
          name: isMr ? `चा${TO_DEVANAGARI_DIGITS(num)}` : `M${num}`,
          score: 0,
        }));

  return (
    <main className="pb-mobile-safe mx-auto w-full max-w-7xl space-y-4 overflow-x-clip px-4 py-4 sm:space-y-6 sm:px-6 sm:py-6">
      {error && (
        <div className="rounded-xl border border-[#EA5455]/50 bg-[#EA5455]/10 px-4 py-3 text-sm font-medium text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]">
          {error}
        </div>
      )}

      {/* Top Header + Mobile Row 1 Bento Squares + Stage Switcher */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:items-end sm:gap-4">
          <div className="min-w-0">
            {user?.fullName && (
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#E4DCCF] bg-[#FFFDF8] px-2.5 py-0.5 text-[11px] font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] md:hidden">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1F6F50] dark:bg-[#52A882]" />
                <span data-testid="mobile-user-name">{user.fullName}</span>
              </div>
            )}
            <h1
              data-testid="dashboard-hero-title"
              className={`text-lg font-bold tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {t.heroTitle}
            </h1>
            <p
              className={`mt-1 hidden text-sm text-[#57534E] dark:text-[#A89F91] sm:block ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.heroDesc}
            </p>
          </div>

          <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {onSyncProgress && (
              <button
                type="button"
                onClick={onSyncProgress}
                disabled={syncingProgress}
                data-testid="sync-progress-btn"
                title={t.syncBtn}
                className="threeui-tideform-btn inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-60 sm:px-3"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#1F6F50] dark:text-[#52A882] ${
                    syncingProgress ? 'animate-spin' : ''
                  }`}
                />
                <span className={isMr ? 'font-marathi leading-none' : ''}>
                  {syncingProgress ? t.syncingBtn : t.syncBtn}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenTricks}
              data-testid="open-tricks-btn"
              className="threeui-tideform-btn hidden items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold sm:inline-flex"
            >
              <Zap className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
              <span className={isMr ? 'font-marathi leading-none' : ''}>
                {t.tricksBtn}
              </span>
            </button>

            {onOpenMaps && (
              <button
                type="button"
                onClick={onOpenMaps}
                data-testid="open-maps-btn"
                className="threeui-tideform-btn hidden items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold sm:inline-flex"
              >
                <MapIcon className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                <span className={isMr ? 'font-marathi leading-none' : ''}>
                  {isMr ? 'महाराष्ट्र नकाशे' : 'MH Maps'}
                </span>
              </button>
            )}

            {onOpenCustomBuilder && (
              <button
                type="button"
                onClick={onOpenCustomBuilder}
                data-testid="open-custom-builder-btn"
                className="threeui-keycap-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold sm:px-3.5 sm:py-2"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className={isMr ? 'font-marathi' : ''}>
                  {isMr ? 'विषय व संदर्भ सराव' : 'Custom Topic Quiz'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenPyqAnalyzer}
              data-testid="open-pyq-btn"
              className="threeui-tideform-btn hidden items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold sm:inline-flex"
            >
              <FileSearch className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
              <span className={isMr ? 'font-marathi leading-none' : ''}>
                {t.pyqBlueprintBtn}
              </span>
            </button>
          </div>
        </div>

        {/* MOBILE ROW 1 (< 640px): 2-Column Square Bento Grid (Active Track Progress + Tricks Quick Action) */}
        <div
          data-testid="mobile-bento-row-1"
          className="grid grid-cols-2 gap-3 sm:hidden"
        >
          {/* Square 1: Active Track Progress Ring */}
          <button
            type="button"
            data-testid="bento-progress-square"
            onClick={() => {
              document
                .querySelector('[data-testid="mock-series-panel"]')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E4DCCF] bg-white/95 p-3.5 text-left transition active:scale-[0.97] dark:border-[#333333] dark:bg-[#222222]/95"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div className="relative h-14 w-14 shrink-0">
                <svg className="h-14 w-14 -rotate-90" viewBox="0 0 52 52">
                  <circle
                    cx="26"
                    cy="26"
                    r="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    className="text-[#E4DCCF] dark:text-[#333333]"
                  />
                  <circle
                    cx="26"
                    cy="26"
                    r="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="text-[#EA5455] transition-all duration-300 dark:text-[#C84B31]"
                  />
                </svg>
                <span className="font-mono-tabular absolute inset-0 flex items-center justify-center text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {activeAttemptedScores.length > 0
                    ? `${activeBestOrAvgPct}%`
                    : `${activeUnlockedCount}/10`}
                </span>
              </div>
              <span className="font-mono-tabular rounded-md border border-[#E4DCCF] bg-[#F9F5EB] px-1.5 py-0.5 text-[10px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]">
                {activeUnlockedCount}/10
              </span>
            </div>

            <div>
              <div
                className={`line-clamp-2 text-sm font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.bentoProgressLabel(activeShortTitle)}
              </div>
              <div className={`mt-0.5 text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : 'font-mono-tabular'}`}>
                {isMr ? `${TO_DEVANAGARI_DIGITS(questionCount)} प्रश्न` : `${questionCount} Qs`}
              </div>
            </div>
          </button>

          {/* Square 2: Quick Action — Tricks & Shortcuts */}
          <button
            type="button"
            data-testid="bento-tricks-square"
            onClick={onOpenTricks}
            className="flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#EA5455]/35 bg-gradient-to-br from-white via-[#FFF9F5] to-[#EA5455]/10 p-3.5 text-left transition active:scale-[0.97] dark:border-[#C84B31]/40 dark:from-[#222222] dark:via-[#222222] dark:to-[#C84B31]/16"
          >
            <div className="flex w-full items-start justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EA5455]/30 bg-[#EA5455]/12 text-[#EA5455] dark:border-[#C84B31]/40 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
                <Zap className="h-5 w-5" />
              </span>
              <span className="rounded-md border border-[#EA5455]/25 bg-white/90 px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-[#EA5455] dark:border-[#C84B31]/35 dark:bg-[#161616] dark:text-[#FDBA74]">
                -0.25
              </span>
            </div>

            <div>
              <div
                className={`line-clamp-2 text-sm font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.bentoTricksTitle}
              </div>
              <div
                className={`mt-1 text-[11px] font-bold text-[#EA5455] dark:text-[#FDBA74] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.bentoTricksAction}
              </div>
            </div>
          </button>
        </div>

        {/* MOBILE INLINE CHARTS BENTO CARD (< 640px) */}
        <div
          data-testid="mobile-charts-bento"
          className="rounded-2xl border border-[#E4DCCF] bg-white/95 p-3.5 dark:border-[#333333] dark:bg-[#222222]/95 sm:hidden"
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] text-[#EA5455] dark:border-[#333333] dark:bg-[#161616] dark:text-[#C84B31]">
                <TrendingUp className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0">
                <div
                  className={`truncate text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr ? `${activeShortTitle} प्रगती आलेख` : `${activeShortTitle} Score Chart`}
                </div>
                <div className="font-mono-tabular text-[10px] text-[#57534E] dark:text-[#A89F91]">
                  {attemptedTrackMocks.length > 0
                    ? isMr
                      ? `${TO_DEVANAGARI_DIGITS(attemptedTrackMocks.length)} चाचण्या • ${questionCount} प्रश्न`
                      : `${attemptedTrackMocks.length} Tests • ${questionCount} Qs`
                    : isMr
                    ? 'चाचणी १ सोडवून आलेख पहा'
                    : 'Attempt Mock 1 to plot scores'}
                </div>
              </div>
            </div>

            {onOpenCharts && (
              <button
                type="button"
                data-testid="mobile-charts-expand-btn"
                onClick={onOpenCharts}
                className={`threeui-tideform-btn shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi leading-none' : ''
                }`}
              >
                {isMr ? 'पूर्ण आलेख →' : 'Full Charts →'}
              </button>
            )}
          </div>

          <div className="h-28 w-full rounded-xl border border-[#E4DCCF]/70 bg-[#F9F5EB]/55 px-1.5 pt-2 pb-1 dark:border-[#333333] dark:bg-[#161616]/70">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mobileChartData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="mpscMobileScoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={darkMode ? '#C84B31' : '#EA5455'} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={darkMode ? '#C84B31' : '#EA5455'} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={darkMode ? '#2C2C2C' : '#E4DCCF'}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: darkMode ? '#A89F91' : '#57534E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 40, 100]}
                  tick={{ fontSize: 9, fill: darkMode ? '#A89F91' : '#57534E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine
                  y={40}
                  stroke={darkMode ? '#52A882' : '#1F6F50'}
                  strokeDasharray="3 3"
                />
                <Tooltip
                  formatter={(v: unknown) => [`${v}%`, isMr ? 'गुण %' : 'Score']}
                  contentStyle={{
                    backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                    borderColor: darkMode ? '#333333' : '#E4DCCF',
                    borderRadius: '0.5rem',
                    fontSize: '11px',
                    padding: '4px 8px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke={darkMode ? '#C84B31' : '#EA5455'}
                  strokeWidth={2}
                  fill="url(#mpscMobileScoreFill)"
                  dot={{ r: 3, fill: darkMode ? '#C84B31' : '#EA5455' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3-Option Segmented Stage Switcher (ThreeUI Molded Rocker) */}
        <div
          role="tablist"
          aria-label="Exam Stage Switcher"
          className="threeui-rocker grid w-full max-w-2xl grid-cols-3 rounded-xl p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageTab === 'prelims'}
            data-testid="stage-tab-prelims"
            onClick={() => setStageTab('prelims')}
            className={`font-marathi min-h-[44px] rounded-lg px-2 py-2 text-xs font-bold transition sm:min-h-0 sm:px-4 sm:text-sm ${
              stageTab === 'prelims'
                ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
            }`}
          >
            {t.stagePrelims}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageTab === 'subject_wise'}
            data-testid="stage-tab-subject-wise"
            onClick={() => setStageTab('subject_wise')}
            className={`font-marathi min-h-[44px] rounded-lg px-2 py-2 text-xs font-bold transition sm:min-h-0 sm:px-4 sm:text-sm ${
              stageTab === 'subject_wise'
                ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
            }`}
          >
            {t.stageSubjectWise}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stageTab === 'mains'}
            data-testid="stage-tab-mains"
            onClick={() => setStageTab('mains')}
            className={`font-marathi min-h-[44px] rounded-lg px-2 py-2 text-xs font-bold transition sm:min-h-0 sm:px-4 sm:text-sm ${
              stageTab === 'mains'
                ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
            }`}
          >
            {t.stageMains}
          </button>
        </div>

        {/* STAGE 1: PRELIMS ONLY — Symmetric 2x2 Square Bento Grid on Mobile, 4-Col on Desktop */}
        {stageTab === 'prelims' && (
          <div
            data-testid="prelims-stage-container"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4"
          >
            {PRELIMS_IDS.map((id) => {
              const track = trackById(id);
              if (!track) return null;
              const selected = track.id === activeTrack.id;
              const correspondingHub =
                id === 'group_c'
                  ? mainsHubStatus?.group_c_mains
                  : id === 'group_b'
                  ? mainsHubStatus?.group_b_mains
                  : mainsHubStatus?.rajya_seva_mains;

              const unlockedForLen =
                track.unlockedUpToByLength?.[questionCount] ?? track.unlockedUpTo;
              const hubUnlockedForLen = Boolean(
                correspondingHub?.unlockedByLength?.[questionCount] ??
                  correspondingHub?.unlocked
              );

              const pCopy =
                PRELIMS_TRACK_COPY[
                  id as 'group_c' | 'group_b' | 'rajya_seva' | 'rajya_seva_csat'
                ][language];

              const negFmt =
                Math.round(track.negativeMarksPerIncorrect * 1000) % 10 !== 0
                  ? track.negativeMarksPerIncorrect.toFixed(3)
                  : track.negativeMarksPerIncorrect.toFixed(2);

              return (
                <button
                  key={track.id}
                  type="button"
                  data-testid={`track-card-${track.id}`}
                  onClick={() => {
                    onSelectTrack(track.id);
                    if (track.defaultQuestionCount === 80 && questionCount === 100) {
                      onChangeQuestionCount(80);
                    }
                  }}
                  className={`flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-3.5 text-left transition active:scale-[0.97] sm:aspect-auto sm:rounded-xl sm:p-5 sm:active:scale-100 ${
                    selected
                      ? 'border-[#002B5B] bg-white ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#222222] dark:ring-[#C84B31]'
                      : 'border-[#E4DCCF] bg-white/85 hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222]/85 dark:hover:border-[#C84B31]/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span
                      className={`font-mono-tabular rounded-md border px-1.5 py-0.5 text-[10px] font-bold sm:rounded sm:px-2 sm:text-[11px] ${
                        selected
                          ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                          : 'border-[#E4DCCF] bg-[#F9F5EB] text-[#EA5455] dark:border-[#333333] dark:bg-[#161616] dark:text-[#C84B31]'
                      }`}
                    >
                      <span className="sm:hidden">-{negFmt}</span>
                      <span className="hidden sm:inline">
                        +{track.marksPerCorrect.toFixed(2)} / -{negFmt}
                      </span>
                    </span>
                    <span
                      className={`text-[11px] font-bold text-[#57534E] dark:text-[#A89F91] sm:text-xs ${
                        isMr ? 'font-marathi' : 'font-mono-tabular'
                      }`}
                    >
                      <span className="sm:hidden">
                        {isMr ? `${TO_DEVANAGARI_DIGITS(unlockedForLen)}/१०` : `${unlockedForLen}/10`}
                      </span>
                      <span className="hidden sm:inline">{t.unlockedCount(unlockedForLen)}</span>
                    </span>
                  </div>

                  {/* Mobile Center Visual Title */}
                  <div className="my-1.5 sm:hidden">
                    <div className="mb-1.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]">
                      {id === 'group_c' ? (
                        <BookOpenCheck className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                      ) : id === 'rajya_seva_csat' ? (
                        <Calculator className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                      )}
                    </div>
                    <h2
                      className={`line-clamp-2 text-sm font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : 'font-display'
                      }`}
                    >
                      {pCopy.mobileTitle}
                    </h2>
                  </div>

                  {/* Desktop Full Title & Subtitle */}
                  <div className="hidden sm:block">
                    <h2
                      className={`mt-3 text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : 'font-display'
                      }`}
                    >
                      {pCopy.title}
                    </h2>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {pCopy.subtitle}
                    </p>
                  </div>

                  <div className="mt-1 flex w-full items-center justify-between gap-1.5 border-t border-[#E4DCCF] pt-2 text-[10px] dark:border-[#333333] sm:mt-4 sm:pt-3 sm:text-[11px]">
                    <span
                      className={`hidden text-[#57534E] dark:text-[#A89F91] sm:inline ${
                        isMr ? 'font-marathi' : 'font-mono-tabular'
                      }`}
                    >
                      {t.questionsMins(track.defaultQuestionCount, track.defaultDurationMinutes)}
                    </span>
                    {hubUnlockedForLen ? (
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[#1F6F50] dark:text-[#52A882] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <Unlock className="h-3 w-3 shrink-0" />
                        <span>{t.mainsActive}</span>
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold text-[#EA5455] dark:text-[#C84B31] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <Lock className="h-3 w-3 shrink-0" />
                        <span className="truncate">{t.clearPrelimsArrow}</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* STAGE 2: MAINS ONLY — Length-Synced 25 | 50 | 100 Selector + 3 Hubs */}
        {stageTab === 'mains' && (
          <div className="space-y-4">
            <div
              data-testid="mains-length-bar"
              className="paper-card flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3"
            >
              <span
                className={`text-xs font-semibold text-[#57534E] dark:text-[#A89F91] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.lengthLabel}
              </span>
              <div className="threeui-rocker grid w-full grid-cols-3 rounded-lg p-1 sm:inline-flex sm:w-auto">
                {([25, 50, 100] as const).map((len) => (
                  <button
                    key={len}
                    type="button"
                    data-testid={`mains-qcount-${len}`}
                    onClick={() => onChangeQuestionCount(len)}
                    className={`min-h-[40px] rounded-md px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                      isMr ? 'font-marathi' : 'font-mono-tabular'
                    } ${
                      questionCount === len
                        ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                        : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
                    }`}
                  >
                    {t.questionsShort(len)}
                  </button>
                ))}
              </div>
            </div>

            <div
              data-testid="mains-stage-container"
              className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4"
            >
              {MAINS_HUB_ORDER.map((hubId) => {
                const hub = mainsHubStatus?.[hubId];
                if (!hub) return null;
                const isSelected = activeMainsHub === hubId;
                const hCopy = MAINS_HUB_COPY[hubId][language];
                const hubUnlockedForLen = Boolean(
                  hub.unlockedByLength?.[questionCount] ?? hub.unlocked
                );

                return (
                  <div
                    key={hub.id}
                    data-testid={`mains-hub-card-${hub.id}`}
                    onClick={() => setActiveMainsHub(hub.id)}
                    className={`flex aspect-square min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-3.5 transition active:scale-[0.97] sm:aspect-auto sm:rounded-xl sm:p-5 sm:active:scale-100 ${
                      isSelected
                        ? 'border-[#002B5B] bg-white ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#222222] dark:ring-[#C84B31]'
                        : 'border-[#E4DCCF] bg-white/85 hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222]/85 dark:hover:border-[#C84B31]/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        {hubUnlockedForLen ? (
                          <span
                            data-testid={`mains-hub-unlocked-${hub.id}`}
                            className={`inline-flex items-center gap-1 rounded-md border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] sm:rounded sm:px-2 sm:text-[11px] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <Unlock className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                            <span>{t.unlockedBadge}</span>
                          </span>
                        ) : (
                          <span
                            data-testid={`mains-hub-locked-${hub.id}`}
                            className={`inline-flex max-w-full items-center gap-1 truncate rounded-md border border-[#EA5455]/35 bg-[#EA5455]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/20 dark:text-[#C84B31] sm:rounded sm:px-2 sm:text-[11px] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <Lock className="h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3" />
                            <span className="truncate sm:hidden">{t.lockedLabel}</span>
                            <span className="hidden truncate sm:inline">
                              {t.clearReqBadge(hCopy.requiredPrelimsLabel)}
                            </span>
                          </span>
                        )}
                      </div>

                      <h2
                        className={`mt-2.5 line-clamp-2 text-sm font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] sm:hidden ${
                          isMr ? 'font-marathi' : 'font-display'
                        }`}
                      >
                        {hCopy.mobileTitle}
                      </h2>

                      <h2
                        className={`mt-3 hidden text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:block ${
                          isMr ? 'font-marathi' : 'font-display'
                        }`}
                      >
                        {hCopy.title}
                      </h2>
                      <p
                        className={`mt-1 hidden text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] sm:block ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {hCopy.subtitle}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-[#E4DCCF] pt-2 dark:border-[#333333] sm:mt-4 sm:pt-3">
                      <span
                        className={`truncate text-[11px] font-semibold text-[#002B5B] dark:text-[#ECDBBA] sm:text-xs ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {isSelected ? t.viewingPapers : t.browsePapers}
                      </span>
                      {!hubUnlockedForLen && (
                        <button
                          type="button"
                          data-testid={`go-to-prelims-${hub.requiredPrelimsTrackId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleJumpToPrelims(hub.requiredPrelimsTrackId);
                          }}
                          className={`threeui-tideform-btn hidden min-h-[36px] shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <span>{t.goToPrelims}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* LOWER WORKSPACE */}
      {stageTab === 'subject_wise' ? (
        <SubjectTestPanel
          refreshKey={refreshKey}
          onStartSession={onStartSubjectSession}
          onViewAttempt={onViewAttempt}
        />
      ) : stageTab === 'prelims' ? (
        renderMockSeriesPanel(activeTrack, false, true)
      ) : activeMainsHub === 'rajya_seva_mains' && descriptiveTrack ? (
        /* Rajya Seva Mains Descriptive Hub */
        <MainsDescriptivePractice
          descriptiveTrack={descriptiveTrack}
          hubLocked={!isActiveHubUnlocked}
          onJumpToPrelims={() => handleJumpToPrelims('rajya_seva')}
        />
      ) : (
        /* Group C or Group B Post-Wise Mains Hub */
        <div data-testid={`mains-hub-workspace-${activeMainsHub}`} className="space-y-5">
          {/* Compact Top Status Strip when Hub Locked */}
          {!isActiveHubUnlocked && activeHubInfo && (
            <div
              data-testid="mains-status-strip"
              className="paper-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2.5"
            >
              <div className="flex items-center gap-2.5 text-xs">
                <Lock className="h-3.5 w-3.5 shrink-0 text-[#EA5455] dark:text-[#C84B31]" />
                <span
                  className={`font-medium text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.statusStripText(activeHubCopy.title, activeHubCopy.requiredPrelimsLabel)}
                </span>
              </div>
              <button
                type="button"
                data-testid="status-strip-go-prelims"
                onClick={() => handleJumpToPrelims(activeHubInfo.requiredPrelimsTrackId)}
                className={`threeui-tideform-btn inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                <span>{t.goToPrelimsTrack(activeHubCopy.requiredPrelimsLabel)}</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Compact Post Sub-Columns Selector */}
          <section className="paper-card rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCF] pb-3.5 dark:border-[#333333]">
              <div>
                <div
                  className={`text-[11px] font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#C84B31] ${
                    isMr ? 'font-marathi' : 'font-mono-tabular'
                  }`}
                >
                  {t.compactSubColsEyebrow(activeHubCopy.title)}
                </div>
                <h2
                  className={`mt-0.5 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : 'font-display'
                  }`}
                >
                  {t.compactSubColsTitle}
                </h2>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-0.5 text-xs font-bold ${
                  isMr ? 'font-marathi' : ''
                } ${
                  isActiveHubUnlocked
                    ? 'border-[#1F6F50]/35 bg-[#1F6F50]/10 text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]'
                    : 'border-[#E4DCCF] bg-[#F9F5EB] text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]'
                }`}
              >
                {isActiveHubUnlocked ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    <span>{t.hubUnlockedBadge}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                    <span>{t.startBtnLockedBadge}</span>
                  </>
                )}
              </span>
            </div>

            {(() => {
              const hubKey = activeMainsHub as 'group_c_mains' | 'group_b_mains' | 'tech_mains';
              const posts = postsByHub[hubKey] ?? [];
              const chosenPostId = selectedPostByHub[hubKey];
              const activePost = posts.find((p) => p.postId === chosenPostId) ?? posts[0];
              const gridColsClass =
                hubKey === 'group_c_mains'
                  ? 'grid-cols-2 sm:grid-cols-3'
                  : hubKey === 'tech_mains'
                  ? 'grid-cols-1'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

              return (
                <div className="mt-4 space-y-4">
                  {/* Mobile Row 3: 2-Column Square Bento Post Tiles (sm: 3-4 cols) */}
                  <div className={`grid gap-3 ${gridColsClass}`}>
                    {posts.map((post) => {
                      const isPostActive = post.postId === activePost?.postId;
                      const copy = COMPACT_POST_COPY[post.postId];
                      const PostIcon = getPostIcon(post.postId);
                      return (
                        <button
                          key={post.postId}
                          type="button"
                          data-testid={`post-tab-${post.postId}`}
                          onClick={() => {
                            setSelectedPostByHub((prev) => ({
                              ...prev,
                              [hubKey]: post.postId,
                            }));
                            if (post.tracks[0]) {
                              onSelectTrack(post.tracks[0].id);
                            }
                          }}
                          className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.97] sm:aspect-auto sm:min-h-[44px] sm:rounded-lg sm:p-3 sm:active:scale-100 ${
                            hubKey === 'tech_mains' ? 'min-h-[96px]' : 'aspect-square'
                          } ${
                            isPostActive
                              ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                              : 'border-[#E4DCCF] bg-[#F9F5EB]/80 text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#161616]/80 dark:text-[#ECDBBA] dark:hover:border-[#C84B31]/60'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between sm:hidden">
                            <span
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                                isPostActive
                                  ? 'border-white/25 bg-white/15 text-[#F9F5EB]'
                                  : 'border-[#E4DCCF] bg-white text-[#EA5455] dark:border-[#333333] dark:bg-[#222222] dark:text-[#C84B31]'
                              }`}
                            >
                              <PostIcon className="h-4 w-4" />
                            </span>
                          </div>

                          <div
                            className={`line-clamp-2 text-sm font-bold leading-snug sm:text-xs ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            {copy ? (isMr ? copy.mr : copy.en) : post.postLabel}
                          </div>

                          <div className="sm:hidden">
                            <span
                              className={`font-mono-tabular inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                isPostActive
                                  ? 'bg-white/15 text-[#F9F5EB]'
                                  : 'border border-[#E4DCCF] bg-white text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]'
                              }`}
                            >
                              {copy ? copy.shortMeta : '+2 / -0.50'}
                            </span>
                          </div>

                          <div
                            className={`font-mono-tabular mt-1.5 hidden text-[11px] sm:block ${
                              isPostActive
                                ? 'text-[#F9F5EB]/85 dark:text-[#ECDBBA]/90'
                                : 'text-[#57534E] dark:text-[#A89F91]'
                            }`}
                          >
                            {copy ? copy.meta : `${post.tracks.length} Papers`}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Paper / Stream Selector for the Chosen Post */}
                  {activePost && (
                    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/70 p-2.5 dark:border-[#333333] dark:bg-[#161616]/70">
                      <span
                        className={`inline-flex items-center gap-1 px-1 text-xs font-semibold text-[#57534E] dark:text-[#A89F91] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <FileEdit className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                        {t.paperLabel}
                      </span>
                      {activePost.tracks.map((paperTrack) => {
                        const isPaperActive = paperTrack.id === activeTrack.id;
                        return (
                          <button
                            key={paperTrack.id}
                            type="button"
                            data-testid={`paper-tab-${paperTrack.id}`}
                            onClick={() => onSelectTrack(paperTrack.id)}
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                              isMr ? 'font-marathi' : ''
                            } ${
                              isPaperActive
                                ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                                : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                            }`}
                          >
                            {getPaperLabel(
                              paperTrack.id,
                              paperTrack.paperLabel || paperTrack.title,
                              language
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>

          {renderMockSeriesPanel(
            activeTrack,
            activeTrack.id !== 'tech_prelims',
            isActiveHubUnlocked || activeTrack.id === 'tech_prelims'
          )}
        </div>
      )}
    </main>
  );
}
