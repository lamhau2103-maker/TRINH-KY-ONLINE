import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  History,
  Inbox,
  Loader2,
  Mail,
  MessageSquareText,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { approveDossier, isSafeHttpUrl } from '../services/api';
import type { PendingDossier, StaffInfo } from '../types/esign';
import { getStatusDisplay } from './StepperTimeline';

interface PendingApprovalsTabProps {
  staffInfo: StaffInfo;
  dossiers: PendingDossier[];
  loading: boolean;
  onRefresh: () => void;
  onFallbackUsed?: () => void;
}

export function PendingApprovalsTab({
  staffInfo,
  dossiers,
  loading,
  onRefresh,
  onFallbackUsed,
}: PendingApprovalsTabProps) {
  const { lang, t } = useLanguage();
  const [notesByCode, setNotesByCode] = useState<Record<string, string>>({});
  const [submittingCode, setSubmittingCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const handleNoteChange = (maHoSo: string, value: string) => {
    setNotesByCode((prev) => ({ ...prev, [maHoSo]: value }));
  };

  const handleDecision = async (
    dossier: PendingDossier,
    ketQua: 'Duyệt' | 'Từ chối',
  ) => {
    const note = (notesByCode[dossier.maHoSo] || '').trim();
    if (ketQua === 'Từ chối' && !note) {
      setFeedback({
        type: 'warning',
        text: t('rejectHintEmpty'),
      });
      return;
    }

    setSubmittingCode(dossier.maHoSo);
    setFeedback(null);

    try {
      const res = await approveDossier(
        {
          maHoSo: dossier.maHoSo,
          emailNguoiDuyet: staffInfo.email,
          ketQua,
          ghiChu: note,
        },
        { isTestAccount: Boolean(staffInfo.isTestAccount) },
      );

      if (res.usedFallback) {
        onFallbackUsed?.();
      }

      const fallbackSuccess =
        ketQua === 'Duyệt'
          ? t('approvedSuccessToast', { code: dossier.maHoSo })
          : t('rejectedSuccessToast', { code: dossier.maHoSo });

      setFeedback({
        type: 'success',
        text: lang === 'vi' && !res.usedFallback && res.message ? res.message : fallbackSuccess,
      });
      setNotesByCode((prev) => {
        const next = { ...prev };
        delete next[dossier.maHoSo];
        return next;
      });
      onRefresh();
    } finally {
      setSubmittingCode(null);
    }
  };

  return (
    <div className="space-y-6 leading-relaxed">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
            {t('pendingPageTitle')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 leading-relaxed">
            {t('pendingPageSubtitle', { email: staffInfo.email })}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#0F172A] bg-white/85 hover:bg-white border border-blue-100 shadow-xs transition-all self-start sm:self-auto cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-blue-600 ${loading ? 'animate-spin' : ''}`} />
          <span>{t('refreshButton')}</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3.5 border text-sm flex items-center gap-2.5 leading-relaxed ${
            feedback.type === 'success'
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
              : 'bg-amber-50/90 border-amber-200 text-amber-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-5">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="frosted-glass-card p-6 sm:p-8 space-y-4 animate-pulse">
              <div className="flex justify-between">
                <div className="h-6 w-40 rounded-lg bg-sky-100" />
                <div className="h-6 w-32 rounded-lg bg-sky-100" />
              </div>
              <div className="h-7 w-2/3 rounded-lg bg-sky-100" />
              <div className="h-24 w-full rounded-2xl bg-white/60" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && dossiers.length === 0 && (
        <div className="frosted-glass-card p-10 sm:p-14 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-100 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-relaxed">
            {t('emptyPendingTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            {t('emptyPendingDesc')}
          </p>
        </div>
      )}

      {/* Pending Dossier Cards */}
      {!loading && dossiers.length > 0 && (
        <div className="space-y-6">
          {dossiers.map((dossier) => {
            const noteVal = notesByCode[dossier.maHoSo] || '';
            const canReject = noteVal.trim().length > 0;
            const isBusy = submittingCode === dossier.maHoSo;

            return (
              <article
                key={dossier.maHoSo}
                className="frosted-glass-card p-6 sm:p-8 space-y-5"
              >
                {/* Header Metadata */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-sky-100">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                    <span className="font-mono font-bold text-[#0F172A] tabular-nums px-3 py-1 rounded-xl bg-sky-50 border border-blue-200/80">
                      {dossier.maHoSo}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-xs font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{dossier.donViNguon}</span>
                    </span>
                    {(dossier.nguoiGui || dossier.emailGui) && (
                      <span className="text-slate-600 text-xs sm:text-sm">
                        {t('senderLabel')}{' '}
                        <strong className="text-[#0F172A] font-semibold">
                          {dossier.nguoiGui || dossier.emailGui}
                        </strong>
                      </span>
                    )}
                  </div>

                  {dossier.ngayGui && (
                    <span className="font-mono text-xs tabular-nums text-slate-500 shrink-0">
                      {dossier.ngayGui}
                    </span>
                  )}
                </div>

                {/* Title, Content & Link */}
                <div className="space-y-3.5">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-relaxed">
                    {dossier.tieuDe}
                  </h2>

                  <div className="rounded-2xl bg-white/75 border border-blue-100/80 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {dossier.noiDung || t('noDescriptionText')}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {dossier.linkFile && isSafeHttpUrl(dossier.linkFile) && (
                      <a
                        href={dossier.linkFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 shrink-0" />
                        <span>{t('openAttachment')}</span>
                      </a>
                    )}

                    {dossier.ccList && dossier.ccList.length > 0 && (
                      <div
                        title={t('ccListLabel')}
                        className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-white/70 border border-slate-200/80 px-3 py-1.5 rounded-full"
                      >
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-700">CC:</span>
                        <span>{dossier.ccList.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tiến độ & Ghi chú các cấp (Parallel Peers & Lower-level notes) */}
                {dossier.lichSu.length > 0 && (
                  <div className="rounded-2xl bg-sky-50/70 border border-blue-100 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                      <History className="w-3.5 h-3.5 text-blue-600" />
                      <span>{t('approvalHistoryLabel')}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {dossier.lichSu.map((step, idx) => {
                        const display = getStatusDisplay(
                          step.status,
                          t,
                          lang === 'vi' ? step.trangThaiText : undefined,
                        );
                        return (
                          <div
                            key={`${dossier.maHoSo}-prog-${idx}`}
                            className="rounded-xl bg-white/90 border border-blue-100/80 p-3 text-xs space-y-1.5 leading-relaxed"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#0F172A]">
                                {step.capBac} — {step.hoTen}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap ${display.badgeClass}`}
                              >
                                {display.label}
                              </span>
                            </div>
                            {step.thoiGian && (
                              <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                                {step.thoiGian}
                              </div>
                            )}
                            {step.ghiChu && (
                              <div className="flex items-start gap-1.5 text-slate-600 pt-1 border-t border-slate-100">
                                <MessageSquareText className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                                <span>{step.ghiChu}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Direct Decision Area */}
                <div className="pt-4 border-t border-sky-100 space-y-4">
                  <div>
                    <label
                      htmlFor={`note-${dossier.maHoSo}`}
                      className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-2"
                    >
                      {t('noteLabel')}
                    </label>
                    <textarea
                      id={`note-${dossier.maHoSo}`}
                      rows={2}
                      value={noteVal}
                      onChange={(e) => handleNoteChange(dossier.maHoSo, e.target.value)}
                      disabled={isBusy}
                      placeholder={t('notePlaceholder')}
                      className="w-full px-4 py-3 text-sm rounded-2xl bg-white/85 border border-blue-100 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all leading-relaxed"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 leading-relaxed">
                      {!canReject ? t('rejectHintEmpty') : t('rejectHintReady')}
                    </span>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy || !canReject}
                        onClick={() => handleDecision(dossier, 'Từ chối')}
                        title={!canReject ? t('rejectHintEmpty') : t('rejectButton')}
                        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-500 to-red-500 hover:brightness-105 shadow-[0_6px_18px_rgba(244,63,94,0.28)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
                      >
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ThumbsDown className="w-4 h-4" />
                        )}
                        <span>{t('rejectButton')}</span>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDecision(dossier, 'Duyệt')}
                        className="inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 shadow-[0_6px_18px_rgba(16,185,129,0.28)] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                      >
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ThumbsUp className="w-4 h-4" />
                        )}
                        <span>{t('approveButton')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
