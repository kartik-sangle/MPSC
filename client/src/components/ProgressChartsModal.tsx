import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  ExternalLink,
  History as HistoryIcon,
  Layers,
  RefreshCw,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { SUBJECT_TEST_BLUEPRINTS } from '../data/subjectTestBlueprints';
import {
  getLocalizedSubjectName,
  I18N,
  PRELIMS_TRACK_COPY,
  TO_DEVANAGARI_DIGITS,
} from '../i18n/translations';
import type { AttemptHistoryItem, ExamTrack, ExamTrackId } from '../types';

interface ProgressChartsModalProps {
  open: boolean;
  tracks: ExamTrack[];
  initialTrackId: ExamTrackId;
  refreshKey?: number;
  onViewAttempt?: (attemptId: number) => void;
  onClose: () => void;
}

type ModalTab = 'analytics' | 'history' | 'compare';
type DateRangeFilter = 'all' | '7d' | '30d';

const ATTEMPT_COLORS_LIGHT = [
  '#EA5455',
  '#002B5B',
  '#2E8B57',
  '#D97706',
  '#7C3AED',
  '#0D9488',
];

const ATTEMPT_COLORS_DARK = [
  '#EA5455',
  '#ECDBBA',
  '#34D399',
  '#FBBF24',
  '#A78BFA',
  '#2DD4BF',
];

function isLoksevaAttempt(a: AttemptHistoryItem): boolean {
  return a.testType === 'lokseva_practice';
}

function isSubjectAttempt(a: AttemptHistoryItem): boolean {
  if (isLoksevaAttempt(a)) return false;
  return a.testType === 'subject' || a.testNumber === 0;
}

function resolveAttemptSubject(a: AttemptHistoryItem): string {
  if (isLoksevaAttempt(a)) return a.subject || 'Comprehensive Test';
  if (!isSubjectAttempt(a)) return 'All Subjects';
  if (a.subject && a.subject !== 'All Subjects') return a.subject;
  return a.subjectBreakdown?.[0]?.subject ?? 'Polity';
}

