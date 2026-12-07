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
import { ResultScreen } from './components/ResultScreen';
import { PyqAnalyzerModal } from './components/PyqAnalyzerModal';
import { ProgressChartsModal } from './components/ProgressChartsModal';
import { TricksHub } from './components/TricksHub';
import { MaharashtraMapsHub } from './components/MaharashtraMapsHub';
import { PrivacyShield } from './components/PrivacyShield';
import type {
  ActiveTestSession,
  AttemptResult,
  DescriptiveTrackMeta,
  ExamTrack,
  ExamTrackId,
  MainsHubStatusMap,
} from './types';

function MainApp() {
  const { user, loading: authLoading } = useAuth();
  const { darkMode, language } = useTheme();

  const [tracks, setTracks] = useState<ExamTrack[]>([]);
  const [descriptiveTrack, setDescriptiveTrack] = useState<DescriptiveTrackMeta | null>(null);
  const [mainsHubStatus, setMainsHubStatus] = useState<MainsHubStatusMap | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<ExamTrackId>('group_c');
  const [questionCount, setQuestionCount] = useState<25 | 50 | 100 | 150>(100);

  const [activeTest, setActiveTest] = useState<ActiveTestSession | null>(null);
  const [activeResult, setActiveResult] = useState<AttemptResult | null>(null);

  const [pyqOpen, setPyqOpen] = useState(false);
  const [chartsOpen, setChartsOpen] = useState(false);
  const [tricksOpen, setTricksOpen] = useState(false);
  const [mapsOpen, setMapsOpen] = useState(false);

  const [startingTestKey, setStartingTestKey] = useState<string | null>(null);
  const [syncingProgress, setSyncingProgress] = useState(false);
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
      });
      setActiveResult(null);
      setActiveTest(session);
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

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F5EB] dark:bg-[#161616]">
        <div className="font-marathi text-sm font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
          {I18N[language].brand.loading}
        </div>
      </div>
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
    <div className="relative min-h-screen text-[#002B5B] dark:text-[#ECDBBA]">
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
        onOpenTricks={() => {
          setActiveResult(null);
          setMapsOpen(false);
          setTricksOpen(true);
        }}
        onOpenMaps={() => {
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(true);
        }}
        onOpenCharts={() => setChartsOpen(true)}
        onGoHome={() => {
          setActiveTest(null);
          setActiveResult(null);
          setTricksOpen(false);
          setMapsOpen(false);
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
          <PyqAnalyzerModal
            open={pyqOpen}
            tracks={tracks}
            initialTrackId={selectedTrackId}
            onClose={() => setPyqOpen(false)}
          />
          <ProgressChartsModal
            open={chartsOpen}
            tracks={tracks}
            initialTrackId={selectedTrackId}
            onClose={() => setChartsOpen(false)}
          />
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
