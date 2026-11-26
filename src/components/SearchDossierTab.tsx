import React, { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Eye,
  FileSearch,
  Hash,
  Loader2,
  Mail,
  Search,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isFinalLevelApproved, parseAttachmentsField, searchDossiers } from '../services/api';
import type { PrintableDossier, SearchDossierResult, StaffInfo } from '../types/esign';
import { AttachmentList } from './AttachmentList';
import { StepperTimeline, getStatusDisplay } from './StepperTimeline';

interface SearchDossierTabProps {
  staffInfo: StaffInfo;
  initialQuery?: string | null;
  onConsumeInitialQuery?: () => void;
  onPrintDossier?: (dossier: PrintableDossier) => void;
  onFallbackUsed?: () => void;
}

export function SearchDossierTab({
  staffInfo,
  initialQuery,
  onConsumeInitialQuery,
  onPrintDossier,
  onFallbackUsed,
}: SearchDossierTabProps) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState('');
  const [lastSearched, setLastSearched] = useState<string | null>(null);
  const [results, setResults] = useState<SearchDossierResult[]>([]);
  const [loading, setLoading] = useState(false);

  const executeSearch = useCallback(
    async (searchText: string) => {
      const clean = searchText.trim();
      if (!clean) return;

      setLoading(true);
      setLastSearched(clean);

      try {
        const res = await searchDossiers(clean, staffInfo.email, {
          isTestAccount: Boolean(staffInfo.isTestAccount),
        });
        if (res.isFallback) {
          onFallbackUsed?.();
        }
        setResults(res.results);
      } finally {
        setLoading(false);
      }
    },
    [staffInfo.email, staffInfo.isTestAccount, onFallbackUsed],
  );

  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      const q = initialQuery.trim();
      setQuery(q);
      executeSearch(q);
      onConsumeInitialQuery?.();
    }
  }, [initialQuery, executeSearch, onConsumeInitialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  return (
    <div className="space-y-8 leading-relaxed">
      {/* Centered Hero Search */}
      <div className="max-w-3xl mx-auto text-center space-y-5 pt-2">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
            {t('searchPageTitle')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {t('searchPageSubtitle')}
          </p>
        </div>

        {/* Large Pill-Rounded Frosted White Search Bar */}
        <form
          onSubmit={handleSubmit}
          className="frosted-glass-card rounded-full p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-blue-600 absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPageTitle')}
              className="w-full pl-12 pr-10 py-3.5 text-sm sm:text-base rounded-full bg-white/80 border border-blue-100 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setLastSearched(null);
                  setResults([]);
                }}
                aria-label={t('clearSearchAria')}
                className="p-1.5 rounded-full text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-7 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-105 disabled:opacity-50 text-white font-bold text-sm sm:text-base shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('searchingButton')}</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>{t('searchButton')}</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Initial Guide */}
      {!lastSearched && !loading && (
        <div className="frosted-glass-card p-10 sm:p-12 text-center max-w-3xl mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-50 to-cyan-100 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
            <FileSearch className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-[#0F172A] leading-relaxed">
            {t('searchGuideTitle')}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto leading-relaxed">
            {t('searchGuideDesc')}
          </p>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="frosted-glass-card p-6 sm:p-8 space-y-4 animate-pulse max-w-4xl mx-auto">
          <div className="h-6 w-48 rounded-lg bg-sky-100" />
          <div className="h-6 w-3/4 rounded-lg bg-sky-100" />
          <div className="space-y-3 pt-4">
            <div className="h-20 rounded-2xl bg-white/60" />
            <div className="h-20 rounded-2xl bg-white/60" />
          </div>
        </div>
      )}

      {/* Empty Result */}
      {!loading && lastSearched && results.length === 0 && (
        <div className="frosted-glass-card p-10 text-center max-w-3xl mx-auto">
          <h2 className="text-lg font-bold text-[#0F172A] leading-relaxed">
            {t('searchNotFoundTitle', { query: lastSearched })}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            {t('searchNotFoundDesc')}
          </p>
        </div>
      )}

      {/* Search Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            {t('searchResultsCount', { n: results.length, query: lastSearched ?? '' })}
          </div>

          {results.map((dossier, idx) => {
            const isCompleted = isFinalLevelApproved(
              dossier.rawTrangThai,
              dossier.overallStatus,
              dossier.timeline,
            );
            const overallCustomLabel =
              dossier.overallStatus === 'approved' || isCompleted
                ? t('statusCompleted')
                : lang === 'vi'
                  ? dossier.trangThaiText
                  : undefined;
            const overall = getStatusDisplay(
              isCompleted ? 'approved' : dossier.overallStatus,
              t,
              overallCustomLabel,
            );
            const resolvedAttachments =
              dossier.attachments && dossier.attachments.length > 0
                ? dossier.attachments
                : parseAttachmentsField(undefined, dossier.linkFile);

            return (
              <article
                key={`${dossier.maHoSo}-${idx}`}
                className="frosted-glass-card p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-sky-100">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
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
                      {(dossier.nguoiGui || dossier.emailGui) && (
                        <span className="text-slate-600 text-xs sm:text-sm">
                          {dossier.nguoiGui || dossier.emailGui}
                        </span>
                      )}
                      {dossier.ngayGui && (
                        <span className="font-mono text-xs text-slate-500 tabular-nums">
                          · {dossier.ngayGui}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-relaxed">
                      {dossier.tieuDe}
                    </h2>

                    {dossier.noiDung && (
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {dossier.noiDung}
                      </p>
                    )}

                    <div className="space-y-3 pt-1">
                      <AttachmentList
                        attachments={dossier.attachments}
                        fallbackLink={dossier.linkFile}
                      />

                      {dossier.ccList && dossier.ccList.length > 0 && (
                        <div
                          title={t('ccListLabel')}
                          className="inline-flex flex-wrap items-center gap-1.5 text-xs text-slate-600 bg-white/75 border border-slate-200/80 px-3 py-1 rounded-full"
                        >
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold text-slate-700">CC:</span>
                          <span>{dossier.ccList.join(', ')}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap md:flex-col items-start md:items-end gap-2.5 shrink-0">
                    <div
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs sm:text-sm font-bold whitespace-nowrap ${overall.badgeClass}`}
                    >
                      {overall.icon}
                      <span>{overall.label}</span>
                    </div>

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
                            steps: dossier.timeline,
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-105 shadow-[0_6px_16px_rgba(16,185,129,0.28)] transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="w-4 h-4" />
                        <span>{t('previewDownloadPdfButton')}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Stepper Timeline Grouped by Level */}
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                    {t('timelineHeading')}
                  </h3>
                  <StepperTimeline steps={dossier.timeline} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
