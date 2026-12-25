import { useCallback, useEffect, useRef, useState } from 'react';
import { PortalFieldCollection } from '@designcodeio/threeui';
import '@designcodeio/threeui/style.css';
import { api } from './api/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { I18N } from './i18n/translations';
import { Navbar } from './components/Navbar';
import { BottomNav, type MobileNavTab } from './components/BottomNav';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { ExamCBT } from './components/ExamCBT';
import { ExamInstructions } from './components/ExamInstructions';
import { ResultScreen } from './components/ResultScreen';
import { PyqAnalyzerModal } from './components/PyqAnalyzerModal';
import { ProgressChartsModal } from './components/ProgressChartsModal';
import { TricksHub } from './components/TricksHub';
import { MaharashtraMapsHub } from './components/MaharashtraMapsHub';
import { LoksevaPapersView } from './components/LoksevaPapersView';
import { CustomPracticeBuilder } from './components/CustomPracticeBuilder';
import { AdminReportsPage } from './components/AdminReportsPage';
import { PrivacyShield } from './components/PrivacyShield';
import type {
  ActiveTestSession,
  AttemptResult,
  DescriptiveTrackMeta,
  ExamTrack,
  ExamTrackId,
  MainsHubStatusMap,
  ReviewQuestion,
} from './types';

const PENDING_SUBMISSIONS_KEY = 'mpsc_pending_submissions_v1';

interface PendingSubmission {
  testId: string;
  userId: number;
  answers: Record<string, number | null>;
  timeTakenSeconds: number;
  questionTimings: Record<string, number>;
  queuedAt: string;
}

