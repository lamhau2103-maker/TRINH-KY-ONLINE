import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Hash,
  History,
  Home,
  Loader2,
  Mail,
  MessageSquareText,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { approveDossier, isFinalLevelApproved, parseAttachmentsField } from '../services/api';
import type { MagicLinkDossier, PrintableDossier } from '../types/esign';
import { AttachmentList } from './AttachmentList';
import { LanguageSwitcher } from './LanguageSwitcher';
import { getStatusDisplay } from './StepperTimeline';

interface MagicApprovalViewProps {
  dossier: MagicLinkDossier | null;
  loading: boolean;
  onEnterHome: () => void;
  onPrintDossier?: (dossier: PrintableDossier) => void;
  onFallbackUsed?: () => void;
}

export function MagicApprovalView({
  dossier,
  loading,
  onEnterHome,
  onPrintDossier,
  onFallbackUsed,
}: MagicApprovalViewProps) {
  const { t, lang } = useLanguage();
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [completedResult, setCompletedResult] = useState<{
    ketQua: 'Duyệt' | 'Từ chối';
    message: string;
  } | null>(null);

  const handleDecision = async (ketQua: 'Duyệt' | 'Từ chối') => {
    if (!dossier) return;
    const cleanNote = note.trim();
    if (ketQua === 'Từ chối' && !cleanNote) {
      setWarning(t('rejectHintEmpty'));
      return;
    }

    setSubmitting(true);
    setWarning(null);
    try {
      const res = await approveDossier({
        maHoSo: dossier.maHoSo,
        emailNguoiDuyet: dossier.email,
        token: dossier.token,
        ketQua,
        ghiChu: cleanNote,
      });

      if (res.usedFallback) {
        onFallbackUsed?.();
      }

      setCompletedResult({
        ketQua,
        message:
          ketQua === 'Duyệt'
            ? t('magicApproveDone')
            : t('magicRejectDone', { code: dossier.maHoSo }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !dossier) {
    return (
      <div className="min-h-screen flex flex-col px-4 py-6 sm:px-8">
        <div className="w-full max-w-7xl mx-auto flex justify-end pb-4">
          <LanguageSwitcher />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-2xl frosted-glass-card p-8 sm:p-12 text-center space-y-4 leading-relaxed">
            <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto" />
            <h2 className="text-lg font-bold text-[#0F172A]">{t('magicLoadingTitle')}</h2>
            <p className="text-sm text-slate-600">{t('magicLoadingDesc')}</p>
          </div>
        </div>
      </div>
    );
  }

  const canReject = note.trim().length > 0;
  const isCompleted = isFinalLevelApproved(
    dossier.rawTrangThai,
    dossier.overallStatus,
    dossier.lichSu,
  );
  const overallDisplay = getStatusDisplay(
    isCompleted ? 'approved' : dossier.overallStatus,
    t,
    isCompleted
      ? t('statusCompleted')
      : lang === 'vi'
        ? dossier.trangThaiText
        : undefined,
  );
  const resolvedAttachments =
    dossier.attachments && dossier.attachments.length > 0
      ? dossier.attachments
      : parseAttachmentsField(undefined, dossier.linkFile);

  return (
    <div className="min-h-screen flex flex-col px-4 py-6 sm:px-8">
      {/* Top-Right Language Switcher */}
      <div className="w-full max-w-7xl mx-auto flex justify-end pb-4">
        <LanguageSwitcher />
      </div>

      <div className="flex-1 flex items-center justify-center pb-8">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-3xl"
        >
          <div className="frosted-glass-card p-6 sm:p-9 space-y-6 leading-relaxed">
            {/* Header Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sky-100">
              <div className="flex items-center gap-3">
                <div className="h-11 px-2.5 rounded-2xl bg-white/95 border border-sky-100/90 flex items-center justify-center shadow-[0_6px_18px_rgba(14,165,233,0.14)] shrink-0">
                  <img
                    src="/logo-tvc.png"
                    alt="Thái Việt Corporation"
                    className="h-9 sm:h-10 w-auto object-contain"
                  />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                    {t('magicBannerTitle')}
                  </div>
                  <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {t('magicProcessorLabel')}{' '}
                    <strong className="text-[#0F172A]">{dossier.email}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onEnterHome}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/85 hover:bg-white border border-blue-100 text-xs font-semibold text-[#1E3A8A] shadow-xs transition-all cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{t('enterHomeButton')}</span>
              </button>
            </div>

            {/* Dossier Identity & Status */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
                <span className="font-mono font-bold text-[#0F172A] tabular-nums px-3 py-1 rounded-xl bg-sky-50 border border-blue-200/80">
                  {dossier.maHoSo}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-xs font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{dossier.donViNguon}</span>
                </span>
                {dossier.maDonVi && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-800 font-mono text-xs font-bold">
                    <Hash className="w-3 h-3 text-indigo-600 shrink-0" />
                    <span>{t('unitCodeBadgePrefix')} {dossier.maDonVi}</span>
                  </span>
                )}
                {(dossier.nguoiGui || dossier.emailGui) && (
                  <span className="text-slate-600">
                    {t('senderLabel')}{' '}
                    <strong className="text-[#0F172A] font-semibold">
                      {dossier.nguoiGui || dossier.emailGui}
                    </strong>
                  </span>
                )}
                {dossier.ngayGui && (
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    · {dossier.ngayGui}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold whitespace-nowrap ${overallDisplay.badgeClass}`}
                >
                  {overallDisplay.icon}
                  <span>{overallDisplay.label}</span>
                </span>

                {isCompleted && onPrintDossier && (
                  <button
                    type="button"
                    onClick={() =>
                      onPrintDossier({
                        maHoSo: dossier.maHoSo,
                        tieuDe: dossier.tieuDe,
                        noiDung: dossier.noiDung,
                        nguoiTrinhTen: dossier.nguoiGui || dossier.emailGui || '',
                        nguoiTrinhEmail: dossier.emailGui || '',
                        khoi: dossier.khoi,
                        donVi: dossier.donVi,
                        donViNguon: dossier.donViNguon,
                        maDonVi: dossier.maDonVi,
                        thoiGianTao: dossier.ngayGui,
                        attachments: resolvedAttachments,
                        steps: dossier.lichSu,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t('previewDownloadPdfButton')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Title, Content, Attachment & CC */}
            <div className="space-y-3.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-relaxed">
                {dossier.tieuDe}
              </h1>

              <div className="rounded-2xl bg-white/80 border border-blue-100/80 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {dossier.noiDung || t('noDescriptionText')}
              </div>

              <div className="space-y-3">
                <AttachmentList
                  attachments={dossier.attachments}
                  fallbackLink={dossier.linkFile}
                />

                {dossier.ccList.length > 0 && (
                  <div className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-white/75 border border-slate-200/80 px-3 py-1.5 rounded-full">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-700">{t('ccListLabel')}:</span>
                    <span>{dossier.ccList.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Approval History */}
            {dossier.lichSu.length > 0 && (
              <div className="rounded-2xl bg-sky-50/75 border border-blue-100 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                  <History className="w-3.5 h-3.5 text-blue-600" />
                  <span>{t('approvalHistoryLabel')}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {dossier.lichSu.map((step, idx) => {
                    const display = getStatusDisplay(
                      step.status,
                      t,
                      lang === 'vi' ? step.trangThaiText : undefined,
                    );
                    return (
                      <div
                        key={`${step.capBac}-${idx}`}
                        className="rounded-xl bg-white/90 border border-blue-100/80 p-3 text-xs space-y-1.5 leading-relaxed"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-[#0F172A]">
                              {step.capBac} — {step.hoTen}
                            </div>
                            {step.email && (
                              <div className="text-[11px] text-slate-500 break-all">
                                {step.email}
                              </div>
                            )}
                            {step.thoiGian && (
                              <div className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-slate-500 tabular-nums">
                                <Clock className="w-3 h-3 text-blue-600 shrink-0" />
                                <span>{step.thoiGian}</span>
                              </div>
                            )}
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap shrink-0 ${display.badgeClass}`}
                          >
                            {display.label}
                          </span>
                        </div>
                        {step.ghiChu && (
                          <div className="flex items-start gap-1.5 text-slate-600 pt-1.5 border-t border-slate-100">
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

            {/* Action or Status */}
            {completedResult ? (
              <div
                className={`rounded-2xl p-6 border text-center space-y-4 ${
                  completedResult.ketQua === 'Duyệt'
                    ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50/90 border-rose-200 text-rose-950'
                }`}
              >
                <CheckCircle2
                  className={`w-10 h-10 mx-auto ${
                    completedResult.ketQua === 'Duyệt' ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                />
                <div className="space-y-1">
                  <h2 className="text-lg font-extrabold">{completedResult.message}</h2>
                  <p className="text-xs sm:text-sm opacity-80">{t('magicCompletedSubtext')}</p>
                </div>
                <button
                  type="button"
                  onClick={onEnterHome}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-[0_8px_20px_rgba(37,99,235,0.28)] cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{t('enterHomeButton')}</span>
                </button>
              </div>
            ) : dossier.coTheDuyetNgay ? (
              <div className="pt-4 border-t border-sky-100 space-y-4">
                <div>
                  <label
                    htmlFor="magic-note"
                    className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-2"
                  >
                    {t('noteLabel')}
                  </label>
                  <textarea
                    id="magic-note"
                    rows={2}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      setWarning(null);
                    }}
                    disabled={submitting}
                    placeholder={t('notePlaceholder')}
                    className="w-full px-4 py-3 text-sm rounded-2xl bg-white/85 border border-blue-100 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all leading-relaxed"
                  />
                </div>

                {warning && (
                  <p className="text-xs sm:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-2.5">
                    {warning}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {!canReject ? t('rejectHintEmpty') : t('rejectHintReady')}
                  </span>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      disabled={submitting || !canReject}
                      onClick={() => handleDecision('Từ chối')}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-rose-500 to-red-500 hover:brightness-105 shadow-[0_6px_18px_rgba(244,63,94,0.28)] disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ThumbsDown className="w-4 h-4" />
                      )}
                      <span>{t('rejectButton')}</span>
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleDecision('Duyệt')}
                      className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-105 shadow-[0_6px_18px_rgba(16,185,129,0.28)] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ThumbsUp className="w-4 h-4" />
                      )}
                      <span>{t('approveButton')}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-sky-50/90 border border-blue-200 p-6 text-center space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    {lang === 'vi' && dossier.statusMessage
                      ? dossier.statusMessage
                      : t('magicClosedFallback')}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">{t('magicClosedHint')}</p>
                </div>
                <button
                  type="button"
                  onClick={onEnterHome}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold text-sm shadow-[0_8px_20px_rgba(37,99,235,0.28)] cursor-pointer"
                >
                  <Home className="w-4 h-4" />
                  <span>{t('enterHomeButton')}</span>
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
