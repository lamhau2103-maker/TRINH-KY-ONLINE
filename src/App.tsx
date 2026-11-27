/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AmbientBackground } from './components/AmbientBackground';
import { ApprovalHistoryTab } from './components/ApprovalHistoryTab';
import { CreateDossierTab } from './components/CreateDossierTab';
import { DossierPrintSheet } from './components/DossierPrintSheet';
import { HeaderBar } from './components/HeaderBar';
import { LoginPortal } from './components/LoginPortal';
import { MagicApprovalView } from './components/MagicApprovalView';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { PendingApprovalsTab } from './components/PendingApprovalsTab';
import { SearchDossierTab } from './components/SearchDossierTab';
import { SentDossiersTab } from './components/SentDossiersTab';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import {
  FALLBACK_BUTTONS,
  clearDemoTestData,
  fetchMagicLinkDossier,
  getDocReadTrackingKey,
  getInitialData,
  getSeenDocKeys,
  getTodayDateKey,
  isApproverUser,
  markDocKeyAsSeen,
  purgeExpiredTestData,
} from './services/api';
import type {
  ApprovalKeyword,
  ApprovedHistoryItem,
  MagicLinkDossier,
  PendingDossier,
  PrintableDossier,
  SearchDossierResult,
  StaffInfo,
  TabKey,
} from './types/esign';

const SESSION_STORAGE_KEY = 'tv_esign_v6_session';

