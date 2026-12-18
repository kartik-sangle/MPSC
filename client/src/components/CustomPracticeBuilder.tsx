import { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileText, Plus, RefreshCw, ShieldCheck, Sparkles, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { getLocalizedSubjectName } from '../i18n/translations';
import type { ActiveTestSession, ExamTrack, ExamTrackId } from '../types';

interface CustomPracticeBuilderProps {
  open: boolean;
  onClose: () => void;
  tracks: ExamTrack[];
  defaultTrackId: ExamTrackId;
  onSessionReady: (session: ActiveTestSession) => void;
}

interface SavedRefItem {
  id: number;
  title: string;
  subject: string;
  topic: string;
  content: string;
  createdAt: string;
}

export function CustomPracticeBuilder({
  open,
  onClose,
  tracks,
  defaultTrackId,
  onSessionReady,
}: CustomPracticeBuilderProps) {
  const { language } = useTheme();
  const isMr = language === 'mr';

  const [trackId, setTrackId] = useState<ExamTrackId>(defaultTrackId);
  const selectedTrack = useMemo(
    () => tracks.find((t) => t.id === trackId) ?? tracks[0],
    [tracks, trackId]
  );

  const [subject, setSubject] = useState<string>('');
  const [topic, setTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [targetLang, setTargetLang] = useState<'mr' | 'en'>(language);
  const [count, setCount] = useState<number>(10);

  const [references, setReferences] = useState<SavedRefItem[]>([]);
  const [selectedRefId, setSelectedRefId] = useState<number | ''>('');
  const [refTitle, setRefTitle] = useState('');
  const [refContent, setRefContent] = useState('');
  const [showRefForm, setShowRefForm] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [savingRef, setSavingRef] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTrackId(defaultTrackId);
  }, [defaultTrackId]);

  useEffect(() => {
    setTargetLang(language);
  }, [language, open]);

  useEffect(() => {
    if (selectedTrack && selectedTrack.subjects.length > 0) {
      setSubject((prev) =>
        selectedTrack.subjects.some((s) => s.subject === prev)
          ? prev
          : selectedTrack.subjects[0].subject
      );
    }
  }, [selectedTrack]);

  useEffect(() => {
    if (!open) return;
    api
      .getReferenceMaterials()
      .then((res) => setReferences(res.references))
      .catch(() => {});
  }, [open]);

  if (!open || !selectedTrack) return null;

  const activeSubjectMeta =
    selectedTrack.subjects.find((s) => s.subject === subject) ?? selectedTrack.subjects[0];

  const handleSaveReference = async () => {
    if (!refTitle.trim() || refContent.trim().length < 30) {
      setError(
        isMr
          ? 'संदर्भ साहित्यासाठी शीर्षक आणि किमान ३० अक्षरांचा मजकूर द्या.'
          : 'Enter a reference title and at least 30 characters of factual text.'
      );
      return;
    }
    setSavingRef(true);
    setError(null);
    try {
      const res = await api.createReferenceMaterial({
        title: refTitle.trim(),
        subject: subject || 'Polity',
        topic: topic.trim(),
        content: refContent.trim(),
      });
      setReferences((prev) => [res.reference, ...prev]);
      setSelectedRefId(res.reference.id);
      setShowRefForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save reference material.');
    } finally {
      setSavingRef(false);
    }
  };

  const handleDeleteReference = async (id: number) => {
    try {
      await api.deleteReferenceMaterial(id);
      setReferences((prev) => prev.filter((r) => r.id !== id));
      if (selectedRefId === id) setSelectedRefId('');
    } catch {
      // ignore
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    try {
      const session = await api.generateCustomTest({
        trackId: selectedTrack.id,
        subject: activeSubjectMeta?.subject || subject,
        topic: topic.trim() || activeSubjectMeta?.subject || subject,
        difficulty,
        language: targetLang,
        count,
        referenceMaterialId: typeof selectedRefId === 'number' ? selectedRefId : undefined,
        referenceTitle: !selectedRefId && refTitle.trim() ? refTitle.trim() : undefined,
        referenceContent: !selectedRefId && refContent.trim().length >= 30 ? refContent.trim() : undefined,
      });
      onSessionReady(session);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create practice quiz.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="custom-practice-modal"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="paper-card max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCF] pb-4 dark:border-[#333333]">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded border border-[#1F6F50]/30 bg-[#1F6F50]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className={isMr ? 'font-marathi' : ''}>
                {isMr ? 'दुहेरी AI पडताळणी • डेटाबेस जतन' : '2nd-AI Blind Verified • DB Reused'}
              </span>
            </div>
            <h2
              className={`mt-2 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {isMr ? 'विषय, घटक व संदर्भानुसार सराव संच' : 'Custom Topic & Reference Practice Builder'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="threeui-tideform-btn inline-flex h-9 w-9 items-center justify-center rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleGenerate} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl border border-[#EA5455]/50 bg-[#EA5455]/10 px-3.5 py-2.5 text-xs font-semibold text-[#EA5455]">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {/* Exam Track */}
            <div>
              <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'परीक्षा (Exam Track)' : 'Exam Track'}
              </label>
              <select
                value={selectedTrack.id}
                onChange={(e) => setTrackId(e.target.value as ExamTrackId)}
                data-testid="custom-track-select"
                className="min-h-[44px] w-full rounded-xl border border-[#E4DCCF] bg-white px-3 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]"
              >
                {tracks.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {isMr ? tr.marathiTitle : tr.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'विषय (Subject)' : 'Subject'}
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                data-testid="custom-subject-select"
                className="min-h-[44px] w-full rounded-xl border border-[#E4DCCF] bg-white px-3 text-xs font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]"
              >
                {selectedTrack.subjects.map((s) => (
                  <option key={s.subject} value={s.subject}>
                    {getLocalizedSubjectName(s.subject, language)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Topic + Quick Suggestions */}
          <div>
            <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'घटक / उपविषय (Topic)' : 'Topic / Sub-topic'}
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              data-testid="custom-topic-input"
              placeholder={
                isMr
                  ? 'उदा. मूलभूत हक्क, ७३ वी घटनादुरुस्ती, गोदावरी खोरे...'
                  : 'e.g. Fundamental Rights, 73rd Amendment, Godavari Basin...'
              }
              className={`min-h-[44px] w-full rounded-xl border border-[#E4DCCF] bg-white px-3 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : ''
              }`}
            />
            {activeSubjectMeta?.highYieldTopics && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeSubjectMeta.highYieldTopics.slice(0, 3).map((ht, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTopic(ht.slice(0, 80))}
                    className="rounded-full border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-1 text-[11px] font-medium text-[#57534E] hover:border-[#002B5B] hover:text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]"
                  >
                    + {ht.slice(0, 48)}
                    {ht.length > 48 ? '…' : ''}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {/* Difficulty */}
            <div>
              <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'काठिण्य पातळी' : 'Difficulty'}
              </label>
              <div className="threeui-rocker grid grid-cols-3 rounded-xl p-1">
                {(['easy', 'medium', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`min-h-[36px] rounded-lg px-2 text-xs font-bold capitalize transition ${
                      isMr ? 'font-marathi' : ''
                    } ${
                      difficulty === d
                        ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                        : 'text-[#57534E] dark:text-[#A89F91]'
                    }`}
                  >
                    {isMr ? (d === 'easy' ? 'सोपा' : d === 'medium' ? 'मध्यम' : 'कठीण') : d}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'मुख्य भाषा' : 'Language Focus'}
              </label>
              <div className="threeui-rocker grid grid-cols-2 rounded-xl p-1">
                {(['mr', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setTargetLang(l)}
                    className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition ${
                      targetLang === l
                        ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                        : 'text-[#57534E] dark:text-[#A89F91]'
                    }`}
                  >
                    {l === 'mr' ? 'मराठी' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* Count */}
            <div>
              <label className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'प्रश्न संख्या' : 'Questions'}
              </label>
              <div className="threeui-rocker grid grid-cols-4 rounded-xl p-1">
                {[5, 10, 15, 25].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    className={`font-mono-tabular min-h-[36px] rounded-lg text-xs font-bold transition ${
                      count === n
                        ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                        : 'text-[#57534E] dark:text-[#A89F91]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reference Material Grounding */}
          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3.5 dark:border-[#333333] dark:bg-[#161616]/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                <BookOpen className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                <span className={isMr ? 'font-marathi' : ''}>
                  {isMr
                    ? 'अधिकृत संदर्भ साहित्य (ऐच्छिक — स्रोत बनवले जात नाहीत)'
                    : 'Reference Material Grounding (Optional — Never Invents Sources)'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowRefForm((v) => !v)}
                className="threeui-tideform-btn inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isMr ? 'नवीन संदर्भ जोडा' : 'Add Reference Notes'}</span>
              </button>
            </div>

            {references.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                <select
                  value={selectedRefId}
                  onChange={(e) => setSelectedRefId(e.target.value ? Number(e.target.value) : '')}
                  className="min-h-[40px] w-full rounded-lg border border-[#E4DCCF] bg-white px-2.5 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                >
                  <option value="">
                    {isMr ? '-- संदर्भ न निवडता MPSC अभ्यासक्रम वापरा --' : '-- No Reference (Use Verified MPSC Syllabus) --'}
                  </option>
                  {references.map((ref) => (
                    <option key={ref.id} value={ref.id}>
                      {ref.title} ({ref.subject})
                    </option>
                  ))}
                </select>
                {typeof selectedRefId === 'number' && (
                  <div className="flex items-center justify-between text-[11px] text-[#57534E] dark:text-[#A89F91]">
                    <span className="inline-flex items-center gap-1">
                      <FileText className="h-3 w-3" />
                      {references.find((r) => r.id === selectedRefId)?.content.slice(0, 85)}…
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteReference(selectedRefId)}
                      className="text-[#EA5455] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {showRefForm && (
              <div className="mt-3 space-y-2.5 border-t border-[#E4DCCF] pt-3 dark:border-[#333333]">
                <input
                  type="text"
                  value={refTitle}
                  onChange={(e) => setRefTitle(e.target.value)}
                  placeholder={isMr ? 'संदर्भाचे नाव (उदा. आर्थिक पाहणी २०२५-२६)' : 'Reference Title (e.g. MH Economic Survey 2025-26)'}
                  className="min-h-[40px] w-full rounded-lg border border-[#E4DCCF] bg-white px-3 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                />
                <textarea
                  rows={4}
                  value={refContent}
                  onChange={(e) => setRefContent(e.target.value)}
                  placeholder={
                    isMr
                      ? 'येथे अधिकृत नोट्स / उतारा पेस्ट करा (याच मजकुरावर आधारित तथ्यपूर्ण प्रश्न तयार होतील)...'
                      : 'Paste factual notes / official extract here (all factual questions will strictly cite this text)...'
                  }
                  className="w-full rounded-lg border border-[#E4DCCF] bg-white p-2.5 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={savingRef}
                    onClick={handleSaveReference}
                    className="threeui-tideform-btn rounded-lg px-3 py-1.5 text-xs font-bold"
                  >
                    {savingRef ? 'Saving...' : isMr ? 'संदर्भ जतन करा' : 'Save Reference'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCF] pt-4 dark:border-[#333333]">
            <p className={`text-[11px] text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr
                ? 'सर्व तयार केलेले व पडताळलेले प्रश्न डेटाबेसमध्ये जतन करून पुन्हा वापरले जातात.'
                : 'Approved questions are stored in the DB for reuse across sessions.'}
            </p>
            <button
              type="submit"
              disabled={generating}
              data-testid="custom-generate-submit-btn"
              className="threeui-keycap-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-60 sm:w-auto"
            >
              {generating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>{isMr ? 'दुहेरी AI पडताळणी सुरू...' : 'Generating & Verifying (2nd AI)...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{isMr ? 'सराव चाचणी सुरू करा' : 'Build & Start Quiz'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
