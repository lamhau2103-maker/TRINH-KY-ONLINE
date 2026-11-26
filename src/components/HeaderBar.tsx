import React from 'react';
import {
  Building2,
  Crown,
  FilePlus2,
  Inbox,
  LogOut,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { StaffInfo, TabKey } from '../types/esign';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderBarProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
  staffInfo: StaffInfo;
  pendingCount: number;
  onLogout: () => void;
}

export function HeaderBar({
  activeTab,
  onTabChange,
  staffInfo,
  pendingCount,
  onLogout,
}: HeaderBarProps) {
  const { t } = useLanguage();
  const canSeePendingTab = staffInfo.isApprover || staffInfo.isAdmin;

  const tabs: { key: TabKey; label: string; icon: React.ReactNode; badge?: number }[] = [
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
          },
        ]
      : []),
    {
      key: 'search',
      label: t('tabSearch'),
      icon: <Search className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/80 bg-white/70 backdrop-blur-2xl shadow-[0_4px_24px_rgba(14,165,233,0.06)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          {/* Zone 1: Brand Wordmark + Mobile Actions */}
          <div className="flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-[0_6px_16px_rgba(37,99,235,0.28)] shrink-0">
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

            {/* Mobile Switcher + Logout */}
            <div className="xl:hidden flex items-center gap-2 shrink-0">
              <LanguageSwitcher />
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('logout')}</span>
              </button>
            </div>
          </div>

          {/* Zone 2: Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-1.5 p-1.5 rounded-full bg-sky-100/70 border border-white/90 overflow-x-auto"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onTabChange(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)]'
                      : 'text-[#1E3A8A]/80 hover:text-[#0F172A] hover:bg-white/70'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span
                      className={`ml-0.5 min-w-[22px] h-[22px] px-1.5 inline-flex items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-white text-blue-700 shadow-xs'
                          : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-[0_4px_12px_rgba(249,115,22,0.35)]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: User Profile Pill + Language Switcher + Logout */}
          <div className="hidden xl:flex items-center justify-end gap-2.5 shrink-0">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/85 border border-white shadow-xs min-w-0">
              <div className="flex flex-col min-w-0 leading-snug">
                <span className="text-xs font-bold text-[#0F172A] truncate max-w-[135px]">
                  {staffInfo.hoTen || staffInfo.email}
                </span>
                <span className="text-[11px] text-slate-500 truncate max-w-[145px]">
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
                  <span className="max-w-[140px] truncate">{staffInfo.donVi}</span>
                </span>
              ) : staffInfo.isApprover ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[#1E3A8A] text-[11px] font-semibold whitespace-nowrap shrink-0">
                  <span>{t('approverRoleBadge')}</span>
                </span>
              ) : null}
            </div>

            <LanguageSwitcher />

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-rose-50 border border-slate-200/80 hover:border-rose-200 text-xs font-semibold text-slate-700 hover:text-rose-700 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('logout')}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
