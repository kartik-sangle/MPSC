import { useState } from 'react';
import { CheckCircle2, Flag, X } from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { ExamQuestion, ReviewQuestion } from '../types';

interface ReportQuestionModalProps {
  open: boolean;
  onClose: () => void;
  question: ExamQuestion | ReviewQuestion | null;
  mockTestId?: string | null;
  attemptId?: number | null;
  trackId?: string | null;
}

const REPORT_REASONS = [
  {
    id: 'wrong_answer_key',
    mr: 'चुकीचे उत्तर / उत्तरतालिका त्रुटी',
    en: 'Wrong answer key / solution',
  },
  {
    id: 'duplicate_or_missing_options',
    mr: 'समान / अपूर्ण पर्याय',
    en: 'Duplicate or missing options',
  },
  {
    id: 'marathi_ocr_grammar',
    mr: 'अस्पष्ट मराठी / OCR किंवा व्याकरण त्रुटी',
    en: 'Unnatural Marathi / OCR / translation issue',
  },
  {
    id: 'factual_or_syllabus_error',
    mr: 'तथ्यात्मक चूक / अभ्यासक्रमाबाहेरील प्रश्न',
    en: 'Factual error / out of syllabus',
  },
] as const;

export function ReportQuestionModal({
  open,
  onClose,
  question,
  mockTestId = null,
  attemptId = null,
  trackId = null,
}: ReportQuestionModalProps) {
  const { language } = useTheme();
  const isMr = language === 'mr';
  const [reason, setReason] = useState<string>(REPORT_REASONS[0].id);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open || !question) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const selectedReasonObj = REPORT_REASONS.find((r) => r.id === reason);
      await api.reportQuestion({
        questionId: question.id,
        mockTestId,
        attemptId,
        trackId,
        subject: question.subject,
        topic: question.topic,
        questionSnapshot: question as unknown as Record<string, unknown>,
        reason: selectedReasonObj ? `${selectedReasonObj.en} (${selectedReasonObj.mr})` : reason,
        details,
      });
      setSubmitted(true);
      setDetails('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to report question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="report-question-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="paper-card w-full max-w-lg rounded-2xl p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EA5455]/12 text-[#EA5455] dark:bg-[#C84B31]/20 dark:text-[#C84B31]">
              <Flag className="h-4 w-4" />
            </span>
            <div>
              <h3
                className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : 'font-display'
                }`}
              >
                {isMr ? 'चुकीचा प्रश्न नोंदवा' : 'Report Wrong Question'}
              </h3>
              <p className="font-mono-tabular text-[11px] text-[#57534E] dark:text-[#A89F91]">
                Q.{question.questionNumber} • {question.subject}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setError(null);
              onClose();
            }}
            aria-label="Close"
            className="threeui-tideform-btn inline-flex h-8 w-8 items-center justify-center rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#1F6F50] dark:text-[#52A882]" />
            <p
              className={`mt-3 text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {isMr
                ? 'तक्रार यशस्वीरीत्या नोंदवली गेली! प्रशासन लवकरच हा प्रश्न तपासेल.'
                : 'Report submitted! An admin will review and fix or remove this question.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="threeui-keycap-primary mt-5 min-h-[44px] rounded-xl px-5 py-2 text-xs font-bold"
            >
              {isMr ? 'बंद करा' : 'Done'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/70 p-3 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#161616]/70 dark:text-[#ECDBBA]">
              <div className={`line-clamp-3 leading-relaxed ${isMr ? 'font-marathi' : ''}`}>
                {question.question[language]}
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-[#EA5455]/50 bg-[#EA5455]/10 px-3 py-2 text-xs font-semibold text-[#EA5455]">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label
                className={`block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {isMr ? 'समस्येचा प्रकार निवडा:' : 'Select issue type:'}
              </label>
              <div className="grid gap-2">
                {REPORT_REASONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setReason(r.id)}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                      isMr ? 'font-marathi' : ''
                    } ${
                      reason === r.id
                        ? 'border-[#EA5455] bg-[#EA5455]/10 text-[#002B5B] dark:border-[#C84B31] dark:bg-[#C84B31]/20 dark:text-[#ECDBBA]'
                        : 'border-[#E4DCCF] bg-white text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]'
                    }`}
                  >
                    {isMr ? r.mr : r.en}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                className={`mb-1 block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {isMr ? 'अधिक माहिती (ऐच्छिक):' : 'Additional details (optional):'}
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  isMr
                    ? 'योग्य संदर्भ किंवा चूक थोडक्यात लिहा...'
                    : 'Briefly describe the factual issue or reference...'
                }
                className={`w-full rounded-xl border border-[#E4DCCF] bg-white p-3 text-xs text-[#002B5B] focus:border-[#002B5B] focus:outline-none dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="threeui-tideform-btn min-h-[44px] rounded-xl px-4 py-2 text-xs font-semibold"
              >
                {isMr ? 'रद्द करा' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={submitting}
                data-testid="submit-question-report-btn"
                className="threeui-keycap-primary min-h-[44px] rounded-xl px-5 py-2 text-xs font-bold disabled:opacity-60"
              >
                {submitting
                  ? isMr
                    ? 'पाठवत आहे...'
                    : 'Submitting...'
                  : isMr
                  ? 'तक्रार नोंदवा'
                  : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
