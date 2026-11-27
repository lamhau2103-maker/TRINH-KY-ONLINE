import React from 'react';
import {
  AlertTriangle,
  Building2,
  Crown,
  FilePlus2,
  FolderCheck,
  History,
  Inbox,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { StaffInfo, TabKey } from '../types/esign';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderBarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  staffInfo: StaffInfo;
  canSeePendingTab: boolean;
  pendingCount: number;
  unreadSentCount: number;
  onClearDemoData?: () => void;
  onLogout: () => void;
}

export function HeaderBar({
  activeTab,
  onTabChange,
  staffInfo,
  canSeePendingTab,
  pendingCount,
  unreadSentCount,
  onClearDemoData,
  onLogout,
}: HeaderBarProps) {
  const { t } = useLanguage();

  const tabs: {
    key: TabKey;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeTone?: 'red' | 'blue';
  }[] = [
    {
      key: 'create',
      label: t('tabCreate'),
      icon: <FilePlus2 className="w-4 h-4 shrink-0" />,
    },
    ...(canSeePendingTab
      ? [
          {
            key: 'pending' as TabKey,
            label: t('tabPending'),
            icon: <Inbox className="w-4 h-4 shrink-0" />,
            badge: pendingCount,
            badgeTone: 'red' as const,
          },
          {
            key: 'history' as TabKey,
            label: t('tabHistory'),
            icon: <History className="w-4 h-4 shrink-0" />,
          },
        ]
      : []),
    {
      key: 'search',
      label: t('tabSearch'),
      icon: <Search className="w-4 h-4 shrink-0" />,
    },
    {
      key: 'sent',
      label: t('tabSent'),
      icon: <FolderCheck className="w-4 h-4 shrink-0" />,
      badge: unreadSentCount,
      badgeTone: 'blue' as const,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-white/75 backdrop-blur-2xl shadow-[0_4px_24px_rgba(14,165,233,0.08)]">
      {/* Yellow Sandbox Banner when in Demo / Test Mode */}
      {staffInfo.isTestAccount && (
        <div className="bg-amber-300/90 border-b border-amber-400/80 text-amber-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-extrabold">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-900 shrink-0" />
              <span>{t('sandboxBannerBadge')}</span>
            </div>
            {onClearDemoData && (
              <button
                type="button"
                onClick={onClearDemoData}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 hover:bg-white border border-amber-500/60 text-amber-950 text-[11px] font-bold shadow-2xs transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                <span>{t('clearDemoDataButton')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        {/* Top Header Row: Logo + Brand Left, Compact User Info + VI|TH + Logout Right */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          {/* Brand Emblem */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="h-9 sm:h-10 px-2 rounded-xl bg-white/95 border border-sky-100/90 flex items-center justify-center shadow-[0_3px_10px_rgba(14,165,233,0.12)] shrink-0">
                <img
                  src="/logo-tvc.png"
                  alt="Thái Việt Corporation"
                  className="h-8 sm:h-9 w-auto object-contain"
                />
              </div>
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap">
                {t('brandName')}
              </span>
            </div>

            {/* Mobile-only Logout Button next to Brand */}
            <button
              type="button"
              onClick={onLogout}
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('logout')}</span>
            </button>
          </div>

          {/* Right Column: Full User Name + Khối / Đơn vị Badge + VI|TH Switcher + Logout */}
          {(() => {
            const displayName = staffInfo.hoTen?.trim() || t('staffFallbackName');
            const khoi = staffInfo.khoi?.trim();
            const phongBan = staffInfo.phongBan?.trim();
            const donVi = staffInfo.donVi?.trim();

            let unitLabel = '';
            if (khoi && phongBan) {
              unitLabel = `${khoi} - ${phongBan}`;
            } else if (khoi && donVi) {
              unitLabel = donVi.toLowerCase().startsWith(khoi.toLowerCase())
                ? donVi
                : `${khoi} - ${donVi}`;
            } else {
              unitLabel = donVi || khoi || '';
            }

            if (!unitLabel) {
              if (staffInfo.isAdmin) unitLabel = t('adminRoleBadge');
              else if (canSeePendingTab) unitLabel = t('approverRoleBadge');
            }

            return (
              <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 min-w-0">
                <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-2 px-3.5 py-1.5 rounded-2xl sm:rounded-full bg-white/85 border border-sky-100/90 shadow-2xs max-w-full">
                  <span className="text-xs sm:text-[13px] font-bold text-[#0F172A] whitespace-normal sm:whitespace-nowrap leading-snug">
                    {displayName}
                  </span>
                  {unitLabel && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-50/95 border border-sky-200/80 text-[11px] font-semibold text-[#1E3A8A] whitespace-normal sm:whitespace-nowrap leading-snug">
                      {staffInfo.isAdmin ? (
                        <Crown className="w-3 h-3 text-amber-600 shrink-0" />
                      ) : (
                        <Building2 className="w-3 h-3 text-sky-600 shrink-0" />
                      )}
                      <span>{unitLabel}</span>
                    </span>
                  )}
                </div>

                <LanguageSwitcher />

                <button
                  type="button"
                  onClick={onLogout}
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 hover:bg-rose-50 border border-slate-200/80 hover:border-rose-200 text-xs font-semibold text-slate-700 hover:text-rose-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('logout')}</span>
                </button>
              </div>
            );
          })()}
        </div>

        {/* Compact Navigation Bar Directly Below */}
        <nav
          aria-label="Primary navigation"
          className={
            canSeePendingTab
              ? 'grid grid-cols-2 sm:flex sm:flex-wrap gap-2 mt-2'
              : 'grid grid-cols-1 sm:grid-cols-3 sm:max-w-2xl gap-2 mt-2'
          }
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const showBadge = typeof tab.badge === 'number' && tab.badge > 0;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-white/80 text-slate-700 hover:bg-sky-50 border border-slate-200/80'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
                {showBadge && (
                  <span
                    className={`min-w-[20px] h-[20px] px-1.5 inline-flex items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums shrink-0 ${
                      tab.badgeTone === 'red'
                        ? 'bg-rose-500 text-white shadow-xs'
                        : isActive
                          ? 'bg-white text-sky-700 shadow-xs'
                          : 'bg-blue-600 text-white shadow-xs'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
