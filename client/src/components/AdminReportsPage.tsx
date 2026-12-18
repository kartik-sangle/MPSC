import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  Flag,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import type { ReviewQuestion } from '../types';

interface AdminReportsPageProps {
  onBack: () => void;
}

interface AdminReportRow {
  id: number;
  userId: number;
  reporterName: string;
  reporterPhone: string;
  questionId: string;
  mockTestId: string | null;
  attemptId: number | null;
  trackId: string | null;
  subject: string | null;
  topic: string | null;
  questionSnapshot: ReviewQuestion & { difficulty?: string; source?: string };
  reason: string;
  details: string;
  status: 'pending' | 'fixed' | 'dismissed';
  adminNotes: string;
  createdAt: string;
  reviewedAt: string | null;
}

export function AdminReportsPage({ onBack }: AdminReportsPageProps) {
  const { language } = useTheme();
  const isMr = language === 'mr';

  const [tab, setTab] = useState<'reports' | 'bank'>('reports');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'fixed' | 'dismissed'>('all');
  const [reports, setReports] = useState<AdminReportRow[]>([]);
  const [bankQuestions, setBankQuestions] = useState<
    (ReviewQuestion & {
      difficulty?: string;
      source?: string;
      verifiedBySecondAi?: boolean;
      isActive?: boolean;
      createdAt?: string;
    })[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [editingReportId, setEditingReportId] = useState<number | null>(null);
  const [editQEn, setEditQEn] = useState('');
  const [editQMr, setEditQMr] = useState('');
  const [editOptsEn, setEditOptsEn] = useState<[string, string, string, string]>(['', '', '', '']);
  const [editOptsMr, setEditOptsMr] = useState<[string, string, string, string]>(['', '', '', '']);
  const [editCorrect, setEditCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [editExpEn, setEditExpEn] = useState('');
  const [editExpMr, setEditExpMr] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === 'reports') {
        const res = await api.getAdminReports(statusFilter === 'all' ? undefined : statusFilter);
        setReports(res.reports);
      } else {
        const res = await api.getAdminQuestionBank();
        setBankQuestions(res.questions);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin review queue.');
    } finally {
      setLoading(false);
    }
  }, [tab, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const startEdit = (r: AdminReportRow) => {
    const snap = r.questionSnapshot;
    setEditingReportId(r.id);
    setEditQEn(snap?.question?.en || '');
    setEditQMr(snap?.question?.mr || '');
    setEditOptsEn([
      snap?.options?.en?.[0] || '',
      snap?.options?.en?.[1] || '',
      snap?.options?.en?.[2] || '',
      snap?.options?.en?.[3] || '',
    ]);
    setEditOptsMr([
      snap?.options?.mr?.[0] || '',
      snap?.options?.mr?.[1] || '',
      snap?.options?.mr?.[2] || '',
      snap?.options?.mr?.[3] || '',
    ]);
    setEditCorrect((snap?.correctOptionIndex ?? 0) as 0 | 1 | 2 | 3);
    setEditExpEn(snap?.explanation?.en || '');
    setEditExpMr(snap?.explanation?.mr || '');
    setAdminNotes(r.adminNotes || '');
  };

  const handleAction = async (
    reportId: number,
    action: 'fix' | 'dismiss' | 'deactivate_question'
  ) => {
    try {
      await api.reviewAdminReport(reportId, {
        action,
        adminNotes,
        updatedFields:
          action === 'fix' && editingReportId === reportId
            ? {
                question: { en: editQEn, mr: editQMr },
                options: { en: editOptsEn, mr: editOptsMr },
                correctOptionIndex: editCorrect,
                explanation: { en: editExpEn, mr: editExpMr },
                source: 'Admin Verified & Corrected',
              }
            : undefined,
      });
      setEditingReportId(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <main
      data-testid="admin-reports-page"
      className="pb-mobile-safe mx-auto max-w-6xl space-y-5 px-4 py-4 sm:px-6 sm:py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="threeui-tideform-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{isMr ? 'मागे' : 'Back'}</span>
          </button>
          <div>
            <h1 className={`text-lg font-bold text-[#002B5B] dark:text-[#ECDBBA] sm:text-xl ${isMr ? 'font-marathi' : 'font-display'}`}>
              {isMr ? 'प्रशासन प्रश्न पडताळणी व अहवाल' : 'Admin Question Reports & DB Review'}
            </h1>
            <p className="text-xs text-[#57534E] dark:text-[#A89F91]">
              {isMr
                ? 'तक्रार केलेल्या प्रश्नांची दुरुस्ती, निष्क्रियीकरण आणि डेटाबेस प्रश्न संच.'
                : 'Review flagged MCQs, push verified corrections to question_bank, or deactivate faulty items.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          className="threeui-tideform-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isMr ? 'रिफ्रेश' : 'Refresh'}</span>
        </button>
      </div>

      <div className="threeui-rocker inline-flex rounded-xl p-1">
        <button
          type="button"
          onClick={() => setTab('reports')}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-bold ${
            tab === 'reports'
              ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
              : 'text-[#57534E] dark:text-[#A89F91]'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{isMr ? 'नोंदवलेले प्रश्न' : 'Reported Questions'}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('bank')}
          className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-bold ${
            tab === 'bank'
              ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
              : 'text-[#57534E] dark:text-[#A89F91]'
          }`}
        >
          <Database className="h-3.5 w-3.5" />
          <span>{isMr ? 'डेटाबेस प्रश्न बँक' : 'Verified DB Bank'}</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-[#EA5455]/50 bg-[#EA5455]/10 px-4 py-3 text-xs font-semibold text-[#EA5455]">
          {error}
        </div>
      )}

      {tab === 'reports' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'fixed', 'dismissed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold capitalize ${
                  statusFilter === st
                    ? 'border-[#002B5B] bg-[#002B5B] text-[#F9F5EB] dark:border-[#C84B31] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                    : 'border-[#E4DCCF] bg-white text-[#57534E] dark:border-[#333333] dark:bg-[#222222] dark:text-[#A89F91]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {reports.length === 0 ? (
            <div className="paper-card rounded-xl p-8 text-center text-sm text-[#57534E] dark:text-[#A89F91]">
              {loading
                ? 'Loading reports...'
                : isMr
                ? 'सध्या कोणताही प्रलंबित अहवाल नाही.'
                : 'No reported questions found in this filter.'}
            </div>
          ) : (
            reports.map((r) => {
              const snap = r.questionSnapshot;
              const isEditing = editingReportId === r.id;
              return (
                <article
                  key={r.id}
                  data-testid={`admin-report-${r.id}`}
                  className="paper-card space-y-3 rounded-xl p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DCCF] pb-3 dark:border-[#333333]">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                        #{r.id}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                          r.status === 'pending'
                            ? 'bg-[#EA5455]/15 text-[#EA5455] dark:bg-[#C84B31]/25 dark:text-[#FDBA74]'
                            : r.status === 'fixed'
                            ? 'bg-[#1F6F50]/15 text-[#1F6F50] dark:bg-[#346751]/30 dark:text-[#6EE7B7]'
                            : 'bg-[#E4DCCF]/60 text-[#57534E] dark:bg-[#333333] dark:text-[#A89F91]'
                        }`}
                      >
                        {r.status}
                      </span>
                      <span className="rounded border border-[#E4DCCF] px-2 py-0.5 font-semibold dark:border-[#333333]">
                        {r.subject || snap?.subject}
                      </span>
                      <span className="text-[#57534E] dark:text-[#A89F91]">
                        by {r.reporterName} ({r.reporterPhone})
                      </span>
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[#57534E] dark:text-[#A89F91]">
                      {new Date(r.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="rounded-lg border border-[#EA5455]/30 bg-[#EA5455]/6 p-3 text-xs dark:border-[#C84B31]/30 dark:bg-[#C84B31]/12">
                    <div className="font-bold text-[#EA5455] dark:text-[#FDBA74]">
                      Reason: {r.reason}
                    </div>
                    {r.details && <div className="mt-1 text-[#002B5B] dark:text-[#ECDBBA]">{r.details}</div>}
                  </div>

                  {!isEditing ? (
                    <div className="space-y-2 text-xs">
                      <div className="font-semibold text-[#002B5B] dark:text-[#ECDBBA]">
                        {snap?.question?.[language] || snap?.question?.en}
                      </div>
                      {snap?.options && (
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {snap.options[language]?.map((opt, idx) => (
                            <div
                              key={idx}
                              className={`rounded border px-2.5 py-1.5 ${
                                idx === snap.correctOptionIndex
                                  ? 'border-[#1F6F50] bg-[#1F6F50]/10 font-bold'
                                  : 'border-[#E4DCCF] dark:border-[#333333]'
                              }`}
                            >
                              {['A', 'B', 'C', 'D'][idx]}. {opt}
                            </div>
                          ))}
                        </div>
                      )}
                      {snap?.source && (
                        <div className="text-[11px] text-[#57534E] dark:text-[#A89F91]">
                          Source: {snap.source}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5 rounded-xl border border-[#002B5B]/30 bg-[#F9F5EB]/70 p-3 dark:border-[#333333] dark:bg-[#161616]">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <textarea
                          rows={3}
                          value={editQEn}
                          onChange={(e) => setEditQEn(e.target.value)}
                          placeholder="Question (EN)"
                          className="rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs dark:border-[#333333] dark:bg-[#222222]"
                        />
                        <textarea
                          rows={3}
                          value={editQMr}
                          onChange={(e) => setEditQMr(e.target.value)}
                          placeholder="Question (MR)"
                          className="font-marathi rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs dark:border-[#333333] dark:bg-[#222222]"
                        />
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {editOptsEn.map((val, i) => (
                          <div key={i} className="flex gap-1.5">
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => {
                                const next = [...editOptsEn] as [string, string, string, string];
                                next[i] = e.target.value;
                                setEditOptsEn(next);
                              }}
                              placeholder={`EN Opt ${['A', 'B', 'C', 'D'][i]}`}
                              className="w-1/2 rounded border border-[#E4DCCF] bg-white px-2 py-1 text-xs dark:border-[#333333] dark:bg-[#222222]"
                            />
                            <input
                              type="text"
                              value={editOptsMr[i]}
                              onChange={(e) => {
                                const next = [...editOptsMr] as [string, string, string, string];
                                next[i] = e.target.value;
                                setEditOptsMr(next);
                              }}
                              placeholder={`MR Opt ${['A', 'B', 'C', 'D'][i]}`}
                              className="font-marathi w-1/2 rounded border border-[#E4DCCF] bg-white px-2 py-1 text-xs dark:border-[#333333] dark:bg-[#222222]"
                            />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <label className="font-bold">Correct Option:</label>
                        <select
                          value={editCorrect}
                          onChange={(e) => setEditCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}
                          className="rounded border border-[#E4DCCF] bg-white px-2 py-1 dark:border-[#333333] dark:bg-[#222222]"
                        >
                          <option value={0}>A (0)</option>
                          <option value={1}>B (1)</option>
                          <option value={2}>C (2)</option>
                          <option value={3}>D (3)</option>
                        </select>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <textarea
                          rows={2}
                          value={editExpEn}
                          onChange={(e) => setEditExpEn(e.target.value)}
                          placeholder="Explanation EN"
                          className="rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs dark:border-[#333333] dark:bg-[#222222]"
                        />
                        <textarea
                          rows={2}
                          value={editExpMr}
                          onChange={(e) => setEditExpMr(e.target.value)}
                          placeholder="Explanation MR"
                          className="font-marathi rounded-lg border border-[#E4DCCF] bg-white p-2 text-xs dark:border-[#333333] dark:bg-[#222222]"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <input
                      type="text"
                      value={isEditing ? adminNotes : ''}
                      onChange={(e) => {
                        if (!isEditing) startEdit(r);
                        setAdminNotes(e.target.value);
                      }}
                      placeholder="Admin note..."
                      className="min-h-[36px] flex-1 rounded-lg border border-[#E4DCCF] bg-white px-3 text-xs dark:border-[#333333] dark:bg-[#161616]"
                    />
                    <div className="flex flex-wrap gap-2">
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => startEdit(r)}
                          className="threeui-tideform-btn inline-flex min-h-[36px] items-center gap-1 rounded-lg px-3 text-xs font-semibold"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit & Fix</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void handleAction(r.id, 'fix')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#1F6F50] px-3 text-xs font-bold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Save Fix</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleAction(r.id, 'deactivate_question')}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#EA5455]/40 bg-[#EA5455]/10 px-3 text-xs font-bold text-[#EA5455]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Deactivate Q</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAction(r.id, 'dismiss')}
                        className="threeui-tideform-btn min-h-[36px] rounded-lg px-3 text-xs font-semibold"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {bankQuestions.length === 0 ? (
            <div className="paper-card rounded-xl p-8 text-center text-sm text-[#57534E] dark:text-[#A89F91]">
              {loading
                ? 'Loading DB questions...'
                : isMr
                ? 'अद्याप डेटाबेसमध्ये जतन केलेले प्रश्न नाहीत. कस्टम सराव संच तयार केल्यावर ते येथे दिसतील.'
                : 'No stored AI-verified questions in question_bank yet. Generate a custom quiz or mock test to populate reusable verified items.'}
            </div>
          ) : (
            bankQuestions.map((q) => (
              <div key={q.id} className="paper-card rounded-xl p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tabular font-bold text-[#002B5B] dark:text-[#ECDBBA]">
                      {q.subject}
                    </span>
                    <span className="rounded border border-[#E4DCCF] px-2 py-0.5 dark:border-[#333333]">
                      {q.topic}
                    </span>
                    {q.difficulty && (
                      <span className="rounded bg-[#002B5B]/10 px-2 py-0.5 font-bold uppercase text-[#002B5B] dark:bg-[#C84B31]/20 dark:text-[#FDBA74]">
                        {q.difficulty}
                      </span>
                    )}
                    {q.verifiedBySecondAi && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#1F6F50]/15 px-2 py-0.5 font-bold text-[#1F6F50] dark:text-[#6EE7B7]">
                        <CheckCircle2 className="h-3 w-3" /> 2nd-AI Verified
                      </span>
                    )}
                    {!q.isActive && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#EA5455]/15 px-2 py-0.5 font-bold text-[#EA5455]">
                        <ShieldAlert className="h-3 w-3" /> Deactivated
                      </span>
                    )}
                  </div>
                  {q.source && <span className="text-[11px] text-[#57534E] dark:text-[#A89F91]">{q.source}</span>}
                </div>
                <div className={`mt-2 font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {q.question[language]}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </main>
  );
}
