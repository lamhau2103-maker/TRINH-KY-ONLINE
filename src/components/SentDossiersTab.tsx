import { useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Eye,
  FolderCheck,
  Hash,
  Mail,
  RefreshCw,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isFinalLevelApproved, parseAttachmentsField } from '../services/api';
import type { PrintableDossier, SearchDossierResult, StaffInfo } from '../types/esign';
import { AttachmentList } from './AttachmentList';
import { StepperTimeline, getStatusDisplay } from './StepperTimeline';

interface SentDossiersTabProps {
  staffInfo: StaffInfo;
  dossiers: SearchDossierResult[];
  loading: boolean;
  onRefresh: () => void;
  onPreviewPdf: (dossier: PrintableDossier) => void;
}

export function SentDossiersTab({
  staffInfo,
  dossiers,
  loading,
  onRefresh,
  onPreviewPdf,
}: SentDossiersTabProps) {
  const { lang, t } = useLanguage();
  const [expandedCodes, setExpandedCodes] = useState<Record<string, boolean>>({});

  const toggleExpand = (maHoSo: string) => {
    setExpandedCodes((prev) => ({
      ...prev,
      [maHoSo]: !prev[maHoSo],
    }));
  };

  return (
    <div className="space-y-6 leading-relaxed">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
            {t('sentPageTitle')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 leading-relaxed">
            {t('sentPageSubtitle', { email: staffInfo.email })}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
          {!loading && dossiers.length > 0 && (
            <span className="text-xs font-bold text-[#1E3A8A] tabular-nums px-3 py-1.5 rounded-full bg-white/80 border border-blue-100">
              {t('sentCountLabel', { n: dossiers.length })}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#0F172A] bg-white/85 hover:bg-white border border-blue-100 shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 text-blue-600 ${loading ? 'animate-spin' : ''}`} />
            <span>{t('refreshButton')}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="frosted-glass-card p-6 sm:p-8 space-y-4 animate-pulse">
              <div className="flex justify-between">
                <div className="h-6 w-40 rounded-lg bg-sky-100" />
                <div className="h-6 w-32 rounded-lg bg-sky-100" />
              </div>
              <div className="h-7 w-2/3 rounded-lg bg-sky-100" />
              <div className="h-14 w-full rounded-2xl bg-white/60" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && dossiers.length === 0 && (
        <div className="frosted-glass-card p-10 sm:p-14 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-100 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <FolderCheck className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-relaxed">
            {t('emptySentTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            {t('emptySentDesc')}
          </p>
        </div>
      )}

      {/* Sent Dossiers List */}
      {!loading && dossiers.length > 0 && (
        <div className="space-y-5">
          {dossiers.map((dossier, idx) => {
            const isExpanded = Boolean(expandedCodes[dossier.maHoSo]);
            const isCompleted = isFinalLevelApproved(
              dossier.rawTrangThai,
              dossier.overallStatus,
              dossier.timeline,
            );

            const statusKind = isCompleted
              ? 'approved'
              : dossier.overallStatus === 'rejected'
                ? 'rejected'
                : 'pending';

            const statusLabel = isCompleted
              ? t('statusCompleted')
              : dossier.overallStatus === 'rejected'
                ? t('statusRejected')
                : lang === 'vi' && dossier.trangThaiText
                  ? dossier.trangThaiText
                  : t('sentStatusInProgress');

            const statusDisplay = getStatusDisplay(statusKind, t, statusLabel);
            const resolvedAttachments =
              dossier.attachments && dossier.attachments.length > 0
                ? dossier.attachments
                : parseAttachmentsField(undefined, dossier.linkFile);

            return (
              <article
                key={`${dossier.maHoSo}-${idx}`}
                className="frosted-glass-card p-5 sm:p-7 space-y-4 transition-all"
              >
                {/* Card Summary Header */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                      <span className="font-mono font-bold text-[#0F172A] tabular-nums px-3 py-1 rounded-xl bg-sky-50 border border-blue-200/80">
                        {dossier.maHoSo}
                      </span>
                      {dossier.donViNguon && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-xs font-semibold">
                          <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{dossier.donViNguon}</span>
                        </span>
                      )}
                      {dossier.maDonVi && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-800 font-mono text-xs font-bold">
                          <Hash className="w-3 h-3 text-indigo-600 shrink-0" />
                          <span>{t('unitCodeBadgePrefix')} {dossier.maDonVi}</span>
                        </span>
                      )}
                      {dossier.ngayGui && (
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          · {dossier.ngayGui}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExpand(dossier.maHoSo)}
                      className="text-left group cursor-pointer block w-full"
                    >
                      <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] group-hover:text-sky-700 transition-colors leading-relaxed">
                        {dossier.tieuDe}
                      </h2>
                    </button>
                  </div>

                  {/* Right Status + Action Controls */}
                  <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2 shrink-0">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold whitespace-nowrap ${statusDisplay.badgeClass}`}
                    >
                      {statusDisplay.icon}
                      <span>{statusDisplay.label}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isCompleted && (
                        <button
                          type="button"
                          onClick={() =>
                            onPreviewPdf({
                              maHoSo: dossier.maHoSo,
                              tieuDe: dossier.tieuDe,
                              noiDung: dossier.noiDung,
                              nguoiTrinhTen: dossier.nguoiGui || staffInfo.hoTen || dossier.emailGui || staffInfo.email,
                              nguoiTrinhEmail: dossier.emailGui || staffInfo.email,
                              khoi: dossier.khoi || staffInfo.khoi,
                              donVi: dossier.donVi || staffInfo.phongBan,
                              donViNguon: dossier.donViNguon || staffInfo.donVi,
                              maDonVi: dossier.maDonVi,
                              thoiGianTao: dossier.ngayGui,
                              attachments: resolvedAttachments,
                              steps: dossier.timeline,
                            })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 shadow-[0_6px_18px_rgba(16,185,129,0.28)] transition-all cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-4 h-4 shrink-0" />
                          <span>{t('previewDownloadPdfButton')}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleExpand(dossier.maHoSo)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#1E3A8A] bg-white/85 hover:bg-sky-50 border border-blue-200/80 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isExpanded ? (
                          <>
                            <ChevronUp className="w-4 h-4 shrink-0" />
                            <span>{t('sentHideDetails')}</span>
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4 shrink-0" />
                            <span>{t('sentViewDetails')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Dossier Content, Attachments & Approval Timeline */}
                {isExpanded && (
                  <div className="pt-4 border-t border-sky-100 space-y-5">
                    <div className="rounded-2xl bg-white/80 border border-blue-100/80 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {dossier.noiDung || t('noDescriptionText')}
                    </div>

                    <div className="space-y-3">
                      <AttachmentList
                        attachments={dossier.attachments}
                        fallbackLink={dossier.linkFile}
                      />

                      {dossier.ccList && dossier.ccList.length > 0 && (
                        <div
                          title={t('ccListLabel')}
                          className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-white/75 border border-slate-200/80 px-3 py-1.5 rounded-full"
                        >
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-700">CC:</span>
                          <span>{dossier.ccList.join(', ')}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                        {t('timelineHeading')}
                      </h3>
                      <StepperTimeline steps={dossier.timeline} />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
