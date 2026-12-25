import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock3,
  Flag,
  Languages,
  MinusCircle,
  RotateCcw,
  Sparkles,
  Target,
  TrendingDown,
  XCircle,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getLocalizedDifficultyLabel,
  getLocalizedSubjectName,
  getLocalizedTopicLabel,
  I18N,
  TO_DEVANAGARI_DIGITS,
} from '../i18n/translations';
import { ReportQuestionModal } from './ReportQuestionModal';
import type { AttemptResult, ReviewQuestion } from '../types';

interface ResultScreenProps {
  result: AttemptResult;
  onBackToDashboard: () => void;
  onRetryWrongQuestions?: (wrongQuestions: ReviewQuestion[]) => void;
  retryingWrong?: boolean;
}

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'unattempted';
const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function ResultScreen({
  result,
  onBackToDashboard,
  onRetryWrongQuestions,
  retryingWrong = false,
}: ResultScreenProps) {
  const { language, toggleLanguage } = useTheme();
  const t = I18N[language].result;
  const langToggle = I18N[language].brand.langToggleLabel;
  const isMr = language === 'mr';

  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [reportingQuestion, setReportingQuestion] = useState<ReviewQuestion | null>(null);

  const { score } = result;
  const wrongQuestions = useMemo(
    () => result.questions.filter((q) => q.status === 'incorrect'),
    [result.questions]
  );
  const secsPerQuestion = useMemo(() => {
    if (!score.totalQuestions) return 0;
    return Math.round((result.timeTakenSeconds / score.totalQuestions) * 10) / 10;
  }, [result.timeTakenSeconds, score.totalQuestions]);

  const filteredQuestions = useMemo(() => {
    if (filter === 'all') return result.questions;
    return result.questions.filter((q) => q.status === filter);
  }, [result.questions, filter]);

  const formatTimeTaken = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}m ${rem}s`;
  };

  return (
    <main className="pb-mobile-safe mx-auto w-full max-w-7xl space-y-6 overflow-x-clip px-4 py-6 sm:px-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToDashboard}
          data-testid="back-to-dashboard-btn"
          className={`threeui-tideform-btn inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold ${
            isMr ? 'font-marathi leading-none' : ''
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backDashboard}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {(result.testType === 'lokseva_practice' || result.sourceCredit) && (
            <span
              data-testid="result-lokseva-credit"
              className="rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-3 py-1.5 text-xs font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]"
            >
              {result.sourceCredit || 'Source: Lokseva Academy, Pune'}
            </span>
          )}
          <button
            type="button"
            onClick={toggleLanguage}
            data-testid="result-bilingual-toggle"
            className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
            <span className="font-marathi leading-none">{langToggle}</span>
          </button>
        </div>
      </div>

      {/* Unlock Celebration Banner */}
      {(result.unlockedNextTest || result.unlockedMainsHub) && (
        <div
          data-testid="unlock-celebration-banner"
          className="flex items-center gap-4 rounded-xl border border-[#1F6F50] bg-[#1F6F50] p-5 text-[#F9F5EB] dark:border-[#346751] dark:bg-[#346751] dark:text-[#ECDBBA]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-white/15">
            <Sparkles className="h-6 w-6 text-[#F9F5EB]" />
          </div>
          <div className="space-y-1">
            {result.unlockedNextTest && (
              <div className={`text-lg font-bold ${isMr ? 'font-marathi' : 'font-display'}`}>
                {isMr
                  ? `सराव चाचणी ${TO_DEVANAGARI_DIGITS(result.unlockedNextTest)} अनलॉक झाली!`
                  : `Mock Test ${result.unlockedNextTest} Unlocked!`}
              </div>
            )}
            {result.unlockedMainsHub && (
              <div
                data-testid="unlocked-mains-hub-banner"
                className={`text-sm font-bold ${isMr ? 'font-marathi' : ''}`}
              >
                {isMr ? 'मुख्य परीक्षा हब अनलॉक: ' : 'Mains Hub Unlocked: '}
                {isMr ? result.unlockedMainsHub.marathiTitle : result.unlockedMainsHub.title}!
              </div>
            )}
            <p className="font-mono-tabular text-xs opacity-90">
              Mock Test {result.testNumber}: {score.scorePercentage}% (≥{' '}
              {score.passingPercentage}%)
            </p>
          </div>
        </div>
      )}

      {/* Scorecard */}
      <section className="paper-card rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DCCF] pb-5 dark:border-[#333333]">
          <div>
            <div className={`text-xs font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#C84B31] ${isMr ? 'font-marathi' : 'font-mono-tabular'}`}>
              {t.scorecardEyebrow}
            </div>
            <h1 className="font-display mt-1 text-2xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {result.testType === 'lokseva_practice'
                ? isMr
                  ? 'लोकसेवा सराव पेपर — Comprehensive Test - 1 (सामान्य क्षमता चाचणी)'
                  : 'Lokseva Practice Paper — Comprehensive Test - 1'
                : result.testNumber >= 1
                  ? `${result.trackTitle} — ${
                      isMr
                        ? `सराव चाचणी ${TO_DEVANAGARI_DIGITS(result.testNumber)}`
                        : `Mock Test ${result.testNumber}`
                    }`
                  : `${
                      score.subjectBreakdown?.[0]?.subject
                        ? `${score.subjectBreakdown[0].subject} — `
                        : `${result.trackTitle} — `
                    }${isMr ? 'विषयनिहाय सराव चाचणी' : 'Subject-wise Practice Test'}`}
            </h1>
            <p className="font-mono-tabular mt-1 text-xs text-[#57534E] dark:text-[#A89F91]">
              +{score.marksPerCorrect.toFixed(2)} Correct | -
              {score.negativeMarksPerIncorrect.toFixed(2)} Incorrect |{' '}
              {formatTimeTaken(result.timeTakenSeconds)}
            </p>
          </div>

          <div
            data-testid="result-pass-status"
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-bold ${
              score.passed
                ? 'border-[#1F6F50]/40 bg-[#1F6F50]/10 text-[#1F6F50] dark:border-[#346751]/60 dark:bg-[#346751]/25 dark:text-[#6EE7B7]'
                : 'border-[#EA5455]/45 bg-[#EA5455]/10 text-[#EA5455] dark:border-[#C84B31]/55 dark:bg-[#C84B31]/20 dark:text-[#C84B31]'
            }`}
          >
            <Award className="h-5 w-5" />
            <span className={isMr ? 'font-marathi' : 'font-mono-tabular'}>
              {score.passed
                ? t.passed(score.scorePercentage)
                : t.needsImprovement(score.scorePercentage, score.passingPercentage)}
            </span>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-8">
          <div className="col-span-2 rounded-xl border border-[#001A38] bg-[#002B5B] p-4 text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA] sm:col-span-2 lg:col-span-1">
            <div className={`text-xs font-medium opacity-85 ${isMr ? 'font-marathi' : ''}`}>
              {t.finalScore}
            </div>
            <div data-testid="result-final-score" className="font-mono-tabular mt-1 text-2xl font-bold">
              {score.finalScore.toFixed(2)}
            </div>
            <div className={`text-[11px] opacity-80 ${isMr ? 'font-marathi' : 'font-mono-tabular'}`}>
              {t.outOf(score.maxScore.toFixed(2))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 dark:border-[#333333] dark:bg-[#161616]/70">
            <div className={`flex items-center gap-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              <Target className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
              <span>{t.accuracy}</span>
            </div>
            <div data-testid="result-accuracy" className="font-mono-tabular mt-1 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {score.accuracyPercentage}%
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 dark:border-[#333333] dark:bg-[#161616]/70">
            <div className={`flex items-center gap-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              <Clock3 className="h-3.5 w-3.5 text-[#002B5B] dark:text-[#ECDBBA]" />
              <span>{isMr ? 'वेग / प्रश्न' : 'Time / Q'}</span>
            </div>
            <div data-testid="result-time-per-question" className="font-mono-tabular mt-1 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {isMr ? `${TO_DEVANAGARI_DIGITS(secsPerQuestion.toFixed(1))}s` : `${secsPerQuestion.toFixed(1)}s`}
            </div>
          </div>

          <div className="rounded-xl border border-[#1F6F50]/30 bg-[#1F6F50]/8 p-4 dark:border-[#346751]/50 dark:bg-[#346751]/20">
            <div className={`text-xs font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
              {t.correct}
            </div>
            <div data-testid="result-correct" className="font-mono-tabular mt-1 text-xl font-bold text-[#1F6F50] dark:text-[#ECDBBA]">
              {score.totalCorrect}
            </div>
          </div>

          <div className="rounded-xl border border-[#EA5455]/35 bg-[#EA5455]/8 p-4 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15">
            <div className={`text-xs font-semibold text-[#EA5455] dark:text-[#C84B31] ${isMr ? 'font-marathi' : ''}`}>
              {t.incorrect}
            </div>
            <div data-testid="result-incorrect" className="font-mono-tabular mt-1 text-xl font-bold text-[#EA5455] dark:text-[#ECDBBA]">
              {score.totalIncorrect}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 dark:border-[#333333] dark:bg-[#161616]/70">
            <div className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {t.unattempted}
            </div>
            <div data-testid="result-unattempted" className="font-mono-tabular mt-1 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {score.totalUnattempted}
            </div>
          </div>

          <div className="rounded-xl border border-[#1F6F50]/30 bg-[#1F6F50]/8 p-4 dark:border-[#346751]/50 dark:bg-[#346751]/20">
            <div className={`text-xs font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
              {t.positive}
            </div>
            <div data-testid="result-positive-marks" className="font-mono-tabular mt-1 text-xl font-bold text-[#1F6F50] dark:text-[#ECDBBA]">
              +{score.positiveMarks.toFixed(2)}
            </div>
          </div>

          <div className="rounded-xl border border-[#EA5455]/35 bg-[#EA5455]/8 p-4 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15">
            <div className={`text-xs font-semibold text-[#EA5455] dark:text-[#C84B31] ${isMr ? 'font-marathi' : ''}`}>
              {t.negativeLost}
            </div>
            <div data-testid="result-negative-marks" className="font-mono-tabular mt-1 text-xl font-bold text-[#EA5455] dark:text-[#ECDBBA]">
              -{score.negativeMarks.toFixed(2)}
            </div>
          </div>
        </div>

        {wrongQuestions.length > 0 && onRetryWrongQuestions && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EA5455]/35 bg-[#EA5455]/8 px-4 py-3 dark:border-[#C84B31]/40 dark:bg-[#C84B31]/15">
            <div className={`text-xs font-medium text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi text-sm' : ''}`}>
              {isMr
                ? `तुम्ही ${TO_DEVANAGARI_DIGITS(wrongQuestions.length)} प्रश्न चुकीचे सोडवले आहेत. अचूकता वाढवण्यासाठी फक्त तेच प्रश्न पुन्हा सोडवा.`
                : `You missed ${wrongQuestions.length} question${wrongQuestions.length > 1 ? 's' : ''}. Drill only your wrong questions in a focused retry round.`}
            </div>
            <button
              type="button"
              data-testid="retry-wrong-questions-btn"
              disabled={retryingWrong}
              onClick={() => onRetryWrongQuestions(wrongQuestions)}
              className={`threeui-keycap-primary inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-60 ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              <RotateCcw className={`h-3.5 w-3.5 ${retryingWrong ? 'animate-spin' : ''}`} />
              <span>
                {retryingWrong
                  ? isMr
                    ? 'चाचणी तयार होत आहे...'
                    : 'Preparing Retry...'
                  : isMr
                  ? `चुकीचे प्रश्न पुन्हा सोडवा (${TO_DEVANAGARI_DIGITS(wrongQuestions.length)})`
                  : `Retry Wrong Questions (${wrongQuestions.length})`}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Subject-wise Performance Bar Chart */}
      <section className="paper-card rounded-xl p-6">
        <h2 className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
          {t.subjectBreakdownTitle}
        </h2>
        <p className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
          {t.subjectBreakdownDesc}
        </p>

        <div className="mt-5 space-y-4">
          {score.subjectBreakdown.map((item) => {
            const barColor =
              item.accuracyPercentage >= 70
                ? 'bg-[#1F6F50] dark:bg-[#346751]'
                : item.accuracyPercentage >= 45
                ? 'bg-[#002B5B] dark:bg-[#ECDBBA]'
                : 'bg-[#EA5455] dark:bg-[#C84B31]';

            return (
              <div key={item.subject} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {item.subject}
                    </span>
                    <span className="font-mono-tabular text-[#57534E] dark:text-[#A89F91]">
                      ({item.correct}C / {item.incorrect}W / {item.unattempted}U of {item.total})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tabular text-[#57534E] dark:text-[#A89F91]">
                      {item.marksObtained.toFixed(2)} / {item.maxMarks.toFixed(2)}
                    </span>
                    <span className="font-mono-tabular w-14 text-right font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {item.accuracyPercentage}%
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE9DB] dark:bg-[#1B1B1B]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${Math.max(4, item.accuracyPercentage)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weak Topics Focus Section */}
      {score.weakTopics && score.weakTopics.length > 0 && (
        <section
          data-testid="weak-topics-card"
          className="paper-card rounded-xl border-[#EA5455]/35 p-5 sm:p-6"
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EA5455]/12 text-[#EA5455] dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
              <TrendingDown className="h-4 w-4" />
            </span>
            <div>
              <h2 className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${isMr ? 'font-marathi' : 'font-display'}`}>
                {isMr ? 'सुधारणेची गरज असलेले घटक (Weak Topics)' : 'Weak Topics to Focus On'}
              </h2>
              <p className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                {isMr
                  ? 'ज्या घटकांमध्ये अचूकता ६०% पेक्षा कमी किंवा नकारात्मक गुण गेले आहेत:'
                  : 'Topics with wrong answers or < 60% accuracy in this attempt:'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {score.weakTopics.map((wt) => (
              <div
                key={`${wt.subject}::${wt.topic}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#EA5455]/30 bg-[#EA5455]/6 px-3.5 py-2.5 text-xs dark:border-[#C84B31]/35 dark:bg-[#C84B31]/12"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                    {wt.topic}
                  </div>
                  <div className="truncate text-[11px] text-[#57534E] dark:text-[#A89F91]">
                    {wt.subject} • {wt.incorrect} wrong / {wt.total} Qs
                  </div>
                </div>
                <span className="font-mono-tabular shrink-0 rounded bg-white px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:bg-[#161616] dark:text-[#FDBA74]">
                  {wt.accuracyPercentage}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Topic-wise Breakdown (Granular) */}
      {score.topicBreakdown && score.topicBreakdown.length > 0 && (
        <section
          data-testid="topic-breakdown-card"
          className="paper-card rounded-xl p-5 sm:p-6"
        >
          <h2 className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${isMr ? 'font-marathi' : 'font-display'}`}>
            {isMr ? 'घटकनिहाय कामगिरी (Topic-wise Breakdown)' : 'Topic-wise Performance Breakdown'}
          </h2>
          <p className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
            {isMr
              ? 'प्रत्येक घटकातील अचूकता आणि बरोबर / चूक प्रश्नांचे वर्गीकरण'
              : 'Accuracy percentage and question split across every tested topic'}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {score.topicBreakdown.map((tb) => {
              const barColor =
                tb.accuracyPercentage >= 70
                  ? 'bg-[#1F6F50] dark:bg-[#346751]'
                  : tb.accuracyPercentage >= 45
                  ? 'bg-[#002B5B] dark:bg-[#ECDBBA]'
                  : 'bg-[#EA5455] dark:bg-[#C84B31]';
              return (
                <div
                  key={`${tb.subject}::${tb.topic}`}
                  className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/60 p-3 dark:border-[#333333] dark:bg-[#161616]/60"
                >
                  <div className="flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                        {tb.topic}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-[#57534E] dark:text-[#A89F91]">
                        {tb.correct}C / {tb.incorrect}W / {tb.unattempted}U •{' '}
                        {(
                          tb.correct * score.marksPerCorrect -
                          tb.incorrect * score.negativeMarksPerIncorrect
                        ).toFixed(2)}{' '}
                        marks
                      </div>
                    </div>
                    <span className="font-mono-tabular shrink-0 font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {tb.accuracyPercentage}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFE9DB] dark:bg-[#1B1B1B]">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${Math.max(4, tb.accuracyPercentage)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filterable Answer Key & Detailed Explanations */}
      <section className="paper-card rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCF] pb-4 dark:border-[#333333]">
          <div>
            <h2 className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
              {t.answerKeyTitle}
            </h2>
            <p className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {t.answerKeyDesc}
            </p>
          </div>

          <div className="threeui-rocker flex flex-wrap gap-1 rounded-lg p-1">
            {(
              [
                ['all', t.filterAll(result.questions.length)],
                ['incorrect', t.filterIncorrect(score.totalIncorrect)],
                ['correct', t.filterCorrect(score.totalCorrect)],
                ['unattempted', t.filterUnattempted(score.totalUnattempted)],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                data-testid={`filter-${key}`}
                onClick={() => setFilter(key)}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  isMr ? 'font-marathi' : ''
                } ${
                  filter === key
                    ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-5">
          {filteredQuestions.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#57534E] dark:text-[#A89F91]">
              No questions match this filter.
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <article
                key={q.id}
                data-testid={`review-q-${q.questionNumber}`}
                className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/55 p-5 dark:border-[#333333] dark:bg-[#161616]/55"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tabular rounded border border-[#001A38] bg-[#002B5B] px-2.5 py-0.5 text-xs font-bold text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
                      {isMr
                        ? `प्र. ${TO_DEVANAGARI_DIGITS(q.questionNumber)}`
                        : `Q.${q.questionNumber}`}
                    </span>
                    <span className={`rounded border border-[#E4DCCF] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                      {getLocalizedSubjectName(q.subject, language)}
                    </span>
                    <span className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                      {getLocalizedTopicLabel(q.topic, language)}
                    </span>
                    {q.verificationStatus === 'needs_verification' && (
                      <span className="rounded border border-[#D97706]/45 bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E] dark:border-[#D97706]/50 dark:bg-[#78350F]/35 dark:text-[#FDE68A]">
                        {isMr ? 'पडताळणी आवश्यक' : 'Needs Verification'}
                      </span>
                    )}
                    {(q.sourceFile || q.source) && (
                      <span className="max-w-full break-words rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[10px] text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]">
                        {q.sourceFile ? `${q.sourceFile}${q.sourcePage ? ` (${q.sourcePage})` : ''}` : q.source}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.status === 'correct' && (
                      <span className="font-mono-tabular inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-0.5 text-xs font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.correct} (+{score.marksPerCorrect.toFixed(2)})
                      </span>
                    )}
                    {q.status === 'incorrect' && (
                      <span className="font-mono-tabular inline-flex items-center gap-1 rounded border border-[#EA5455]/40 bg-[#EA5455]/10 px-2.5 py-0.5 text-xs font-bold text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20 dark:text-[#C84B31]">
                        <XCircle className="h-3.5 w-3.5" />
                        {t.incorrect} (-{score.negativeMarksPerIncorrect.toFixed(2)})
                      </span>
                    )}
                    {q.status === 'unattempted' && (
                      <span className="font-mono-tabular inline-flex items-center gap-1 rounded border border-[#E4DCCF] bg-white px-2.5 py-0.5 text-xs font-bold text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]">
                        <MinusCircle className="h-3.5 w-3.5" />
                        {t.unattempted} (0.00)
                      </span>
                    )}
                    <button
                      type="button"
                      data-testid={`report-review-q-${q.questionNumber}`}
                      onClick={() => setReportingQuestion(q)}
                      className="threeui-tideform-btn inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold text-[#57534E] hover:text-[#EA5455] dark:text-[#A89F91]"
                    >
                      <Flag className="h-3 w-3" />
                      <span>{isMr ? 'चुकीचा प्रश्न नोंदवा' : 'Report'}</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`mt-3 whitespace-pre-line text-sm font-semibold leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {q.question[language]}
                </div>

                {q.figureUrl && (
                  <div className="mt-3 rounded-lg border border-[#E4DCCF] bg-white p-2 dark:border-[#333333] dark:bg-[#1E1E1E]">
                    <img
                      src={q.figureUrl}
                      alt={`Figure for Q.${q.questionNumber}`}
                      className="mx-auto max-h-56 w-auto object-contain"
                    />
                  </div>
                )}

                {q.verificationStatus === 'needs_verification' && (
                  <div
                    data-testid={`review-needs-verification-note-${q.questionNumber}`}
                    className={`mt-3 rounded-lg border border-[#D97706]/50 bg-[#FEF3C7]/70 px-3 py-2 text-xs font-semibold text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#78350F]/30 dark:text-[#FDE68A] ${
                      isMr ? 'font-marathi' : ''
                    }`}
                  >
                    {isMr
                      ? 'पडताळणी प्रलंबित (Tentative Reference Key): स्वतंत्र AI व अभ्यासक्रम पडताळणीत मतभेद आढळल्याने हे उत्तर अंतिम मानले गेलेले नाही — कृपया पुनरावलोकन फाइल तपासा.'
                      : 'Needs Verification (Tentative Reference Key): Independent blind verification or syllabus matching flagged a discrepancy, so this answer is not shown as final settled truth.'}
                  </div>
                )}

                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options[language].map((opt, idx) => {
                    const isVerifiedFinal = q.verificationStatus !== 'needs_verification';
                    const isCorrect = isVerifiedFinal && idx === q.correctOptionIndex;
                    const isTentative = !isVerifiedFinal && idx === q.correctOptionIndex;
                    const isUserPick = idx === q.selectedOptionIndex;

                    let cardStyle =
                      'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]';
                    if (isCorrect) {
                      cardStyle =
                        'border-[#1F6F50] bg-[#1F6F50]/10 text-[#002B5B] dark:border-[#346751] dark:bg-[#346751]/25 dark:text-[#ECDBBA]';
                    } else if (isTentative) {
                      cardStyle =
                        'border-[#D97706] bg-[#FEF3C7]/50 text-[#002B5B] dark:border-[#F59E0B]/60 dark:bg-[#78350F]/25 dark:text-[#ECDBBA]';
                    } else if (isUserPick && !isCorrect) {
                      cardStyle =
                        'border-[#EA5455] bg-[#EA5455]/10 text-[#002B5B] dark:border-[#C84B31] dark:bg-[#C84B31]/20 dark:text-[#ECDBBA]';
                    }

                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs ${cardStyle}`}
                      >
                        <span className="font-mono-tabular font-bold">{OPTION_LABELS[idx]}.</span>
                        <span className={`flex-1 ${isMr ? 'font-marathi text-sm' : ''}`}>
                          {opt}
                        </span>
                        {isCorrect && (
                          <span className="shrink-0 font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
                            {t.keyLabel}
                          </span>
                        )}
                        {isTentative && (
                          <span className="shrink-0 font-bold text-[#B45309] dark:text-[#FBBF24]">
                            {isMr ? 'तात्पुरते' : 'Tentative'}
                          </span>
                        )}
                        {isUserPick && !isCorrect && (
                          <span className="shrink-0 font-bold text-[#EA5455] dark:text-[#C84B31]">
                            {t.yoursLabel}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div
                  data-testid={`review-explanation-${q.questionNumber}`}
                  className={`mt-4 rounded-lg border border-[#E4DCCF] bg-white p-3.5 text-xs leading-relaxed text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi text-sm' : ''
                  }`}
                >
                  <span className="font-bold text-[#EA5455] dark:text-[#C84B31]">
                    {t.explanationLabel}
                  </span>
                  {q.explanation[language]}
                  {(q.source || q.difficulty) && (
                    <div className="mt-2 flex flex-wrap gap-2 border-t border-[#E4DCCF]/70 pt-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:text-[#A89F91]">
                      {q.difficulty && (
                        <span>
                          {isMr
                            ? `काठिण्य: ${getLocalizedDifficultyLabel(q.difficulty, 'mr')}`
                            : `Difficulty: ${getLocalizedDifficultyLabel(q.difficulty, 'en')}`}
                        </span>
                      )}
                      {q.source && <span>{isMr ? `स्रोत: ${q.source}` : `Source: ${q.source}`}</span>}
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <ReportQuestionModal
        open={Boolean(reportingQuestion)}
        onClose={() => setReportingQuestion(null)}
        question={reportingQuestion}
        mockTestId={result.testId}
        attemptId={result.attemptId}
        trackId={result.trackId}
      />
    </main>
  );
}
