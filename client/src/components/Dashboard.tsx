import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FileEdit,
  FileSearch,
  History,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
  Unlock,
  Zap,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  EXAM_TRACK_PATTERN_NOTE,
  getPaperLabel,
  I18N,
  MAINS_HUB_COPY,
  PRELIMS_TRACK_COPY,
  TIER_DESCRIPTIONS_MR,
} from '../i18n/translations';
import { MainsDescriptivePractice } from './MainsDescriptivePractice';
import type {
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
  questionCount: 25 | 50 | 100 | 150;
  onChangeQuestionCount: (count: 25 | 50 | 100 | 150) => void;
  onStartTest: (trackId: ExamTrackId, testNumber: number, forceRegenerate?: boolean) => void;
  onViewAttempt: (attemptId: number) => void;
  onOpenPyqAnalyzer: () => void;
  onOpenTricks: () => void;
  startingTestKey: string | null;
  error: string | null;
}

const PRELIMS_IDS: ExamTrackId[] = ['group_c', 'group_b', 'rajya_seva'];
const MAINS_HUB_ORDER: MainsHubId[] = ['group_c_mains', 'group_b_mains', 'rajya_seva_mains'];

const GROUP_C_POST_ORDER = [
  'talathi_mpsc',
  'clerk_bailiff',
  'tax_assistant',
  'excise_industry',
  'technical_assistant',
  'technical_services',
];

const GROUP_B_POST_ORDER = ['psi', 'sti', 'aso', 'sub_registrar'];

const COMPACT_POST_COPY: Record<
  string,
  { mr: string; en: string; meta: string }
