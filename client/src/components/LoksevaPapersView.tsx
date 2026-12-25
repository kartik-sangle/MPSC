import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookMarked,
  Clock,
  Globe,
  HelpCircle,
  Languages,
  Lock,
  Play,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import {
  LOKSEVA_PRACTICE_PAPERS,
  type LoksevaPaperMeta,
} from '../data/loksevaPracticePapers';
import { TO_DEVANAGARI_DIGITS } from '../i18n/translations';
import type {
  ActiveTestSession,
  AttemptHistoryItem,
  LoksevaDisplayLanguageMode,
  LoksevaVisibility,
} from '../types';

interface LoksevaPapersViewProps {
  refreshKey?: number;
  onStartSession: (session: ActiveTestSession) => void;
  onOpenHistory: () => void;
  onBack: () => void;
}

export function LoksevaPapersView({
  refreshKey = 0,
  onStartSession,
  onOpenHistory,
  onBack,
}: LoksevaPapersViewProps) {
  const { language } = useTheme();
  const isMr = language === 'mr';

  const [visibility, setVisibility] = useState<LoksevaVisibility>('private');
  const [canEditVisibility, setCanEditVisibility] = useState(false);
  const [canAccess, setCanAccess] = useState(true);
  const [visSaving, setVisSaving] = useState(false);
  const [visLoading, setVisLoading] = useState(true);

  const [attempts, setAttempts] = useState<AttemptHistoryItem[]>([]);
  const [displayModeByPaper, setDisplayModeByPaper] = useState<
    Record<string, LoksevaDisplayLanguageMode>
  >({});
  const [startingPaperId, setStartingPaperId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setVisLoading(true);
    setError(null);
    try {
      const [visRes, attRes] = await Promise.all([
        api.getLoksevaVisibility().catch(() => ({
          visibility: 'private' as const,
          canEdit: false,
          canAccess: true,
        })),
        api.getAttempts().catch(() => ({ attempts: [] })),
      ]);
      setVisibility(visRes.visibility);
      setCanEditVisibility(visRes.canEdit);
      setCanAccess(visRes.canAccess);
      setAttempts(
        (attRes.attempts || []).filter((a) => a.testType === 'lokseva_practice')
      );
    } finally {
      setVisLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, refreshKey]);

  const statsByPaper = useMemo(() => {
    const map = new Map<string, { count: number; bestScorePct: number | null; latestAttemptId: number | null }>();
    for (const paper of LOKSEVA_PRACTICE_PAPERS) {
      const matching = attempts.filter(
        (a) =>
          a.paperId === paper.paperId ||
          (Array.isArray(a.topics) && a.topics.includes(paper.paperId)) ||
          LOKSEVA_PRACTICE_PAPERS.length === 1
      );
      let best: number | null = null;
      for (const m of matching) {
        best = best === null ? m.scorePercentage : Math.max(best, m.scorePercentage);
      }
      map.set(paper.paperId, {
        count: matching.length,
        bestScorePct: best,
        latestAttemptId: matching[0]?.attemptId ?? null,
      });
    }
    return map;
  }, [attempts]);

  const handleToggleVisibility = async (next: LoksevaVisibility) => {
    if (!canEditVisibility || visSaving || next === visibility) return;
    setVisSaving(true);
    setError(null);
    try {
      const res = await api.setLoksevaVisibility(next);
      setVisibility(res.visibility);
      setCanAccess(res.canAccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update visibility.');
    } finally {
      setVisSaving(false);
    }
  };

  const handleStartPaper = async (paper: LoksevaPaperMeta) => {
    if (!canAccess || startingPaperId) return;
    setStartingPaperId(paper.paperId);
    setError(null);
    const chosenMode = displayModeByPaper[paper.paperId] ?? 'bilingual';
    try {
      const session = await api.createLoksevaSession({
        paperId: paper.paperId,
        paperTitle: isMr ? paper.titleMr : paper.titleEn,
        trackId: paper.defaultTrackId,
        questions: paper.questions,
        durationMinutes: paper.durationMinutes,
        displayLanguageMode: chosenMode,
        sourceCredit: paper.sourceCredit,
      });
      onStartSession(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start practice paper.');
    } finally {
      setStartingPaperId(null);
    }
  };

  return (
    <main
      data-testid="lokseva-papers-section"
      className="pb-mobile-safe mx-auto w-full max-w-6xl space-y-5 overflow-x-clip px-4 py-5 sm:px-6 sm:py-7"
    >
      {/* Top Back + Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          data-testid="lokseva-back-btn"
          onClick={onBack}
          className={`threeui-tideform-btn inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold ${
            isMr ? 'font-marathi' : ''
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{isMr ? 'मुख्य डॅशबोर्ड' : 'Back to Dashboard'}</span>
        </button>

        <button
          type="button"
          data-testid="lokseva-history-btn"
          onClick={onOpenHistory}
          className={`threeui-tideform-btn inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold ${
            isMr ? 'font-marathi' : ''
          }`}
        >
          <TrendingUp className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
          <span>{isMr ? 'लोकसेवा इतिहास व आलेख' : 'Lokseva History & Charts'}</span>
        </button>
      </div>

      {/* Section Hero Banner with Credit & Access Visibility Control */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#001A38] bg-[#002B5B] px-2.5 py-1 text-[11px] font-bold text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31]">
                <BookMarked className="h-3.5 w-3.5" />
                <span className={isMr ? 'font-marathi' : ''}>
                  {isMr ? 'लोकसेवा सराव पेपर' : 'Lokseva Prac Paper'}
                </span>
              </span>
              <span
                data-testid="lokseva-source-credit"
                className="rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-1 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]"
              >
                Source: Lokseva Academy, Pune
              </span>
              <span
                data-testid="lokseva-visibility-badge"
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                  visibility === 'public'
                    ? 'border-[#1F6F50]/35 bg-[#1F6F50]/10 text-[#1F6F50] dark:text-[#6EE7B7]'
                    : 'border-[#D97706]/45 bg-[#FEF3C7] text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#78350F]/35 dark:text-[#FDE68A]'
                }`}
              >
                {visibility === 'public' ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                <span className={isMr ? 'font-marathi' : ''}>
                  {visibility === 'public'
                    ? isMr
                      ? 'सार्वजनिक (Public)'
                      : 'Public'
                    : isMr
                      ? 'खाजगी — फक्त मी (Private Default)'
                      : 'Private (Only Me)'}
                </span>
              </span>
            </div>

            <h1
              className={`text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr ? 'लोकसेवा सराव पेपर संच (स्वतंत्र विभाग)' : 'Lokseva Practice Papers (Isolated Archive)'}
            </h1>
            <p
              className={`max-w-2xl text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {isMr
                ? 'हे सराव पेपर मूळ छापील क्रमाने (शफलिंगशिवाय) द्विभाषिक स्वरूपात उपलब्ध आहेत. हे प्रश्न AI चाचणी बँक किंवा इतर मॉक चाचण्यांमध्ये मिसळले जात नाहीत.'
                : 'Fixed print-order practice papers from Lokseva Academy booklets. Completely separated from AI-generated mocks, subject tests, and seen-question pools.'}
            </p>
          </div>

          {/* Access Setting Toggle (Owner controls Private vs Public) */}
          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3 dark:border-[#333333] dark:bg-[#161616]">
            <div className={`mb-1.5 text-[11px] font-bold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'प्रवेश सेटिंग (Visibility Setting)' : 'Access Visibility'}
            </div>
            <div className="threeui-rocker inline-flex rounded-lg p-1 text-xs font-bold">
              <button
                type="button"
                data-testid="lokseva-vis-private"
                disabled={!canEditVisibility || visSaving}
                onClick={() => void handleToggleVisibility('private')}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 transition disabled:opacity-60 ${
                  visibility === 'private'
                    ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31]'
                    : 'text-[#57534E] dark:text-[#A89F91]'
                }`}
              >
                <Lock className="h-3 w-3" />
                <span>{isMr ? 'खाजगी (फक्त मी)' : 'Private (Only Me)'}</span>
              </button>
              <button
                type="button"
                data-testid="lokseva-vis-public"
                disabled={!canEditVisibility || visSaving}
                onClick={() => void handleToggleVisibility('public')}
                className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 transition disabled:opacity-60 ${
                  visibility === 'public'
                    ? 'bg-[#1F6F50] text-[#F9F5EB]'
                    : 'text-[#57534E] dark:text-[#A89F91]'
                }`}
              >
                <Globe className="h-3 w-3" />
                <span>{isMr ? 'सार्वजनिक (Public)' : 'Public'}</span>
              </button>
            </div>
            {!canEditVisibility && (
              <div className="mt-1 text-[10px] text-[#57534E] dark:text-[#A89F91]">
                {isMr ? 'केवळ मालक खाते हे सेटिंग बदलू शकते.' : 'Only owner account can change visibility.'}
              </div>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-[#EA5455]/45 bg-[#EA5455]/10 px-4 py-3 text-xs font-semibold text-[#EA5455] dark:text-[#FCA5A5]">
          {error}
        </div>
      )}

      {!visLoading && !canAccess ? (
        <div
          data-testid="lokseva-private-lock-notice"
          className="paper-card flex flex-col items-center justify-center rounded-2xl p-8 text-center"
        >
          <Lock className="h-10 w-10 text-[#EA5455] dark:text-[#C84B31]" />
          <h2 className={`mt-3 text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
            {isMr ? 'हा विभाग सध्या खाजगी (Private) आहे' : 'This Section Is Currently Private'}
          </h2>
          <p className={`mt-1 max-w-md text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
            {isMr
              ? 'या सराव पेपरचा प्रवेश केवळ मालक खात्यासाठी (Private) मर्यादित आहे. मालकाने सार्वजनिक केल्यानंतर पेपर उपलब्ध होईल.'
              : 'Access to this practice paper archive is restricted to the owner account until published.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {LOKSEVA_PRACTICE_PAPERS.map((paper) => {
            const st = statsByPaper.get(paper.paperId) ?? { count: 0, bestScorePct: null, latestAttemptId: null };
            const chosenMode = displayModeByPaper[paper.paperId] ?? 'bilingual';
            const verifiedCount = paper.questions.filter(
              (q) => q.verificationStatus !== 'needs_verification'
            ).length;
            const pendingCount = paper.questions.length - verifiedCount;
            const isStarting = startingPaperId === paper.paperId;

            return (
              <article
                key={paper.paperId}
                data-testid={`lokseva-paper-card-${paper.paperId}`}
                className="paper-card rounded-2xl p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tabular rounded border border-[#002B5B]/25 bg-[#002B5B]/8 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:border-[#ECDBBA]/30 dark:bg-[#ECDBBA]/10 dark:text-[#ECDBBA]">
                        {paper.questionCount} Qs • {paper.maxMarks} Marks
                      </span>
                      <span className="font-mono-tabular inline-flex items-center gap-1 rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]">
                        <Clock className="h-3 w-3 text-[#EA5455] dark:text-[#C84B31]" />
                        {isMr ? '१ तास (६० मि.)' : '1 Hour (60 min)'}
                      </span>
                      <span className="font-mono-tabular rounded border border-[#EA5455]/40 bg-[#EA5455]/10 px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:text-[#FDBA74]">
                        -{paper.negativeMarksPerIncorrect.toFixed(2)} (25%)
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-[#D97706]/40 bg-[#FEF3C7]/70 px-2 py-0.5 text-[10px] font-bold text-[#92400E] dark:border-[#F59E0B]/40 dark:bg-[#78350F]/30 dark:text-[#FDE68A]">
                        <ShieldAlert className="h-3 w-3" />
                        {verifiedCount} Verified • {pendingCount} Needs Review
                      </span>
                    </div>

                    <h2
                      className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-xl ${
                        isMr ? 'font-marathi' : 'font-display'
                      }`}
                    >
                      {paper.titleMr}
                    </h2>
                    <p
                      className={`text-xs text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isMr ? paper.subtitleMr : paper.subtitleEn}
                    </p>

                    {/* Attempts & Best Score Metrics */}
                    <div className="grid max-w-md grid-cols-2 gap-3 pt-1">
                      <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 px-3.5 py-2.5 dark:border-[#333333] dark:bg-[#161616]">
                        <div className={`text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                          {isMr ? 'सोडवलेले प्रयत्न' : 'Attempts Given'}
                        </div>
                        <div
                          data-testid="lokseva-attempts-count"
                          className="font-mono-tabular mt-0.5 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]"
                        >
                          {isMr ? TO_DEVANAGARI_DIGITS(st.count) : st.count}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#1F6F50]/30 bg-[#1F6F50]/8 px-3.5 py-2.5 dark:border-[#346751]/45 dark:bg-[#346751]/20">
                        <div className={`flex items-center gap-1 text-[11px] font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
                          <Award className="h-3.5 w-3.5" />
                          <span>{isMr ? 'सर्वोत्तम स्कोर' : 'Best Score'}</span>
                        </div>
                        <div
                          data-testid="lokseva-best-score"
                          className="font-mono-tabular mt-0.5 text-lg font-bold text-[#1F6F50] dark:text-[#6EE7B7]"
                        >
                          {st.bestScorePct !== null ? `${st.bestScorePct}%` : '—'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side: Language Mode + Launch CTA */}
                  <div className="flex w-full flex-col gap-3 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 dark:border-[#333333] dark:bg-[#161616] lg:w-80">
                    <div>
                      <div className={`mb-2 flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                        <Languages className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                        <span>{isMr ? 'पेपर भाषा निवडा' : 'Paper Display Mode'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            ['bilingual', isMr ? 'द्विभाषिक' : 'Bilingual'],
                            ['mr', isMr ? 'फक्त मराठी' : 'Marathi'],
                            ['en', isMr ? 'फक्त English' : 'English'],
                          ] as const
                        ).map(([mode, label]) => {
                          const active = chosenMode === mode;
                          return (
                            <button
                              key={mode}
                              type="button"
                              data-testid={`lokseva-mode-${paper.paperId}-${mode}`}
                              onClick={() =>
                                setDisplayModeByPaper((prev) => ({
                                  ...prev,
                                  [paper.paperId]: mode,
                                }))
                              }
                              className={`min-h-[36px] rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                                isMr ? 'font-marathi' : ''
                              } ${
                                active
                                  ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31]'
                                  : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={Boolean(startingPaperId)}
                      data-testid={`start-lokseva-${paper.paperId}`}
                      onClick={() => void handleStartPaper(paper)}
                      className={`threeui-keycap-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-60 ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {isStarting ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                      <span>
                        {isStarting
                          ? isMr
                            ? 'पेपर तयार होत आहे...'
                            : 'Preparing Paper...'
                          : isMr
                            ? 'पेपर सुरू करा'
                            : 'Start Practice Paper'}
                      </span>
                    </button>

                    <div className="flex items-start gap-1.5 text-[11px] leading-snug text-[#57534E] dark:text-[#A89F91]">
                      <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#002B5B] dark:text-[#ECDBBA]" />
                      <span className={isMr ? 'font-marathi' : ''}>
                        {isMr
                          ? 'अधिकृत छापील क्रमाने १०० प्रश्न. सुरुवात करण्यापूर्वी सूचना पृष्ठ दिसेल.'
                          : '100 fixed-order questions. Cover rules & timer options open before start.'}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