function readPendingSubmissions(): PendingSubmission[] {
  try {
    const raw = localStorage.getItem(PENDING_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePendingSubmissions(items: PendingSubmission[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(PENDING_SUBMISSIONS_KEY);
    } else {
      localStorage.setItem(PENDING_SUBMISSIONS_KEY, JSON.stringify(items));
    }
  } catch {
    // ignore quota errors
  }
}

function MainApp() {
  const { user, loading: authLoading } = useAuth();
  const { darkMode, language } = useTheme();

  const [tracks, setTracks] = useState<ExamTrack[]>([]);
  const [descriptiveTrack, setDescriptiveTrack] = useState<DescriptiveTrackMeta | null>(null);
  const [mainsHubStatus, setMainsHubStatus] = useState<MainsHubStatusMap | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<ExamTrackId>('group_c');
  const [questionCount, setQuestionCount] = useState<25 | 50 | 80 | 100 | 150>(100);

  const [pendingSession, setPendingSession] = useState<ActiveTestSession | null>(null);
  const [activeTest, setActiveTest] = useState<ActiveTestSession | null>(null);
  const [activeResult, setActiveResult] = useState<AttemptResult | null>(null);

  const [pyqOpen, setPyqOpen] = useState(false);
  const [chartsOpen, setChartsOpen] = useState(false);
  const [tricksOpen, setTricksOpen] = useState(false);
  const [mapsOpen, setMapsOpen] = useState(false);
  const [loksevaOpen, setLoksevaOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [startingTestKey, setStartingTestKey] = useState<string | null>(null);
  const [syncingProgress, setSyncingProgress] = useState(false);
  const [retryingWrong, setRetryingWrong] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [progressRefreshKey, setProgressRefreshKey] = useState(0);
  const [pendingSubmissions, setPendingSubmissions] = useState<PendingSubmission[]>(() =>
    readPendingSubmissions()
  );
  const [flushingPending, setFlushingPending] = useState(false);
  const lastAutoSyncRef = useRef<number>(0);

  const flushPendingSubmissions = useCallback(async () => {
    if (!user) return;
    const mine = readPendingSubmissions().filter((p) => p.userId === user.id);
    if (mine.length === 0) {
      setPendingSubmissions([]);
      return;
    }
    setFlushingPending(true);
    let currentAll = readPendingSubmissions();
    let syncedAny = false;
    try {
      for (const item of mine) {
        try {
          await api.submitTest(item.testId, {
            answers: item.answers,
            timeTakenSeconds: item.timeTakenSeconds,
            questionTimings: item.questionTimings,
          });
          localStorage.removeItem(`mpsc_cbt_draft_${item.testId}`);
          currentAll = currentAll.filter((x) => !(x.testId === item.testId && x.userId === item.userId));
          writePendingSubmissions(currentAll);
          syncedAny = true;
        } catch {
          // Stop flushing further items if still offline
          break;
        }
      }
      setPendingSubmissions(currentAll.filter((p) => p.userId === user.id));
      if (syncedAny) {
        setProgressRefreshKey((k) => k + 1);
      }
    } finally {
      setFlushingPending(false);
    }
  }, [user]);

  const refreshDashboardData = useCallback(async () => {
    if (!user) return;
    setSyncingProgress(true);
    setDashboardError(null);
    try {
      await flushPendingSubmissions();
      const progress = await api.getUserProgress();
      setTracks(progress.tracks);
      setDescriptiveTrack(progress.descriptiveTrack);
      setMainsHubStatus(progress.mainsHubStatus);
      lastAutoSyncRef.current = Date.now();
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setSyncingProgress(false);
    }
  }, [user, flushPendingSubmissions]);

  useEffect(() => {
    if (user) {
      void refreshDashboardData();
    } else {
      setTracks([]);
      setDescriptiveTrack(null);
      setMainsHubStatus(null);
      setPendingSession(null);
      setActiveTest(null);
      setActiveResult(null);
    }
  }, [user, refreshDashboardData]);

  // Auto-sync when window regains focus or tab becomes visible so PC <-> Phone stay synced
  useEffect(() => {
    if (!user || activeTest) return;
    const maybeSync = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastAutoSyncRef.current < 4000) return;
      void refreshDashboardData();
    };
    window.addEventListener('focus', maybeSync);
    window.addEventListener('online', maybeSync);
    document.addEventListener('visibilitychange', maybeSync);
    return () => {
      window.removeEventListener('focus', maybeSync);
      window.removeEventListener('online', maybeSync);
      document.removeEventListener('visibilitychange', maybeSync);
    };
  }, [user, activeTest, refreshDashboardData]);

  const handleStartTest = async (
    trackId: ExamTrackId,
    testNumber: number,
    forceRegenerate = false
  ) => {
    setDashboardError(null);
    setStartingTestKey(`${trackId}-${testNumber}`);
    try {
      const session = await api.startTest({
        trackId,
        testNumber,
        questionCount,
        forceRegenerate,
        language,
      });
      setActiveResult(null);
      setActiveTest(null);
      setPendingSession(session);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Could not start mock test.');
    } finally {
      setStartingTestKey(null);
    }
  };

  const handleSubmitExam = async (
    answers: Record<string, number | null>,
    timeTakenSeconds: number,
    questionTimings: Record<string, number>
  ) => {
    if (!activeTest || !user) return;
    try {
      const result = await api.submitTest(activeTest.testId, {
        answers,
        timeTakenSeconds,
        questionTimings,
      });
      const cleaned = readPendingSubmissions().filter(
        (x) => !(x.testId === activeTest.testId && x.userId === user.id)
      );
      writePendingSubmissions(cleaned);
      setPendingSubmissions(cleaned.filter((x) => x.userId === user.id));
      setActiveTest(null);
      setActiveResult(result);
      setProgressRefreshKey((k) => k + 1);
      await refreshDashboardData();
    } catch (err) {
      const current = readPendingSubmissions().filter(
        (x) => !(x.testId === activeTest.testId && x.userId === user.id)
      );
      const next: PendingSubmission[] = [
        ...current,
        {
          testId: activeTest.testId,
          userId: user.id,
          answers,
          timeTakenSeconds,
          questionTimings,
          queuedAt: new Date().toISOString(),
        },
      ];
      writePendingSubmissions(next);
      setPendingSubmissions(next.filter((x) => x.userId === user.id));
      throw err;
    }
  };

  const handleViewAttempt = async (attemptId: number) => {
    setDashboardError(null);
    try {
      const result = await api.getAttempt(attemptId);
      setActiveTest(null);
      setActiveResult(result);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Could not load attempt.');
    }
  };

  const handleRetryWrongQuestions = async (wrongQuestions: ReviewQuestion[]) => {
    if (!activeResult || wrongQuestions.length === 0) return;
    setRetryingWrong(true);
    setDashboardError(null);
    try {
      const session = await api.createRetryWrongSession({
        trackId: activeResult.trackId,
        subjectLabel: activeResult.trackTitle,
        language,
        questions: wrongQuestions,
      });
      setActiveResult(null);
      setActiveTest(null);
      setPendingSession(session);
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'Could not create retry wrong-questions session.'
      );
    } finally {
      setRetryingWrong(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F5EB] dark:bg-[#161616]">
        <div className="font-marathi text-sm font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
          {I18N[language].brand.loading}
        </div>
      </div>
    );
  }

  // Instructions page before CBT starts (shows pattern, -0.25 negative marking, and configurable duration)
  if (user && pendingSession) {
    const matchingTrack = tracks.find((t) => t.id === pendingSession.trackId);
    return (
      <>
        <PrivacyShield />
        <ExamInstructions
          session={pendingSession}
          track={matchingTrack}
          onCancel={() => setPendingSession(null)}
          onStartExam={(customDurationMinutes, displayLanguageMode) => {
            setActiveTest({
              ...pendingSession,
              durationMinutes: customDurationMinutes,
              ...(displayLanguageMode ? { displayLanguageMode } : {}),
            });
            setPendingSession(null);
          }}
        />
      </>
    );
  }

  // CBT Mode runs full-screen distraction-free without WebGL backdrop or top navbar
  if (user && activeTest) {
    return (
      <>
        <PrivacyShield />
        <ExamCBT
          session={activeTest}
          onSubmitExam={handleSubmitExam}
          onExitWithoutSubmit={() => setActiveTest(null)}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#002B5B] dark:text-[#ECDBBA]">
      <PrivacyShield />
      {/* Fixed ThreeUI Cloud Field Portal Backdrop */}
      <div
        aria-hidden="true"
        data-testid="threeui-cloud-bg"
        className="pointer-events-none fixed inset-0 -z-20 overflow-hidden"
      >
        <PortalFieldCollection
          brightness={1.0}
          hue={0}
          saturation={1.0}
          variant="cloud-field"
          mode={darkMode ? 'dark' : 'light'}
          style={{ width: '100%', height: '100%' }}
        />
      </div>

      {/* Color Hunt Editorial Paper / Charcoal Translucent Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[#F9F5EB]/86 dark:bg-[#161616]/82"
      />

      <Navbar
        tricksOpen={tricksOpen}
        mapsOpen={mapsOpen}
        loksevaOpen={loksevaOpen}
        adminOpen={adminOpen}
        onOpenTricks={() => {
          setActiveResult(null);
          setMapsOpen(false);
          setLoksevaOpen(false);
          setAdminOpen(false);
          setTricksOpen(true);
        }}
        onOpenMaps={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setLoksevaOpen(false);
          setAdminOpen(false);
          setMapsOpen(true);
        }}
        onOpenLokseva={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
          setAdminOpen(false);
          setLoksevaOpen(true);
        }}
        onOpenCharts={() => setChartsOpen(true)}
        onOpenAdmin={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
          setLoksevaOpen(false);
          setAdminOpen(true);
        }}
        onGoHome={() => {
          setPendingSession(null);
          setActiveTest(null);
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
          setLoksevaOpen(false);
          setAdminOpen(false);
        }}
      />

      {user && pendingSubmissions.some((p) => p.userId === user.id) && (
        <div
          data-testid="pending-submissions-banner"
          className="mx-auto mt-3 max-w-6xl px-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EA5455]/45 bg-[#EA5455]/12 px-4 py-2.5 text-xs font-semibold text-[#002B5B] dark:border-[#C84B31]/60 dark:bg-[#C84B31]/20 dark:text-[#ECDBBA]">
            <span className={language === 'mr' ? 'font-marathi' : ''}>
              {language === 'mr'
                ? `⚠️ ${pendingSubmissions.filter((p) => p.userId === user.id).length} चाचणी निकाल सर्व्हरवर सेव्ह करणे बाकी आहे (लोकल स्टोरेजमध्ये सुरक्षित).`
                : `⚠️ ${pendingSubmissions.filter((p) => p.userId === user.id).length} completed test result queued locally and awaiting sync.`}
            </span>
            <button
              type="button"
              data-testid="retry-pending-sync-btn"
              disabled={flushingPending}
              onClick={() => void refreshDashboardData()}
              className="threeui-keycap-primary min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold disabled:opacity-60"
            >
              {flushingPending
                ? language === 'mr'
                  ? 'सिंक होत आहे...'
                  : 'Syncing...'
                : language === 'mr'
                  ? 'आता सिंक करा'
                  : 'Retry Sync Now'}
            </button>
          </div>
        </div>
      )}

      {!user ? (
        <AuthPage />
      ) : activeResult ? (
        <ResultScreen
          result={activeResult}
          onBackToDashboard={() => {
            setActiveResult(null);
            void refreshDashboardData();
          }}
          onRetryWrongQuestions={(wrongQs) => {
            void handleRetryWrongQuestions(wrongQs);
          }}
          retryingWrong={retryingWrong}
        />
      ) : adminOpen ? (
        <AdminReportsPage onBack={() => setAdminOpen(false)} />
      ) : loksevaOpen ? (
        <LoksevaPapersView
          refreshKey={progressRefreshKey}
          onStartSession={(session) => {
            setActiveResult(null);
            setActiveTest(null);
            setPendingSession(session);
          }}
          onOpenHistory={() => setChartsOpen(true)}
          onBack={() => setLoksevaOpen(false)}
        />
      ) : mapsOpen ? (
        <MaharashtraMapsHub onBack={() => setMapsOpen(false)} />
      ) : tricksOpen ? (
        <TricksHub
          onBack={() => setTricksOpen(false)}
          onOpenMaps={() => {
            setTricksOpen(false);
            setMapsOpen(true);
          }}
        />
      ) : tracks.length === 0 ? (
        <main
          data-testid="dashboard-loading-fallback"
          className="mx-auto max-w-2xl px-4 py-12 text-center"
        >
          <div className="paper-card rounded-2xl p-6">
            {dashboardError ? (
              <>
                <p className="font-marathi text-sm font-semibold text-[#EA5455] dark:text-[#FCA5A5]">
                  {dashboardError}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDashboardError(null);
                    void refreshDashboardData();
                  }}
                  className="threeui-keycap-primary mt-4 min-h-[42px] rounded-xl px-5 py-2 text-xs font-bold"
                >
                  {language === 'mr' ? 'पुन्हा प्रयत्न करा' : 'Retry Loading Dashboard'}
                </button>
              </>
            ) : (
              <p className="font-marathi text-sm font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                {I18N[language].brand.loading}
              </p>
            )}
          </div>
        </main>
      ) : (
        <Dashboard
          tracks={tracks}
          descriptiveTrack={descriptiveTrack}
          mainsHubStatus={mainsHubStatus}
          selectedTrackId={selectedTrackId}
          onSelectTrack={setSelectedTrackId}
          questionCount={questionCount}
          onChangeQuestionCount={setQuestionCount}
          onStartTest={handleStartTest}
          onStartSubjectSession={(session) => {
            setActiveResult(null);
            setActiveTest(null);
            setPendingSession(session);
          }}
          onViewAttempt={handleViewAttempt}
          onOpenPyqAnalyzer={() => setPyqOpen(true)}
          onOpenTricks={() => {
            setMapsOpen(false);
            setTricksOpen(true);
          }}
          onOpenMaps={() => {
            setTricksOpen(false);
            setMapsOpen(true);
          }}
          onOpenCharts={() => setChartsOpen(true)}
          onOpenCustomBuilder={() => setCustomOpen(true)}
          onSyncProgress={() => {
            void refreshDashboardData();
          }}
          syncingProgress={syncingProgress}
          refreshKey={progressRefreshKey}
          startingTestKey={startingTestKey}
          error={dashboardError}
        />
      )}

      {user && (
        <BottomNav
          activeTab={
            (pyqOpen
              ? 'pyq'
              : chartsOpen
              ? 'charts'
              : loksevaOpen
              ? 'lokseva'
              : mapsOpen
              ? 'maps'
              : tricksOpen
              ? 'tricks'
              : 'home') as MobileNavTab
          }
          onSelectHome={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setTricksOpen(false);
            setMapsOpen(false);
            setLoksevaOpen(false);
            setActiveResult(null);
          }}
          onSelectLokseva={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setTricksOpen(false);
            setMapsOpen(false);
            setActiveResult(null);
            setLoksevaOpen(true);
          }}
          onSelectCharts={() => {
            setPyqOpen(false);
            setChartsOpen(true);
          }}
          onSelectTricks={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setMapsOpen(false);
            setLoksevaOpen(false);
            setActiveResult(null);
            setTricksOpen(true);
          }}
          onSelectMaps={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setTricksOpen(false);
            setLoksevaOpen(false);
            setActiveResult(null);
            setMapsOpen(true);
          }}
          onSelectPyq={() => {
            setChartsOpen(false);
            setPyqOpen(true);
          }}
        />
      )}

      {user && tracks.length > 0 && (
        <>
          {pyqOpen && (
            <PyqAnalyzerModal
              open={true}
              tracks={tracks}
              initialTrackId={selectedTrackId}
              onClose={() => setPyqOpen(false)}
            />
          )}
          {chartsOpen && (
            <ProgressChartsModal
              open={true}
              tracks={tracks}
              initialTrackId={selectedTrackId}
              refreshKey={progressRefreshKey}
              onViewAttempt={(attemptId) => {
                setChartsOpen(false);
                void handleViewAttempt(attemptId);
              }}
              onClose={() => setChartsOpen(false)}
            />
          )}
          {customOpen && (
            <CustomPracticeBuilder
              open={true}
              onClose={() => setCustomOpen(false)}
              tracks={tracks}
              defaultTrackId={selectedTrackId}
              onSessionReady={(session) => {
                setActiveResult(null);
                setActiveTest(session);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
