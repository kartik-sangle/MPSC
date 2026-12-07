import { useState, type ChangeEvent } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  FileUp,
  Loader2,
  Sparkles,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { I18N } from '../i18n/translations';
import { CUSTOM_SUBJECT_LABELS } from '../utils/pdfTrickExtractor';
import type {
  CustomTrickSubjectLabel,
  PdfTrickCardDraft,
  TrickCardItem,
  TrickSubjectId,
  TrickSubjectMeta,
} from '../types';

interface ImportTricksPdfModalProps {
  subjects: TrickSubjectMeta[];
  onClose: () => void;
  onImported: (savedCards: TrickCardItem[], count: number) => void;
}

interface EditableDraft extends PdfTrickCardDraft {
  selected: boolean;
  expanded: boolean;
}

export function ImportTricksPdfModal({
  subjects,
  onClose,
  onImported,
}: ImportTricksPdfModalProps) {
  const { language } = useTheme();
  const t = I18N[language].tricks;
  const isMr = language === 'mr';

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<'all' | TrickSubjectId>('all');
  const [step, setStep] = useState<'upload' | 'extracting' | 'preview'>('upload');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<EditableDraft[]>([]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setError(null);
    if (file && !file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      setSelectedFile(null);
      setError(isMr ? 'कृपया केवळ .pdf फाईल निवडा.' : 'Please choose a valid .pdf file.');
      return;
    }
    setSelectedFile(file);
  };

  const handleExtract = async () => {
    if (!selectedFile) return;
    setError(null);
    setStep('extracting');
    try {
      const res = await api.importTricksFromPdf(selectedFile, subjectFilter, false);
      const editable = (res.cards ?? []).map((card, index) => ({
        ...card,
        selected: true,
        expanded: index === 0,
      }));
      if (editable.length === 0) {
        throw new Error(
          isMr
            ? 'या PDF मधून संरचित ट्रिक्स काढता आल्या नाहीत.'
            : 'No structured trick cards found in this PDF.'
        );
      }
      setDrafts(editable);
      setStep('preview');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isMr
          ? 'PDF मधून ट्रिक्स काढण्यात अडचण आली.'
          : 'Could not extract tricks from PDF.'
      );
      setStep('upload');
    }
  };

  const updateDraft = (index: number, patch: Partial<EditableDraft>) => {
    setDrafts((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const selectedDrafts = drafts.filter((d) => d.selected);

  const handleSaveSelected = async () => {
    if (selectedDrafts.length === 0 || saving) return;
    setSaving(true);
    setError(null);
    try {
      const payload: PdfTrickCardDraft[] = selectedDrafts.map(
        ({ selected: _s, expanded: _e, ...rest }) => rest
      );
      const res = await api.saveImportedTricks(payload);
      onImported(res.savedTricks ?? [], res.insertedCount ?? payload.length);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isMr
          ? 'ट्रिक्स जतन करताना अडचण आली.'
          : 'Failed to save selected tricks.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      data-testid="pdf-import-modal"
      role="dialog"
      aria-modal="true"
      aria-label={t.importModalTitle}
      className="fixed inset-0 z-[75] flex items-end justify-center bg-[#002B5B]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="paper-card safe-bottom flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border-[#E4DCCF] bg-[#FFFDF8] dark:border-[#333333] dark:bg-[#1E1E1E] sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4DCCF] px-4 py-3.5 dark:border-[#333333] sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              className={`text-base font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-lg ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {t.importModalTitle}
            </h2>
            <p
              className={`mt-0.5 text-xs text-[#57534E] dark:text-[#A89F91] ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.importModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-testid="pdf-import-close-btn"
            aria-label="Close import modal"
            className="threeui-tideform-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {error && (
            <div className="rounded-xl border border-[#EA5455]/45 bg-[#EA5455]/10 px-3.5 py-2.5 text-xs font-semibold text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]">
              {error}
            </div>
          )}

          {step === 'upload' && (
            <div className="space-y-4">
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#002B5B]/30 bg-[#F9F5EB]/70 px-4 py-8 text-center transition hover:border-[#EA5455] dark:border-[#ECDBBA]/25 dark:bg-[#161616] dark:hover:border-[#C84B31]">
                <Upload className="h-7 w-7 text-[#EA5455] dark:text-[#C84B31]" />
                <div
                  className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {selectedFile ? selectedFile.name : t.importPickFile}
                </div>
                <div
                  className={`max-w-md text-xs text-[#57534E] dark:text-[#A89F91] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.importPickHint}
                </div>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  data-testid="pdf-import-file-input"
                  className="sr-only"
                />
              </label>

              <div className="space-y-1.5">
                <label
                  htmlFor="pdf-subject-filter"
                  className={`block text-xs font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.importSubjectFilter}
                </label>
                <select
                  id="pdf-subject-filter"
                  value={subjectFilter}
                  onChange={(e) =>
                    setSubjectFilter(e.target.value as 'all' | TrickSubjectId)
                  }
                  data-testid="pdf-import-subject-select"
                  className={`w-full rounded-xl border border-[#E4DCCF] bg-white px-3 py-2.5 text-sm font-semibold text-[#002B5B] focus:border-[#002B5B] focus:outline-none dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  <option value="all">{t.aiSubjectAuto}</option>
                  {subjects.map((subj) => (
                    <option key={subj.id} value={subj.id}>
                      {isMr ? subj.mr : subj.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 'extracting' && (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <Loader2 className="h-9 w-9 animate-spin text-[#EA5455] dark:text-[#C84B31]" />
              <div
                className={`text-sm font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {t.importExtracting}
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-bold uppercase tracking-wide text-[#002B5B] dark:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  {t.importPreviewTitle(selectedDrafts.length)}
                </span>
                <button
                  type="button"
                  onClick={() => setStep('upload')}
                  className="text-xs font-semibold text-[#EA5455] underline dark:text-[#C84B31]"
                >
                  {isMr ? 'दुसरी PDF निवडा' : 'Choose another PDF'}
                </button>
              </div>

              {drafts.map((item, idx) => (
                <div
                  key={`${idx}-${item.title_en.slice(0, 16)}`}
                  data-testid={`pdf-draft-card-${idx}`}
                  className={`rounded-xl border p-3 transition ${
                    item.selected
                      ? 'border-[#002B5B]/35 bg-[#F9F5EB]/70 dark:border-[#ECDBBA]/30 dark:bg-[#161616]'
                      : 'border-[#E4DCCF] bg-white/50 opacity-60 dark:border-[#333333] dark:bg-[#1E1E1E]/50'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => updateDraft(idx, { selected: !item.selected })}
                      data-testid={`pdf-draft-toggle-${idx}`}
                      className="mt-0.5 text-[#002B5B] dark:text-[#ECDBBA]"
                      aria-label="Toggle card selection"
                    >
                      {item.selected ? (
                        <CheckSquare className="h-4.5 w-4.5 text-[#1F6F50] dark:text-[#6EE7B7]" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-[#57534E]" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="text"
                          value={isMr ? item.title_mr : item.title_en}
                          onChange={(e) =>
                            updateDraft(
                              idx,
                              isMr
                                ? { title_mr: e.target.value }
                                : { title_en: e.target.value }
                            )
                          }
                          className={`min-w-0 flex-1 rounded-lg border border-[#E4DCCF] bg-white px-2.5 py-1.5 text-xs font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        />
                        <select
                          value={item.subject}
                          onChange={(e) =>
                            updateDraft(idx, {
                              subject: e.target.value as CustomTrickSubjectLabel,
                            })
                          }
                          className="rounded-lg border border-[#E4DCCF] bg-white px-2 py-1.5 text-[11px] font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                        >
                          {CUSTOM_SUBJECT_LABELS.map((lbl) => (
                            <option key={lbl} value={lbl}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => updateDraft(idx, { expanded: !item.expanded })}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E4DCCF] bg-white text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]"
                          aria-label="Toggle edit fields"
                        >
                          {item.expanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {!item.expanded && (
                        <p
                          className={`line-clamp-2 whitespace-pre-line text-xs text-[#57534E] dark:text-[#A89F91] ${
                            isMr ? 'font-marathi' : ''
                          }`}
                        >
                          {isMr ? item.trick_mr : item.trick_en}
                        </p>
                      )}

                      {item.expanded && (
                        <div className="grid gap-2 sm:grid-cols-2">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#57534E]">
                              Trick (मराठी)
                            </span>
                            <textarea
                              rows={3}
                              value={item.trick_mr}
                              onChange={(e) => updateDraft(idx, { trick_mr: e.target.value })}
                              className="font-marathi mt-0.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#57534E]">
                              Trick (English)
                            </span>
                            <textarea
                              rows={3}
                              value={item.trick_en}
                              onChange={(e) => updateDraft(idx, { trick_en: e.target.value })}
                              className="mt-0.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#57534E]">
                              Example ({isMr ? 'मराठी' : 'EN'})
                            </span>
                            <textarea
                              rows={2}
                              value={isMr ? item.example_mr : item.example_en}
                              onChange={(e) =>
                                updateDraft(
                                  idx,
                                  isMr
                                    ? { example_mr: e.target.value }
                                    : { example_en: e.target.value }
                                )
                              }
                              className={`mt-0.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                                isMr ? 'font-marathi' : ''
                              }`}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-[#EA5455]">
                              -0.25 Trap ({isMr ? 'मराठी' : 'EN'})
                            </span>
                            <textarea
                              rows={2}
                              value={isMr ? item.trap_alert_mr : item.trap_alert_en}
                              onChange={(e) =>
                                updateDraft(
                                  idx,
                                  isMr
                                    ? { trap_alert_mr: e.target.value }
                                    : { trap_alert_en: e.target.value }
                                )
                              }
                              className={`mt-0.5 w-full rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA] ${
                                isMr ? 'font-marathi' : ''
                              }`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-[#E4DCCF] bg-[#F9F5EB]/80 px-4 py-3 dark:border-[#333333] dark:bg-[#161616] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="threeui-tideform-btn rounded-xl px-4 py-2 text-xs font-bold"
          >
            {isMr ? 'रद्द करा' : 'Cancel'}
          </button>

          {step === 'upload' && (
            <button
              type="button"
              disabled={!selectedFile}
              onClick={handleExtract}
              data-testid="pdf-import-extract-btn"
              className={`threeui-keycap-crimson inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-55 ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.importExtractBtn}</span>
            </button>
          )}

          {step === 'preview' && (
            <button
              type="button"
              disabled={selectedDrafts.length === 0 || saving}
              onClick={handleSaveSelected}
              data-testid="pdf-import-save-btn"
              className={`threeui-keycap-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-55 ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{t.importSaving}</span>
                </>
              ) : (
                <>
                  <FileUp className="h-3.5 w-3.5" />
                  <span>{t.importSaveSelected(selectedDrafts.length)}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
