import { CheckCircle2, CircleDot, Clock, Quote, Users, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import type { ApprovalStep, StepStatus } from '../types/esign';

interface StepperTimelineProps {
  steps: ApprovalStep[];
}

export function getStatusDisplay(
  status: StepStatus,
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string,
  customLabel?: string,
) {
  switch (status) {
    case 'approved':
      return {
        label: customLabel || t('statusApproved'),
        textClass: 'text-emerald-800',
        badgeClass: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        cardClass: 'bg-emerald-50/55 border-emerald-200/80',
        nodeClass: 'bg-emerald-500 text-white border-emerald-500 shadow-[0_4px_12px_rgba(16,185,129,0.28)]',
        lineClass: 'bg-emerald-300',
        icon: <CheckCircle2 className="w-4 h-4" />,
      };
    case 'rejected':
      return {
        label: customLabel || t('statusRejected'),
        textClass: 'text-rose-800',
        badgeClass: 'bg-rose-50 border-rose-200 text-rose-700',
        cardClass: 'bg-rose-50/65 border-rose-200',
        nodeClass: 'bg-rose-500 text-white border-rose-500 shadow-[0_4px_12px_rgba(244,63,94,0.28)]',
        lineClass: 'bg-rose-200',
        icon: <XCircle className="w-4 h-4" />,
      };
    case 'pending':
      return {
        label: customLabel || t('statusPending'),
        textClass: 'text-amber-800',
        badgeClass:
          'bg-amber-50 border-amber-300 text-amber-800 shadow-[0_4px_14px_rgba(245,158,11,0.22)] animate-pulse',
        cardClass:
          'bg-amber-50/65 border-amber-300 shadow-[0_6px_20px_rgba(245,158,11,0.12)]',
        nodeClass:
          'bg-gradient-to-br from-blue-600 to-amber-500 text-white border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.5)] animate-pulse',
        lineClass: 'bg-sky-200',
        icon: <Clock className="w-4 h-4" />,
      };
    default:
      return {
        label: customLabel || t('statusWaiting'),
        textClass: 'text-slate-500',
        badgeClass: 'bg-slate-100/80 border-slate-200 text-slate-500',
        cardClass: 'bg-white/45 border-slate-200/70 opacity-70',
        nodeClass: 'bg-white text-slate-400 border-slate-300',
        lineClass: 'bg-slate-200',
        icon: <CircleDot className="w-4 h-4" />,
      };
  }
}

export function StepperTimeline({ steps }: StepperTimelineProps) {
  const { t } = useLanguage();

  if (steps.length === 0) {
    return (
      <p className="text-sm text-slate-500 py-3 leading-relaxed">
        {t('noTimelineText')}
      </p>
    );
  }

  const stageMap = new Map<number, ApprovalStep[]>();
  for (const step of steps) {
    const lvl = step.level || 1;
    if (!stageMap.has(lvl)) stageMap.set(lvl, []);
    stageMap.get(lvl)!.push(step);
  }
  const stages = Array.from(stageMap.entries()).sort((a, b) => a[0] - b[0]);

  return (
    <ol className="relative space-y-0">
      {stages.map(([level, stageSteps], stageIdx) => {
        const isLastStage = stageIdx === stages.length - 1;
        const isParallel = stageSteps.length >= 2;
        const approvedCount = stageSteps.filter((s) => s.status === 'approved').length;

        const stageStatus: StepStatus = stageSteps.some((s) => s.status === 'rejected')
          ? 'rejected'
          : stageSteps.every((s) => s.status === 'approved')
            ? 'approved'
            : stageSteps.some((s) => s.status === 'pending')
              ? 'pending'
              : 'waiting';

        const stageDisplay = getStatusDisplay(stageStatus, t);

        return (
          <li key={`stage-${level}`} className="relative pl-11 pb-6 last:pb-0">
            {!isLastStage && (
              <span
                aria-hidden="true"
                className={`absolute left-[15px] top-9 bottom-0 w-0.5 ${stageDisplay.lineClass}`}
              />
            )}

            <span
              aria-hidden="true"
              className={`absolute left-0 top-1 w-8 h-8 rounded-full border flex items-center justify-center ${stageDisplay.nodeClass}`}
            >
              {stageDisplay.icon}
            </span>

            <div className="space-y-2.5 leading-relaxed">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                  {t('stageStepLabel')}
                </span>
                {isParallel && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-300 text-cyan-800 text-[11px] font-bold tabular-nums">
                    <Users className="w-3 h-3" />
                    <span>
                      {t('parallelProgressBadge', {
                        done: approvedCount,
                        total: stageSteps.length,
                      })}
                    </span>
                  </span>
                )}
              </div>

              <div
                className={`grid gap-2.5 ${
                  isParallel ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {stageSteps.map((step, idx) => {
                  const display = getStatusDisplay(step.status, t);
                  const showTimestamp =
                    Boolean(step.thoiGian) &&
                    (step.status === 'approved' || step.status === 'rejected' || Boolean(step.thoiGian));

                  return (
                    <div
                      key={`${step.capBac}-${idx}`}
                      className={`rounded-2xl border px-4 py-3.5 transition-all ${display.cardClass}`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-xs font-extrabold text-[#1E3A8A] uppercase">
                              {step.capBac}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="text-sm font-bold text-[#0F172A]">
                              {step.hoTen}
                            </span>
                          </div>
                          {step.email && (
                            <div className="text-xs text-slate-500 mt-0.5 break-all">
                              {step.email}
                            </div>
                          )}
                          {showTimestamp && (
                            <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-slate-600 bg-white/70 border border-slate-200/70 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3 text-blue-600 shrink-0" />
                              <span>{step.thoiGian}</span>
                            </div>
                          )}
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 self-start ${display.badgeClass}`}
                        >
                          {display.label}
                        </span>
                      </div>

                      {step.ghiChu && (
                        <blockquote className="mt-3 rounded-xl bg-white/85 border border-blue-100/80 px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          <Quote
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              step.status === 'rejected' ? 'text-rose-500' : 'text-emerald-600'
                            }`}
                          />
                          <p className="italic">{step.ghiChu}</p>
                        </blockquote>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
