/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AmbientBackground } from './components/AmbientBackground';
import { CreateDossierTab } from './components/CreateDossierTab';
import { DossierPrintSheet } from './components/DossierPrintSheet';
import { HeaderBar } from './components/HeaderBar';
import { LoginPortal } from './components/LoginPortal';
import { MagicApprovalView } from './components/MagicApprovalView';
import { PendingApprovalsTab } from './components/PendingApprovalsTab';
import { SearchDossierTab } from './components/SearchDossierTab';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import {
  FALLBACK_BUTTONS,
  fetchMagicLinkDossier,
  getApprovalButtons,
  getPendingDossiers,
  getTodayDateKey,
  purgeExpiredTestData,
} from './services/api';
import type {
  ApprovalKeyword,
  MagicLinkDossier,
  PendingDossier,
  PrintableDossier,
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

  const [pendingDossiers, setPendingDossiers] = useState<PendingDossier[]>([]);
  const [pendingLoading, setPendingLoading] = useState(false);

  const [pendingSearchQuery, setPendingSearchQuery] = useState<string | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [printJob, setPrintJob] = useState<{ dossier: PrintableDossier; nonce: number } | null>(null);

  const handlePrintDossier = useCallback((dossier: PrintableDossier) => {
    setPrintJob({ dossier, nonce: Date.now() });
  }, []);

  useEffect(() => {
    if (!printJob) return;
    const timer = window.setTimeout(() => {
      window.print();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [printJob]);

  const markPreviewMode = useCallback(() => {
    setIsPreviewMode(true);
  }, []);

  const loadButtons = useCallback(async () => {
    setButtonsLoading(true);
    try {
      const res = await getApprovalButtons();
      setButtons(res.buttons);
      if (res.isFallback) setIsPreviewMode(true);
    } finally {
      setButtonsLoading(false);
    }
  }, []);

  const loadPending = useCallback(async (email: string, isTestAccount?: boolean) => {
    const clean = email.trim();
    if (!clean) {
      setPendingDossiers([]);
      return;
    }
    setPendingLoading(true);
    try {
      const res = await getPendingDossiers(clean, { isTestAccount: Boolean(isTestAccount) });
      setPendingDossiers(res.dossiers);
      if (res.isFallback) setIsPreviewMode(true);
    } finally {
      setPendingLoading(false);
    }
  }, []);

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

  // Load workspace data when authenticated
  useEffect(() => {
    if (staffInfo) {
      loadButtons();
      if (staffInfo.isApprover || staffInfo.isAdmin) {
        loadPending(staffInfo.email, staffInfo.isTestAccount);
      } else {
        setPendingDossiers([]);
      }
    }
  }, [staffInfo, loadButtons, loadPending]);

  const handleLoginSuccess = (staff: StaffInfo) => {
    setStaffInfo(staff);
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
    setActiveTab('create');
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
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
    if (tab === 'pending' && staffInfo && !staffInfo.isApprover && !staffInfo.isAdmin) {
      return;
    }
    setActiveTab(tab);
    if (tab === 'pending' && staffInfo?.email) {
      loadPending(staffInfo.email, staffInfo.isTestAccount);
    }
  };

  const handleNavigateToSearch = (maHoSo: string) => {
    setPendingSearchQuery(maHoSo);
    setActiveTab('search');
  };

  return (
    <>
      <div className="no-print relative min-h-screen flex flex-col text-[#0F172A]">
        <AmbientBackground />

        {magicMode ? (
          <MagicApprovalView
            dossier={magicDossier}
            loading={magicLoading}
            onEnterHome={handleExitMagicLink}
            onPrintDossier={handlePrintDossier}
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
              pendingCount={pendingDossiers.length}
              onLogout={handleLogout}
            />

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
              {activeTab === 'create' && (
                <CreateDossierTab
                  staffInfo={staffInfo}
                  buttons={buttons}
                  buttonsLoading={buttonsLoading}
                  onNavigateToSearch={handleNavigateToSearch}
                  onFallbackUsed={markPreviewMode}
                />
              )}

              {activeTab === 'pending' && (staffInfo.isApprover || staffInfo.isAdmin) && (
                <PendingApprovalsTab
                  staffInfo={staffInfo}
                  dossiers={pendingDossiers}
                  loading={pendingLoading}
                  onRefresh={() => loadPending(staffInfo.email, staffInfo.isTestAccount)}
                  onPrintDossier={handlePrintDossier}
                  onFallbackUsed={markPreviewMode}
                />
              )}

              {activeTab === 'search' && (
                <SearchDossierTab
                  staffInfo={staffInfo}
                  initialQuery={pendingSearchQuery}
                  onConsumeInitialQuery={() => setPendingSearchQuery(null)}
                  onPrintDossier={handlePrintDossier}
                  onFallbackUsed={markPreviewMode}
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