> = {
  talathi_mpsc: {
    mr: 'ग्राम महसूल अधिकारी / तलाठी (MPSC २०२६)',
    en: 'Gram Mahasul Adhikari / Talathi (MPSC 2026)',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
  },
  clerk_bailiff: {
    mr: 'लिपिक-टंकलेखक व बेलिफ',
    en: 'Clerk-Typist & Bailiff',
    meta: 'Paper 1 & 2 | +2.00 / -0.50 | Typing',
  },
  tax_assistant: {
    mr: 'कर सहाय्यक',
    en: 'Tax Assistant',
    meta: 'Paper 1 & 2 | +2.00 / -0.50 | Typing',
  },
  excise_industry: {
    mr: 'दुय्यम निरीक्षक (उत्पादन शुल्क / उद्योग)',
    en: 'Excise SI & Industry Inspector',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
  },
  technical_assistant: {
    mr: 'तांत्रिक सहाय्यक',
    en: 'Technical Assistant',
    meta: 'Paper 1 & 2 | +2.00 / -0.50',
  },
  technical_services: {
    mr: 'AMVI व तांत्रिक सेवा',
    en: 'AMVI & Technical Services',
    meta: 'AMVI: 150 Qs, 300M, 90m | +2.00 / -0.50',
  },
  psi: {
    mr: 'PSI (पोलीस उपनिरीक्षक)',
    en: 'PSI (Police Sub-Inspector)',
    meta: '400M + 100 Physical & 40 Interview',
  },
  sti: {
    mr: 'STI (राज्य कर निरीक्षक)',
    en: 'STI (State Tax Inspector)',
    meta: 'Economy & GST Focus | 400 Marks',
  },
  aso: {
    mr: 'ASO (सहायक कक्ष अधिकारी)',
    en: 'ASO (Assistant Section Officer)',
    meta: 'Polity & Admin Focus | 400 Marks',
  },
  sub_registrar: {
    mr: 'दुय्यम निबंधक / मुद्रांक निरीक्षक',
    en: 'Sub-Registrar / Stamp Inspector',
    meta: 'Acts & Governance | 400 Marks',
  },
};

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
  onViewAttempt,
  onOpenPyqAnalyzer,
  onOpenTricks,
  startingTestKey,
  error,
}: DashboardProps) {
  const { language } = useTheme();
  const t = I18N[language].dashboard;
  const isMr = language === 'mr';

  // Top-level 2-option Stage Switcher: Prelims (default) vs Mains
  const [stageTab, setStageTab] = useState<'prelims' | 'mains'>('prelims');
  const [activeMainsHub, setActiveMainsHub] = useState<MainsHubId>('group_c_mains');
  const [selectedPostByHub, setSelectedPostByHub] = useState<{
    group_c_mains: string;
    group_b_mains: string;
  }>({
    group_c_mains: 'talathi_mpsc',
    group_b_mains: 'psi',
  });

  const trackById = (id: ExamTrackId) => tracks.find((tItem) => tItem.id === id);

  // Group Mains objective tracks into ordered Posts per Hub
  const postsByHub = useMemo(() => {
    const buildPosts = (hubId: 'group_c_mains' | 'group_b_mains', order: string[]): PostGroup[] => {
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
    };
  }, [tracks]);

  // Keep selectedTrackId synced with current stageTab & active hub/post
  useEffect(() => {
    if (stageTab === 'prelims') {
      if (!PRELIMS_IDS.includes(selectedTrackId)) {
        onSelectTrack('group_c');
      }
    } else if (activeMainsHub === 'group_c_mains' || activeMainsHub === 'group_b_mains') {
      const posts = postsByHub[activeMainsHub];
      const chosenPostId = selectedPostByHub[activeMainsHub];
      const postGroup = posts.find((p) => p.postId === chosenPostId) ?? posts[0];
      if (postGroup && !postGroup.tracks.some((tr) => tr.id === selectedTrackId)) {
        onSelectTrack(postGroup.tracks[0].id);
      }
    }
  }, [stageTab, activeMainsHub, selectedPostByHub, postsByHub, selectedTrackId, onSelectTrack]);

  const activeTrack = trackById(selectedTrackId) ?? tracks[0];

  // Auto-clamp 150 Qs back to 100 when leaving AMVI track
  useEffect(() => {
    if (activeTrack && activeTrack.defaultQuestionCount !== 150 && questionCount === 150) {
      onChangeQuestionCount(100);
    }
  }, [activeTrack, questionCount, onChangeQuestionCount]);

  if (!activeTrack) return null;

  const activeHubInfo = mainsHubStatus?.[activeMainsHub];
  const isActiveHubUnlocked = Boolean(
    activeHubInfo?.unlockedByLength?.[questionCount] ?? activeHubInfo?.unlocked
  );

  const handleJumpToPrelims = (prelimsTrackId: 'group_c' | 'group_b' | 'rajya_seva') => {
    setStageTab('prelims');
    onSelectTrack(prelimsTrackId);
  };

  const renderMockSeriesPanel = (track: ExamTrack, isMainsStage: boolean, hubUnlocked: boolean) => {
    const lengthChoices: (25 | 50 | 100 | 150)[] =
      track.defaultQuestionCount === 150 ? [25, 50, 100, 150] : [25, 50, 100];

    const scaledDuration = Math.max(
      5,
      Math.round((track.defaultDurationMinutes * questionCount) / track.defaultQuestionCount)
    );

    const requiresPrelimsClear = isMainsStage && !hubUnlocked;
    const hubCopy = MAINS_HUB_COPY[activeMainsHub][language];
    const prelimsTrackCopy =
      track.id === 'group_c' || track.id === 'group_b' || track.id === 'rajya_seva'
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

          {/* Configurable Test Length (ThreeUI Molded Rocker) */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {t.lengthLabel}
            </span>
            <div className="threeui-rocker inline-flex rounded-lg p-1">
              {lengthChoices.map((len) => (
                <button
                  key={len}
                  type="button"
                  data-testid={`qcount-${len}`}
                  onClick={() => onChangeQuestionCount(len)}
                  className={`min-h-[44px] rounded-md px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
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

        {/* 10 Progressive Mock Tests Grid (1 col mobile, 2 cols desktop) */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-6 sm:grid-cols-2">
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

            return (
              <div
                key={mt.testNumber}
                data-testid={`mock-test-card-${mt.testNumber}`}
                className="flex flex-col justify-between rounded-xl border border-[#E4DCCF] bg-[#FFFFFF]/90 p-4 transition hover:border-[#002B5B]/50 dark:border-[#333333] dark:bg-[#222222]/90 dark:hover:border-[#C84B31]/60 sm:p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#001A38] bg-[#002B5B] text-sm font-bold text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
                        {mt.testNumber}
                      </span>
                      <div>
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
                          +{track.marksPerCorrect.toFixed(2)} / -
                          {track.negativeMarksPerIncorrect.toFixed(2)}
                          <span className="hidden sm:inline"> • {t.tierLabel(mt.testNumber)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {testPassed ? (
                        <span
                          data-testid={`mock-test-passed-${mt.testNumber}`}
                          className={`inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2 py-0.5 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {t.passedLabel(testBestPct)}
                        </span>
                      ) : testUnlocked && !requiresPrelimsClear ? (
                        <span
                          data-testid={`mock-test-unlocked-${mt.testNumber}`}
                          className={`inline-flex items-center gap-1 rounded border border-[#002B5B]/25 bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <Unlock className="h-3 w-3 text-[#1F6F50] dark:text-[#52A882]" />
                          {t.readyLabel}
                        </span>
                      ) : (
                        <span
                          data-testid={`mock-test-locked-${mt.testNumber}`}
                          className={`inline-flex items-center gap-1 rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-semibold text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <Lock className="h-3 w-3 text-[#EA5455] dark:text-[#C84B31]" />
                          {requiresPrelimsClear ? t.prelimsReqLabel : t.lockedLabel}
                        </span>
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

                <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E4DCCF] pt-3.5 dark:border-[#333333] sm:flex-row sm:items-center sm:justify-between">
                  {testLatest ? (
                    <button
                      type="button"
                      onClick={() => onViewAttempt(testLatest.attemptId)}
                      className="font-mono-tabular inline-flex items-center gap-1 text-xs font-semibold text-[#002B5B] underline-offset-2 hover:underline dark:text-[#ECDBBA]"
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

                  <div className="flex w-full items-center gap-2 sm:w-auto">
                    {canStart && cachedForLen && (
                      <button
                        type="button"
                        disabled={Boolean(startingTestKey)}
                        onClick={() => onStartTest(track.id, mt.testNumber, true)}
                        title="Regenerate fresh AI questions"
                        className="threeui-tideform-btn inline-flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-lg disabled:opacity-50 sm:min-h-0 sm:h-8 sm:w-8"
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
                      onClick={() => onStartTest(track.id, mt.testNumber, false)}
                      className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold sm:min-h-0 sm:flex-initial ${
                        canStart
                          ? 'threeui-keycap-primary disabled:opacity-60'
                          : 'threeui-keycap-locked'
                      }`}
                    >
                      {canStart ? (
                        <>
                          {isStarting ? (
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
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
                          <Lock className="h-3.5 w-3.5" />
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

  return (
    <main className="safe-bottom mx-auto max-w-7xl space-y-4 px-4 py-4 sm:space-y-6 sm:px-6 sm:py-6">
      {error && (
        <div className="rounded-xl border border-[#EA5455]/50 bg-[#EA5455]/10 px-4 py-3 text-sm font-medium text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]">
          {error}
        </div>
      )}

      {/* Top Header + ThreeUI Molded Rocker Stage Switcher (Prelims | Mains) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1
              data-testid="dashboard-hero-title"
              className={`text-xl font-bold tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenTricks}
              data-testid="open-tricks-btn"
              className="threeui-tideform-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold sm:min-h-0"
            >
              <Zap className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
              <span className={isMr ? 'font-marathi leading-none' : ''}>
                {t.tricksBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPyqAnalyzer}
              data-testid="open-pyq-btn"
              className="threeui-tideform-btn inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold sm:min-h-0"
            >
              <FileSearch className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
              <span className={isMr ? 'font-marathi leading-none' : ''}>
                {t.pyqBlueprintBtn}
              </span>
            </button>
          </div>
        </div>

        {/* 2-Option Segmented Stage Switcher (ThreeUI Molded Rocker) */}
        <div
          role="tablist"
          aria-label="Exam Stage Switcher"
          className="threeui-rocker grid w-full max-w-xl grid-cols-2 rounded-xl p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={stageTab === 'prelims'}
            data-testid="stage-tab-prelims"
            onClick={() => setStageTab('prelims')}
            className={`font-marathi min-h-[44px] rounded-lg px-4 py-2 text-sm font-bold transition sm:min-h-0 ${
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
            aria-selected={stageTab === 'mains'}
            data-testid="stage-tab-mains"
            onClick={() => setStageTab('mains')}
            className={`font-marathi min-h-[44px] rounded-lg px-4 py-2 text-sm font-bold transition sm:min-h-0 ${
              stageTab === 'mains'
                ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
            }`}
          >
            {t.stageMains}
          </button>
        </div>

        {/* STAGE 1: PRELIMS ONLY (3 Cards: 1-col mobile, 2-col tablet, 3-col desktop) */}
        {stageTab === 'prelims' && (
          <div
            data-testid="prelims-stage-container"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
                PRELIMS_TRACK_COPY[id as 'group_c' | 'group_b' | 'rajya_seva'][language];

              return (
                <button
                  key={track.id}
                  type="button"
                  data-testid={`track-card-${track.id}`}
                  onClick={() => onSelectTrack(track.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition sm:p-5 ${
                    selected
                      ? 'border-[#002B5B] bg-white ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#222222] dark:ring-[#C84B31]'
                      : 'border-[#E4DCCF] bg-white/80 hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222]/80 dark:hover:border-[#C84B31]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono-tabular rounded border px-2 py-0.5 text-[11px] font-bold ${
                          selected
                            ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                            : 'border-[#E4DCCF] bg-[#F9F5EB] text-[#EA5455] dark:border-[#333333] dark:bg-[#161616] dark:text-[#C84B31]'
                        }`}
                      >
                        +{track.marksPerCorrect.toFixed(2)} / -
                        {track.negativeMarksPerIncorrect.toFixed(2)}
                      </span>
                      <span
                        className={`text-xs font-semibold text-[#57534E] dark:text-[#A89F91] ${
                          isMr ? 'font-marathi' : 'font-mono-tabular'
                        }`}
                      >
                        {t.unlockedCount(unlockedForLen)}
                      </span>
                    </div>

                    <h2
                      className={`mt-3 text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : 'font-display'
                      }`}
                    >
                      {pCopy.title}
                    </h2>
                    <p
                      className={`mt-1.5 hidden text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] sm:block ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {pCopy.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DCCF] pt-3 text-[11px] dark:border-[#333333]">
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
                        <Unlock className="h-3 w-3" />
                        {t.mainsActive}
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 font-semibold text-[#EA5455] dark:text-[#C84B31] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <Lock className="h-3 w-3" />
                        {t.clearPrelimsArrow}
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
              <div className="threeui-rocker inline-flex rounded-lg p-1">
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
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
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
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition sm:p-5 ${
                      isSelected
                        ? 'border-[#002B5B] bg-white ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#222222] dark:ring-[#C84B31]'
                        : 'border-[#E4DCCF] bg-white/80 hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222]/80 dark:hover:border-[#C84B31]/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        {hubUnlockedForLen ? (
                          <span
                            data-testid={`mains-hub-unlocked-${hub.id}`}
                            className={`inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2 py-0.5 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <Unlock className="h-3 w-3" />
                            {t.unlockedBadge}
                          </span>
                        ) : (
                          <span
                            data-testid={`mains-hub-locked-${hub.id}`}
                            className={`inline-flex items-center gap-1 rounded border border-[#EA5455]/35 bg-[#EA5455]/10 px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/20 dark:text-[#C84B31] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <Lock className="h-3 w-3" />
                            {t.clearReqBadge(hCopy.requiredPrelimsLabel)}
                          </span>
                        )}
                      </div>

                      <h2
                        className={`mt-3 text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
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

                    <div className="mt-4 flex items-center justify-between border-t border-[#E4DCCF] pt-3 dark:border-[#333333]">
                      <span
                        className={`text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${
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
                          className={`threeui-tideform-btn inline-flex min-h-[38px] items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold ${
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
      {stageTab === 'prelims' ? (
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
              const hubKey = activeMainsHub as 'group_c_mains' | 'group_b_mains';
              const posts = postsByHub[hubKey];
              const chosenPostId = selectedPostByHub[hubKey];
              const activePost = posts.find((p) => p.postId === chosenPostId) ?? posts[0];
              const gridColsClass =
                hubKey === 'group_c_mains'
                  ? 'grid-cols-2 sm:grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4';

              return (
                <div className="mt-4 space-y-4">
                  {/* Compact Multi-Column Post Sub-Columns (2 cols mobile, 3-4 cols desktop) */}
                  <div className={`grid gap-2.5 sm:gap-3 ${gridColsClass}`}>
                    {posts.map((post) => {
                      const isPostActive = post.postId === activePost?.postId;
                      const copy = COMPACT_POST_COPY[post.postId];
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
                          className={`flex min-h-[44px] flex-col justify-between rounded-lg border p-3 text-left transition ${
                            isPostActive
                              ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                              : 'border-[#E4DCCF] bg-[#F9F5EB]/70 text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#161616]/70 dark:text-[#ECDBBA] dark:hover:border-[#C84B31]/60'
                          }`}
                        >
                          <div
                            className={`line-clamp-2 text-xs font-bold leading-snug ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            {copy ? (isMr ? copy.mr : copy.en) : post.postLabel}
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

          {renderMockSeriesPanel(activeTrack, true, isActiveHubUnlocked)}
        </div>
      )}
    </main>
  );
}