export function ProgressChartsModal({
  open,
  tracks,
  initialTrackId,
  refreshKey = 0,
  onViewAttempt,
  onClose,
}: ProgressChartsModalProps) {
  const { language, darkMode } = useTheme();
  const t = I18N[language].progress;
  const isMr = language === 'mr';

  const [activeTab, setActiveTab] = useState<ModalTab>('analytics');
  const [subjectOrTypeFilter, setSubjectOrTypeFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');

  const [attempts, setAttempts] = useState<AttemptHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedTrackId, setSelectedTrackId] = useState<ExamTrackId>(initialTrackId);
  const [selectedTestNumber, setSelectedTestNumber] = useState<number>(1);
  const [hiddenAttemptIds, setHiddenAttemptIds] = useState<Set<number>>(new Set());

  const fetchAttempts = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setHiddenAttemptIds(new Set());
    try {
      const res = await api.getAttempts();
      const sorted = [...(res.attempts || [])].sort((a, b) => b.attemptId - a.attemptId);
      setAttempts(sorted);
      const mockOnly = sorted.filter((a) => !isSubjectAttempt(a));
      if (mockOnly.length > 0) {
        const matchInitial = mockOnly.find((a) => a.trackId === initialTrackId);
        if (matchInitial) {
          setSelectedTrackId(initialTrackId);
          setSelectedTestNumber(matchInitial.testNumber);
        } else {
          setSelectedTrackId(mockOnly[0].trackId);
          setSelectedTestNumber(mockOnly[0].testNumber);
        }
      } else {
        setSelectedTrackId(initialTrackId);
        setSelectedTestNumber(1);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : isMr
            ? 'चाचणी इतिहास व आलेख लोड करताना त्रुटी आली.'
            : 'Failed to load attempt history and analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, [initialTrackId, isMr]);

  useEffect(() => {
    if (!open) return;
    void fetchAttempts();
  }, [open, refreshKey, fetchAttempts]);

  // Apply Type/Subject + Date Range filter (sorted newest first for history)
  const filteredAttempts = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      dateRange === '7d'
        ? now - 7 * 86400_000
        : dateRange === '30d'
          ? now - 30 * 86400_000
          : 0;

    return attempts.filter((a) => {
      if (cutoffMs > 0) {
        const ts = new Date(a.createdAt || a.submittedAt).getTime();
        if (Number.isFinite(ts) && ts < cutoffMs) return false;
      }
      if (subjectOrTypeFilter === 'all') return true;
      if (subjectOrTypeFilter === 'full') return !isSubjectAttempt(a) && !isLoksevaAttempt(a);
      if (subjectOrTypeFilter === 'subject_all') return isSubjectAttempt(a);
      if (subjectOrTypeFilter === 'lokseva_practice') return isLoksevaAttempt(a);
      // Subject filter matches either standalone subject test OR full mock that contains that subject breakdown
      if (isSubjectAttempt(a)) {
        return resolveAttemptSubject(a).toLowerCase() === subjectOrTypeFilter.toLowerCase();
      }
      return (a.subjectBreakdown ?? []).some(
        (s) => s.subject.toLowerCase() === subjectOrTypeFilter.toLowerCase()
      );
    });
  }, [attempts, subjectOrTypeFilter, dateRange]);

  // KPI summary over filtered attempts
  const summaryStats = useMemo(() => {
    if (filteredAttempts.length === 0) {
      return { count: 0, avgScorePct: 0, bestScorePct: 0, avgAccuracyPct: 0 };
    }
    const count = filteredAttempts.length;
    let sumScore = 0;
    let sumAcc = 0;
    let best = -Infinity;
    for (const a of filteredAttempts) {
      const sp = Number(a.scorePercentage) || 0;
      const ap = Number(a.accuracyPercentage) || 0;
      sumScore += sp;
      sumAcc += ap;
      if (sp > best) best = sp;
    }
    return {
      count,
      avgScorePct: Math.round((sumScore / count) * 10) / 10,
      bestScorePct: Math.round(best * 10) / 10,
      avgAccuracyPct: Math.round((sumAcc / count) * 10) / 10,
    };
  }, [filteredAttempts]);

  // Chart 1: Chronological Score Trend Line Over Time
  const trendChartData = useMemo(() => {
    const chronological = [...filteredAttempts].sort((a, b) => a.attemptId - b.attemptId);
    return chronological.map((a, idx) => {
      const d = new Date(a.createdAt || a.submittedAt);
      const dateStr = Number.isFinite(d.getTime())
        ? `${d.getDate()}/${d.getMonth() + 1}`
        : `#${idx + 1}`;
      const subj = isLoksevaAttempt(a)
        ? 'Lokseva-1'
        : isSubjectAttempt(a)
          ? resolveAttemptSubject(a)
          : `Mock ${a.testNumber}`;
      return {
        label: `#${idx + 1} (${dateStr})`,
        shortLabel: `${subj} • ${dateStr}`,
        scorePct: Math.round((Number(a.scorePercentage) || 0) * 10) / 10,
        accuracyPct: Math.round((Number(a.accuracyPercentage) || 0) * 10) / 10,
        finalScore: a.finalScore,
        maxScore: a.maxScore,
      };
    });
  }, [filteredAttempts]);

  // Chart 2: Accuracy per Subject Bar Chart
  const subjectAccuracyData = useMemo(() => {
    const map = new Map<
      string,
      { correct: number; incorrect: number; unattempted: number; marks: number; maxMarks: number }
    >();
    for (const a of filteredAttempts) {
      const isSpecificSubjectFilter =
        subjectOrTypeFilter !== 'all' &&
        subjectOrTypeFilter !== 'full' &&
        subjectOrTypeFilter !== 'subject_all';
      for (const s of a.subjectBreakdown ?? []) {
        if (
          isSpecificSubjectFilter &&
          s.subject.toLowerCase() !== subjectOrTypeFilter.toLowerCase()
        ) {
          continue;
        }
        const cur = map.get(s.subject) ?? {
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          marks: 0,
          maxMarks: 0,
        };
        cur.correct += s.correct || 0;
        cur.incorrect += s.incorrect || 0;
        cur.unattempted += s.unattempted || 0;
        cur.marks += s.marksObtained || 0;
        cur.maxMarks += s.maxMarks || 0;
        map.set(s.subject, cur);
      }
    }
    return Array.from(map.entries()).map(([subject, st]) => {
      const attempted = st.correct + st.incorrect;
      const accuracyPct = attempted > 0 ? Math.round((st.correct / attempted) * 1000) / 10 : 0;
      const scorePct = st.maxMarks > 0 ? Math.round((st.marks / st.maxMarks) * 1000) / 10 : 0;
      return {
        subjectRaw: subject,
        subject: getLocalizedSubjectName(subject, language).split('(')[0].trim(),
        accuracyPct,
        scorePct,
        correct: st.correct,
        incorrect: st.incorrect,
      };
    });
  }, [filteredAttempts, subjectOrTypeFilter, language]);

  // Chart 3: Topic-wise Weak Area Chart built from perQuestionResults
  const weakTopicsData = useMemo(() => {
    const topicMap = new Map<
      string,
      { topic: string; subject: string; correct: number; wrong: number; unattempted: number; timeSec: number }
    >();
    for (const a of filteredAttempts) {
      for (const r of a.perQuestionResults ?? []) {
        if (!r.topic) continue;
        const key = `${r.subject}:${r.topic}`;
        const cur = topicMap.get(key) ?? {
          topic: r.topic,
          subject: r.subject,
          correct: 0,
          wrong: 0,
          unattempted: 0,
          timeSec: 0,
        };
        if (r.selectedOption === null || r.selectedOption === undefined) {
          cur.unattempted += 1;
        } else if (r.isCorrect) {
          cur.correct += 1;
        } else {
          cur.wrong += 1;
        }
        cur.timeSec += r.timeSpentSeconds || 0;
        topicMap.set(key, cur);
      }
    }
    const items = Array.from(topicMap.values()).map((tItem) => {
      const attempted = tItem.correct + tItem.wrong;
      const total = attempted + tItem.unattempted;
      const accuracyPct = attempted > 0 ? Math.round((tItem.correct / attempted) * 1000) / 10 : 0;
      return {
        topicShort: tItem.topic.length > 22 ? `${tItem.topic.slice(0, 20)}…` : tItem.topic,
        topicFull: tItem.topic,
        subject: tItem.subject,
        accuracyPct,
        wrongPct: attempted > 0 ? Math.round((tItem.wrong / attempted) * 1000) / 10 : 0,
        wrong: tItem.wrong,
        correct: tItem.correct,
        total,
      };
    });
    // Sort lowest accuracy (weakest) first, tie-break by most wrong answers
    items.sort((a, b) => a.accuracyPct - b.accuracyPct || b.wrong - a.wrong);
    return items.slice(0, 8);
  }, [filteredAttempts]);

  // Paper comparison tab dataset
  const paperFilteredAttempts = useMemo(
    () =>
      attempts
        .filter((a) => a.trackId === selectedTrackId && a.testNumber === selectedTestNumber)
        .sort((a, b) => a.attemptId - b.attemptId),
    [attempts, selectedTrackId, selectedTestNumber]
  );

  const { paperChartData, paperSubjects } = useMemo(() => {
    if (paperFilteredAttempts.length === 0) {
      return { paperChartData: [], paperSubjects: [] as string[] };
    }
    const orderedSubjects: string[] = [];
    for (const att of paperFilteredAttempts) {
      for (const item of att.subjectBreakdown || []) {
        if (!orderedSubjects.includes(item.subject)) {
          orderedSubjects.push(item.subject);
        }
      }
    }
    const rows = orderedSubjects.map((subj) => {
      const entry: Record<string, string | number> = {
        subjectRaw: subj,
        subject: getLocalizedSubjectName(subj, language),
      };
      paperFilteredAttempts.forEach((att, idx) => {
        const found = att.subjectBreakdown?.find((s) => s.subject === subj);
        entry[`attempt_${idx}`] = found ? found.marksObtained : 0;
      });
      return entry;
    });
    return { paperChartData: rows, paperSubjects: orderedSubjects };
  }, [paperFilteredAttempts, language]);

  const paperInsights = useMemo(() => {
    if (paperFilteredAttempts.length === 0) return null;
    const first = paperFilteredAttempts[0];
    const latest = paperFilteredAttempts[paperFilteredAttempts.length - 1];
    const best = paperFilteredAttempts.reduce(
      (acc, cur) => (cur.finalScore > acc.finalScore ? cur : acc),
      paperFilteredAttempts[0]
    );
    const delta = Number((latest.finalScore - first.finalScore).toFixed(2));
    const latestSubjects = [...(latest.subjectBreakdown || [])];
    latestSubjects.sort((a, b) => b.marksObtained - a.marksObtained);
    return {
      first,
      latest,
      best,
      delta,
      strongest: latestSubjects[0] ?? null,
      weakest: latestSubjects[latestSubjects.length - 1] ?? null,
    };
  }, [paperFilteredAttempts]);

  if (!open) return null;

  const palette = darkMode ? ATTEMPT_COLORS_DARK : ATTEMPT_COLORS_LIGHT;
  const gridStroke = darkMode ? '#333333' : '#E4DCCF';
  const axisTickColor = darkMode ? '#ECDBBA' : '#002B5B';
  const mutedAxisColor = darkMode ? '#A89F91' : '#57534E';

  const getTrackDisplayName = (track: ExamTrack) => {
    if (track.id === 'group_c' || track.id === 'group_b' || track.id === 'rajya_seva') {
      return PRELIMS_TRACK_COPY[track.id][language].title;
    }
    return isMr ? track.marathiTitle : track.title;
  };

  const countForPaper = (testNum: number) =>
    attempts.filter((a) => a.trackId === selectedTrackId && a.testNumber === testNum).length;

  const toggleAttemptVisibility = (attemptId: number) => {
    setHiddenAttemptIds((prev) => {
      const next = new Set(prev);
      if (next.has(attemptId)) next.delete(attemptId);
      else next.add(attemptId);
      return next;
    });
  };

  return (
    <div
      data-testid="progress-charts-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="paper-card flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCF] bg-white px-4 py-3.5 dark:border-[#333333] dark:bg-[#222222] sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <h2
                className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                {isMr ? 'प्रगती आलेख आणि संपूर्ण चाचणी इतिहास' : 'Progress Analytics & Full History'}
              </h2>
              <p
                className={`text-xs text-[#57534E] dark:text-[#A89F91] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {isMr
                  ? 'सराव आणि विषयनिहाय चाचण्यांचा एकत्रित स्कोर ट्रेंड, अचूकता आणि कमकुवत घटक'
                  : 'Unified score trends, per-subject accuracy, weak topics & full attempt history'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="charts-refresh-btn"
              onClick={() => void fetchAttempts()}
              aria-label="Refresh analytics"
              className="threeui-tideform-btn shrink-0 rounded-lg p-1.5 text-[#57534E] dark:text-[#A89F91]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              data-testid="close-charts-modal-btn"
              aria-label={t.close}
              className="threeui-tideform-btn shrink-0 rounded-lg p-1.5 text-[#57534E] dark:text-[#A89F91]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Sub-Tabs & Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E4DCCF] bg-[#F9F5EB] px-4 py-2.5 dark:border-[#333333] dark:bg-[#161616] sm:px-6">
          <div className="threeui-rocker inline-flex rounded-xl p-1">
            <button
              type="button"
              data-testid="charts-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'analytics'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] dark:text-[#A89F91]'
              } ${isMr ? 'font-marathi' : ''}`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>{isMr ? 'प्रगती आलेख' : 'Analytics Graphs'}</span>
            </button>
            <button
              type="button"
              data-testid="charts-tab-history"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'history'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] dark:text-[#A89F91]'
              } ${isMr ? 'font-marathi' : ''}`}
            >
              <HistoryIcon className="h-3.5 w-3.5" />
              <span>
                {isMr
                  ? `इतिहास (${TO_DEVANAGARI_DIGITS(filteredAttempts.length)})`
                  : `History (${filteredAttempts.length})`}
              </span>
            </button>
            <button
              type="button"
              data-testid="charts-tab-compare"
              onClick={() => setActiveTab('compare')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'compare'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] dark:text-[#A89F91]'
              } ${isMr ? 'font-marathi' : ''}`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isMr ? 'पेपर तुलना' : 'Mock Compare'}</span>
            </button>
          </div>

          {activeTab !== 'compare' && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                data-testid="analytics-subject-filter"
                value={subjectOrTypeFilter}
                onChange={(e) => setSubjectOrTypeFilter(e.target.value)}
                className={`rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#002B5B] outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                <option value="all">{isMr ? 'सर्व चाचण्या (एकत्रित)' : 'All Tests (Full + Subject)'}</option>
                <option value="full">{isMr ? 'फक्त पूर्ण सराव चाचण्या' : 'Full Mock Tests Only'}</option>
                <option value="subject_all">{isMr ? 'फक्त विषयनिहाय चाचण्या' : 'Subject Tests Only'}</option>
                <option value="lokseva_practice">{isMr ? 'लोकसेवा सराव पेपर' : 'Lokseva Prac Paper'}</option>
                {SUBJECT_TEST_BLUEPRINTS.map((bp) => (
                  <option key={bp.subject} value={bp.subject}>
                    {isMr ? bp.labelMr.split('(')[0].trim() : bp.subject}
                  </option>
                ))}
              </select>

              <select
                data-testid="analytics-date-filter"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
                className={`rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#002B5B] outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                <option value="all">{isMr ? 'सर्व कालावधी' : 'All Time'}</option>
                <option value="7d">{isMr ? 'मागील ७ दिवस' : 'Last 7 Days'}</option>
                <option value="30d">{isMr ? 'मागील ३० दिवस' : 'Last 30 Days'}</option>
              </select>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-3 sm:p-6">
          {loading ? (
            <div
              data-testid="charts-loading-state"
              className="flex h-64 items-center justify-center text-sm font-semibold text-[#57534E] dark:text-[#A89F91]"
            >
              <span className={isMr ? 'font-marathi' : ''}>{t.loading}</span>
            </div>
          ) : loadError ? (
            <div
              data-testid="charts-error-state"
              className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-xl border border-[#EA5455]/45 bg-[#EA5455]/10 p-6 text-center"
            >
              <AlertTriangle className="h-8 w-8 text-[#EA5455] dark:text-[#FCA5A5]" />
              <p className="text-xs font-semibold text-[#EA5455] dark:text-[#FCA5A5]">
                {loadError}
              </p>
              <button
                type="button"
                data-testid="charts-error-retry-btn"
                onClick={() => void fetchAttempts()}
                className="threeui-keycap-primary min-h-[38px] rounded-xl px-4 py-1.5 text-xs font-bold"
              >
                {isMr ? 'पुन्हा लोड करा' : 'Retry'}
              </button>
            </div>
          ) : activeTab === 'analytics' ? (
            filteredAttempts.length === 0 ? (
              <div
                data-testid="charts-empty-state"
                className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] bg-[#F9F5EB]/60 p-6 text-center dark:border-[#333333] dark:bg-[#161616]/60"
              >
                <TrendingUp className="h-9 w-9 text-[#EA5455] dark:text-[#C84B31]" />
                <div
                  className={`mt-3 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr
                    ? 'या फिल्टरसाठी अद्याप कोणतीही चाचणी नाही'
                    : 'No completed tests match this filter yet'}
                </div>
                <p
                  className={`mt-1 max-w-md text-xs text-[#57534E] dark:text-[#A89F91] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {isMr
                    ? 'पूर्ण सराव चाचणी किंवा विषयनिहाय चाचणी सबमिट केल्यानंतर तुमचा स्कोर ट्रेंड, अचूकता आणि कमकुवत घटक येथे दिसतील.'
                    : 'Submit any Full Mock or Subject-wise Test to unlock score trend lines, per-subject accuracy bars, and weak-topic analytics.'}
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Summary KPI Strip */}
                <div data-testid="analytics-kpi-strip" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-[#E4DCCF] bg-white p-3 dark:border-[#333333] dark:bg-[#1E1E1E]">
                    <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
                      {isMr ? 'एकूण चाचण्या' : 'Total Attempts'}
                    </div>
                    <div className="font-mono-tabular mt-1 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {summaryStats.count}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E4DCCF] bg-white p-3 dark:border-[#333333] dark:bg-[#1E1E1E]">
                    <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
                      {isMr ? 'सरासरी स्कोर %' : 'Avg Score %'}
                    </div>
                    <div className="font-mono-tabular mt-1 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {summaryStats.avgScorePct}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E4DCCF] bg-white p-3 dark:border-[#333333] dark:bg-[#1E1E1E]">
                    <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
                      {isMr ? 'सर्वोत्तम स्कोर %' : 'Best Score %'}
                    </div>
                    <div className="font-mono-tabular mt-1 text-xl font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
                      {summaryStats.bestScorePct}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E4DCCF] bg-white p-3 dark:border-[#333333] dark:bg-[#1E1E1E]">
                    <div className="text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91]">
                      {isMr ? 'सरासरी अचूकता %' : 'Avg Accuracy %'}
                    </div>
                    <div className="font-mono-tabular mt-1 text-xl font-bold text-[#EA5455] dark:text-[#FDBA74]">
                      {summaryStats.avgAccuracyPct}%
                    </div>
                  </div>
                </div>

                {filteredAttempts.length === 1 && (
                  <div
                    data-testid="single-attempt-banner"
                    className={`rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-3 py-2 text-xs text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {t.singleAttemptNote}
                  </div>
                )}

                {/* Chart 1: Score Trend Over Time */}
                <div
                  data-testid="chart-score-trend"
                  className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/45 p-3 dark:border-[#333333] dark:bg-[#161616]/60 sm:p-4"
                >
                  <h3
                    className={`mb-2 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {isMr ? 'वेळेनुसार स्कोर ट्रेंड (%)' : 'Score & Accuracy Trend Over Time (%)'}
                  </h3>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={trendChartData}
                        margin={{ top: 10, right: 14, left: -12, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis
                          dataKey="label"
                          tick={{ fill: axisTickColor, fontSize: 10, fontWeight: 600 }}
                        />
                        <YAxis domain={[-25, 100]} width={36} tick={{ fill: mutedAxisColor, fontSize: 10 }} />
                        <ReferenceLine y={40} stroke="#1F6F50" strokeDasharray="4 4" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                            borderColor: darkMode ? '#333333' : '#E4DCCF',
                            borderRadius: '0.5rem',
                            fontSize: '12px',
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="scorePct"
                          name={isMr ? 'स्कोर %' : 'Score %'}
                          stroke={darkMode ? '#C84B31' : '#EA5455'}
                          strokeWidth={2.5}
                          dot={{ r: 4.5, fill: darkMode ? '#C84B31' : '#EA5455' }}
                          activeDot={{ r: 6.5 }}
                          isAnimationActive={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="accuracyPct"
                          name={isMr ? 'अचूकता %' : 'Accuracy %'}
                          stroke={darkMode ? '#34D399' : '#002B5B'}
                          strokeWidth={2}
                          dot={{ r: 3.5, fill: darkMode ? '#34D399' : '#002B5B' }}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Charts 2 & 3 side-by-side on desktop */}
                <div className="grid gap-4 lg:grid-cols-2">
                  {/* Chart 2: Accuracy per Subject */}
                  <div
                    data-testid="chart-subject-accuracy"
                    className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/45 p-3 dark:border-[#333333] dark:bg-[#161616]/60 sm:p-4"
                  >
                    <h3
                      className={`mb-2 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr ? 'विषयनिहाय अचूकता (%)' : 'Accuracy per Subject (%)'}
                    </h3>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={subjectAccuracyData}
                          margin={{ top: 10, right: 10, left: -14, bottom: 26 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                          <XAxis
                            dataKey="subject"
                            interval={0}
                            angle={-20}
                            textAnchor="end"
                            height={52}
                            tick={{ fill: axisTickColor, fontSize: 10, fontWeight: 600 }}
                          />
                          <YAxis domain={[0, 100]} width={34} tick={{ fill: mutedAxisColor, fontSize: 10 }} />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                              borderColor: darkMode ? '#333333' : '#E4DCCF',
                              borderRadius: '0.5rem',
                              fontSize: '12px',
                            }}
                          />
                          <Bar
                            dataKey="accuracyPct"
                            name={isMr ? 'अचूकता %' : 'Accuracy %'}
                            fill="#1F6F50"
                            radius={[6, 6, 0, 0]}
                            isAnimationActive={false}
                          />
                          <Bar
                            dataKey="scorePct"
                            name={isMr ? 'स्कोर %' : 'Score %'}
                            fill={darkMode ? '#C84B31' : '#002B5B'}
                            radius={[6, 6, 0, 0]}
                            isAnimationActive={false}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Chart 3: Topic-wise Weak Area Chart */}
                  <div
                    data-testid="chart-weak-topics"
                    className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/45 p-3 dark:border-[#333333] dark:bg-[#161616]/60 sm:p-4"
                  >
                    <h3
                      className={`mb-2 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr
                        ? 'कमकुवत उप-घटक (टॉपिक अचूकता %)'
                        : 'Topic-wise Weak Areas (Lowest Accuracy %)'}
                    </h3>
                    {weakTopicsData.length === 0 ? (
                      <div className="flex h-60 items-center justify-center text-center text-xs text-[#57534E] dark:text-[#A89F91]">
                        {isMr
                          ? 'प्रत्येक प्रश्नाचे टॉपिक विश्लेषण पाहण्यासाठी एक नवीन चाचणी सबमिट करा.'
                          : 'Submit a new attempt to populate per-question topic weak-area analytics.'}
                      </div>
                    ) : (
                      <div className="h-60 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={weakTopicsData}
                            layout="vertical"
                            margin={{ top: 6, right: 16, left: 6, bottom: 6 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                            <XAxis
                              type="number"
                              domain={[0, 100]}
                              tick={{ fill: mutedAxisColor, fontSize: 10 }}
                            />
                            <YAxis
                              dataKey="topicShort"
                              type="category"
                              width={125}
                              tick={{ fill: axisTickColor, fontSize: 10, fontWeight: 600 }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                                borderColor: darkMode ? '#333333' : '#E4DCCF',
                                borderRadius: '0.5rem',
                                fontSize: '12px',
                              }}
                            />
                            <Bar
                              dataKey="accuracyPct"
                              stackId="topic"
                              name={isMr ? 'बरोबर %' : 'Accuracy %'}
                              fill="#1F6F50"
                              radius={[0, 0, 0, 0]}
                              isAnimationActive={false}
                            />
                            <Bar
                              dataKey="wrongPct"
                              stackId="topic"
                              name={isMr ? 'चुकीचे % (कमकुवत)' : 'Error % (Weak Area)'}
                              fill="#EA5455"
                              radius={[0, 6, 6, 0]}
                              isAnimationActive={false}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          ) : activeTab === 'history' ? (
            /* Tab 2: Unified Attempt History (Full + Subject, newest first) */
            filteredAttempts.length === 0 ? (
              <div
                data-testid="history-empty-state"
                className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] bg-[#F9F5EB]/60 p-6 text-center dark:border-[#333333] dark:bg-[#161616]/60"
              >
                <HistoryIcon className="h-8 w-8 text-[#EA5455] dark:text-[#C84B31]" />
                <div className="mt-3 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {isMr
                    ? 'या फिल्टरमध्ये अद्याप कोणतीही चाचणी नाही'
                    : 'No attempts recorded for this filter'}
                </div>
              </div>
            ) : (
              <div data-testid="attempt-history-list" className="space-y-2.5">
                {filteredAttempts.map((att) => {
                  const loksevaMode = isLoksevaAttempt(att);
                  const subjMode = isSubjectAttempt(att);
                  const subjName = resolveAttemptSubject(att);
                  const titleText = loksevaMode
                    ? isMr
                      ? 'लोकसेवा सराव पेपर • Comprehensive Test - 1'
                      : 'Lokseva Prac Paper • Comprehensive Test - 1'
                    : subjMode
                      ? getLocalizedSubjectName(subjName, language)
                      : `${isMr ? att.trackMarathiTitle || att.trackTitle : att.trackTitle} — ${
                          isMr
                            ? `चाचणी ${TO_DEVANAGARI_DIGITS(att.testNumber)}`
                            : `Mock ${att.testNumber}`
                        }`;
                  const correct =
                    att.totalCorrect ??
                    (att.subjectBreakdown ?? []).reduce((s, b) => s + (b.correct || 0), 0);
                  const incorrect =
                    att.totalIncorrect ??
                    (att.subjectBreakdown ?? []).reduce((s, b) => s + (b.incorrect || 0), 0);
                  const dateLabel = new Date(att.createdAt || att.submittedAt).toLocaleString(
                    isMr ? 'mr-IN' : 'en-IN',
                    { dateStyle: 'medium', timeStyle: 'short' }
                  );

                  return (
                    <button
                      key={att.attemptId}
                      type="button"
                      data-testid={`history-attempt-row-${att.attemptId}`}
                      onClick={() => onViewAttempt?.(att.attemptId)}
                      className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4DCCF] bg-white px-4 py-3 text-left transition hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#1E1E1E] dark:hover:border-[#C84B31]"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                              loksevaMode
                                ? 'bg-[#1F6F50]/15 text-[#1F6F50] dark:bg-[#346751]/30 dark:text-[#6EE7B7]'
                                : subjMode
                                  ? 'bg-[#EA5455]/15 text-[#EA5455] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]'
                                  : 'bg-[#002B5B]/12 text-[#002B5B] dark:bg-[#ECDBBA]/15 dark:text-[#ECDBBA]'
                            }`}
                          >
                            {loksevaMode
                              ? isMr
                                ? 'लोकसेवा सराव'
                                : 'Lokseva Paper'
                              : subjMode
                                ? isMr
                                  ? 'विषय चाचणी'
                                  : 'Subject Test'
                                : isMr
                                  ? 'पूर्ण मॉक'
                                  : 'Full Mock'}
                          </span>
                          <span
                            className={`truncate text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            {titleText}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#57534E] dark:text-[#A89F91]">
                          <span className="font-mono-tabular">{att.questionCount} Qs</span>
                          <span className="font-mono-tabular text-[#1F6F50] dark:text-[#6EE7B7]">
                            +{correct}
                          </span>
                          <span className="font-mono-tabular text-[#EA5455] dark:text-[#FCA5A5]">
                            -{incorrect} (-0.25)
                          </span>
                          <span className="font-mono-tabular">{att.accuracyPercentage}% acc</span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular">
                            <Clock className="h-3 w-3" />
                            {Math.floor(att.timeTakenSeconds / 60)}m {att.timeTakenSeconds % 60}s
                          </span>
                          <span>{dateLabel}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="font-mono-tabular text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                            {att.finalScore.toFixed(2)} / {att.maxScore}
                          </div>
                          <span
                            className={`font-mono-tabular inline-block rounded px-1.5 py-0.5 text-[11px] font-bold ${
                              att.passed
                                ? 'bg-[#1F6F50]/15 text-[#1F6F50] dark:bg-[#346751]/30 dark:text-[#6EE7B7]'
                                : 'bg-[#EA5455]/15 text-[#EA5455] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]'
                            }`}
                          >
                            {att.scorePercentage}%
                          </span>
                        </div>
                        {onViewAttempt && (
                          <ExternalLink className="h-4 w-4 shrink-0 text-[#57534E] dark:text-[#A89F91]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            /* Tab 3: Original Mock Paper Multi-Attempt Line Comparison */
            <div className="space-y-4">
              <div className="grid gap-3 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3 dark:border-[#333333] dark:bg-[#161616] sm:grid-cols-12">
                <div className="sm:col-span-7">
                  <label
                    className={`block text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A89F91] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {t.trackLabel}
                  </label>
                  <select
                    value={selectedTrackId}
                    data-testid="charts-track-select"
                    onChange={(e) => {
                      setSelectedTrackId(e.target.value as ExamTrackId);
                      setHiddenAttemptIds(new Set());
                    }}
                    className={`mt-1 w-full rounded-lg border border-[#E4DCCF] bg-white px-3 py-2 text-xs font-semibold text-[#002B5B] outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {tracks.map((tr) => {
                      const count = attempts.filter(
                        (a) => a.trackId === tr.id && !isSubjectAttempt(a)
                      ).length;
                      return (
                        <option key={tr.id} value={tr.id}>
                          {getTrackDisplayName(tr)} {count > 0 ? `(${count})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label
                    className={`block text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A89F91] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {t.paperLabel}
                  </label>
                  <select
                    value={selectedTestNumber}
                    data-testid="charts-paper-select"
                    onChange={(e) => {
                      setSelectedTestNumber(Number(e.target.value));
                      setHiddenAttemptIds(new Set());
                    }}
                    className={`mt-1 w-full rounded-lg border border-[#E4DCCF] bg-white px-3 py-2 text-xs font-semibold text-[#002B5B] outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {Array.from({ length: 10 }, (_, idx) => idx + 1).map((num) => {
                      const c = countForPaper(num);
                      const label = isMr
                        ? `सराव चाचणी ${TO_DEVANAGARI_DIGITS(num)}`
                        : `Mock Test ${num}`;
                      return (
                        <option key={num} value={num}>
                          {label} {c > 0 ? `• (${c})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {paperFilteredAttempts.length === 0 ? (
                <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] bg-[#F9F5EB]/60 p-6 text-center dark:border-[#333333] dark:bg-[#161616]/60">
                  <TrendingUp className="h-8 w-8 text-[#EA5455] dark:text-[#C84B31]" />
                  <div className="mt-2 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                    {t.noAttemptsTitle}
                  </div>
                  <p className="mt-1 max-w-md text-xs text-[#57534E] dark:text-[#A89F91]">
                    {t.noAttemptsDesc}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {paperFilteredAttempts.map((att, idx) => {
                      const color = palette[idx % palette.length];
                      const hidden = hiddenAttemptIds.has(att.attemptId);
                      const label = isMr
                        ? `${t.attemptPrefix} ${TO_DEVANAGARI_DIGITS(idx + 1)}: ${att.finalScore.toFixed(2)}`
                        : `${t.attemptPrefix} ${idx + 1}: ${att.finalScore.toFixed(2)}`;
                      return (
                        <button
                          key={att.attemptId}
                          type="button"
                          onClick={() => toggleAttemptVisibility(att.attemptId)}
                          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                            hidden
                              ? 'border-[#E4DCCF] bg-[#F9F5EB]/50 opacity-55 dark:border-[#333333]'
                              : 'border-[#E4DCCF] bg-white shadow-2xs dark:border-[#333333] dark:bg-[#1B1B1B]'
                          }`}
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <span className="font-mono-tabular">
                            {label} {att.passed ? '✓' : ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    data-testid="subject-comparison-chart"
                    className="h-64 w-full rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/45 p-2 dark:border-[#333333] dark:bg-[#161616]/60 sm:h-80 sm:p-4"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={paperChartData}
                        margin={{
                          top: 10,
                          right: 12,
                          left: -12,
                          bottom: paperSubjects.length > 4 ? 22 : 8,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                        <XAxis
                          dataKey="subject"
                          interval={0}
                          angle={-25}
                          textAnchor="end"
                          height={58}
                          tick={{ fill: axisTickColor, fontSize: 10, fontWeight: 600 }}
                        />
                        <YAxis width={36} tick={{ fill: mutedAxisColor, fontSize: 10 }} />
                        <ReferenceLine y={0} stroke={mutedAxisColor} strokeDasharray="4 4" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                            borderColor: darkMode ? '#333333' : '#E4DCCF',
                            borderRadius: '0.5rem',
                            fontSize: '12px',
                          }}
                        />
                        {paperFilteredAttempts.map((att, idx) => {
                          if (hiddenAttemptIds.has(att.attemptId)) return null;
                          const color = palette[idx % palette.length];
                          const seriesName = isMr
                            ? `${t.attemptPrefix} ${TO_DEVANAGARI_DIGITS(idx + 1)} (${att.finalScore.toFixed(2)})`
                            : `${t.attemptPrefix} ${idx + 1} (${att.finalScore.toFixed(2)})`;
                          return (
                            <Line
                              key={att.attemptId}
                              type="monotone"
                              dataKey={`attempt_${idx}`}
                              name={seriesName}
                              stroke={color}
                              strokeWidth={2.5}
                              dot={{ r: 4, fill: color, strokeWidth: 1.5 }}
                              activeDot={{ r: 6 }}
                              isAnimationActive={false}
                            />
                          );
                        })}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {paperInsights && (
                    <div data-testid="charts-insight-strip" className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3.5 dark:border-[#333333] dark:bg-[#161616]/80">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                          <Award className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                          <span>{t.bestProgression}</span>
                        </div>
                        <div className="font-mono-tabular mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                          {paperFilteredAttempts.length > 1
                            ? `${paperInsights.first.finalScore.toFixed(2)} → ${paperInsights.latest.finalScore.toFixed(2)} (${paperInsights.delta >= 0 ? '+' : ''}${paperInsights.delta.toFixed(2)})`
                            : `${t.totalScore}: ${paperInsights.best.finalScore.toFixed(2)} / ${paperInsights.best.maxScore}`}
                        </div>
                      </div>
                      {paperInsights.strongest && (
                        <div className="rounded-xl border border-[#1F6F50]/35 bg-[#1F6F50]/8 p-3.5 dark:border-[#346751]/50 dark:bg-[#346751]/20">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>{t.strongestSubject}</span>
                          </div>
                          <div className="mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                            {getLocalizedSubjectName(paperInsights.strongest.subject, language)} (
                            {paperInsights.strongest.marksObtained.toFixed(2)})
                          </div>
                        </div>
                      )}
                      {paperInsights.weakest && (
                        <div className="rounded-xl border border-[#EA5455]/35 bg-[#EA5455]/8 p-3.5 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#C84B31]">
                            <AlertCircle className="h-4 w-4" />
                            <span>{t.weakestSubject}</span>
                          </div>
                          <div className="mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                            {getLocalizedSubjectName(paperInsights.weakest.subject, language)} (
                            {paperInsights.weakest.marksObtained.toFixed(2)})
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
