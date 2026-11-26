import React from 'react';
import {
  AlertTriangle,
  Building2,
  Crown,
  FilePlus2,
  FolderCheck,
  Inbox,
  LogOut,
  Search,
  ShieldCheck,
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
  sentCount: number;
  onClearDemoData?: () => void;
  onLogout: () => void;
}

export function HeaderBar({
  activeTab,
  onTabChange,
  staffInfo,
  canSeePendingTab,
  pendingCount,
  sentCount,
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
      badge: sentCount,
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Top Header Row: Brand Left, Profile + VI|TH + Logout Right */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          {/* Brand Emblem */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-[0_6px_16px_rgba(37,99,235,0.28)] shrink-0">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col leading-relaxed">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap">
                  {t('brandName')}
                </span>
                <span className="text-[11px] font-medium text-[#1E3A8A]/75 whitespace-nowrap">
                  {t('portalSubtitle')}
                </span>
              </div>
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

          {/* Right Column: User Info + VI|TH Switcher + Logout */}
          <div className="flex flex-col md:items-end gap-2">
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
              {/* User Info Pill */}
              <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 border border-white shadow-xs min-w-0">
                <div className="flex flex-col min-w-0 leading-snug">
                  <span className="text-xs font-bold text-[#0F172A] truncate max-w-[160px]">
                    {staffInfo.hoTen || staffInfo.email}
                  </span>
                  <span className="text-[11px] text-slate-500 truncate max-w-[175px]">
                    {staffInfo.email}
                  </span>
                </div>

                {staffInfo.isAdmin ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-50 to-sky-50 border border-amber-300/80 text-amber-900 text-[11px] font-bold whitespace-nowrap shrink-0">
                    <Crown className="w-3 h-3 text-amber-600 shrink-0" />
                    <span>{t('adminRoleBadge')}</span>
                  </span>
                ) : staffInfo.donVi ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-[11px] font-semibold whitespace-nowrap shrink-0">
                    <Building2 className="w-3 h-3 text-blue-600 shrink-0" />
                    <span className="max-w-[150px] truncate">{staffInfo.donVi}</span>
                  </span>
                ) : canSeePendingTab ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-[11px] font-semibold whitespace-nowrap shrink-0">
                    <span>{t('approverRoleBadge')}</span>
                  </span>
                ) : null}
              </div>

              <LanguageSwitcher />

              <button
                type="button"
                onClick={onLogout}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-rose-50 border border-slate-200/80 hover:border-rose-200 text-xs font-semibold text-slate-700 hover:text-rose-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('logout')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Fixed Navigation Button Grid Directly Below VI | TH Switcher */}
        <nav
          aria-label="Primary navigation"
          className={
            canSeePendingTab
              ? 'grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 mt-3'
              : 'grid grid-cols-1 sm:grid-cols-3 sm:max-w-2xl gap-2.5 mt-3'
          }
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            const showBadge =
              tab.key === 'pending'
                ? typeof tab.badge === 'number' && tab.badge > 0
                : typeof tab.badge === 'number';

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onTabChange(tab.key)}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-md'
                    : 'bg-white/80 text-slate-700 hover:bg-sky-50 border border-slate-200/80'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
                {showBadge && (
                  <span
                    className={`min-w-[22px] h-[22px] px-1.5 inline-flex items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums shrink-0 ${
                      tab.badgeTone === 'red'
                        ? 'bg-rose-500 text-white shadow-xs'
                        : isActive
                          ? 'bg-white/25 text-white'
                          : 'bg-sky-100 text-sky-800'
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
