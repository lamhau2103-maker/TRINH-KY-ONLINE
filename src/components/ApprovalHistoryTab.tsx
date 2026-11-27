import { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Hash,
  History,
  Loader2,
  Mail,
  MessageSquareText,
  RefreshCw,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { isFinalLevelApproved, parseAttachmentsField, searchDossiers } from '../services/api';
import type {
  ApprovedHistoryItem,
  PrintableDossier,
  SearchDossierResult,
  StaffInfo,
} from '../types/esign';
import { AttachmentList } from './AttachmentList';
import { StepperTimeline } from './StepperTimeline';

interface ApprovalHistoryTabProps {
  staffInfo: StaffInfo;
  historyItems: ApprovedHistoryItem[];
  loading: boolean;
  isRefreshing?: boolean;
  onRefresh: () => void;
  onPreviewPdf: (dossier: PrintableDossier) => void;
}

function getNormalizedOverallCode(trangThai?: string): 'HOAN_TAT' | 'TU_CHOI' | 'DANG_DUYET' {
  const s = (trangThai || '')
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (s === 'HOAN_TAT' || s.includes('HOAN_TAT') || s.includes('HOAN TAT')) {
    return 'HOAN_TAT';
  }
  if (s === 'TU_CHOI' || s.includes('TU_CHOI') || s.includes('TU CHOI') || s.includes('REJECT')) {
    return 'TU_CHOI';
  }
  return 'DANG_DUYET';
}

export function ApprovalHistoryTab({
  staffInfo,
  historyItems,
  loading,
  isRefreshing = false,
  onRefresh,
  onPreviewPdf,
}: ApprovalHistoryTabProps) {
  const { t } = useLanguage();
  const [selectedItem, setSelectedItem] = useState<ApprovedHistoryItem | null>(null);
  const [hydratedDetail, setHydratedDetail] = useState<SearchDossierResult | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!selectedItem) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        setHydratedDetail(null);
      }
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [selectedItem]);

  const handleSelectItem = async (item: ApprovedHistoryItem) => {
    setSelectedItem(item);
    setHydratedDetail(null);

    const hasInlineTimeline = Array.isArray(item.timeline) && item.timeline.length > 0;
    const hasInlineContent = Boolean(item.noiDung);

    if (hasInlineTimeline && hasInlineContent) {
      return;
    }

    setDetailLoading(true);
    try {
      const res = await searchDossiers(item.maHoSo, staffInfo.email, {
        isTestAccount: Boolean(staffInfo.isTestAccount),
      });
      const exact =
        res.results.find(
          (d) => d.maHoSo.trim().toLowerCase() === item.maHoSo.trim().toLowerCase(),
        ) || res.results[0];
      if (exact) {
        setHydratedDetail(exact);
      }
    } finally {
      setDetailLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedItem(null);
    setHydratedDetail(null);
  };

  const renderOverallBadge = (trangThai: string) => {
    const code = getNormalizedOverallCode(trangThai);
    if (code === 'HOAN_TAT') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{t('historyStatusCompleted')}</span>
        </span>
      );
    }
    if (code === 'TU_CHOI') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>{t('historyStatusRejected')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-300 bg-amber-50 text-amber-800 text-xs font-bold whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>{t('historyStatusInProgress')}</span>
      </span>
    );
  };

  const renderMyDecisionBadge = (decision: 'APPROVED' | 'REJECTED') => {
    if (decision === 'REJECTED') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>{t('myDecisionRejected')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-200 bg-blue-50 text-[#1E3A8A] text-xs font-bold whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
        <span>{t('myDecisionApproved')}</span>
      </span>
    );
  };

  const activeTimeline =
    hydratedDetail?.timeline ||
    selectedItem?.timeline ||
    selectedItem?.logs ||
    [];
  const activeContent = hydratedDetail?.noiDung ?? selectedItem?.noiDung ?? '';
  const activeAttachments =
    hydratedDetail?.attachments && hydratedDetail.attachments.length > 0
      ? hydratedDetail.attachments
      : selectedItem?.attachments && selectedItem.attachments.length > 0
        ? selectedItem.attachments
        : parseAttachmentsField(undefined, hydratedDetail?.linkFile || selectedItem?.linkFile);
  const activeCcList = hydratedDetail?.ccList || selectedItem?.ccList || [];
  const activeOverallStatus = hydratedDetail?.rawTrangThai || selectedItem?.trangThai;
  const activeCompleted = selectedItem
    ? isFinalLevelApproved(activeOverallStatus, hydratedDetail?.overallStatus, activeTimeline)
    : false;

  return (
    <div className="space-y-6 leading-relaxed">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
            {t('historyPageTitle')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 leading-relaxed">
            {t('historyPageSubtitle', { email: staffInfo.email })}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
          {!loading && historyItems.length > 0 && (
            <span className="text-xs font-bold text-[#1E3A8A] tabular-nums px-3 py-1.5 rounded-full bg-white/80 border border-blue-100">
              {t('historyCountLabel', { n: historyItems.length })}
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing || loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-[#0F172A] bg-white/85 hover:bg-white border border-blue-100 shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`w-4 h-4 text-blue-600 ${isRefreshing || loading ? 'animate-spin' : ''}`}
            />
            <span>{isRefreshing ? t('refreshingButton') : t('refreshButton')}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="frosted-glass-card p-6 sm:p-7 space-y-4 animate-pulse">
              <div className="flex justify-between">
                <div className="h-6 w-36 rounded-lg bg-sky-100" />
                <div className="h-6 w-48 rounded-lg bg-sky-100" />
              </div>
              <div className="h-7 w-2/3 rounded-lg bg-sky-100" />
              <div className="h-12 w-full rounded-2xl bg-white/60" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && historyItems.length === 0 && (
        <div className="frosted-glass-card p-10 sm:p-14 text-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-100 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <History className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-relaxed">
            {t('emptyHistoryTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto leading-relaxed">
            {t('emptyHistoryDesc')}
          </p>
        </div>
      )}

      {/* History Cards List */}
      {!loading && historyItems.length > 0 && (
        <div className="space-y-4">
          {historyItems.map((item, idx) => {
            const unitDisplay =
              item.donViNguon ||
              [item.khoi, item.donVi].filter(Boolean).join(' - ') ||
              'Thái Việt Corporation';
            const submitterDisplay =
              item.nguoiTrinhTen && item.nguoiTrinhEmail && item.nguoiTrinhTen !== item.nguoiTrinhEmail
                ? `${item.nguoiTrinhTen} (${item.nguoiTrinhEmail})`
                : item.nguoiTrinhTen || item.nguoiTrinhEmail || '—';

            return (
              <button
                key={`${item.maHoSo}-${idx}`}
                type="button"
                onClick={() => handleSelectItem(item)}
                className="w-full text-left frosted-glass-card p-5 sm:p-6 hover:border-sky-300 hover:shadow-[0_16px_44px_rgba(14,165,233,0.16)] transition-all cursor-pointer group space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3.5">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#0F172A] tabular-nums px-3 py-1 rounded-xl bg-sky-50 border border-blue-200/80">
                        {item.maHoSo}
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] font-semibold">
                        <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{unitDisplay}</span>
                      </span>

                      {item.maDonVi && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-800 font-mono font-bold">
                          <Hash className="w-3 h-3 text-indigo-600 shrink-0" />
                          <span>
                            {t('unitCodeBadgePrefix')} {item.maDonVi}
                          </span>
                        </span>
                      )}
                    </div>

                    <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] group-hover:text-sky-700 transition-colors leading-relaxed">
                      {item.tieuDe}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{submitterDisplay}</span>
                      </span>

                      {item.myDecisionTime && (
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-600">
                          <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>
                            {t('myDecisionTimeLabel')} {item.myDecisionTime}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 2 Status Badges */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2 shrink-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {t('myDecisionLabel')}
                      </span>
                      {renderMyDecisionBadge(item.myDecision)}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {t('overallStatusLabel')}
                      </span>
                      {renderOverallBadge(item.trangThai)}
                    </div>
                  </div>
                </div>

                {/* Note & Click Hint Footer */}
                <div className="pt-3 border-t border-sky-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-start gap-2 text-xs text-slate-600 min-w-0">
                    <MessageSquareText className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <span className="truncate sm:whitespace-normal">
                      <strong className="font-semibold text-slate-700">{t('myNoteLabel')}</strong>{' '}
                      {item.myNote ? (
                        <span className="italic">{item.myNote}</span>
                      ) : (
                        <span className="text-slate-400">{t('noNoteText')}</span>
                      )}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0 self-end sm:self-auto">
                    <span>{t('viewDossierDetailsBtn')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Modal when clicking a History Item */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-detail-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[28px] bg-white/95 backdrop-blur-2xl border border-white shadow-[0_24px_70px_rgba(15,23,42,0.3)] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-5 sm:px-7 py-4 border-b border-sky-100 bg-sky-50/80 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs sm:text-sm font-bold text-[#0F172A] px-2.5 py-1 rounded-lg bg-white border border-blue-200 tabular-nums">
                    {selectedItem.maHoSo}
                  </span>
                  <h2
                    id="history-detail-modal-title"
                    className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate"
                  >
                    {t('detailModalTitle')}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeCompleted && (
                    <button
                      type="button"
                      onClick={() =>
                        onPreviewPdf({
                          maHoSo: selectedItem.maHoSo,
                          tieuDe: hydratedDetail?.tieuDe || selectedItem.tieuDe,
                          noiDung: activeContent,
                          nguoiTrinhTen:
                            hydratedDetail?.nguoiGui ||
                            selectedItem.nguoiTrinhTen ||
                            selectedItem.nguoiTrinhEmail ||
                            '',
                          nguoiTrinhEmail:
                            hydratedDetail?.emailGui || selectedItem.nguoiTrinhEmail || '',
                          khoi: hydratedDetail?.khoi || selectedItem.khoi,
                          donVi: hydratedDetail?.donVi || selectedItem.donVi,
                          donViNguon: hydratedDetail?.donViNguon || selectedItem.donViNguon,
                          maDonVi: hydratedDetail?.maDonVi || selectedItem.maDonVi,
                          thoiGianTao: hydratedDetail?.ngayGui || selectedItem.ngayGui,
                          attachments: activeAttachments,
                          steps: activeTimeline,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t('previewDownloadPdfButton')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label={t('closePreviewButton')}
                    className="p-2 rounded-full text-slate-500 hover:text-[#0F172A] hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 leading-relaxed">
                <div className="flex flex-wrap items-center gap-2">
                  {renderMyDecisionBadge(selectedItem.myDecision)}
                  {renderOverallBadge(activeOverallStatus || selectedItem.trangThai)}
                  {(hydratedDetail?.donViNguon || selectedItem.donViNguon) && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-xs font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>{hydratedDetail?.donViNguon || selectedItem.donViNguon}</span>
                    </span>
                  )}
                  {(hydratedDetail?.maDonVi || selectedItem.maDonVi) && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-800 font-mono text-xs font-bold">
                      <Hash className="w-3 h-3 text-indigo-600 shrink-0" />
                      <span>
                        {t('unitCodeBadgePrefix')}{' '}
                        {hydratedDetail?.maDonVi || selectedItem.maDonVi}
                      </span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-relaxed">
                    {hydratedDetail?.tieuDe || selectedItem.tieuDe}
                  </h3>
                  {(hydratedDetail?.nguoiGui ||
                    selectedItem.nguoiTrinhTen ||
                    selectedItem.nguoiTrinhEmail) && (
                    <p className="mt-1 text-xs sm:text-sm text-slate-600">
                      {t('senderLabel')}{' '}
                      <strong className="text-[#0F172A]">
                        {hydratedDetail?.nguoiGui ||
                          selectedItem.nguoiTrinhTen ||
                          selectedItem.nguoiTrinhEmail}
                      </strong>
                      {(hydratedDetail?.emailGui || selectedItem.nguoiTrinhEmail) &&
                        (hydratedDetail?.nguoiGui || selectedItem.nguoiTrinhTen) !==
                          (hydratedDetail?.emailGui || selectedItem.nguoiTrinhEmail) && (
                          <span className="text-slate-500">
                            {' '}
                            ({hydratedDetail?.emailGui || selectedItem.nguoiTrinhEmail})
                          </span>
                        )}
                    </p>
                  )}
                </div>

                {detailLoading ? (
                  <div className="py-6 flex items-center justify-center gap-2.5 text-sm text-slate-600">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>{t('loadingDetailText')}</span>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl bg-sky-50/60 border border-blue-100 p-4 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {activeContent || t('noDescriptionText')}
                    </div>

                    <AttachmentList
                      attachments={activeAttachments}
                      fallbackLink={hydratedDetail?.linkFile || selectedItem.linkFile}
                    />

                    {activeCcList.length > 0 && (
                      <div className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-full">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-700">CC:</span>
                        <span>{activeCcList.join(', ')}</span>
                      </div>
                    )}

                    <div className="space-y-3 pt-2 border-t border-sky-100">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                        {t('timelineHeading')}
                      </h4>
                      <StepperTimeline steps={activeTimeline} />
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
