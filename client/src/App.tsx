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
  const [customOpen, setCustomOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [startingTestKey, setStartingTestKey] = useState<string | null>(null);
  const [syncingProgress, setSyncingProgress] = useState(false);
  const [retryingWrong, setRetryingWrong] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const lastAutoSyncRef = useRef<number>(0);

  const refreshDashboardData = useCallback(async () => {
    if (!user) return;
    setSyncingProgress(true);
    try {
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
  }, [user]);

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
    document.addEventListener('visibilitychange', maybeSync);
    return () => {
      window.removeEventListener('focus', maybeSync);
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
    timeTakenSeconds: number
  ) => {
    if (!activeTest) return;
    const result = await api.submitTest(activeTest.testId, {
      answers,
      timeTakenSeconds,
    });
    setActiveTest(null);
    setActiveResult(result);
    await refreshDashboardData();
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
          onStartExam={(customDurationMinutes) => {
            setActiveTest({
              ...pendingSession,
              durationMinutes: customDurationMinutes,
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
        adminOpen={adminOpen}
        onOpenTricks={() => {
          setActiveResult(null);
          setMapsOpen(false);
          setAdminOpen(false);
          setTricksOpen(true);
        }}
        onOpenMaps={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setAdminOpen(false);
          setMapsOpen(true);
        }}
        onOpenCharts={() => setChartsOpen(true)}
        onOpenAdmin={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
          setAdminOpen(true);
        }}
        onGoHome={() => {
          setPendingSession(null);
          setActiveTest(null);
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
          setAdminOpen(false);
        }}
      />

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
            setActiveResult(null);
          }}
          onSelectCharts={() => {
            setPyqOpen(false);
            setChartsOpen(true);
          }}
          onSelectTricks={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setMapsOpen(false);
            setActiveResult(null);
            setTricksOpen(true);
          }}
          onSelectMaps={() => {
            setPyqOpen(false);
            setChartsOpen(false);
            setTricksOpen(false);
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
