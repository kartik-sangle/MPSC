import React, { useEffect, useState } from 'react';
import { BarChart3, FileText, Sparkles, Upload, X } from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { ExamTrack, ExamTrackId, PyqAnalysisRecord } from '../types';

interface PyqAnalyzerModalProps {
  open: boolean;
  tracks: ExamTrack[];
  initialTrackId: ExamTrackId;
  onClose: () => void;
}

export function PyqAnalyzerModal({
  open,
  tracks,
  initialTrackId,
  onClose,
}: PyqAnalyzerModalProps) {
  const { language } = useTheme();
  const [selectedTrackId, setSelectedTrackId] = useState<ExamTrackId>(initialTrackId);
  const [activeTab, setActiveTab] = useState<'blueprint' | 'ai-upload'>('blueprint');

  const [title, setTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [analyses, setAnalyses] = useState<PyqAnalysisRecord[]>([]);
  const [activeAnalysis, setActiveAnalysis] = useState<PyqAnalysisRecord | null>(null);

  const isMr = language === 'mr';

  useEffect(() => {
    setSelectedTrackId(initialTrackId);
  }, [initialTrackId]);

  useEffect(() => {
    if (!open) return;
    api
      .getPyqAnalyses()
      .then((res) => {
        setAnalyses(res.analyses);
        setActiveAnalysis((prev) => prev ?? (res.analyses[0] || null));
      })
      .catch(() => {});
  }, [open]);

  if (!open) return null;

  const currentTrack = tracks.find((t) => t.id === selectedTrackId) ?? tracks[0];

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append('trackId', selectedTrackId);
      if (title.trim()) formData.append('title', title.trim());
      if (textContent.trim()) formData.append('textContent', textContent.trim());
      if (selectedFile) formData.append('file', selectedFile);

      const record = await api.analyzePyq(formData);
      setAnalyses((prev) => [record, ...prev]);
      setActiveAnalysis(record);
      setTextContent('');
      setTitle('');
      setSelectedFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze pattern.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div
      data-testid="pyq-analyzer-modal"
      className="fixed inset-x-0 top-0 bottom-16 z-[75] flex items-center justify-center bg-[#002B5B]/45 p-2.5 backdrop-blur-sm dark:bg-black/75 sm:inset-0 sm:p-4"
    >
      <div className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#E4DCCF] bg-[#FFFFFF] dark:border-[#333333] dark:bg-[#222222] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4DCCF] px-6 py-4 dark:border-[#333333]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#001A38] bg-[#002B5B] text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div>
              <h2 className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : 'font-display'}`}>
                {isMr ? 'मायनस ०.२५ • MPSC २०२६ भारांश व पॅटर्न विश्लेषक' : 'मायनस ०.२५ • MPSC 2026 Weightage & Pattern Analyzer'}
              </h2>
              <p className={`text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
                {isMr
                  ? 'अभ्यासक्रम भारांश, प्रश्नांचा कल आणि कस्टम नोट्स/अभ्यासक्रम PDF विश्लेषण'
                  : 'Syllabus blueprint, topic frequency trends & custom notes/syllabus PDF analyzer'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="threeui-tideform-btn rounded-lg p-1.5 text-[#57534E] dark:text-[#A89F91]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Track & Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCF] bg-[#F9F5EB] px-6 py-3 dark:border-[#333333] dark:bg-[#161616]">
          <div className="flex items-center gap-2">
            <label className={`text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'परीक्षा विभाग:' : 'Exam Track:'}
            </label>
            <select
              value={selectedTrackId}
              onChange={(e) => setSelectedTrackId(e.target.value as ExamTrackId)}
              className="rounded-lg border border-[#E4DCCF] bg-white px-3 py-1.5 text-xs font-semibold text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.category}] {t.title}
                </option>
              ))}
            </select>
          </div>

          <div className="threeui-rocker flex rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('blueprint')}
              className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                activeTab === 'blueprint'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] dark:text-[#A89F91]'
              }`}
            >
              {isMr ? 'अभ्यासक्रम व विषय भारांश' : 'Syllabus & Topic Blueprint'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ai-upload')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition ${
                activeTab === 'ai-upload'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] dark:text-[#A89F91]'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {isMr ? 'कस्टम पॅटर्न विश्लेषण' : 'Analyze Syllabus / Notes'}
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">
          {activeTab === 'blueprint' && currentTrack && (
            <div className="space-y-5">
              <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] p-4 dark:border-[#333333] dark:bg-[#161616]">
                <div
                  className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    language === 'mr' ? 'font-marathi' : ''
                  }`}
                >
                  {language === 'mr' ? currentTrack.marathiTitle : currentTrack.title}
                </div>
                <div className="font-mono-tabular mt-1 text-xs text-[#57534E] dark:text-[#A89F91]">
                  {currentTrack.examPatternNote}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {currentTrack.subjects.map((sub) => (
                  <div
                    key={sub.subject}
                    className="rounded-xl border border-[#E4DCCF] bg-white p-4 dark:border-[#333333] dark:bg-[#1B1B1B]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                          {sub.subject}
                        </div>
                        <div className="font-marathi text-xs text-[#57534E] dark:text-[#A89F91]">
                          {sub.marathiName}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-mono-tabular rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-0.5 text-xs font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]">
                          {isMr ? `${sub.targetQuestions} प्रश्न` : `${sub.targetQuestions} Qs`}
                        </span>
                        {sub.useGoogleSearch && (
                          <span className="rounded border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
                            {isMr ? 'अद्ययावत संदर्भ' : 'Search Grounded'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#EFE9DB] dark:bg-[#2A2A2A]">
                      <div
                        className="h-full rounded-full bg-[#002B5B] dark:bg-[#C84B31]"
                        style={{ width: `${Math.min(100, sub.weightagePercent * 2.5)}%` }}
                      />
                    </div>

                    <ul className="mt-3 space-y-1 text-xs text-[#002B5B] dark:text-[#ECDBBA]">
                      {sub.highYieldTopics.map((topic) => (
                        <li key={topic} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA5455] dark:bg-[#C84B31]" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/70 px-3 py-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#161616] dark:text-[#A89F91]">
                      <span className="font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                        Pattern Insight:
                      </span>{' '}
                      {sub.pyqTrendNote}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ai-upload' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <form onSubmit={handleAnalyze} className="space-y-4 lg:col-span-5">
                {error && (
                  <div className="rounded-lg border border-[#EA5455]/45 bg-[#EA5455]/10 px-3 py-2 text-xs text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                    Paper / Set Label (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. MPSC Combine Prelims 2024"
                    className="mt-1 w-full rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/50 px-3 py-2 text-xs text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:focus:border-[#C84B31]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                    Upload Syllabus / Reference PDF or Text (Max 10 MB)
                  </label>
                  <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#002B5B]/40 bg-[#F9F5EB]/70 px-4 py-4 text-xs font-medium text-[#002B5B] transition hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:hover:border-[#C84B31]">
                    <Upload className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                    <span>{selectedFile ? selectedFile.name : 'Choose .pdf or .txt file'}</span>
                    <input
                      type="file"
                      accept=".pdf,.txt,application/pdf,text/plain"
                      className="hidden"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                    Or Paste Syllabus Topics / Sample Notes
                  </label>
                  <textarea
                    rows={6}
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste syllabus notes or topic text here..."
                    className="mt-1 w-full rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/50 p-3 text-xs text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:focus:border-[#C84B31]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={analyzing}
                  className="threeui-keycap-primary inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {analyzing
                      ? isMr
                        ? 'Gemini द्वारे विश्लेषण सुरू आहे...'
                        : 'Analyzing with Gemini...'
                      : isMr
                      ? 'महत्त्वाचे घटक तपासा'
                      : 'Analyze High-Frequency Topics'}
                  </span>
                </button>
              </form>

              <div className="space-y-4 lg:col-span-7">
                {analyses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {analyses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setActiveAnalysis(a)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                          activeAnalysis?.id === a.id
                            ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                            : 'border-[#E4DCCF] text-[#57534E] dark:border-[#333333] dark:text-[#A89F91]'
                        }`}
                      >
                        <FileText className="h-3 w-3" />
                        <span>{a.title}</span>
                      </button>
                    ))}
                  </div>
                )}

                {activeAnalysis ? (
                  <div className="space-y-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-4 dark:border-[#333333] dark:bg-[#161616]">
                    <div>
                      <h3 className="text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                        {activeAnalysis.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#A89F91]">
                        {activeAnalysis.analysis.summary}
                      </p>
                    </div>

                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A89F91]">
                        High-Frequency Topics (Synced to Future Mock Tests)
                      </div>
                      <div className="mt-2 space-y-2.5">
                        {activeAnalysis.analysis.highFrequencyTopics.map((topic, idx) => (
                          <div
                            key={`${topic.topic}-${idx}`}
                            className="rounded-lg border border-[#E4DCCF] bg-white p-3 dark:border-[#333333] dark:bg-[#222222]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                                {topic.subject} — {topic.topic}
                              </span>
                              <span className="font-mono-tabular rounded border border-[#EA5455]/35 bg-[#EA5455]/10 px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20 dark:text-[#C84B31]">
                                {topic.priorityLevel} ({topic.frequencyScore}/100)
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#57534E] dark:text-[#A89F91]">
                              Pattern: {topic.sampleQuestionPattern}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#1F6F50] dark:text-[#6EE7B7]">
                              Tip: {topic.studyTip}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {activeAnalysis.analysis.keyTrapsToWatch.length > 0 && (
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A89F91]">
                          Key MPSC Traps to Watch
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#002B5B] dark:text-[#ECDBBA]">
                          {activeAnalysis.analysis.keyTrapsToWatch.map((trap, i) => (
                            <li key={i}>• {trap}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] text-center text-xs text-[#57534E] dark:border-[#333333] dark:text-[#A89F91]">
                    Upload a syllabus PDF or paste topic text to generate AI weightage insights.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