function AppContent() {
  const { t } = useLanguage();

  const [staffInfo, setStaffInfo] = useState<StaffInfo | null>(() => {
    purgeExpiredTestData();
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StaffInfo;
        if (parsed && parsed.email && parsed.registered) {
          if (parsed.isTestAccount && parsed.sessionDate !== getTodayDateKey()) {
            localStorage.removeItem(SESSION_STORAGE_KEY);
            return null;
          }
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    return null;
  });

  // Magic Link State (?maHoSo=...&email=...&token=...)
  const [magicMode, setMagicMode] = useState<boolean>(false);
  const [magicLoading, setMagicLoading] = useState<boolean>(false);
  const [magicDossier, setMagicDossier] = useState<MagicLinkDossier | null>(null);

  const [activeTab, setActiveTab] = useState<TabKey>('create');

  const [buttons, setButtons] = useState<ApprovalKeyword[]>(FALLBACK_BUTTONS);
  const [buttonsLoading, setButtonsLoading] = useState(true);
  const [explicitIsApprover, setExplicitIsApprover] = useState<boolean | null>(null);

  const [pendingDossiers, setPendingDossiers] = useState<PendingDossier[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const [approvedHistory, setApprovedHistory] = useState<ApprovedHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [sentDossiers, setSentDossiers] = useState<SearchDossierResult[]>([]);
  const [sentLoading, setSentLoading] = useState(false);
  const [seenDocKeys, setSeenDocKeys] = useState<string[]>([]);

  const [pendingSearchQuery, setPendingSearchQuery] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshToast, setRefreshToast] = useState<string | null>(null);
  const refreshToastTimerRef = useRef<number | null>(null);

  // Interactive A4 PDF Preview Modal & Hidden Print Sheet
  const [previewPdfDossier, setPreviewPdfDossier] = useState<PrintableDossier | null>(null);
  const [printJob, setPrintJob] = useState<{ dossier: PrintableDossier; nonce: number } | null>(null);

  const handleOpenPdfPreview = useCallback((dossier: PrintableDossier) => {
    setPreviewPdfDossier(dossier);
  }, []);

  const handleDownloadPdf = useCallback((dossier: PrintableDossier) => {
    setPrintJob({ dossier, nonce: Date.now() });
  }, []);

  useEffect(() => {
    if (!printJob) return;
    const timer = window.setTimeout(() => {
      window.print();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [printJob]);

  useEffect(() => {
    return () => {
      if (refreshToastTimerRef.current) {
        window.clearTimeout(refreshToastTimerRef.current);
      }
    };
  }, []);

  const markPreviewMode = useCallback(() => {
    setIsPreviewMode(true);
  }, []);

  const canSeePendingTab = useMemo(() => {
    if (!staffInfo) return false;
    if (explicitIsApprover !== null) return explicitIsApprover;
    return isApproverUser(staffInfo, buttons);
  }, [staffInfo, explicitIsApprover, buttons]);

  const unreadSentCount = useMemo(() => {
    const seenSet = new Set(seenDocKeys);
    return sentDossiers.filter((doc) => {
      if (!doc.logs || doc.logs.length === 0) return false;
      return !seenSet.has(getDocReadTrackingKey(doc));
    }).length;
  }, [sentDossiers, seenDocKeys]);

  const showRefreshSuccessToast = useCallback(() => {
    if (refreshToastTimerRef.current) {
      window.clearTimeout(refreshToastTimerRef.current);
    }
    setRefreshToast(t('refreshSuccessToast'));
    refreshToastTimerRef.current = window.setTimeout(() => {
      setRefreshToast(null);
    }, 3200);
  }, [t]);

  const loadWorkspaceData = useCallback(
    async (
      staff: StaffInfo,
      options?: { silent?: boolean; manualRefresh?: boolean },
    ) => {
      const clean = staff.email.trim();
      if (!clean) {
        setPendingDossiers([]);
        setSentDossiers([]);
        setApprovedHistory([]);
        setExplicitIsApprover(null);
        return;
      }

      if (options?.manualRefresh) {
        setIsRefreshing(true);
      } else if (!options?.silent) {
        setButtonsLoading(true);
        setPendingLoading(true);
        setSentLoading(true);
        setHistoryLoading(true);
      }

      try {
        const res = await getInitialData(clean, {
          isTestAccount: Boolean(staff.isTestAccount),
          fallbackIsApprover: Boolean(staff.isAdmin || staff.isApprover),
        });
        setButtons(res.buttons.length > 0 ? res.buttons : FALLBACK_BUTTONS);
        setExplicitIsApprover(res.hasExplicitIsApprover ? res.isApprover : null);
        setPendingDossiers(res.pendingDocs);
        setSentDossiers(res.myDocs);
        setApprovedHistory(res.approvedHistory);
        if (res.isFallback) {
          setIsPreviewMode(true);
        }
        if (options?.manualRefresh) {
          showRefreshSuccessToast();
        }
      } finally {
        setButtonsLoading(false);
        setPendingLoading(false);
        setSentLoading(false);
        setHistoryLoading(false);
        if (options?.manualRefresh) {
          setIsRefreshing(false);
        }
      }
    },
    [showRefreshSuccessToast],
  );

  // Check Magic Link parameters immediately on initial page load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const maHoSo = params.get('maHoSo')?.trim();
    const email = params.get('email')?.trim();
    const token = params.get('token')?.trim();

    if (maHoSo && email && token) {
      setMagicMode(true);
      setMagicLoading(true);
      fetchMagicLinkDossier(maHoSo, email, token)
        .then((data) => {
          setMagicDossier(data);
          if (data.isFallback) {
            setIsPreviewMode(true);
          }
        })
        .finally(() => {
          setMagicLoading(false);
        });
    }
  }, []);

  // Load initial workspace data (buttons, isApprover, pendingDocs, myDocs, approvedHistory)
  useEffect(() => {
    if (staffInfo) {
      setSeenDocKeys(getSeenDocKeys(staffInfo.email));
      loadWorkspaceData(staffInfo);
    } else {
      setPendingDossiers([]);
      setSentDossiers([]);
      setApprovedHistory([]);
      setExplicitIsApprover(null);
      setSeenDocKeys([]);
    }
  }, [staffInfo, loadWorkspaceData]);

  // If user drops approver status while on pending/history, switch back to create
  useEffect(() => {
    if (!canSeePendingTab && (activeTab === 'pending' || activeTab === 'history')) {
      setActiveTab('create');
    }
  }, [canSeePendingTab, activeTab]);

  const handleLoginSuccess = (staff: StaffInfo) => {
    setStaffInfo(staff);
    setActiveTab('create');
    setDemoNotice(null);
    setExplicitIsApprover(null);
    setSeenDocKeys(getSeenDocKeys(staff.email));
    if (staff.isFallback) {
      setIsPreviewMode(true);
    }
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(staff));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    setStaffInfo(null);
    setPendingDossiers([]);
    setSentDossiers([]);
    setApprovedHistory([]);
    setExplicitIsApprover(null);
    setSeenDocKeys([]);
    setActiveTab('create');
    setDemoNotice(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleClearDemoData = () => {
    clearDemoTestData();
    setPendingDossiers([]);
    setSentDossiers([]);
    setApprovedHistory([]);
    setDemoNotice(t('clearDemoDataSuccess'));
    window.setTimeout(() => setDemoNotice(null), 4000);
  };

  const handleExitMagicLink = () => {
    setMagicMode(false);
    setMagicDossier(null);
    try {
      window.history.replaceState({}, '', window.location.pathname);
    } catch {
      // ignore history errors
    }
  };

  const handleTabChange = (tab: TabKey) => {
    if ((tab === 'pending' || tab === 'history') && !canSeePendingTab) {
      return;
    }
    setActiveTab(tab);
    if ((tab === 'pending' || tab === 'history' || tab === 'sent') && staffInfo) {
      loadWorkspaceData(staffInfo, { silent: true });
    }
  };

  const handleNavigateToSearch = (maHoSo: string) => {
    setPendingSearchQuery(maHoSo);
    setActiveTab('search');
  };

  const handleSilentSync = useCallback(() => {
    if (!staffInfo) return;
    loadWorkspaceData(staffInfo, { silent: true });
  }, [staffInfo, loadWorkspaceData]);

  const handleManualRefresh = useCallback(() => {
    if (!staffInfo || isRefreshing) return;
    loadWorkspaceData(staffInfo, { silent: true, manualRefresh: true });
  }, [staffInfo, isRefreshing, loadWorkspaceData]);

  const handleMarkDocSeen = useCallback(
    (trackingKey: string) => {
      if (!staffInfo?.email) return;
      const updated = markDocKeyAsSeen(staffInfo.email, trackingKey);
      setSeenDocKeys(updated);
    },
    [staffInfo],
  );

  return (
    <>
      <div className="no-print relative min-h-screen flex flex-col text-[#0F172A]">
        <AmbientBackground />

        {magicMode ? (
          <MagicApprovalView
            dossier={magicDossier}
            loading={magicLoading}
            onEnterHome={handleExitMagicLink}
            onPrintDossier={handleOpenPdfPreview}
            onFallbackUsed={markPreviewMode}
          />
        ) : !staffInfo ? (
          <LoginPortal
            onLoginSuccess={handleLoginSuccess}
            onFallbackUsed={markPreviewMode}
          />
        ) : (
          <>
            <HeaderBar
              activeTab={activeTab}
              onTabChange={handleTabChange}
              staffInfo={staffInfo}
              canSeePendingTab={canSeePendingTab}
              pendingCount={pendingDossiers.length}
              unreadSentCount={unreadSentCount}
              onClearDemoData={staffInfo.isTestAccount ? handleClearDemoData : undefined}
              onLogout={handleLogout}
            />

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
              {demoNotice && (
                <div
                  role="status"
                  className="mb-5 rounded-2xl bg-amber-50/95 border border-amber-300 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-950 shadow-xs"
                >
                  {demoNotice}
                </div>
              )}

              {activeTab === 'create' && (
                <CreateDossierTab
                  staffInfo={staffInfo}
                  buttons={buttons}
                  buttonsLoading={buttonsLoading}
                  onNavigateToSearch={handleNavigateToSearch}
                  onDossierCreated={handleSilentSync}
                  onFallbackUsed={markPreviewMode}
                />
              )}

              {activeTab === 'pending' && canSeePendingTab && (
                <PendingApprovalsTab
                  staffInfo={staffInfo}
                  dossiers={pendingDossiers}
                  loading={pendingLoading}
                  isRefreshing={isRefreshing}
                  onRefresh={handleManualRefresh}
                  onSyncAfterDecision={handleSilentSync}
                  onPrintDossier={handleOpenPdfPreview}
                  onFallbackUsed={markPreviewMode}
                />
              )}

              {activeTab === 'history' && canSeePendingTab && (
                <ApprovalHistoryTab
                  staffInfo={staffInfo}
                  historyItems={approvedHistory}
                  loading={historyLoading}
                  isRefreshing={isRefreshing}
                  onRefresh={handleManualRefresh}
                  onPreviewPdf={handleOpenPdfPreview}
                />
              )}

              {activeTab === 'search' && (
                <SearchDossierTab
                  staffInfo={staffInfo}
                  initialQuery={pendingSearchQuery}
                  onConsumeInitialQuery={() => setPendingSearchQuery(null)}
                  onPrintDossier={handleOpenPdfPreview}
                  onFallbackUsed={markPreviewMode}
                />
              )}

              {activeTab === 'sent' && (
                <SentDossiersTab
                  staffInfo={staffInfo}
                  dossiers={sentDossiers}
                  loading={sentLoading}
                  isRefreshing={isRefreshing}
                  seenDocKeys={seenDocKeys}
                  onMarkDocSeen={handleMarkDocSeen}
                  onRefresh={handleManualRefresh}
                  onPreviewPdf={handleOpenPdfPreview}
                />
              )}
            </main>

            <footer className="border-t border-white/80 bg-white/55 backdrop-blur-xl mt-auto">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 sm:py-4 sm:pr-32 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 leading-relaxed">
                <span>{t('footerCopyright')}</span>
                <div className="flex items-center gap-3">
                  <span>{t('footerSync')}</span>
                  {isPreviewMode && (
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-100/90 border border-blue-200 text-[#1E3A8A] font-semibold">
                      {t('previewModeBadge')}
                    </span>
                  )}
                </div>
              </div>
            </footer>
          </>
        )}

        {/* Compact Corner Toast after Refresh */}
        <AnimatePresence>
          {refreshToast && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              role="status"
              aria-live="polite"
              className="fixed bottom-10 right-4 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-600 text-white text-xs sm:text-sm font-bold shadow-[0_12px_32px_rgba(16,185,129,0.35)] border border-emerald-400/60"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-100" />
              <span>{refreshToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Preview Mode Badge on Login / Magic Link screen when fallback triggers */}
        {(magicMode || !staffInfo) && isPreviewMode && (
          <div className="fixed bottom-9 right-4 z-30 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-xl border border-blue-200/80 shadow-sm text-xs font-semibold text-[#1E3A8A]">
            {t('previewModeBadge')}
          </div>
        )}

        {/* Text-only Author Credit at Bottom-Right Corner */}
        <span
          className={`fixed bottom-2.5 right-4 z-30 pointer-events-none select-none text-[11px] font-medium tracking-wide ${
            !magicMode && !staffInfo ? 'text-sky-100/80' : 'text-slate-500/85'
          }`}
        >
          by Phuc Hau HR
        </span>
      </div>

      {/* Interactive A4 PDF Preview Modal */}
      <PdfPreviewModal
        dossier={previewPdfDossier}
        onClose={() => setPreviewPdfDossier(null)}
        onDownloadPdf={handleDownloadPdf}
      />

      {/* Dedicated Print-Only A4 Sheet */}
      <DossierPrintSheet dossier={printJob?.dossier ?? null} />
    </>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
