import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Database,
  FileUp,
  Lightbulb,
  Loader2,
  Map as MapIcon,
  Search,
  Sparkles,
  Star,
  Target,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import tricksBankData from '../data/mpscTricksBank.json';
import { I18N, TO_DEVANAGARI_DIGITS } from '../i18n/translations';
import { ImportTricksPdfModal } from './ImportTricksPdfModal';
import type {
  TrickCardItem,
  TrickSubjectId,
  TrickSubjectMeta,
} from '../types';

interface TricksHubProps {
  onBack: () => void;
  onOpenMaps?: () => void;
}

const OFFLINE_SUBJECTS = tricksBankData.subjects as TrickSubjectMeta[];
const OFFLINE_TRICKS: TrickCardItem[] = (
  tricksBankData.tricks as TrickCardItem[]
).map((t) => ({ ...t, source: 'offline_bank' }));

function getBookmarkStorageKey(userId?: number): string {
  return `minus025_trick_bookmarks_${userId ?? 'guest'}`;
}

function readLocalBookmarks(userId?: number): string[] {
  try {
    const raw = localStorage.getItem(getBookmarkStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function writeLocalBookmarks(userId: number | undefined, ids: string[]): void {
  try {
    localStorage.setItem(getBookmarkStorageKey(userId), JSON.stringify(ids));
  } catch {
    // ignore storage quota errors
  }
}

export function TricksHub({ onBack, onOpenMaps }: TricksHubProps) {
  const { user } = useAuth();
  const { language } = useTheme();
  const t = I18N[language].tricks;
  const isMr = language === 'mr';

  const [activeSubject, setActiveSubject] = useState<'all' | TrickSubjectId>('all');
  const [activeTopic, setActiveTopic] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [reviewOnly, setReviewOnly] = useState(false);

  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() =>
    readLocalBookmarks(user?.id)
  );
  const [customTricks, setCustomTricks] = useState<TrickCardItem[]>([]);

  // Optional AI trick generator state
  const [aiTopic, setAiTopic] = useState('');
  const [aiSubject, setAiSubject] = useState<'auto' | TrickSubjectId>('auto');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{
    type: 'cached' | 'gemini' | 'fallback' | 'error';
    message: string;
  } | null>(null);
  const [pdfImportOpen, setPdfImportOpen] = useState(false);

  // Sync saved AI tricks + SQLite bookmarks cleanly without blocking offline bank
  useEffect(() => {
    let active = true;
    const localIds = readLocalBookmarks(user?.id);
    setBookmarkIds(localIds);

    api
      .getTricks()
      .then((res) => {
        if (!active) return;
        setCustomTricks(res.customTricks ?? []);
        const merged = Array.from(
          new Set([...(res.bookmarkIds ?? []), ...localIds])
        );
        setBookmarkIds(merged);
        writeLocalBookmarks(user?.id, merged);
      })
      .catch(() => {
        // Offline / unauthenticated fallback: built-in bank & localStorage still work
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const subjectLookup = useMemo(() => {
    const map = new Map<TrickSubjectId, TrickSubjectMeta>();
    for (const s of OFFLINE_SUBJECTS) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const allTricks = useMemo(() => {
    return [...customTricks, ...OFFLINE_TRICKS];
  }, [customTricks]);

  const bookmarkSet = useMemo(() => new Set(bookmarkIds), [bookmarkIds]);

  const needsReviewCount = useMemo(
    () =>
      allTricks.filter(
        (item) => item.verificationStatus === 'needs_review' || item.source === 'pdf_import'
      ).length,
    [allTricks]
  );

  const availableTopics = useMemo(() => {
    const topicSet = new Map<string, { mr: string; en: string }>();
    for (const item of allTricks) {
      if (activeSubject !== 'all' && item.subjectId !== activeSubject) continue;
      if (item.topic?.en) {
        topicSet.set(item.topic.en, item.topic);
      }
    }
    return Array.from(topicSet.values());
  }, [allTricks, activeSubject]);

  useEffect(() => {
    setActiveTopic('all');
  }, [activeSubject]);

  const subjectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('all', allTricks.length);
    for (const s of OFFLINE_SUBJECTS) counts.set(s.id, 0);
    for (const item of allTricks) {
      counts.set(item.subjectId, (counts.get(item.subjectId) ?? 0) + 1);
    }
    return counts;
  }, [allTricks]);

  const filteredTricks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTricks.filter((item) => {
      if (activeSubject !== 'all' && item.subjectId !== activeSubject) {
        return false;
      }
      if (activeTopic !== 'all' && item.topic?.en !== activeTopic) {
        return false;
      }
      if (bookmarkedOnly && !bookmarkSet.has(item.id)) {
        return false;
      }
      if (
        reviewOnly &&
        item.verificationStatus !== 'needs_review' &&
        item.source !== 'pdf_import'
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.title.mr,
        item.title.en,
        item.topic?.mr ?? '',
        item.topic?.en ?? '',
        item.concept?.mr ?? '',
        item.concept?.en ?? '',
        item.trick.mr,
        item.trick.en,
        item.example.mr,
        item.example.en,
        item.howMpscAsks.mr,
        item.howMpscAsks.en,
        item.trapAlert.mr,
        item.trapAlert.en,
        ...(item.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allTricks, activeSubject, activeTopic, bookmarkedOnly, reviewOnly, bookmarkSet, searchQuery]);

  const handleToggleBookmark = async (trickId: string) => {
    const currentlySaved = bookmarkSet.has(trickId);
    const nextSaved = !currentlySaved;
    const optimistic = nextSaved
      ? Array.from(new Set([...bookmarkIds, trickId]))
      : bookmarkIds.filter((id) => id !== trickId);

    setBookmarkIds(optimistic);
    writeLocalBookmarks(user?.id, optimistic);

    try {
      const res = await api.toggleTrickBookmark(trickId, nextSaved);
      setBookmarkIds(res.bookmarkIds);
      writeLocalBookmarks(user?.id, res.bookmarkIds);
    } catch {
      // Keep localStorage bookmark if offline
    }
  };

  const handleGenerateAiTrick = async (e: FormEvent) => {
    e.preventDefault();
    const clean = aiTopic.trim();
    if (clean.length < 2 || aiLoading) return;

    setAiLoading(true);
    setAiFeedback(null);

    try {
      const res = await api.generateTrick({
        topic: clean,
        subjectId: aiSubject === 'auto' ? undefined : aiSubject,
      });

      setCustomTricks((prev) => {
        const filtered = prev.filter((item) => item.id !== res.trick.id);
        return [res.trick, ...filtered];
      });
      setActiveSubject(res.trick.subjectId);
      setSearchQuery('');
      setBookmarkedOnly(false);
      setAiTopic('');

      if (res.cached) {
        setAiFeedback({ type: 'cached', message: t.cachedPill });
      } else if (res.source === 'curated_fallback') {
        setAiFeedback({ type: 'fallback', message: t.fallbackPill });
      } else {
        setAiFeedback({
          type: 'gemini',
          message: isMr
            ? 'नवीन AI ट्रिक तुमच्या लायब्ररीत जतन केली!'
            : 'New AI trick generated and saved to your library!',
        });
      }
    } catch (err) {
      setAiFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : isMr
            ? 'ट्रिक तयार करताना अडचण आली.'
            : 'Failed to generate trick.',
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleDeleteCustomTrick = async (trickId: string) => {
    setCustomTricks((prev) => prev.filter((c) => c.id !== trickId));
    setBookmarkIds((prev) => {
      const next = prev.filter((id) => id !== trickId);
      writeLocalBookmarks(user?.id, next);
      return next;
    });
    try {
      await api.deleteCustomTrick(trickId);
    } catch {
      // ignore if offline
    }
  };

  return (
    <main
      data-testid="tricks-hub-view"
      className="pb-mobile-safe mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6"
    >
      {/* Top Bar & Title */}
      <section className="paper-card rounded-xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                data-testid="tricks-back-btn"
                className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className={isMr ? 'font-marathi leading-none' : ''}>
                  {t.backDashboard}
                </span>
              </button>
              <span
                data-testid="tricks-offline-badge"
                className={`inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-1 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${
                  isMr ? 'font-marathi' : 'font-mono-tabular'
                }`}
              >
                <Database className="h-3 w-3" />
                {t.offlineBadge}
              </span>
            </div>

            <h1
              data-testid="tricks-hub-title"
              className={`pt-1 text-xl font-bold tracking-tight text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {t.title}
            </h1>
            <p
              className={`text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-center">
            {onOpenMaps && (
              <button
                type="button"
                onClick={onOpenMaps}
                data-testid="tricks-open-maps-btn"
                className={`threeui-tideform-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi leading-none' : ''
                }`}
              >
                <MapIcon className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                <span>{isMr ? 'नकाशे पहा' : 'MH Maps'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPdfImportOpen(true)}
              data-testid="open-pdf-import-btn"
              className={`threeui-tideform-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi leading-none' : ''
              }`}
            >
              <FileUp className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
              <span>{t.importPdfBtn}</span>
            </button>

            <span
              data-testid="tricks-count-badge"
              className={`rounded-lg border border-[#E4DCCF] bg-[#F9F5EB] px-3 py-1.5 text-xs font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-mono-tabular'
              }`}
            >
              {t.countLabel(filteredTricks.length)}
            </span>
          </div>
        </div>

        {/* Optional Secondary AI Trick Generator (SQLite Cached) */}
        <form
          onSubmit={handleGenerateAiTrick}
          className="mt-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/75 p-3 dark:border-[#333333] dark:bg-[#161616]/75"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Sparkles className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#EA5455] dark:text-[#C84B31]" />
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={t.aiPromptPlaceholder}
                data-testid="ai-trick-topic-input"
                maxLength={160}
                className={`w-full rounded-lg border border-[#E4DCCF] bg-white py-2 pr-3 pl-9 text-xs text-[#002B5B] placeholder-[#57534E]/75 focus:border-[#002B5B] focus:outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:placeholder-[#A89F91]/70 dark:focus:border-[#C84B31] sm:text-sm ${
                  isMr ? 'font-marathi' : ''
                }`}
              />
            </div>

            <select
              value={aiSubject}
              onChange={(e) =>
                setAiSubject(e.target.value as 'auto' | TrickSubjectId)
              }
              aria-label="Subject for new AI trick"
              data-testid="ai-trick-subject-select"
              className={`rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-2 text-xs font-semibold text-[#002B5B] focus:border-[#002B5B] focus:outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              <option value="auto">{t.aiSubjectAuto}</option>
              {OFFLINE_SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.id}>
                  {isMr ? subj.mr : subj.en}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={aiLoading || aiTopic.trim().length < 2}
              data-testid="ai-trick-generate-btn"
              className={`threeui-keycap-crimson inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                isMr ? 'font-marathi leading-none' : ''
              }`}
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.aiGeneratingBtn}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t.aiGenerateBtn}</span>
                </>
              )}
            </button>
          </div>

          {aiFeedback && (
            <div
              data-testid="ai-trick-feedback"
              className={`mt-2.5 flex items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                aiFeedback.type === 'error'
                  ? 'border-[#EA5455]/40 bg-[#EA5455]/10 text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]'
                  : 'border-[#1F6F50]/30 bg-[#1F6F50]/10 text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/20 dark:text-[#6EE7B7]'
              }`}
            >
              <span className={isMr ? 'font-marathi' : ''}>
                {aiFeedback.message}
              </span>
              <button
                type="button"
                onClick={() => setAiFeedback(null)}
                aria-label="Dismiss notice"
                className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </form>

        {/* Search Bar + Bookmarked Filter */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#A89F91]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              data-testid="tricks-search-input"
              className={`w-full rounded-lg border border-[#E4DCCF] bg-white py-2 pr-8 pl-9 text-sm text-[#002B5B] placeholder-[#57534E]/75 focus:border-[#002B5B] focus:outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:placeholder-[#A89F91]/70 dark:focus:border-[#C84B31] ${
                isMr ? 'font-marathi' : ''
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[#57534E] hover:text-[#EA5455] dark:text-[#A89F91]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((prev) => !prev)}
            data-testid="tricks-bookmark-filter-btn"
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
              isMr ? 'font-marathi leading-none' : ''
            } ${
              bookmarkedOnly
                ? 'border-[#EA5455] bg-[#EA5455] text-white dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'threeui-tideform-btn'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                bookmarkedOnly ? 'fill-current' : 'text-[#EA5455] dark:text-[#C84B31]'
              }`}
            />
            <span>{t.bookmarkedOnly}</span>
            <span className="font-mono-tabular">
              ({isMr ? TO_DEVANAGARI_DIGITS(bookmarkIds.length) : bookmarkIds.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setReviewOnly((prev) => !prev)}
            data-testid="tricks-needs-review-filter-btn"
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition ${
              isMr ? 'font-marathi leading-none' : ''
            } ${
              reviewOnly
                ? 'border-[#C84B31] bg-[#C84B31] text-white'
                : 'threeui-tideform-btn'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#FDBA74]" />
            <span>{t.needsReviewOnly(needsReviewCount)}</span>
          </button>
        </div>

        {/* Mobile 3x3 Square Bento Subject Filter Tiles (< 640px) */}
        <div
          role="tablist"
          aria-label="Trick Subjects Mobile Bento"
          className="mt-4 grid grid-cols-3 gap-2 sm:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSubject === 'all'}
            data-testid="mobile-tricks-tab-all"
            onClick={() => setActiveSubject('all')}
            className={`flex aspect-square flex-col justify-between rounded-2xl border p-2.5 text-left transition ${
              activeSubject === 'all'
                ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
            }`}
          >
            <span className="font-mono-tabular text-base font-bold leading-none">
              {isMr
                ? TO_DEVANAGARI_DIGITS(subjectCounts.get('all') ?? 0)
                : subjectCounts.get('all') ?? 0}
            </span>
            <span className={`text-[11px] font-bold leading-tight ${isMr ? 'font-marathi' : ''}`}>
              {t.allSubjects}
            </span>
          </button>

          {OFFLINE_SUBJECTS.map((subj) => {
            const isSelected = activeSubject === subj.id;
            const count = subjectCounts.get(subj.id) ?? 0;
            return (
              <button
                key={`mob-${subj.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`mobile-tricks-tab-${subj.id}`}
                onClick={() => setActiveSubject(subj.id)}
                className={`flex aspect-square flex-col justify-between rounded-2xl border p-2.5 text-left transition ${
                  isSelected
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                }`}
              >
                <span className="font-mono-tabular text-base font-bold leading-none opacity-85">
                  {isMr ? TO_DEVANAGARI_DIGITS(count) : count}
                </span>
                <span className={`text-[11px] font-bold leading-tight ${isMr ? 'font-marathi' : ''}`}>
                  {isMr ? subj.shortMr : subj.shortEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* 8 Subject Filter Tabs (+ All) — Tablet & Desktop */}
        <div
          role="tablist"
          aria-label="Trick Subjects"
          className="mt-4 hidden flex-wrap gap-1.5 sm:flex sm:gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSubject === 'all'}
            data-testid="tricks-tab-all"
            onClick={() => setActiveSubject('all')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              isMr ? 'font-marathi' : ''
            } ${
              activeSubject === 'all'
                ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
            }`}
          >
            <span>{t.allSubjects}</span>
            <span className="font-mono-tabular opacity-80">
              {isMr
                ? TO_DEVANAGARI_DIGITS(subjectCounts.get('all') ?? 0)
                : subjectCounts.get('all') ?? 0}
            </span>
          </button>

          {OFFLINE_SUBJECTS.map((subj) => {
            const isSelected = activeSubject === subj.id;
            const count = subjectCounts.get(subj.id) ?? 0;
            return (
              <button
                key={subj.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`tricks-tab-${subj.id}`}
                onClick={() => setActiveSubject(subj.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  isMr ? 'font-marathi' : ''
                } ${
                  isSelected
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                }`}
              >
                <span className="sm:hidden">{isMr ? subj.shortMr : subj.shortEn}</span>
                <span className="hidden sm:inline">{isMr ? subj.mr : subj.en}</span>
                <span className="font-mono-tabular opacity-75">
                  {isMr ? TO_DEVANAGARI_DIGITS(count) : count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Topic Filter Pills (Organized by Subject + Topic) */}
        {availableTopics.length > 0 && (
          <div
            data-testid="tricks-topic-filter-bar"
            className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E4DCCF]/70 pt-3 dark:border-[#333333]"
          >
            <button
              type="button"
              onClick={() => setActiveTopic('all')}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                isMr ? 'font-marathi' : ''
              } ${
                activeTopic === 'all'
                  ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'border-[#E4DCCF] bg-white text-[#57534E] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]'
              }`}
            >
              {t.allTopics}
            </button>
            {availableTopics.map((tp) => {
              const active = activeTopic === tp.en;
              return (
                <button
                  key={tp.en}
                  type="button"
                  data-testid={`tricks-topic-pill-${tp.en}`}
                  onClick={() => setActiveTopic(tp.en)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    isMr ? 'font-marathi' : ''
                  } ${
                    active
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'border-[#E4DCCF] bg-white text-[#002B5B] hover:border-[#002B5B]/60 dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                  }`}
                >
                  {isMr ? tp.mr : tp.en}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Trick Cards Grid */}
      {filteredTricks.length === 0 ? (
        <section className="paper-card rounded-xl p-8 text-center">
          <Zap className="mx-auto h-8 w-8 text-[#EA5455] dark:text-[#C84B31]" />
          <h2
            className={`mt-2 text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
              isMr ? 'font-marathi' : 'font-display'
            }`}
          >
            {t.emptyTitle}
          </h2>
          <p
            className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            {t.emptyDesc}
          </p>
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {filteredTricks.map((card) => {
            const subj = subjectLookup.get(card.subjectId);
            const isBookmarked = bookmarkSet.has(card.id);
            const isCustom = card.source !== 'offline_bank';

            return (
              <article
                key={card.id}
                data-testid={`trick-card-${card.id}`}
                className="paper-card flex flex-col justify-between rounded-xl p-4 sm:p-5"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {subj && (
                          <span
                            className={`rounded border border-[#002B5B]/20 bg-[#002B5B]/8 px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:border-[#ECDBBA]/25 dark:bg-[#ECDBBA]/10 dark:text-[#ECDBBA] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            {isMr ? subj.mr : subj.en}
                          </span>
                        )}
                        {card.topic && (
                          <span
                            className={`rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2 py-0.5 text-[11px] font-semibold text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            {isMr ? card.topic.mr : card.topic.en}
                          </span>
                        )}
                        {card.verificationStatus === 'needs_review' ||
                        card.source === 'pdf_import' ? (
                          <span
                            data-testid={`trick-needs-review-${card.id}`}
                            className={`inline-flex items-center gap-1 rounded border border-[#D97706]/40 bg-[#D97706]/10 px-2 py-0.5 text-[10px] font-bold text-[#B45309] dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/15 dark:text-[#FCD34D] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <AlertTriangle className="h-3 w-3" />
                            {t.needsReviewBadge}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2 py-0.5 text-[10px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7] ${
                              isMr ? 'font-marathi' : ''
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {t.verifiedBadge}
                          </span>
                        )}
                        {isCustom && (
                          <span className="inline-flex items-center gap-1 rounded border border-[#EA5455]/35 bg-[#EA5455]/10 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-[#EA5455] dark:border-[#C84B31]/45 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
                            {card.source === 'pdf_import' ? (
                              <FileUp className="h-2.5 w-2.5" />
                            ) : (
                              <Sparkles className="h-2.5 w-2.5" />
                            )}
                            {card.source === 'pdf_import'
                              ? t.pdfImportBadge
                              : card.source === 'gemini'
                              ? 'Gemini AI'
                              : 'Custom Template'}
                          </span>
                        )}
                      </div>

                      <h2
                        className={`text-base font-bold leading-snug text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : 'font-display'
                        }`}
                      >
                        {isMr ? card.title.mr : card.title.en}
                      </h2>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(card.id)}
                        data-testid={`bookmark-trick-${card.id}`}
                        title={isBookmarked ? t.bookmarkSaved : t.bookmarkAdd}
                        aria-label={isBookmarked ? t.bookmarkSaved : t.bookmarkAdd}
                        className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-bold transition ${
                          isBookmarked
                            ? 'border-[#EA5455] bg-[#EA5455]/12 text-[#EA5455] dark:border-[#C84B31] dark:bg-[#C84B31]/20 dark:text-[#FDBA74]'
                            : 'border-[#E4DCCF] bg-white text-[#57534E] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
                        />
                        <span className="hidden sm:inline">
                          {isBookmarked ? t.bookmarkSaved : t.bookmarkAdd}
                        </span>
                      </button>

                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomTrick(card.id)}
                          title="Delete custom trick"
                          aria-label="Delete custom trick"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E4DCCF] bg-white text-[#57534E] hover:border-[#EA5455] hover:text-[#EA5455] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Needs-Review Alert Note (when uncertain/dynamic) */}
                  {card.verificationNote && (
                    <div
                      className={`mt-3 flex items-start gap-2 rounded-lg border border-[#D97706]/35 bg-[#D97706]/8 px-3 py-2 text-[11px] font-medium text-[#92400E] dark:border-[#F59E0B]/35 dark:bg-[#F59E0B]/12 dark:text-[#FDE68A] ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{isMr ? card.verificationNote.mr : card.verificationNote.en}</span>
                    </div>
                  )}

                  {/* 4 Structured Parts: Short Concept, Memory Trick, One Example, Common Mistake */}
                  <div className="mt-3.5 space-y-3 text-xs sm:text-[13px]">
                    {/* 1. Short Concept */}
                    {card.concept && (
                      <div className="rounded-lg border-l-4 border-[#1F6F50] bg-[#1F6F50]/[0.06] p-3 dark:border-[#346751] dark:bg-[#346751]/18">
                        <div
                          className={`flex items-center gap-1.5 text-xs font-bold text-[#1F6F50] dark:text-[#6EE7B7] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          <Lightbulb className="h-3.5 w-3.5" />
                          <span>{t.sectionConcept}</span>
                        </div>
                        <p
                          className={`mt-1.5 whitespace-pre-line leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          {isMr ? card.concept.mr : card.concept.en}
                        </p>
                      </div>
                    )}

                    {/* 2. Memory Trick */}
                    <div className="rounded-lg border-l-4 border-[#002B5B] bg-[#002B5B]/[0.04] p-3 dark:border-[#ECDBBA] dark:bg-[#ECDBBA]/[0.06]">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                        <span>{t.sectionTrick}</span>
                      </div>
                      <p
                        className={`mt-1.5 whitespace-pre-line leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {isMr ? card.trick.mr : card.trick.en}
                      </p>
                    </div>

                    {/* 3. One Worked Example */}
                    <div className="rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/85 p-3 dark:border-[#333333] dark:bg-[#161616]/85">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <BookOpenCheck className="h-3.5 w-3.5 text-[#002B5B] dark:text-[#ECDBBA]" />
                        <span>{t.sectionExample}</span>
                      </div>
                      <p
                        className={`mt-1.5 whitespace-pre-line leading-relaxed text-[#57534E] dark:text-[#A89F91] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {isMr ? card.example.mr : card.example.en}
                      </p>
                    </div>

                    {/* Compact PYQ Pattern Footnote */}
                    {card.howMpscAsks && (
                      <div className="flex items-start gap-1.5 rounded-lg border border-[#E4DCCF]/70 bg-white/70 px-3 py-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#A89F91]">
                        <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#002B5B] dark:text-[#ECDBBA]" />
                        <span className={isMr ? 'font-marathi' : ''}>
                          <strong className="text-[#002B5B] dark:text-[#ECDBBA]">{t.sectionHowAsks}: </strong>
                          {isMr ? card.howMpscAsks.mr : card.howMpscAsks.en}
                        </span>
                      </div>
                    )}

                    {/* 4. -0.25 Trap Alert */}
                    <div className="rounded-lg border-l-4 border-[#EA5455] bg-[#EA5455]/[0.08] p-3 dark:border-[#C84B31] dark:bg-[#C84B31]/18">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>{t.sectionTrapAlert}</span>
                      </div>
                      <p
                        className={`mt-1.5 whitespace-pre-line leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                          isMr ? 'font-marathi' : ''
                        }`}
                      >
                        {isMr ? card.trapAlert.mr : card.trapAlert.en}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {pdfImportOpen && (
        <ImportTricksPdfModal
          subjects={OFFLINE_SUBJECTS}
          onClose={() => setPdfImportOpen(false)}
          onImported={(savedCards, count) => {
            if (savedCards.length > 0) {
              setCustomTricks((prev) => {
                const savedIds = new Set(savedCards.map((c) => c.id));
                return [...savedCards, ...prev.filter((item) => !savedIds.has(item.id))];
              });
              setActiveSubject(savedCards[0].subjectId);
              setSearchQuery('');
              setBookmarkedOnly(false);
            }
            setAiFeedback({
              type: 'gemini',
              message: t.importSuccess(count || savedCards.length),
            });
            setPdfImportOpen(false);
          }}
        />
      )}
    </main>
  );
}
