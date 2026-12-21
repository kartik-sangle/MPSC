import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertTriangle,
  Atom,
  BarChart3,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Globe2,
  Landmark,
  Layers,
  Newspaper,
  Play,
  RefreshCw,
  RotateCcw,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { scaleSubjectTestMinutes, SUBJECT_TEST_BLUEPRINTS } from '../data/subjectTestBlueprints';
import { TO_DEVANAGARI_DIGITS } from '../i18n/translations';
import type {
  ActiveTestSession,
  SubjectAttemptHistoryItem,
  SubjectStatItem,
  SubjectTestBlueprint,
} from '../types';

interface SubjectTestPanelProps {
  refreshKey?: number;
  onStartSession: (session: ActiveTestSession) => void;
  onViewAttempt: (attemptId: number) => void;
}

const SUBJECT_ICONS: Record<string, typeof BookOpen> = {
  History: Landmark,
  Geography: Globe2,
  Polity: Scale,
  Economics: TrendingUp,
  'General Science': Atom,
  'Math & Reasoning': Calculator,
  'Current Affairs': Newspaper,
};

type SubjectLengthChoice = 10 | 20 | 25 | 'full';
type SubjectDifficultyChoice = 'mixed' | 'easy' | 'medium' | 'hard';

export function SubjectTestPanel({
  refreshKey = 0,
  onStartSession,
  onViewAttempt,
}: SubjectTestPanelProps) {
  const { language, setLanguage, darkMode } = useTheme();
  const isMr = language === 'mr';

  const [blueprints, setBlueprints] = useState<SubjectTestBlueprint[]>(SUBJECT_TEST_BLUEPRINTS);
  const [selectedSubject, setSelectedSubject] = useState<string>('Economics');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [lengthChoice, setLengthChoice] = useState<SubjectLengthChoice>('full');
  const [difficulty, setDifficulty] = useState<SubjectDifficultyChoice>('mixed');
  const [testLang, setTestLang] = useState<'mr' | 'en'>(language);
  const [loadingStart, setLoadingStart] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unseenExhausted, setUnseenExhausted] = useState(false);

  const [subjectStats, setSubjectStats] = useState<SubjectStatItem[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<SubjectAttemptHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [seenBySubject, setSeenBySubject] = useState<Record<string, number>>({});
  const [resettingSeen, setResettingSeen] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  // Sync default testLang when user toggles navbar language unless overridden inside test
  useEffect(() => {
    setTestLang(language);
  }, [language]);

  const loadHistoryAndSeen = useCallback(async () => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const [histRes, seenRes] = await Promise.all([
        api.getSubjectHistory(),
        api.getSeenSummary().catch(() => ({ bySubject: {}, totalSeen: 0 })),
      ]);
      setSubjectStats(histRes.subjectStats || []);
      setRecentAttempts(histRes.attempts || []);
      setSeenBySubject(seenRes.bySubject || {});
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : isMr
            ? 'विषयनिहाय इतिहास लोड करताना त्रुटी आली.'
            : 'Could not load subject history.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }, [isMr]);

  useEffect(() => {
    let active = true;
    void api
      .getSubjectBlueprints()
      .then((res) => {
        if (active && Array.isArray(res.blueprints) && res.blueprints.length > 0) {
          setBlueprints(res.blueprints);
        }
      })
      .catch(() => {
        // Optimistic static SUBJECT_TEST_BLUEPRINTS remain active
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void loadHistoryAndSeen();
  }, [loadHistoryAndSeen, refreshKey]);

  const activeBlueprint = useMemo(
    () => blueprints.find((b) => b.subject === selectedSubject) ?? blueprints[0],
    [blueprints, selectedSubject]
  );

  const effectiveCount =
    lengthChoice === 'full' ? activeBlueprint.fullCount : lengthChoice;
  const scaledMinutes = scaleSubjectTestMinutes(effectiveCount);

  const statsMap = useMemo(() => {
    const m = new Map<string, SubjectStatItem>();
    for (const s of subjectStats) m.set(s.subject, s);
    return m;
  }, [subjectStats]);

  const chartData = useMemo(() => {
    return blueprints.map((bp) => {
      const s = statsMap.get(bp.subject);
      return {
        name:
          bp.subject === 'General Science'
            ? 'Science'
            : bp.subject === 'Math & Reasoning'
            ? 'Math & CSAT'
            : bp.subject === 'Current Affairs'
            ? 'Current'
            : bp.subject,
        bestPct: s?.bestScorePct ?? 0,
        avgAccuracy: s?.avgAccuracyPct ?? 0,
        attempts: s?.attemptsCount ?? 0,
      };
    });
  }, [blueprints, statsMap]);

  const toggleTopic = (topicId: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  const handleSelectSubject = (subjectName: string) => {
    setSelectedSubject(subjectName);
    setSelectedTopics([]);
    setError(null);
    setUnseenExhausted(false);
    setResetNotice(null);
  };

  const handleResetSeenQuestions = async (subjectOnly?: string) => {
    setResettingSeen(true);
    setError(null);
    setResetNotice(null);
    try {
      const res = await api.resetSeenQuestions(subjectOnly);
      setUnseenExhausted(false);
      setResetNotice(
        isMr
          ? `${subjectOnly ? `${subjectOnly} चे ` : 'सर्व '}${TO_DEVANAGARI_DIGITS(res.deletedCount)} पाहिलेले प्रश्न रीसेट झाले.`
          : `Reset ${res.deletedCount} seen questions${subjectOnly ? ` for ${subjectOnly}` : ' across all subjects'}.`
      );
      await loadHistoryAndSeen();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isMr
            ? 'पाहिलेले प्रश्न रीसेट करताना त्रुटी आली.'
            : 'Could not reset seen questions.'
      );
    } finally {
      setResettingSeen(false);
    }
  };

  const handleStart = async () => {
    setError(null);
    setUnseenExhausted(false);
    setResetNotice(null);
    setLoadingStart(true);
    try {
      if (language !== testLang) {
        setLanguage(testLang);
      }
      const session = await api.generateSubjectTest({
        trackId: 'group_b',
        subject: activeBlueprint.subject,
        topics: selectedTopics,
        difficulty,
        language: testLang,
        count: effectiveCount,
        useFullSubjectCount: lengthChoice === 'full',
      });
      onStartSession(session);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : isMr
            ? 'विषयनिहाय चाचणी सुरू करताना त्रुटी आली.'
            : 'Could not prepare subject-wise test.';
      if (msg.includes('UNSEEN_EXHAUSTED')) {
        setUnseenExhausted(true);
      }
      setError(msg.replace(/^UNSEEN_EXHAUSTED:\s*/, ''));
    } finally {
      setLoadingStart(false);
    }
  };

  const gridStroke = darkMode ? '#2C2C2C' : '#E4DCCF';
  const axisColor = darkMode ? '#A89F91' : '#57534E';

  return (
    <div data-testid="subject-wise-workspace" className="space-y-5">
      {/* Step 1: 7 MPSC Combine Blueprint Subjects */}
      <section className="paper-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCF] pb-3.5 dark:border-[#333333]">
          <div>
            <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#C84B31]">
              {isMr ? 'पायरी १ • अभ्यासक्रम विषय निवडा (७ विषय)' : 'Step 1 • Pick Subject (7 Blueprint Subjects)'}
            </span>
            <h2
              className={`mt-0.5 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr
                ? 'विषयनिहाय सराव चाचणी (MPSC गट-ब व क संयुक्त)'
                : 'Subject-wise Focused Practice (MPSC Combine)'}
            </h2>
          </div>
          <span className="rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]">
            {isMr ? '+१.०० / -०.२५ • अचूक वेळ गुणांकन' : '+1.00 / -0.25 • Scaled Timer'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {blueprints.map((bp) => {
            const Icon = SUBJECT_ICONS[bp.subject] ?? BookOpen;
            const active = bp.subject === activeBlueprint.subject;
            const stat = statsMap.get(bp.subject);
            return (
              <button
                key={bp.subject}
                type="button"
                data-testid={`subject-pick-${bp.subject.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                onClick={() => handleSelectSubject(bp.subject)}
                className={`flex min-h-[112px] flex-col justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] sm:rounded-xl ${
                  active
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA] dark:ring-[#C84B31]'
                    : 'border-[#E4DCCF] bg-[#F9F5EB]/70 text-[#002B5B] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616]/75 dark:text-[#ECDBBA] dark:hover:border-[#C84B31]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                      active
                        ? 'border-white/20 bg-white/15 text-[#F9F5EB]'
                        : 'border-[#E4DCCF] bg-white text-[#EA5455] dark:border-[#333333] dark:bg-[#222222] dark:text-[#C84B31]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span
                    className={`font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-[#F9F5EB]'
                        : 'border border-[#E4DCCF] bg-white text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]'
                    }`}
                  >
                    {isMr ? `${TO_DEVANAGARI_DIGITS(bp.fullCount)} प्र.` : `${bp.fullCount} Qs`}
                  </span>
                </div>

                <div
                  className={`mt-2 line-clamp-2 text-xs font-bold leading-snug sm:text-sm ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr ? bp.labelMr.split('(')[0].trim() : bp.labelEn.split('(')[0].trim()}
                </div>

                <div
                  className={`font-mono-tabular mt-1.5 flex items-center justify-between text-[10px] ${
                    active ? 'text-[#F9F5EB]/85' : 'text-[#57534E] dark:text-[#A89F91]'
                  }`}
                >
                  <span>
                    {stat && stat.attemptsCount > 0
                      ? `${stat.attemptsCount}x • Best ${stat.bestScorePct}%`
                      : isMr
                        ? 'अद्याप ० सराव'
                        : '0 attempts'}
                  </span>
                  {(seenBySubject[bp.subject] ?? 0) > 0 && (
                    <span className="opacity-80">
                      {isMr
                        ? `${TO_DEVANAGARI_DIGITS(seenBySubject[bp.subject])} पाहिले`
                        : `${seenBySubject[bp.subject]} seen`}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 & 3: Topic Selection + Configuration */}
      <section className="paper-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#C84B31]">
              {isMr ? 'पायरी २ • उप-घटक निवडा (ऐच्छिक)' : 'Step 2 • Pick Topics (Optional Multi-Select)'}
            </span>
            <p className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? activeBlueprint.blueprintNoteMr : activeBlueprint.blueprintNoteEn}
            </p>
          </div>
          <button
            type="button"
            data-testid="subject-topics-select-all"
            onClick={() => setSelectedTopics([])}
            className={`threeui-tideform-btn min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold ${
              selectedTopics.length === 0 ? 'ring-1 ring-[#002B5B] dark:ring-[#C84B31]' : ''
            } ${isMr ? 'font-marathi' : ''}`}
          >
            {isMr ? 'सर्व घटक (अभ्यासक्रम भारांश)' : 'All Blueprint Topics'}
          </button>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {activeBlueprint.topics.map((topic) => {
            const picked = selectedTopics.includes(topic.id);
            return (
              <button
                key={topic.id}
                type="button"
                data-testid={`topic-pill-${topic.id}`}
                onClick={() => toggleTopic(topic.id)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  isMr ? 'font-marathi' : ''
                } ${
                  picked
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-[#F9F5EB]/70 text-[#002B5B] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
                }`}
              >
                {picked ? (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                ) : topic.weightPriority === 'high' ? (
                  <Sparkles className="h-3 w-3 shrink-0 text-[#EA5455] dark:text-[#C84B31]" />
                ) : (
                  <Layers className="h-3 w-3 shrink-0 opacity-60" />
                )}
                <span>{isMr ? topic.labelMr : topic.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Step 3 Controls */}
        <div className="mt-6 grid gap-4 border-t border-[#E4DCCF] pt-5 dark:border-[#333333] md:grid-cols-3">
          {/* Question Count */}
          <div>
            <div className={`mb-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'प्रश्नांची संख्या' : 'Test Length'}
            </div>
            <div className="flex flex-wrap gap-2">
              {([10, 20, 25] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  data-testid={`subject-length-${cnt}`}
                  onClick={() => setLengthChoice(cnt)}
                  className={`font-mono-tabular min-h-[42px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    lengthChoice === cnt
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
                  }`}
                >
                  {isMr ? `${TO_DEVANAGARI_DIGITS(cnt)} प्र.` : `${cnt} Qs`}
                </button>
              ))}
              <button
                type="button"
                data-testid="subject-length-full"
                onClick={() => setLengthChoice('full')}
                className={`min-h-[42px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  isMr ? 'font-marathi' : ''
                } ${
                  lengthChoice === 'full'
                    ? 'border-[#1F6F50] bg-[#1F6F50] text-[#F9F5EB] dark:border-[#346751] dark:bg-[#346751] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
                }`}
              >
                {isMr
                  ? `पूर्ण विषय पेपर (${TO_DEVANAGARI_DIGITS(activeBlueprint.fullCount)})`
                  : `Full Subject (${activeBlueprint.fullCount} Qs)`}
              </button>
            </div>
          </div>

          {/* Language Selection */}
          <div>
            <div className={`mb-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'चाचणीची भाषा' : 'Question Language'}
            </div>
            <div className="threeui-rocker grid grid-cols-2 rounded-xl p-1">
              <button
                type="button"
                data-testid="subject-lang-mr"
                onClick={() => {
                  setTestLang('mr');
                  setLanguage('mr');
                }}
                className={`font-marathi min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  testLang === 'mr'
                    ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'text-[#57534E] dark:text-[#A89F91]'
                }`}
              >
                मराठी
              </button>
              <button
                type="button"
                data-testid="subject-lang-en"
                onClick={() => {
                  setTestLang('en');
                  setLanguage('en');
                }}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  testLang === 'en'
                    ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'text-[#57534E] dark:text-[#A89F91]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Difficulty Selector */}
          <div>
            <div className={`mb-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'काठिण्य पातळी' : 'Difficulty'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'mixed', mr: 'मिश्र (30/50/20)', en: 'Mixed' },
                  { id: 'easy', mr: 'सोपे', en: 'Easy' },
                  { id: 'medium', mr: 'मध्यम', en: 'Medium' },
                  { id: 'hard', mr: 'कठीण', en: 'Hard' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`subject-diff-${d.id}`}
                  onClick={() => setDifficulty(d.id)}
                  className={`min-h-[42px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    isMr ? 'font-marathi' : ''
                  } ${
                    difficulty === d.id
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
                  }`}
                >
                  {isMr ? d.mr : d.en}
                </button>
              ))}
            </div>
          </div>
        </div>

        {resetNotice && (
          <div
            data-testid="reset-seen-notice"
            className="mt-4 rounded-xl border border-[#1F6F50]/40 bg-[#1F6F50]/10 px-4 py-2.5 text-xs font-semibold text-[#1F6F50] dark:border-[#346751]/60 dark:bg-[#346751]/25 dark:text-[#6EE7B7]"
          >
            {resetNotice}
          </div>
        )}

        {error && (
          <div
            data-testid="subject-start-error"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EA5455]/45 bg-[#EA5455]/10 px-4 py-2.5 text-xs font-semibold text-[#EA5455] dark:text-[#FCA5A5]"
          >
            <span>{error}</span>
            {unseenExhausted && (
              <button
                type="button"
                data-testid="exhausted-reset-seen-btn"
                disabled={resettingSeen}
                onClick={() => void handleResetSeenQuestions(activeBlueprint.subject)}
                className="threeui-keycap-primary inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>
                  {isMr ? 'या विषयाचे प्रश्न रीसेट करा' : `Reset ${activeBlueprint.subject}`}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Summary + Start CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/75 px-4 py-3.5 dark:border-[#333333] dark:bg-[#161616]/75">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#002B5B] dark:text-[#ECDBBA]">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Clock className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
              <span className="font-mono-tabular">
                {isMr
                  ? `${TO_DEVANAGARI_DIGITS(effectiveCount)} प्रश्न • ${TO_DEVANAGARI_DIGITS(scaledMinutes)} मिनिटे`
                  : `${effectiveCount} Qs • ${scaledMinutes} mins`}
              </span>
            </span>
            <span className="font-mono-tabular text-[#57534E] dark:text-[#A89F91]">
              • +1.00 / -0.25
            </span>
            <span className={`font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? '✓ न पाहिलेले प्रश्न प्राधान्य' : '✓ Unseen questions prioritized'}
            </span>
            <button
              type="button"
              data-testid="reset-seen-subject-btn"
              disabled={resettingSeen}
              onClick={() => void handleResetSeenQuestions(activeBlueprint.subject)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#57534E] transition hover:border-[#EA5455] hover:text-[#EA5455] disabled:opacity-50 dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>
                {resettingSeen
                  ? isMr
                    ? 'रीसेट होत आहे...'
                    : 'Resetting...'
                  : isMr
                    ? `पाहिलेले प्रश्न रीसेट (${TO_DEVANAGARI_DIGITS(seenBySubject[activeBlueprint.subject] ?? 0)})`
                    : `Reset Seen (${seenBySubject[activeBlueprint.subject] ?? 0})`}
              </span>
            </button>
          </div>

          <button
            type="button"
            data-testid="start-subject-test-btn"
            disabled={loadingStart}
            onClick={handleStart}
            className={`threeui-keycap-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-60 sm:w-auto ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            <Play className="h-4 w-4" />
            <span>
              {loadingStart
                ? isMr
                  ? 'प्रश्नसंच तयार होत आहे...'
                  : 'Preparing Test...'
                : isMr
                ? 'विषयनिहाय चाचणी सुरू करा'
                : 'Start Subject Test'}
            </span>
          </button>
        </div>
      </section>

      {/* Per-Subject Progress Chart & Recent History */}
      <section className="paper-card rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#EA5455] dark:text-[#C84B31]" />
            <h3
              className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr ? 'विषयनिहाय प्रगती आलेख (७ विषय)' : 'Per-Subject Progress Chart (7 Subjects)'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span
              data-testid="subject-completed-count"
              className="font-mono-tabular text-xs text-[#57534E] dark:text-[#A89F91]"
            >
              {historyLoading ? '...' : `${recentAttempts.length} ${isMr ? 'सराव पूर्ण' : 'completed tests'}`}
            </span>
            <button
              type="button"
              onClick={() => void loadHistoryAndSeen()}
              aria-label="Refresh subject history"
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E4DCCF] bg-white text-[#57534E] hover:text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {historyLoading ? (
          <div
            data-testid="subject-history-loading"
            className="mt-4 flex h-44 items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] text-xs font-semibold text-[#57534E] dark:border-[#333333] dark:text-[#A89F91]"
          >
            {isMr ? 'विषयनिहाय प्रगती लोड होत आहे...' : 'Loading subject analytics...'}
          </div>
        ) : historyError ? (
          <div
            data-testid="subject-history-error"
            className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-[#EA5455]/40 bg-[#EA5455]/10 p-5 text-center"
          >
            <AlertTriangle className="h-6 w-6 text-[#EA5455] dark:text-[#FCA5A5]" />
            <p className="text-xs font-semibold text-[#EA5455] dark:text-[#FCA5A5]">
              {historyError}
            </p>
            <button
              type="button"
              data-testid="subject-history-retry-btn"
              onClick={() => void loadHistoryAndSeen()}
              className="threeui-keycap-primary min-h-[36px] rounded-lg px-4 py-1.5 text-xs font-bold"
            >
              {isMr ? 'पुन्हा लोड करा' : 'Retry Loading History'}
            </button>
          </div>
        ) : (
          <>
            <div data-testid="subject-progress-chart" className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: axisColor, fontSize: 11 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={42}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: darkMode ? '#1E1E1E' : '#F9F5EB',
                      borderColor: darkMode ? '#333333' : '#E4DCCF',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="bestPct"
                    name={isMr ? 'सर्वोत्तम स्कोर %' : 'Best Score %'}
                    fill={darkMode ? '#C84B31' : '#002B5B'}
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="avgAccuracy"
                    name={isMr ? 'सरासरी अचूकता %' : 'Avg Accuracy %'}
                    fill="#1F6F50"
                    radius={[6, 6, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {recentAttempts.length === 0 ? (
              <div
                data-testid="subject-history-empty"
                className="mt-4 rounded-xl border border-dashed border-[#E4DCCF] bg-[#F9F5EB]/60 px-4 py-4 text-center text-xs text-[#57534E] dark:border-[#333333] dark:bg-[#161616]/60 dark:text-[#A89F91]"
              >
                {isMr
                  ? 'तुम्ही अद्याप कोणतीही विषयनिहाय चाचणी दिलेली नाही. वरील विषयांमधून पहिली चाचणी सुरू करा!'
                  : 'No subject-wise tests completed yet. Pick any subject above to start your first test!'}
              </div>
            ) : (
              <div className="mt-4 space-y-2 border-t border-[#E4DCCF] pt-4 dark:border-[#333333]">
                <div className={`text-xs font-bold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                  {isMr ? 'अलीकडील विषयनिहाय चाचण्या' : 'Recent Subject Test History'}
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {recentAttempts.slice(0, 6).map((item) => (
                    <button
                      key={item.attemptId}
                      type="button"
                      data-testid={`subject-attempt-${item.attemptId}`}
                      onClick={() => onViewAttempt(item.attemptId)}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 px-3.5 py-2.5 text-left text-xs transition hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616]/70 dark:hover:border-[#C84B31]"
                    >
                      <div className="min-w-0">
                        <div className={`truncate font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                          {isMr ? item.subjectLabelMr.split('(')[0].trim() : item.subject}
                        </div>
                        <div className="font-mono-tabular text-[11px] text-[#57534E] dark:text-[#A89F91]">
                          {item.questionCount} Qs • {item.finalScore.toFixed(2)}/{item.maxScore.toFixed(0)} • {item.accuracyPercentage}% acc
                        </div>
                      </div>
                      <span
                        className={`font-mono-tabular shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          item.passed
                            ? 'bg-[#1F6F50]/15 text-[#1F6F50] dark:bg-[#346751]/30 dark:text-[#6EE7B7]'
                            : 'bg-[#EA5455]/15 text-[#EA5455] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]'
                        }`}
                      >
                        {item.scorePercentage}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
