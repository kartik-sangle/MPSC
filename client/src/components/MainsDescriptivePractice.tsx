import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileEdit,
  History,
  Languages,
  Lock,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type {
  DescriptivePaperId,
  DescriptiveTrackMeta,
  MainsEvaluationRecord,
} from '../types';

interface MainsDescriptivePracticeProps {
  descriptiveTrack: DescriptiveTrackMeta;
  hubLocked?: boolean;
  onJumpToPrelims?: () => void;
}

export function MainsDescriptivePractice({
  descriptiveTrack,
  hubLocked = false,
  onJumpToPrelims,
}: MainsDescriptivePracticeProps) {
  const { language, toggleLanguage } = useTheme();
  const isMr = language === 'mr';
  const [selectedPaperId, setSelectedPaperId] = useState<DescriptivePaperId>('GS I');
  const [questionText, setQuestionText] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useState<MainsEvaluationRecord[]>([]);
  const [activeEval, setActiveEval] = useState<MainsEvaluationRecord | null>(null);

  const activePaper =
    descriptiveTrack.papers.find((p) => p.id === selectedPaperId) ??
    descriptiveTrack.papers[0];

  useEffect(() => {
    api
      .getMainsBlueprint()
      .then((res) => {
        setHistory(res.evaluations);
        if (res.evaluations.length > 0) {
          setActiveEval(res.evaluations[0]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activePaper && activePaper.samplePrompts.length > 0) {
      setQuestionText(activePaper.samplePrompts[0][language]);
    }
  }, [selectedPaperId, activePaper, language]);

  const wordCount = answerText.trim().split(/\s+/).filter(Boolean).length;

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hubLocked) return;
    setError(null);
    setSubmitting(true);
    try {
      const record = await api.evaluateMainsAnswer({
        paper: selectedPaperId,
        questionText,
        answerText,
        maxMarks: activePaper.maxMarks,
        language,
      });
      setHistory((prev) => [record, ...prev]);
      setActiveEval(record);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to evaluate answer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid="rajya-seva-mains-workspace"
      className="paper-card rounded-xl p-5 sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4DCCF] pb-5 dark:border-[#333333] lg:flex-row lg:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded border border-[#E4DCCF] bg-[#F9F5EB] px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA]">
            <Sparkles className="h-3 w-3 text-[#EA5455] dark:text-[#C84B31]" />
            <span>
              {isMr
                ? '९ पेपर (२०२६ वर्णनात्मक) • अर्हता (२५%) + १,७५० मुख्य + २७५ मुलाखत = २,०२५'
                : '9 Papers (2026 Descriptive) • Qualifying (25%) + 1,750 Merit + 275 Interview = 2,025'}
            </span>
          </div>
          <h2
            className={`font-display mt-2 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
              language === 'mr' ? 'font-marathi' : ''
            }`}
          >
            {language === 'mr' ? descriptiveTrack.marathiTitle : descriptiveTrack.title}
          </h2>
          <p className="mt-1 text-xs text-[#57534E] dark:text-[#A89F91]">
            {descriptiveTrack.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          {hubLocked && onJumpToPrelims && (
            <button
              type="button"
              onClick={onJumpToPrelims}
              data-testid="descriptive-go-prelims-btn"
              className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
            >
              <Lock className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
              <span>{isMr ? 'राज्यसेवा पूर्व (≥४०%) उत्तीर्ण करा' : 'Clear Rajya Seva Prelims (≥40%)'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleLanguage}
            className="threeui-tideform-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
          >
            <Languages className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
            <span>{language === 'en' ? 'Switch to मराठी' : 'Switch to English'}</span>
          </button>
        </div>
      </div>

      {/* Paper Selector Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {descriptiveTrack.papers.map((p) => {
          const active = p.id === selectedPaperId;
          return (
            <button
              key={p.id}
              type="button"
              data-testid={`mains-paper-${p.id}`}
              onClick={() => setSelectedPaperId(p.id as DescriptivePaperId)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'border-[#E4DCCF] bg-[#F9F5EB]/70 text-[#002B5B] hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:hover:border-[#C84B31]'
              }`}
            >
              <span>{p.id}</span>
              {p.paperTotalMarks && (
                <span className="font-mono-tabular ml-1.5 opacity-80">({p.paperTotalMarks}M)</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Question & Answer Editor */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/60 p-4 dark:border-[#333333] dark:bg-[#161616]/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  language === 'mr' ? 'font-marathi' : ''
                }`}
              >
                {language === 'mr' ? activePaper.marathiTitle : activePaper.title}
              </span>
              <span className="font-mono-tabular rounded border border-[#E4DCCF] bg-white px-2 py-0.5 text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]">
                Rubric {activePaper.maxMarks}M • ~{activePaper.wordLimit}W
              </span>
            </div>
            {activePaper.qualifyingNote && (
              <div className="mt-1.5 inline-block rounded border border-[#EA5455]/40 bg-[#EA5455]/10 px-2 py-0.5 text-[11px] font-bold text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
                {isMr ? 'अर्हता पेपर — किमान २५% (७५/३०० गुण) आवश्यक' : activePaper.qualifyingNote}
              </div>
            )}
            <p className="mt-1.5 text-xs text-[#57534E] dark:text-[#A89F91]">
              {activePaper.description}
            </p>

            {/* Sample Prompts */}
            <div className="mt-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#57534E] dark:text-[#A89F91]">
                {isMr ? 'नमुना आयोगाचे प्रश्न (क्लिक करून निवडा):' : 'Sample Commission Prompts (Click to Load):'}
              </div>
              {activePaper.samplePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuestionText(prompt[language])}
                  className={`block w-full rounded-lg border border-[#E4DCCF] bg-white p-2.5 text-left text-xs text-[#002B5B] transition hover:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:hover:border-[#C84B31] ${
                    language === 'mr' ? 'font-marathi' : ''
                  }`}
                >
                  {prompt[language]}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-[#EA5455]/40 bg-[#EA5455]/10 px-3 py-2 text-xs font-medium text-[#EA5455] dark:border-[#C84B31]/40 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]">
              {error}
            </div>
          )}

          <form onSubmit={handleEvaluate} className="space-y-4">
            <div>
              <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                {isMr ? 'मुख्य परीक्षा प्रश्न' : 'Mains Question'}
              </label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                data-testid="mains-question-input"
                placeholder="Enter or select a Rajya Seva Mains descriptive question..."
                className={`mt-1.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-3 text-xs text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:focus:border-[#C84B31] ${
                  language === 'mr' ? 'font-marathi' : ''
                }`}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {isMr ? 'तुमचे लिखित उत्तर (मराठी किंवा इंग्रजी)' : 'Your Written Answer (English or Marathi)'}
                </label>
                <span className="font-mono-tabular text-xs font-medium text-[#57534E] dark:text-[#A89F91]">
                  {wordCount} / {activePaper.wordLimit} {isMr ? 'शब्द' : 'words'}
                </span>
              </div>
              <textarea
                rows={9}
                required
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                data-testid="mains-answer-input"
                placeholder={
                  language === 'mr'
                    ? 'येथे तुमचे सविस्तर उत्तर लिहा (प्रस्तावना, मुख्य भाग, कलमे/संदर्भ व निष्कर्ष)...'
                    : 'Write your structured Mains answer here (Introduction, Analytical Body with Articles/Data, Way Forward)...'
                }
                className={`mt-1.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-3.5 text-sm text-[#002B5B] outline-none focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] dark:focus:border-[#C84B31] ${
                  language === 'mr' ? 'font-marathi' : ''
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={hubLocked || submitting}
              data-testid="mains-evaluate-btn"
              title={hubLocked ? 'Clear Prelims Mock 1 (≥40%) to unlock' : undefined}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold ${
                hubLocked ? 'threeui-keycap-locked' : 'threeui-keycap-primary disabled:opacity-60'
              }`}
            >
              {hubLocked ? <Lock className="h-4 w-4" /> : <FileEdit className="h-4 w-4" />}
              <span>
                {hubLocked
                  ? language === 'mr'
                    ? 'उत्तर तपासणी लॉक (पूर्व परीक्षा Mock 1 ≥४०% आवश्यक)'
                    : 'Locked — Clear Prelims Mock 1 (≥40%) to Evaluate'
                  : submitting
                  ? isMr
                    ? 'MPSC निकषांनुसार तपासणी सुरू आहे...'
                    : 'Evaluating against MPSC Rubric...'
                  : isMr
                  ? `उत्तर तपासा (${activePaper.maxMarks} गुणांपैकी)`
                  : `Evaluate Answer (Out of ${activePaper.maxMarks} Marks)`}
              </span>
            </button>
          </form>
        </div>

        {/* Right: AI Rubric Scorecard & Bilingual Model Topper Answer */}
        <div className="space-y-4 lg:col-span-6">
          {history.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#57534E] dark:text-[#A89F91]">
                <History className="h-3.5 w-3.5" />
                Recent:
              </span>
              {history.slice(0, 5).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveEval(item)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                    activeEval?.id === item.id
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                      : 'border-[#E4DCCF] text-[#57534E] dark:border-[#333333] dark:text-[#A89F91]'
                  }`}
                >
                  {item.paper} ({item.evaluation.score}/{item.maxMarks})
                </button>
              ))}
            </div>
          )}

          {activeEval ? (
            <div
              data-testid="mains-evaluation-card"
              className="space-y-4 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/70 p-5 dark:border-[#333333] dark:bg-[#161616]/70"
            >
              {activeEval.notice && (
                <div className="rounded-lg border border-[#E4DCCF] bg-white px-3 py-2 text-[11px] text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]">
                  {activeEval.notice}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-b border-[#E4DCCF] pb-4 dark:border-[#333333]">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#FDBA74]">
                    {activeEval.paper} {isMr ? 'मूल्यमापन' : 'Evaluation'}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                    {activeEval.evaluation.gradeLabel}
                  </div>
                </div>
                <div className="rounded-lg border border-[#001A38] bg-[#002B5B] px-4 py-2 text-right text-[#F9F5EB] dark:border-[#7E2D1C] dark:bg-[#C84B31] dark:text-[#ECDBBA]">
                  <div className="text-[10px] uppercase opacity-80">Rubric Score</div>
                  <div
                    data-testid="mains-eval-score"
                    className="font-mono-tabular text-xl font-bold"
                  >
                    {activeEval.evaluation.score} / {activeEval.maxMarks}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1F6F50] dark:text-[#52A882]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{isMr ? 'जमेच्या बाजू (Strengths)' : 'Key Strengths'}</span>
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#002B5B] dark:text-[#ECDBBA]">
                  {activeEval.evaluation.strengths.map((s, idx) => (
                    <li key={idx}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74]">
                  <AlertCircle className="h-4 w-4" />
                  <span>{isMr ? 'राहिलेली कलमे / कायदे / मुद्दे' : 'Missing Articles / Acts / Keywords'}</span>
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#002B5B] dark:text-[#ECDBBA]">
                  {activeEval.evaluation.missingArticlesKeywords.map((m, idx) => (
                    <li key={idx}>• {m}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {isMr ? 'सुधारणा सूचना' : 'Improvement Suggestions'}
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#57534E] dark:text-[#A89F91]">
                  {activeEval.evaluation.improvementSuggestions.map((tip, idx) => (
                    <li key={idx}>• {tip}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#E4DCCF] bg-white p-4 dark:border-[#333333] dark:bg-[#222222]">
                <div className="text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                  {language === 'mr'
                    ? 'मॉडेल टॉपर उत्तर (Model Topper Answer)'
                    : 'Model Topper Answer'}
                </div>
                <div
                  data-testid="mains-topper-answer"
                  className={`mt-2 whitespace-pre-line text-xs leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${
                    language === 'mr' ? 'font-marathi text-sm' : ''
                  }`}
                >
                  {activeEval.evaluation.modelTopperAnswer[language]}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E4DCCF] p-6 text-center dark:border-[#333333]">
              <FileEdit className="h-8 w-8 text-[#57534E] dark:text-[#A89F91]" />
              <div className="mt-3 text-sm font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                AI Rubric Evaluator Ready
              </div>
              <p className="mt-1 max-w-sm text-xs text-[#57534E] dark:text-[#A89F91]">
                Select Qualifying Languages, Essay, GS I–IV, or Optional, write your answer on the left, and get instant scoring out of {activePaper.maxMarks}, missing Constitutional Articles/keywords, and a bilingual Model Topper Answer.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
