import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { ApprovalKeyword } from '../types/esign';

interface ApproverMultiSelectProps {
  id: string;
  label: string;
  placeholder: string;
  searchPlaceholder: string;
  options: ApprovalKeyword[];
  selectedKeywords: string[];
  disabledKeywords?: string[];
  disabledReason?: string;
  tagTone?: 'blue' | 'slate';
  openDirection?: 'down' | 'up';
  onChange: (nextSelected: string[]) => void;
}

export function ApproverMultiSelect({
  id,
  label,
  placeholder,
  searchPlaceholder,
  options,
  selectedKeywords,
  disabledKeywords = [],
  disabledReason,
  tagTone = 'blue',
  openDirection = 'down',
  onChange,
}: ApproverMultiSelectProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const resolvedDisabledReason = disabledReason || t('alreadySelectedAsApprover');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const disabledSet = useMemo(() => new Set(disabledKeywords), [disabledKeywords]);
  const selectedSet = useMemo(() => new Set(selectedKeywords), [selectedKeywords]);

  const optionMap = useMemo(
    () => new Map(options.map((opt) => [opt.keyword, opt])),
    [options],
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.keyword.toLowerCase().includes(q) ||
        opt.hoTen.toLowerCase().includes(q) ||
        (opt.chucVu || '').toLowerCase().includes(q) ||
        (opt.email || '').toLowerCase().includes(q),
    );
  }, [options, search]);

  const toggleItem = (keyword: string) => {
    if (disabledSet.has(keyword)) return;
    if (selectedSet.has(keyword)) {
      onChange(selectedKeywords.filter((k) => k !== keyword));
    } else {
      onChange([...selectedKeywords, keyword]);
    }
  };

  const removeTag = (e: React.MouseEvent, keyword: string) => {
    e.stopPropagation();
    onChange(selectedKeywords.filter((k) => k !== keyword));
  };

  return (
    <div ref={containerRef} className={`relative space-y-1.5 ${open ? 'z-50' : 'z-10'}`}>
      <label htmlFor={id} className="block text-xs sm:text-sm font-bold text-[#0F172A] leading-relaxed">
        {label}
      </label>

      <div
        id={id}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((prev) => !prev);
          }
        }}
        className={`min-h-[46px] w-full px-3 py-2 rounded-2xl bg-white/90 border transition-all cursor-pointer flex items-center justify-between gap-2 ${
          open
            ? 'border-blue-500 ring-4 ring-blue-500/15 bg-white'
            : 'border-blue-200/80 hover:border-blue-300'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
          {selectedKeywords.length === 0 ? (
            <span className="text-sm text-slate-400 px-1 leading-relaxed">{placeholder}</span>
          ) : (
            selectedKeywords.map((kw) => {
              const item = optionMap.get(kw);
              return (
                <span
                  key={kw}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    tagTone === 'blue'
                      ? 'bg-blue-50 border-blue-200 text-[#1E3A8A]'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <span>{kw}</span>
                  {item && item.hoTen && item.hoTen !== kw && (
                    <span className="text-[11px] font-medium opacity-80 truncate max-w-[140px]">
                      · {item.hoTen}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => removeTag(e, kw)}
                    aria-label={t('removeTagAria', { kw })}
                    className="p-0.5 rounded-full hover:bg-blue-200/60 text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })
          )}
        </div>

        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-blue-600' : ''
          }`}
        />
      </div>

      {open && (
        <div
          className={`absolute left-0 right-0 z-50 rounded-2xl bg-white/95 backdrop-blur-2xl border border-blue-200 shadow-[0_20px_50px_rgba(14,165,233,0.22)] overflow-hidden ${
            openDirection === 'up' ? 'bottom-full mb-1.5' : 'mt-1.5'
          }`}
        >
          <div className="p-2.5 border-b border-slate-100 bg-sky-50/50">
            <div className="relative">
              <Search className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                autoFocus
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-white border border-blue-100 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
                {t('noMatchingApprover')}
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isChecked = selectedSet.has(opt.keyword);
                const isDisabled = disabledSet.has(opt.keyword);

                return (
                  <button
                    key={opt.keyword}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => toggleItem(opt.keyword)}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors ${
                      isDisabled
                        ? 'opacity-45 cursor-not-allowed bg-slate-50'
                        : isChecked
                          ? 'bg-blue-50/90 hover:bg-blue-50 cursor-pointer'
                          : 'hover:bg-sky-50/70 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                          isChecked
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>

                      <div className="min-w-0 leading-relaxed">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                            {opt.keyword}
                          </span>
                          {opt.chucVu && (
                            <span className="text-[11px] text-slate-500 truncate">
                              · {opt.chucVu}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-700 font-medium truncate">
                          {opt.hoTen}
                          {opt.email && (
                            <span className="ml-1.5 text-[11px] font-normal text-slate-500">
                              ({opt.email})
                            </span>
                          )}
                          {isDisabled && (
                            <span className="ml-2 text-[11px] font-medium text-blue-600">
                              ({resolvedDisabledReason})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
