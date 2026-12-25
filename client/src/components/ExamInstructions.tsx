import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Languages,
  ListChecks,
  Play,
  ShieldAlert,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getLocalizedSubjectName, TO_DEVANAGARI_DIGITS } from '../i18n/translations';
import type { ActiveTestSession, ExamTrack, LoksevaDisplayLanguageMode } from '../types';

interface ExamInstructionsProps {
  session: ActiveTestSession;
  track?: ExamTrack;
  onStartExam: (customDurationMinutes: number, displayLanguageMode?: LoksevaDisplayLanguageMode) => void;
  onCancel: () => void;
}

export function ExamInstructions({
  session,
  track,
  onStartExam,
  onCancel,
}: ExamInstructionsProps) {
  const { language, toggleLanguage } = useTheme();
  const isMr = language === 'mr';

  const officialDefaultMinutes = session.durationMinutes || 60;
  const isLokseva = session.testType === 'lokseva_practice';
  const [selectedDuration, setSelectedDuration] = useState<number>(
    officialDefaultMinutes
  );
  const [displayMode, setDisplayMode] = useState<LoksevaDisplayLanguageMode>(
    session.displayLanguageMode ?? (isLokseva ? 'bilingual' : language)
  );

  const durationPresets = useMemo(() => {
    const base = officialDefaultMinutes;
    return Array.from(
      new Set([
        Math.max(10, Math.round(base * 0.75)),
        base,
        Math.min(180, Math.round(base * 1.25)),
        Math.min(180, Math.round(base * 1.5)),
      ])
    ).sort((a, b) => a - b);
  }, [officialDefaultMinutes]);

  const marksPerQ = track?.marksPerCorrect ?? 1;
  const negMarks = track?.negativeMarksPerIncorrect ?? 0.25;
  const totalMarks = Number((session.questions.length * marksPerQ).toFixed(2));

  const subjectSummary = useMemo(() => {
    const order: { subject: string; count: number }[] = [];
    const counts = new Map<string, number>();
    for (const q of session.questions) {
      if (!counts.has(q.subject)) {
        order.push({ subject: q.subject, count: 0 });
      }
      counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);
    }
    return order.map((item) => ({
      subject: item.subject,
      count: counts.get(item.subject) ?? 0,
    }));
  }, [session.questions]);

  return (
    <main
      data-testid="exam-instructions-page"
      className="mx-auto w-full max-w-4xl space-y-5 overflow-x-clip px-4 py-4 pb-24 sm:px-6 sm:py-6"
    >
      <div className="paper-card rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DCCF] pb-4 dark:border-[#333333]">
          <button
            type="button"
            data-testid="instructions-back-btn"
            onClick={onCancel}
            className="threeui-tideform-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className={isMr ? 'font-marathi' : ''}>
              {isMr ? 'डॅशबोर्डवर परत जा' : 'Back to Dashboard'}
            </span>
          </button>

          <button
            type="button"
            data-testid="instructions-lang-toggle"
            onClick={toggleLanguage}
            className="threeui-tideform-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold"
          >
            <Languages className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#FDBA74]" />
            <span className="font-marathi leading-snug">
              {isMr ? 'मराठी (English साठी बदला)' : 'English (Switch to मराठी)'}
            </span>
          </button>
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#001A38] bg-[#002B5B] px-2.5 py-1 text-[11px] font-bold text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31]">
              {isLokseva
                ? isMr
                  ? 'लोकसेवा सराव पेपर सूचना'
                  : 'Lokseva Practice Paper Instructions'
                : isMr
                  ? 'सराव प्रश्नपत्रिका सूचना'
                  : 'Practice Paper Instructions'}
            </span>
            <span className="font-mono-tabular rounded-lg border border-[#EA5455]/40 bg-[#EA5455]/10 px-2.5 py-1 text-[11px] font-bold text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
              +{marksPerQ.toFixed(2)} / -{negMarks.toFixed(2)}
            </span>
            {isLokseva && (
              <span className="rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-2.5 py-1 text-[11px] font-bold text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
                {session.sourceCredit || 'Source: Lokseva Academy, Pune'}
              </span>
            )}
          </div>

          <h1
            className={`mt-2.5 text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-2xl ${
              isMr ? 'font-marathi' : 'font-display'
            }`}
          >
            {isLokseva
              ? session.trackTitle
              : `${track ? (isMr ? track.marathiTitle : track.title) : session.trackTitle} — ${
                  isMr
                    ? `सराव प्रश्नपत्रिका ${TO_DEVANAGARI_DIGITS(session.testNumber)}`
                    : `Practice Paper ${session.testNumber}`
                }`}
          </h1>
          <p
            className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] sm:text-sm ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            {isMr ? session.difficultyTier.marathiBand : session.difficultyTier.band} •{' '}
            {isLokseva
              ? isMr
                ? `${TO_DEVANAGARI_DIGITS(session.questions.length)} प्रश्न (मूळ छापील क्रम • शफलिंग नाही)`
                : `${session.questions.length} Fixed Booklet Questions (Exact Print Order • No Shuffling)`
              : isMr
                ? `${TO_DEVANAGARI_DIGITS(session.questions.length)} नवीन प्रश्न`
                : `${session.questions.length} Original Syllabus Questions`}
          </p>
        </div>

        {/* Pattern & Negative Marking Cards */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] p-3.5 dark:border-[#333333] dark:bg-[#161616]">
            <div className={`text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'एकूण प्रश्न' : 'Total Questions'}
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {isMr ? TO_DEVANAGARI_DIGITS(session.questions.length) : session.questions.length}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4DCCF] bg-[#F9F5EB] p-3.5 dark:border-[#333333] dark:bg-[#161616]">
            <div className={`text-[11px] font-semibold text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'एकूण गुण' : 'Maximum Marks'}
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA]">
              {totalMarks}
            </div>
          </div>

          <div className="rounded-xl border border-[#1F6F50]/35 bg-[#1F6F50]/10 p-3.5 dark:border-[#346751]/50 dark:bg-[#346751]/25">
            <div className={`text-[11px] font-semibold text-[#1F6F50] dark:text-[#6EE7B7] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'बरोबर उत्तर' : 'Correct Answer'}
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
              +{marksPerQ.toFixed(2)}
            </div>
          </div>

          <div className="rounded-xl border border-[#EA5455]/40 bg-[#EA5455]/10 p-3.5 dark:border-[#C84B31]/50 dark:bg-[#C84B31]/20">
            <div className={`text-[11px] font-semibold text-[#EA5455] dark:text-[#FDBA74] ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'नकारात्मक गुण (१/४)' : 'Negative Marking'}
            </div>
            <div className="font-mono-tabular mt-1 text-lg font-bold text-[#EA5455] dark:text-[#FDBA74]">
              -{negMarks.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Negative Marking Alert & Official Pattern Rules */}
        <div className="mt-5 rounded-xl border-l-4 border-[#EA5455] bg-[#EA5455]/[0.07] p-4 dark:border-[#C84B31] dark:bg-[#C84B31]/15">
          <div className={`flex items-center gap-2 text-xs font-bold text-[#EA5455] dark:text-[#FDBA74] sm:text-sm ${isMr ? 'font-marathi' : ''}`}>
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>
              {isMr
                ? `महत्त्वाची सूचना: प्रत्येक चुकीच्या उत्तरामागे ${negMarks.toFixed(2)} गुण वजा केले जातील (अनुत्तरित प्रश्नास ० गुण)`
                : `Negative Marking Warning: ${negMarks.toFixed(2)} marks deducted for every wrong answer (0 for unattempted)`}
            </span>
          </div>
          <ul className={`mt-2 space-y-1 text-xs leading-relaxed text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
            <li>
              {isMr
                ? '• प्रत्येक प्रश्नास ४ पर्याय आहेत आणि त्यापैकी फक्त १ अचूक पर्याय आहे.'
                : '• Each MCQ carries 4 options with strictly 1 correct answer.'}
            </li>
            {isLokseva && (
              <>
                <li>
                  {isMr
                    ? '• या सराव पुस्तिकेत सर्व १०० अनिवार्य प्रश्न आणि ४ पर्याय छापील क्रमानेच राहतील (प्रश्नांचा किंवा पर्यायांचा क्रम बदलला जाणार नाही).'
                    : '• Questions (1 to 100) and all 4 options appear in the exact original booklet print order without shuffling.'}
                </li>
                <li>
                  {isMr
                    ? '• मराठी आणि इंग्रजी प्रश्न-पर्यायांत मुद्रणदोषामुळे विसंगती आढळल्यास द्विभाषिक (Bilingual) अथवा पर्यायी भाषेतील प्रश्न तपासावा.'
                    : '• If any printing discrepancy is noticed between Marathi and English text, verify against the alternate language text in Bilingual mode.'}
                </li>
              </>
            )}
            <li>
              {isMr
                ? `• अधिकृत MPSC संयुक्त पूर्व परीक्षा कालावधी: १०० प्रश्नांसाठी ६० मिनिटे (सद्य चाचणीसाठी डीफॉल्ट ${TO_DEVANAGARI_DIGITS(officialDefaultMinutes)} मिनिटे).`
                : `• Official MPSC Combine Prelims duration is 60 minutes for 100 questions (default for this paper: ${officialDefaultMinutes} min).`}
            </li>
            <li>
              {isMr
                ? '• प्रश्न पॅलेटद्वारे सोडवलेले (हिरवे), न सोडवलेले (लाल) आणि पुनरावलोकनासाठी चिन्हांकित (निळे) प्रश्न पाहता येतील. तुमची प्रगती आपोआप जतन (Autosave) होते.'
                : '• Track Answered, Not Answered, and Marked for Review questions via the live Question Palette with automatic draft autosave.'}
            </li>
          </ul>
        </div>

        {/* Configurable Duration Setting */}
        <div className="mt-5 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-4 dark:border-[#333333] dark:bg-[#161616]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className={`flex items-center gap-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-sm ${isMr ? 'font-marathi' : ''}`}>
              <Clock className="h-4 w-4 text-[#EA5455] dark:text-[#FDBA74]" />
              <span>
                {isMr ? 'काउंटडाउन टाइमर कालावधी (मिनिटे)' : 'Countdown Timer Duration (Minutes)'}
              </span>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
              {isMr
                ? `निवडलेला वेळ: ${TO_DEVANAGARI_DIGITS(selectedDuration)} मिनिटे`
                : `Selected: ${selectedDuration} minutes`}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {durationPresets.map((mins) => {
              const active = selectedDuration === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  data-testid={`duration-preset-${mins}`}
                  onClick={() => setSelectedDuration(mins)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31]'
                      : 'border-[#E4DCCF] bg-white text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]'
                  }`}
                >
                  {mins} {isMr ? 'मि.' : 'min'}
                  {mins === officialDefaultMinutes
                    ? isMr
                      ? ' (अधिकृत)'
                      : ' (Official)'
                    : ''}
                </button>
              );
            })}

            <label className="ml-0 flex items-center gap-2 text-xs font-semibold text-[#57534E] dark:text-[#A89F91] sm:ml-auto">
              <span className={isMr ? 'font-marathi' : ''}>
                {isMr ? 'कस्टम (मि.):' : 'Custom (min):'}
              </span>
              <input
                type="number"
                min={5}
                max={180}
                data-testid="custom-duration-input"
                value={selectedDuration}
                onChange={(e) => {
                  const val = Math.min(180, Math.max(5, Number(e.target.value) || officialDefaultMinutes));
                  setSelectedDuration(val);
                }}
                className="font-mono-tabular w-20 rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1.5 text-center text-xs font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
              />
            </label>
          </div>
        </div>

        {/* Ordered Subject Distribution in this Practice Paper */}
        <div className="mt-5">
          <div className={`mb-2.5 flex items-center gap-2 text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-sm ${isMr ? 'font-marathi' : ''}`}>
            <ListChecks className="h-4 w-4 text-[#1F6F50] dark:text-[#6EE7B7]" />
            <span>
              {isMr ? 'प्रश्नपत्रिकेतील विषयांचा क्रम व प्रश्न संख्या' : 'Paper Subject Sequence & Distribution'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {subjectSummary.map((item, idx) => (
              <div
                key={item.subject}
                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#E4DCCF] bg-white px-3 py-2 text-xs dark:border-[#333333] dark:bg-[#1B1B1B]"
              >
                <span className={`truncate font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {idx + 1}. {getLocalizedSubjectName(item.subject, language)}
                </span>
                <span className="font-mono-tabular shrink-0 rounded bg-[#F9F5EB] px-1.5 py-0.5 font-bold text-[#EA5455] dark:bg-[#2A2A2A] dark:text-[#FDBA74]">
                  {isMr ? TO_DEVANAGARI_DIGITS(item.count) : item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Lokseva Language Mode Selector (Bilingual / Marathi Only / English Only) */}
        {isLokseva && (
          <div className="mt-5 rounded-xl border border-[#E4DCCF] bg-[#F9F5EB]/85 p-4 dark:border-[#333333] dark:bg-[#161616]">
            <div className={`text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-sm ${isMr ? 'font-marathi' : ''}`}>
              {isMr ? 'प्रश्न व पर्याय भाषा पद्धत (Exam Language Mode)' : 'Question Display Language Mode'}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {(
                [
                  ['bilingual', isMr ? 'द्विभाषिक (मराठी + English)' : 'Bilingual (Marathi + English)'],
                  ['mr', isMr ? 'फक्त मराठी (Marathi Only)' : 'Marathi Only'],
                  ['en', isMr ? 'फक्त इंग्रजी (English Only)' : 'English Only'],
                ] as const
              ).map(([mode, label]) => {
                const active = displayMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`lokseva-lang-${mode}`}
                    onClick={() => setDisplayMode(mode)}
                    className={`min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-bold transition ${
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
        )}

        {/* Primary Launch Action */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DCCF] pt-5 dark:border-[#333333]">
          <div className={`flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
            <BookOpen className="h-4 w-4 text-[#002B5B] dark:text-[#ECDBBA]" />
            <span>
              {isLokseva
                ? isMr
                  ? 'परीक्षेदरम्यान वरच्या बारमधून द्विभाषिक / फक्त मराठी / फक्त इंग्रजी बदलता येईल.'
                  : 'You can switch Bilingual / Marathi-only / English-only anytime during the test.'
                : isMr
                  ? 'भाषा: सध्याची निवडलेली भाषा (बदलण्यासाठी वरील बटण वापरा).'
                  : 'Language follows your active selection; switch above anytime.'}
            </span>
          </div>

          <button
            type="button"
            data-testid="instructions-start-exam-btn"
            onClick={() => onStartExam(selectedDuration, isLokseva ? displayMode : undefined)}
            className={`threeui-keycap-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold sm:w-auto ${
              isMr ? 'font-marathi' : ''
            }`}
          >
            <Play className="h-4 w-4" />
            <span>{isMr ? 'परीक्षा सुरू करा (Start Exam)' : 'Start Practice Exam'}</span>
            <CheckCircle2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 px-2 text-center text-[11px] text-[#57534E] dark:text-[#A89F91]">
        <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
        <span className={isMr ? 'font-marathi' : ''}>
          {isMr
            ? 'अधिकृत MPSC गट-ब व गट-क संयुक्त पूर्व परीक्षेनुसार १०० प्रश्न | ६० मिनिटे | -०.२५ गुणांकन.'
            : 'Aligned with official MPSC Combine Group B & C Prelims: 100 Qs | 60 Min | -0.25 negative marking.'}
        </span>
      </div>
    </main>
  );
}
