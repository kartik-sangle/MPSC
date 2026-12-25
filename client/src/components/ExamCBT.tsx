import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Grid,
  Languages,
  Send,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getLocalizedQuestionTypeLabel,
  getLocalizedSubjectName,
  getLocalizedTopicLabel,
  I18N,
  TO_DEVANAGARI_DIGITS,
} from '../i18n/translations';
import { ReportQuestionModal } from './ReportQuestionModal';
import type { ActiveTestSession, LoksevaDisplayLanguageMode } from '../types';

interface ExamCBTProps {
  session: ActiveTestSession;
  onSubmitExam: (
    answers: Record<string, number | null>,
    timeTakenSeconds: number,
    questionTimings: Record<string, number>
  ) => Promise<void>;
  onExitWithoutSubmit: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export function ExamCBT({ session, onSubmitExam, onExitWithoutSubmit }: ExamCBTProps) {
  const { language, toggleLanguage } = useTheme();
  const t = I18N[language].cbt;
  const langToggle = I18N[language].brand.langToggleLabel;
  const isMr = language === 'mr';
  const isLokseva = session.testType === 'lokseva_practice';
  const [loksevaLangMode, setLoksevaLangMode] = useState<LoksevaDisplayLanguageMode>(
    session.displayLanguageMode ?? (isLokseva ? 'bilingual' : language)
  );
  const contentLangMode: LoksevaDisplayLanguageMode = isLokseva ? loksevaLangMode : language;

  const totalSeconds = session.durationMinutes * 60;
  const storageKey = `mpsc_cbt_draft_${session.testId}`;

  const [draftState] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    if (
      draftState &&
      typeof draftState.currentIndex === 'number' &&
      draftState.currentIndex >= 0 &&
      draftState.currentIndex < session.questions.length
    ) {
      return draftState.currentIndex;
    }
    return 0;
  });

  const [answers, setAnswers] = useState<Record<string, number | null>>(
    () => draftState?.answers || {}
  );

  const [visitedIds, setVisitedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (session.questions[0]) initial.add(session.questions[0].id);
    if (Array.isArray(draftState?.visited)) {
      for (const id of draftState.visited) initial.add(id);
    }
    return initial;
  });

  const [markedIds, setMarkedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (Array.isArray(draftState?.marked)) {
      for (const id of draftState.marked) initial.add(id);
    }
    return initial;
  });

  const [expiresAt] = useState<number>(() => {
    if (typeof draftState?.expiresAt === 'number' && draftState.expiresAt > Date.now()) {
      return draftState.expiresAt;
    }
    if (typeof draftState?.secondsLeft === 'number' && draftState.secondsLeft > 0) {
      return Date.now() + draftState.secondsLeft * 1000;
    }
    return Date.now() + totalSeconds * 1000;
  });

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.min(totalSeconds, Math.ceil((expiresAt - Date.now()) / 1000)))
  );

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const autoSubmittedRef = useRef(false);
  const questionTimingsRef = useRef<Record<string, number>>(
    draftState?.questionTimings && typeof draftState.questionTimings === 'object'
      ? { ...draftState.questionTimings }
      : {}
  );
  const lastQuestionEnterRef = useRef<{ qId: string | null; ts: number }>({
    qId: session.questions[currentIndex]?.id ?? null,
    ts: Date.now(),
  });

  const currentQuestion = session.questions[currentIndex];

  const flushCurrentQuestionTime = useCallback(() => {
    const active = lastQuestionEnterRef.current;
    const now = Date.now();
    if (active.qId) {
      const deltaSec = Math.max(0, Math.round((now - active.ts) / 1000));
      if (deltaSec > 0) {
        questionTimingsRef.current[active.qId] =
          (questionTimingsRef.current[active.qId] ?? 0) + deltaSec;
      }
    }
    lastQuestionEnterRef.current = { qId: currentQuestion?.id ?? null, ts: now };
  }, [currentQuestion?.id]);

  // Mark current question as visited & accumulate active time per question
  useEffect(() => {
    flushCurrentQuestionTime();
    if (!currentQuestion) return;
    setVisitedIds((prev) => {
      if (prev.has(currentQuestion.id)) return prev;
      const next = new Set(prev);
      next.add(currentQuestion.id);
      return next;
    });
  }, [currentQuestion, flushCurrentQuestionTime]);

  // Autosave complete draft state (answers, visited, marked, currentIndex, per-question timings & wall-clock expiresAt)
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          answers,
          visited: Array.from(visitedIds),
          marked: Array.from(markedIds),
          currentIndex,
          questionTimings: questionTimingsRef.current,
          expiresAt,
          secondsLeft,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [storageKey, answers, visitedIds, markedIds, currentIndex, expiresAt, secondsLeft]);

  const performFinalSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      flushCurrentQuestionTime();
      const elapsed = Math.ceil((expiresAt - Date.now()) / 1000);
      const timeTakenSeconds = Math.max(1, totalSeconds - Math.max(0, elapsed));
      await onSubmitExam(answers, timeTakenSeconds, { ...questionTimingsRef.current });
      localStorage.removeItem(storageKey);
    } catch (err) {
      setShowConfirmModal(true);
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'चाचणी सबमिट करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.'
      );
      setSubmitting(false);
    }
  }, [submitting, flushCurrentQuestionTime, expiresAt, totalSeconds, storageKey, onSubmitExam, answers]);

  const latestSubmitRef = useRef(performFinalSubmit);
  useEffect(() => {
    latestSubmitRef.current = performFinalSubmit;
  }, [performFinalSubmit]);

  // Monotonic wall-clock timer (survives tab blur/mobile sleep cleanly without interval thrash)
  useEffect(() => {
    const syncClock = () => {
      const rem = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem <= 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void latestSubmitRef.current();
      }
    };
    syncClock();
    const timer = setInterval(syncClock, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const statusCounts = useMemo(() => {
    let answered = 0;
    let notAnswered = 0;
    let markedForReview = 0;
    let markedAndAnswered = 0;
    let notVisited = 0;

    for (const q of session.questions) {
      const isMarked = markedIds.has(q.id);
      const isAnswered = answers[q.id] !== undefined && answers[q.id] !== null;
      const isVisited = visitedIds.has(q.id);

      if (isMarked && isAnswered) {
        markedAndAnswered += 1;
      } else if (isMarked) {
        markedForReview += 1;
      } else if (isAnswered) {
        answered += 1;
      } else if (isVisited) {
        notAnswered += 1;
      } else {
        notVisited += 1;
      }
    }

    return {
      answered,
      notAnswered,
      markedForReview,
      markedAndAnswered,
      totalAnswered: answered + markedAndAnswered,
      notVisited,
    };
  }, [session.questions, answers, markedIds, visitedIds]);

  const formatCountdown = (secs: number) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const rem = secs % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const selectOption = (optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleClearResponse = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  const handleMarkForReviewAndNext = () => {
    setMarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
    if (currentIndex < session.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleSaveAndNext = () => {
    if (currentIndex < session.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
    }
  };

  const getPaletteStatusClass = (qId: string, isCurrent: boolean) => {
    const isMarked = markedIds.has(qId);
    const isAnswered = answers[qId] !== undefined && answers[qId] !== null;
    const isVisited = visitedIds.has(qId);

    let base =
      'border border-[#E4DCCF] bg-[#F9F5EB] text-[#57534E] dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#A89F91]';
    if (isMarked) {
      base =
        'border border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#ECDBBA]/50 dark:bg-[#ECDBBA]/20 dark:text-[#ECDBBA]';
    } else if (isAnswered) {
      base =
        'border border-[#1F6F50] bg-[#1F6F50] text-[#F9F5EB] dark:border-[#346751] dark:bg-[#346751] dark:text-[#ECDBBA]';
    } else if (isVisited) {
      base =
        'border border-[#EA5455] bg-[#EA5455] text-white dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]';
    }

    return `${base} ${
      isCurrent
        ? 'ring-2 ring-[#002B5B] ring-offset-2 dark:ring-[#C84B31] dark:ring-offset-[#222222]'
        : ''
    }`;
  };

  if (!currentQuestion) return null;

  const selectedOption = answers[currentQuestion.id] ?? null;
  const isCurrentMarked = markedIds.has(currentQuestion.id);
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="safe-bottom flex min-h-screen flex-col bg-[#F9F5EB] text-[#002B5B] dark:bg-[#161616] dark:text-[#ECDBBA]">
      {/* CBT Top Header */}
      <header className="safe-top sticky top-0 z-30 border-b border-[#E4DCCF] bg-[#FFFFFF] px-4 py-3 dark:border-[#333333] dark:bg-[#222222] sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="hidden h-9 w-11 items-center justify-center rounded border-2 border-[#002B5B] bg-[#F9F5EB] font-mono-tabular text-[11px] font-bold text-[#EA5455] dark:border-[#ECDBBA]/35 dark:bg-[#161616] dark:text-[#C84B31] sm:flex">
              -0.25
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
                  {session.trackTitle}
                  {session.testNumber >= 1
                    ? ` — ${
                        isMr
                          ? `सराव प्रश्नपत्रिका ${TO_DEVANAGARI_DIGITS(session.testNumber)}`
                          : `Practice Paper ${session.testNumber}`
                      }`
                    : ''}
                </span>
                <span className="font-mono-tabular rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:border-[#333333] dark:bg-[#161616] dark:text-[#FDBA74]">
                  {session.source === 'gemini_ai' ? t.geminiAi : t.curatedPyq}
                </span>
              </div>
              <div className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : 'font-mono-tabular'}`}>
                {isMr ? session.difficultyTier.marathiBand : session.difficultyTier.band} •{' '}
                {isMr ? TO_DEVANAGARI_DIGITS(session.questionCount) : session.questionCount} {t.questionsWord}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isLokseva ? (
              <div
                data-testid="cbt-lokseva-lang-switcher"
                className="threeui-rocker inline-flex items-center gap-0.5 rounded-lg p-0.5 text-[11px] font-bold"
              >
                {(
                  [
                    ['bilingual', isMr ? 'द्विभाषिक' : 'Both'],
                    ['mr', 'मराठी'],
                    ['en', 'EN'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    data-testid={`cbt-lokseva-lang-${m}`}
                    onClick={() => setLoksevaLangMode(m)}
                    className={`rounded-md px-2 py-1 transition ${
                      loksevaLangMode === m
                        ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                        : 'text-[#57534E] dark:text-[#A89F91]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={toggleLanguage}
                data-testid="cbt-bilingual-toggle"
                className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
              >
                <Languages className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                <span className="font-marathi leading-snug">{langToggle}</span>
              </button>
            )}

            <div
              data-testid="cbt-timer"
              className={`font-mono-tabular inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold ${
                isLowTime
                  ? 'animate-pulse border-[#EA5455] bg-[#EA5455]/15 text-[#EA5455] dark:border-[#C84B31] dark:bg-[#C84B31]/20 dark:text-[#ECDBBA]'
                  : 'border-[#001A38] bg-[#002B5B] text-[#F9F5EB] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatCountdown(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setMobilePaletteOpen((v) => !v)}
              className="threeui-tideform-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold lg:hidden"
            >
              <Grid className="h-4 w-4" />
              <span>{t.palette}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              data-testid="cbt-open-submit-modal"
              className={`threeui-keycap-crimson inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              <span>{t.submitExam}</span>
            </button>
          </div>
        </div>
      </header>

      {session.source === 'curated_fallback' && !noticeDismissed && (
        <div className="mx-auto mt-3 flex w-full max-w-7xl justify-start px-4 sm:px-6">
          <div
            data-testid="curated-fallback-pill"
            className={`inline-flex items-center gap-2 rounded-full border border-[#E4DCCF] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91] ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-[#1F6F50] dark:bg-[#34D399]" />
            <span>
              {isMr ? 'सराव प्रश्नपत्रिका संच (अभ्यासक्रम-आधारित)' : 'Syllabus Practice Paper Set'}
            </span>
            <button
              type="button"
              data-testid="dismiss-fallback-pill"
              onClick={() => setNoticeDismissed(true)}
              aria-label="Dismiss notice"
              className="rounded-full p-0.5 text-[#57534E] hover:bg-[#F9F5EB] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:bg-[#161616] dark:hover:text-[#ECDBBA]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Main CBT Workspace */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-4 px-4 py-4 sm:gap-5 sm:px-6 sm:py-5 lg:grid-cols-12">
        {/* Question Card */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E4DCCF] bg-[#FFFFFF] p-4 pb-0 dark:border-[#333333] dark:bg-[#222222] sm:p-6 sm:pb-0 lg:col-span-8 lg:p-7">
          <div>
            {/* Question Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCF] pb-4 dark:border-[#333333]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-tabular rounded border border-[#001A38] bg-[#002B5B] px-3 py-1 text-xs font-bold text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
                  {isMr
                    ? `प्र. ${TO_DEVANAGARI_DIGITS(currentQuestion.questionNumber)} / ${TO_DEVANAGARI_DIGITS(session.questions.length)}`
                    : `Q.${currentQuestion.questionNumber} / ${session.questions.length}`}
                </span>
                <span className={`rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {getLocalizedSubjectName(currentQuestion.subject, language)}
                </span>
                <span className={`hidden rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-xs font-medium text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] sm:inline-block ${isMr ? 'font-marathi' : ''}`}>
                  {getLocalizedTopicLabel(currentQuestion.topic, language)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {currentQuestion.groundedWithSearch && (
                  <span className={`rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2 py-0.5 text-[11px] font-semibold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
                    {isMr ? 'संदर्भ आधारित' : 'Search Grounded'}
                  </span>
                )}
                {currentQuestion.verificationStatus === 'needs_verification' && (
                  <span
                    data-testid="needs-verification-badge"
                    title={currentQuestion.sourceFile || 'Verify against MPSC notes / official source'}
                    className="inline-flex items-center gap-1 rounded border border-[#D97706]/50 bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-semibold text-[#B45309] dark:border-[#F59E0B]/40 dark:bg-[#292013] dark:text-[#FBBF24]"
                  >
                    {isMr ? 'पडताळणी आवश्यक' : 'Needs Verification'}
                  </span>
                )}
                <span className={`hidden rounded border border-[#E4DCCF] px-2 py-0.5 text-[11px] font-medium text-[#57534E] dark:border-[#333333] dark:text-[#A89F91] sm:inline-block ${isMr ? 'font-marathi' : 'font-mono-tabular uppercase'}`}>
                  {getLocalizedQuestionTypeLabel(currentQuestion.questionType, language)}
                </span>
                <button
                  type="button"
                  data-testid="cbt-report-question-btn"
                  onClick={() => setReportModalOpen(true)}
                  className="threeui-tideform-btn inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-[#57534E] hover:text-[#EA5455] dark:text-[#A89F91]"
                >
                  <Flag className="h-3 w-3" />
                  <span>{isMr ? 'त्रुटी नोंदवा' : 'Report'}</span>
                </button>
              </div>
            </div>

            {/* Question Stem */}
            {contentLangMode === 'bilingual' ? (
              <div data-testid="cbt-question-text" className="mt-5 space-y-3">
                <div className="font-marathi whitespace-pre-line text-[15px] font-medium leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] sm:text-[17px]">
                  {currentQuestion.question.mr}
                </div>
                <div className="border-t border-dashed border-[#E4DCCF] pt-3 whitespace-pre-line text-[14px] font-medium leading-relaxed text-[#3B4252] dark:border-[#333333] dark:text-[#D5CBB8] sm:text-[15px]">
                  {currentQuestion.question.en}
                </div>
              </div>
            ) : (
              <div
                data-testid="cbt-question-text"
                className={`mt-5 whitespace-pre-line text-[15px] font-medium leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] sm:text-[17px] ${
                  contentLangMode === 'mr' ? 'font-marathi' : ''
                }`}
              >
                {currentQuestion.question[contentLangMode]}
              </div>
            )}

            {currentQuestion.figureUrl && (
              <div className="mt-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3 dark:border-[#333333] dark:bg-[#161616]">
                <img
                  src={currentQuestion.figureUrl}
                  alt={`Figure for Question ${currentQuestion.questionNumber}`}
                  className="mx-auto max-h-64 w-auto rounded object-contain"
                />
              </div>
            )}

            {/* 4 Options */}
            <div className="mt-5 space-y-3 sm:mt-6">
              {currentQuestion.options[contentLangMode === 'bilingual' ? 'mr' : contentLangMode].map((optText, idx) => {
                const isSelected = selectedOption === idx;
                const optEn = currentQuestion.options.en[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`cbt-option-${idx}`}
                    onClick={() => selectOption(idx)}
                    className={`flex min-h-[44px] w-full items-start gap-3 rounded-lg border p-3.5 text-left transition sm:gap-3.5 sm:p-4 ${
                      isSelected
                        ? 'border-[#002B5B] bg-[#002B5B]/6 ring-1 ring-[#002B5B] dark:border-[#C84B31] dark:bg-[#C84B31]/15 dark:ring-[#C84B31]'
                        : 'border-[#E4DCCF] bg-[#F9F5EB]/45 hover:border-[#002B5B]/60 hover:bg-[#F9F5EB] dark:border-[#333333] dark:bg-[#161616]/50 dark:hover:border-[#C84B31]/60'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded text-xs font-bold ${
                        isSelected
                          ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                          : 'border border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                      }`}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    <span className="flex-1 pt-0.5 leading-relaxed text-[#002B5B] dark:text-[#ECDBBA]">
                      <span
                        className={`block text-sm ${
                          contentLangMode === 'mr' || contentLangMode === 'bilingual' ? 'font-marathi' : ''
                        }`}
                      >
                        {optText}
                      </span>
                      {contentLangMode === 'bilingual' && optEn && optEn !== optText && (
                        <span className="mt-0.5 block text-xs text-[#57534E] dark:text-[#A89F91]">
                          {optEn}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CBT Action Footer — Sticky Bottom Bar on Mobile (<1024px) */}
          <div className="safe-bottom sticky bottom-0 z-30 -mx-4 mt-6 flex flex-col gap-2.5 rounded-b-xl border-t border-[#E4DCCF] bg-[#FFFFFF]/95 px-4 py-3 backdrop-blur-md dark:border-[#333333] dark:bg-[#222222]/95 sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mt-8 lg:flex-row lg:items-center lg:justify-between lg:bg-transparent lg:px-0 lg:py-0 lg:pt-5 lg:backdrop-blur-none">
            <div className="flex items-center justify-between gap-2 lg:justify-start">
              <button
                type="button"
                onClick={handleMarkForReviewAndNext}
                data-testid="cbt-mark-review-btn"
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition lg:min-h-0 lg:px-3.5 lg:py-2 ${
                  isMr ? 'font-marathi leading-snug' : ''
                } ${
                  isCurrentMarked
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'threeui-tideform-btn'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{isCurrentMarked ? t.markedNext : t.markReviewNext}</span>
              </button>

              <button
                type="button"
                onClick={handleClearResponse}
                data-testid="cbt-clear-btn"
                disabled={selectedOption === null}
                className={`threeui-tideform-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 lg:min-h-0 lg:px-3.5 lg:py-2 ${
                  isMr ? 'font-marathi leading-snug' : ''
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>{t.clearResponse}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={handlePrevious}
                data-testid="cbt-prev-btn"
                disabled={currentIndex === 0}
                className={`threeui-tideform-btn inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 lg:min-h-0 lg:px-3.5 ${
                  isMr ? 'font-marathi leading-snug' : ''
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t.previous}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobilePaletteOpen(true)}
                data-testid="cbt-sticky-palette-btn"
                className={`threeui-tideform-btn inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold lg:hidden ${
                  isMr ? 'font-marathi leading-snug' : ''
                }`}
              >
                <Grid className="h-4 w-4" />
                <span>{t.palette}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveAndNext}
                data-testid="cbt-next-btn"
                disabled={currentIndex === session.questions.length - 1}
                className={`threeui-keycap-primary inline-flex min-h-[44px] items-center justify-center gap-1 rounded-lg px-3.5 py-2 text-xs font-bold disabled:opacity-40 lg:min-h-0 lg:px-4 ${
                  isMr ? 'font-marathi leading-snug' : ''
                }`}
              >
                <span>{t.saveAndNext}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Mobile Slide-Out Drawer Backdrop */}
        <div
          aria-hidden="true"
          onClick={() => setMobilePaletteOpen(false)}
          className={`fixed inset-0 z-40 bg-[#002B5B]/45 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
            mobilePaletteOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />

        {/* Question Palette Sidebar (Slide-Out Drawer on Mobile, Inline Card on Desktop) */}
        <aside
          data-testid="cbt-palette-drawer"
          className={`safe-top safe-bottom fixed inset-y-0 right-0 z-50 w-80 max-w-[85vw] overflow-y-auto border-l border-[#E4DCCF] bg-[#FFFFFF] p-5 transition-transform duration-300 ease-out dark:border-[#333333] dark:bg-[#222222] lg:static lg:inset-auto lg:z-auto lg:col-span-4 lg:block lg:w-auto lg:max-w-none lg:translate-x-0 lg:overflow-visible lg:rounded-xl lg:border ${
            mobilePaletteOpen ? 'translate-x-0 shadow-2xl' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
              {t.questionPalette}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="cbt-exit-trigger"
                onClick={() => setShowExitConfirmModal(true)}
                className={`text-xs font-semibold text-[#57534E] hover:text-[#EA5455] dark:text-[#A89F91] dark:hover:text-[#FDBA74] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.exitDashboard}
              </button>
              <button
                type="button"
                onClick={() => setMobilePaletteOpen(false)}
                aria-label="Close question palette"
                className="threeui-tideform-btn rounded-lg p-1 text-[#57534E] lg:hidden dark:text-[#A89F91]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 4 Status Legend */}
          <div className={`mt-4 grid grid-cols-2 gap-2 rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] p-3 text-xs dark:border-[#333333] dark:bg-[#161616] ${isMr ? 'font-marathi' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded bg-[#1F6F50] dark:bg-[#346751]" />
              <span className="text-[#002B5B] dark:text-[#ECDBBA]">
                {t.answered} ({statusCounts.totalAnswered})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded bg-[#EA5455] dark:bg-[#C84B31]" />
              <span className="text-[#002B5B] dark:text-[#ECDBBA]">
                {t.notAnswered} ({statusCounts.notAnswered})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded bg-[#002B5B] dark:bg-[#ECDBBA]/40" />
              <span className="text-[#002B5B] dark:text-[#ECDBBA]">
                {t.marked} ({statusCounts.markedForReview + statusCounts.markedAndAnswered})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 rounded border border-[#E4DCCF] bg-white dark:border-[#333333] dark:bg-[#222222]" />
              <span className="text-[#002B5B] dark:text-[#ECDBBA]">
                {t.notVisited} ({statusCounts.notVisited})
              </span>
            </div>
          </div>

          {/* Question Grid */}
          <div className="mt-4 grid max-h-[380px] grid-cols-5 gap-2 overflow-y-auto p-1">
            {session.questions.map((q, idx) => {
              const isMarkedAndAnswered =
                markedIds.has(q.id) &&
                answers[q.id] !== undefined &&
                answers[q.id] !== null;

              return (
                <button
                  key={q.id}
                  type="button"
                  data-testid={`palette-q-${q.questionNumber}`}
                  onClick={() => {
                    setCurrentIndex(idx);
                    setMobilePaletteOpen(false);
                  }}
                  className={`font-mono-tabular relative flex h-10 items-center justify-center rounded-md text-xs font-bold transition ${getPaletteStatusClass(
                    q.id,
                    idx === currentIndex
                  )}`}
                >
                  {q.questionNumber}
                  {isMarkedAndAnswered && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border border-white bg-[#1F6F50]" />
                  )}
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Submission Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002B5B]/45 p-4 backdrop-blur-sm dark:bg-black/75">
          <div className="w-full max-w-md rounded-xl border border-[#E4DCCF] bg-[#FFFFFF] p-6 dark:border-[#333333] dark:bg-[#222222]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#EA5455]/40 bg-[#EA5455]/10 text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20 dark:text-[#C84B31]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
                    {t.confirmTitle}
                  </h3>
                  <p className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                    {t.confirmDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="threeui-tideform-btn rounded-lg p-1 text-[#57534E] dark:text-[#A89F91]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 p-3 dark:border-[#346751]/50 dark:bg-[#346751]/25">
                <div className={`font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>{t.answered}</div>
                <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {statusCounts.totalAnswered}
                </div>
              </div>
              <div className="rounded-lg border border-[#EA5455]/35 bg-[#EA5455]/10 p-3 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20">
                <div className={`font-semibold text-[#EA5455] dark:text-[#FDBA74] ${isMr ? 'font-marathi' : ''}`}>{t.notAnswered}</div>
                <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {statusCounts.notAnswered}
                </div>
              </div>
              <div className="rounded-lg border border-[#002B5B]/25 bg-[#F9F5EB] p-3 dark:border-[#333333] dark:bg-[#161616]">
                <div className={`font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {t.marked} {statusCounts.markedAndAnswered > 0 ? `(${statusCounts.markedAndAnswered} ✓)` : ''}
                </div>
                <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {statusCounts.markedForReview + statusCounts.markedAndAnswered}
                </div>
              </div>
              <div className="rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/60 p-3 dark:border-[#333333] dark:bg-[#161616]">
                <div className={`text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>{t.notVisited}</div>
                <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {statusCounts.notVisited}
                </div>
              </div>
            </div>

            {submitError && (
              <div
                data-testid="cbt-submit-error"
                className="mt-4 rounded-lg border border-[#EA5455]/50 bg-[#EA5455]/10 px-3 py-2 text-xs font-medium text-[#EA5455] dark:text-[#FCA5A5]"
              >
                <p>{submitError}</p>
                <p className="mt-1 text-[11px] opacity-85">
                  {isMr
                    ? 'तुमचा सराव ड्राफ्ट ब्राउझरमध्ये सुरक्षित आहे. इंटरनेट तपासल्यावर खालील बटणाने पुन्हा प्रयत्न करा.'
                    : 'Your test answers are safely preserved locally. Tap Retry once ready.'}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className={`threeui-tideform-btn rounded-lg px-4 py-2 text-xs font-semibold ${isMr ? 'font-marathi' : ''}`}
              >
                {t.resumeTest}
              </button>
              <button
                type="button"
                disabled={submitting}
                data-testid="cbt-confirm-submit-btn"
                onClick={performFinalSubmit}
                className={`threeui-keycap-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold disabled:opacity-60 ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {submitting
                    ? t.evaluating
                    : submitError
                      ? isMr
                        ? 'पुन्हा सबमिट करा'
                        : 'Retry Submit'
                      : t.confirmSubmitBtn}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exit Without Submitting Confirmation Modal */}
      {showExitConfirmModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#002B5B]/45 p-4 backdrop-blur-sm dark:bg-black/75">
          <div className="w-full max-w-sm rounded-xl border border-[#E4DCCF] bg-[#FFFFFF] p-6 dark:border-[#333333] dark:bg-[#222222]">
            <h3 className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
              {isMr ? 'चाचणीमधून बाहेर पडायचे का?' : 'Exit Active Test?'}
            </h3>
            <p className={`mt-2 text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr
                ? 'तुमची उत्तरे तात्पुरती जतन (Autosaved) केली आहेत. तुम्ही नंतर चाचणी पुन्हा सुरू करू शकता किंवा आत्ताच बाहेर पडू शकता.'
                : 'Your current answers & timer remain autosaved locally on this device.'}
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitConfirmModal(false)}
                className={`threeui-tideform-btn min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold ${isMr ? 'font-marathi' : ''}`}
              >
                {t.resumeTest}
              </button>
              <button
                type="button"
                data-testid="cbt-confirm-exit-btn"
                onClick={onExitWithoutSubmit}
                className={`threeui-keycap-crimson min-h-[40px] rounded-lg px-4 py-2 text-xs font-bold ${isMr ? 'font-marathi' : ''}`}
              >
                {isMr ? 'होय, बाहेर पडा' : 'Yes, Exit'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ReportQuestionModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        question={currentQuestion}
        mockTestId={session.testId}
        trackId={session.trackId}
      />
    </div>
  );
}
