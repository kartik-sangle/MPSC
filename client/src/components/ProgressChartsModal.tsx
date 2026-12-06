import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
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
  onClose: () => void;
}

const ATTEMPT_COLORS_LIGHT = [
  '#EA5455', // Attempt 1: Crimson Red
  '#002B5B', // Attempt 2: Navy Ink
  '#2E8B57', // Attempt 3: Forest Green
  '#D97706', // Attempt 4: Amber
  '#7C3AED', // Attempt 5: Violet
  '#0D9488', // Attempt 6: Teal
];

const ATTEMPT_COLORS_DARK = [
  '#EA5455', // Attempt 1: Crimson Red
  '#ECDBBA', // Attempt 2: Warm Parchment Ink (high contrast on dark)
  '#34D399', // Attempt 3: Emerald
  '#FBBF24', // Attempt 4: Amber
  '#A78BFA', // Attempt 5: Violet
  '#2DD4BF', // Attempt 6: Teal
];

export function ProgressChartsModal({
  open,
  tracks,
  initialTrackId,
  onClose,
}: ProgressChartsModalProps) {
  const { language, darkMode } = useTheme();
  const t = I18N[language].progress;
  const isMr = language === 'mr';

  const [attempts, setAttempts] = useState<AttemptHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<ExamTrackId>(initialTrackId);
  const [selectedTestNumber, setSelectedTestNumber] = useState<number>(1);
  const [hiddenAttemptIds, setHiddenAttemptIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setHiddenAttemptIds(new Set());
    api
      .getAttempts()
      .then((res) => {
        setAttempts(res.attempts);
        if (res.attempts.length > 0) {
          const hasInitial = res.attempts.some((a) => a.trackId === initialTrackId);
          if (hasInitial) {
            setSelectedTrackId(initialTrackId);
            const firstTest = res.attempts.find((a) => a.trackId === initialTrackId)!.testNumber;
            setSelectedTestNumber(firstTest);
          } else {
            const latest = res.attempts[res.attempts.length - 1];
            setSelectedTrackId(latest.trackId);
            setSelectedTestNumber(latest.testNumber);
          }
        } else {
          setSelectedTrackId(initialTrackId);
          setSelectedTestNumber(1);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open, initialTrackId]);

  const filteredAttempts = useMemo(
    () =>
      attempts
        .filter((a) => a.trackId === selectedTrackId && a.testNumber === selectedTestNumber)
        .sort((a, b) => a.attemptId - b.attemptId),
    [attempts, selectedTrackId, selectedTestNumber]
  );

  // Build Recharts dataset: one row per subject across all attempts of this paper
  const { chartData, subjects } = useMemo(() => {
    if (filteredAttempts.length === 0) {
      return { chartData: [], subjects: [] as string[] };
    }

    const orderedSubjects: string[] = [];
    for (const att of filteredAttempts) {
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
      filteredAttempts.forEach((att, idx) => {
        const found = att.subjectBreakdown?.find((s) => s.subject === subj);
        entry[`attempt_${idx}`] = found ? found.marksObtained : 0;
      });
      return entry;
    });

    return { chartData: rows, subjects: orderedSubjects };
  }, [filteredAttempts, language]);

  const insights = useMemo(() => {
    if (filteredAttempts.length === 0) return null;

    const first = filteredAttempts[0];
    const latest = filteredAttempts[filteredAttempts.length - 1];
    const best = filteredAttempts.reduce(
      (acc, cur) => (cur.finalScore > acc.finalScore ? cur : acc),
      filteredAttempts[0]
    );
    const delta = Number((latest.finalScore - first.finalScore).toFixed(2));

    const latestSubjects = [...(latest.subjectBreakdown || [])];
    latestSubjects.sort((a, b) => b.marksObtained - a.marksObtained);
    const strongest = latestSubjects[0] ?? null;
    const weakest = latestSubjects[latestSubjects.length - 1] ?? null;

    return {
      first,
      latest,
      best,
      delta,
      strongest,
      weakest,
    };
  }, [filteredAttempts]);

  if (!open) return null;

  const palette = darkMode ? ATTEMPT_COLORS_DARK : ATTEMPT_COLORS_LIGHT;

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
      if (next.has(attemptId)) {
        next.delete(attemptId);
      } else {
        next.add(attemptId);
      }
      return next;
    });
  };

  return (
    <div
      data-testid="progress-charts-modal"
      className="fixed inset-x-0 top-0 bottom-16 z-50 flex items-center justify-center bg-[#002B5B]/45 p-2.5 backdrop-blur-sm dark:bg-black/75 sm:inset-0 sm:p-4"
    >
      <div className="safe-bottom flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E4DCCF] bg-[#FFFFFF] dark:border-[#333333] dark:bg-[#222222] sm:max-h-[92vh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCF] px-4 py-3.5 dark:border-[#333333] sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#001A38] bg-[#002B5B] text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA] sm:h-10 sm:w-10">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2
                className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                {t.title}
              </h2>
              <p
                className={`text-xs text-[#57534E] dark:text-[#A89F91] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.subtitle}
              </p>
            </div>
          </div>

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

        {/* Selectors Strip */}
        <div className="grid gap-3 border-b border-[#E4DCCF] bg-[#F9F5EB] px-4 py-3 dark:border-[#333333] dark:bg-[#161616] sm:grid-cols-12 sm:px-6">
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
              className={`mt-1 w-full rounded-lg border border-[#E4DCCF] bg-white px-3 py-2 text-xs font-semibold text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:focus:border-[#C84B31] ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {tracks.map((tr) => {
                const count = attempts.filter((a) => a.trackId === tr.id).length;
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
              className={`mt-1 w-full rounded-lg border border-[#E4DCCF] bg-white px-3 py-2 text-xs font-semibold text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:focus:border-[#C84B31] ${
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

        {/* Chart & Insight Content */}
        <div className="overflow-y-auto p-4 sm:p-6">
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-[#57534E] dark:text-[#A89F91]">
              <span className={isMr ? 'font-marathi' : ''}>{t.loading}</span>
            </div>
          ) : filteredAttempts.length === 0 ? (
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
                {t.noAttemptsTitle}
              </div>
              <p
                className={`mt-1 max-w-md text-xs text-[#57534E] dark:text-[#A89F91] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.noAttemptsDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Interactive Attempt Toggle Legend */}
              <div className="space-y-2">
                <div
                  className={`text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.toggleHint}
                </div>
                <div className="flex flex-wrap gap-2">
                  {filteredAttempts.map((att, idx) => {
                    const color = palette[idx % palette.length];
                    const hidden = hiddenAttemptIds.has(att.attemptId);
                    const label = isMr
                      ? `${t.attemptPrefix} ${TO_DEVANAGARI_DIGITS(idx + 1)}: ${att.finalScore.toFixed(2)}`
                      : `${t.attemptPrefix} ${idx + 1}: ${att.finalScore.toFixed(2)}`;

                    return (
                      <button
                        key={att.attemptId}
                        type="button"
                        data-testid={`attempt-legend-${idx + 1}`}
                        onClick={() => toggleAttemptVisibility(att.attemptId)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          hidden
                            ? 'border-[#E4DCCF] bg-[#F9F5EB]/50 text-[#57534E] opacity-55 dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]'
                            : 'border-[#E4DCCF] bg-white text-[#002B5B] shadow-2xs dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className={`font-mono-tabular ${isMr ? 'font-marathi' : ''}`}>
                          {label} {att.passed ? '✓' : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredAttempts.length === 1 && (
                <div
                  className={`rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-3 py-2 text-xs text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.singleAttemptNote}
                </div>
              )}

              {/* Recharts Multi-Line Subject Comparison Chart */}
              <div
                data-testid="subject-comparison-chart"
                className="h-72 w-full rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/45 p-2 dark:border-[#333333] dark:bg-[#161616]/60 sm:h-80 sm:p-4"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 12, right: 18, left: -6, bottom: subjects.length > 4 ? 22 : 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={darkMode ? '#333333' : '#E4DCCF'}
                    />
                    <XAxis
                      dataKey="subject"
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={64}
                      tick={{
                        fill: darkMode ? '#ECDBBA' : '#002B5B',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    />
                    <YAxis
                      tick={{
                        fill: darkMode ? '#A89F91' : '#57534E',
                        fontSize: 11,
                      }}
                      label={{
                        value: t.yAxisLabel,
                        angle: -90,
                        position: 'insideLeft',
                        offset: 14,
                        style: {
                          fill: darkMode ? '#A89F91' : '#57534E',
                          fontSize: 11,
                          fontWeight: 600,
                        },
                      }}
                    />
                    <ReferenceLine
                      y={0}
                      stroke={darkMode ? '#57534E' : '#A89F91'}
                      strokeDasharray="4 4"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: darkMode ? '#222222' : '#FFFFFF',
                        borderColor: darkMode ? '#333333' : '#E4DCCF',
                        borderRadius: '0.5rem',
                        fontSize: '12px',
                        color: darkMode ? '#ECDBBA' : '#002B5B',
                      }}
                    />
                    {filteredAttempts.map((att, idx) => {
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
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Attempt Insight Strip */}
              {insights && (
                <div
                  data-testid="charts-insight-strip"
                  className="grid gap-3 sm:grid-cols-3"
                >
                  <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3.5 dark:border-[#333333] dark:bg-[#161616]/80">
                    <div
                      className={`flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      <Award className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                      <span>{t.bestProgression}</span>
                    </div>
                    <div className="font-mono-tabular mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {filteredAttempts.length > 1 ? (
                        <>
                          {t.attemptPrefix} 1 ({insights.first.finalScore.toFixed(2)}) →{' '}
                          {t.attemptPrefix} {filteredAttempts.length} (
                          {insights.latest.finalScore.toFixed(2)})
                          <span
                            className={`ml-1.5 text-xs ${
                              insights.delta >= 0
                                ? 'text-[#1F6F50] dark:text-[#6EE7B7]'
                                : 'text-[#EA5455] dark:text-[#C84B31]'
                            }`}
                          >
                            ({insights.delta >= 0 ? `+${insights.delta.toFixed(2)}` : insights.delta.toFixed(2)})
                          </span>
                        </>
                      ) : (
                        <>
                          {t.totalScore}: {insights.best.finalScore.toFixed(2)} /{' '}
                          {insights.best.maxScore}
                        </>
                      )}
                    </div>
                  </div>

                  {insights.strongest && (
                    <div className="rounded-xl border border-[#1F6F50]/35 bg-[#1F6F50]/8 p-3.5 dark:border-[#346751]/50 dark:bg-[#346751]/20">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-bold text-[#1F6F50] dark:text-[#6EE7B7] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>{t.strongestSubject}</span>
                      </div>
                      <div
                        className={`mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {getLocalizedSubjectName(insights.strongest.subject, language)} (
                        <span className="font-mono-tabular">
                          {insights.strongest.marksObtained.toFixed(2)}
                        </span>
                        )
                      </div>
                    </div>
                  )}

                  {insights.weakest && (
                    <div className="rounded-xl border border-[#EA5455]/35 bg-[#EA5455]/8 p-3.5 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#C84B31] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <AlertCircle className="h-4 w-4" />
                        <span>{t.weakestSubject}</span>
                      </div>
                      <div
                        className={`mt-1.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {getLocalizedSubjectName(insights.weakest.subject, language)} (
                        <span className="font-mono-tabular">
                          {insights.weakest.marksObtained.toFixed(2)}
                        </span>
                        )
                      </div>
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
