import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Clock,
  Crown,
  ExternalLink,
  FlaskConical,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import {
  REGISTER_FORM_URL,
  createDemoStaffSession,
  isAdminEmail,
  sendLoginOtp,
  verifyLoginOtp,
} from '../services/api';
import type { StaffInfo } from '../types/esign';
import { LanguageSwitcher } from './LanguageSwitcher';

interface LoginPortalProps {
  onLoginSuccess: (staff: StaffInfo) => void;
  onFallbackUsed?: () => void;
}

export function LoginPortal({ onLoginSuccess, onFallbackUsed }: LoginPortalProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [isPreviewOtp, setIsPreviewOtp] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'info' | 'warning';
    text: string;
    formUrl?: string;
  } | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isAdmin = isAdminEmail(email);

  const demoRoles: {
    role: 'staff' | 'level1' | 'level2' | 'final';
    label: string;
    desc: string;
    icon: React.ReactNode;
    accentClass: string;
  }[] = [
    {
      role: 'staff',
      label: t('demoRoleStaff'),
      desc: t('demoRoleStaffDesc'),
      icon: <Users className="w-4 h-4 text-sky-600 shrink-0" />,
      accentClass: 'hover:border-sky-400 hover:bg-sky-50/90',
    },
    {
      role: 'level1',
      label: t('demoRoleLevel1'),
      desc: t('demoRoleLevel1Desc'),
      icon: <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />,
      accentClass: 'hover:border-blue-400 hover:bg-blue-50/90',
    },
    {
      role: 'level2',
      label: t('demoRoleLevel2'),
      desc: t('demoRoleLevel2Desc'),
      icon: <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />,
      accentClass: 'hover:border-indigo-400 hover:bg-indigo-50/90',
    },
    {
      role: 'final',
      label: t('demoRoleFinal'),
      desc: t('demoRoleFinalDesc'),
      icon: <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />,
      accentClass: 'hover:border-emerald-400 hover:bg-emerald-50/90',
    },
  ];

  const handleDemoLogin = (role: 'staff' | 'level1' | 'level2' | 'final') => {
    const demoStaff = createDemoStaffSession(role);
    onFallbackUsed?.();
    onLoginSuccess(demoStaff);
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      setNotice({
        type: 'warning',
        text: t('invalidEmailError'),
      });
      return;
    }

    setNotice(null);

    if (isAdminEmail(cleaned)) {
      setOtpDigits(['', '', '', '']);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
      return;
    }

    setSendingOtp(true);
    try {
      const res = await sendLoginOtp(cleaned);
      if (!res.success || res.unregistered) {
        setNotice({
          type: 'warning',
          text: t('emailUnregisteredError'),
          formUrl: res.formUrl || REGISTER_FORM_URL,
        });
        return;
      }

      if (res.isPreview) {
        setIsPreviewOtp(true);
        onFallbackUsed?.();
        setNotice({
          type: 'info',
          text: t('otpPromptPreview', { email: cleaned }),
        });
      } else {
        setIsPreviewOtp(false);
        setNotice({
          type: 'info',
          text: t('otpSentNotice', { email: cleaned }),
        });
      }

      setOtpDigits(['', '', '', '']);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } finally {
      setSendingOtp(false);
    }
  };

  const submitOtpCode = async (code: string) => {
    if (code.length !== 4) {
      setNotice({ type: 'warning', text: t('otpIncompleteError') });
      return;
    }

    setVerifyingOtp(true);
    setNotice(null);
    try {
      const res = await verifyLoginOtp(email, code);
      if (res.isPreview) {
        setIsPreviewOtp(true);
        onFallbackUsed?.();
      }
      if (res.success && res.staff) {
        onLoginSuccess(res.staff);
      } else {
        const msg = isAdmin
          ? t('adminOtpInvalidError')
          : res.isPreview
            ? t('otpPreviewError')
            : t('otpInvalidError');
        setNotice({
          type: 'warning',
          text: msg,
        });
      }
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleOtpDigitChange = (index: number, rawVal: string) => {
    const cleaned = rawVal.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 4).split('');
      const next = ['', '', '', ''];
      chars.forEach((ch, i) => {
        next[i] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(chars.length, 3);
      inputRefs.current[focusIdx]?.focus();
      if (chars.length === 4) {
        submitOtpCode(next.join(''));
      }
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    setNotice(null);

    if (index < 3) {
      inputRefs.current[index + 1]?.focus();
    } else if (next.every((d) => d !== '')) {
      submitOtpCode(next.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setOtpDigits(next);
    const focusIdx = Math.min(pasted.length, 3);
    inputRefs.current[focusIdx]?.focus();
    if (pasted.length === 4) {
      submitOtpCode(next.join(''));
    }
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    submitOtpCode(otpDigits.join(''));
  };

  return (
    <div className="relative min-h-screen flex flex-col px-4 py-6 sm:px-8 overflow-hidden bg-gradient-to-br from-[#0F2D5C] via-[#155293] to-[#0B87B4]">
      {/* Rich 3D Atmospheric Orbs for Login Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-cyan-400/35 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[25%] -right-28 w-[520px] h-[520px] rounded-full bg-blue-400/30 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-[28%] w-[540px] h-[540px] rounded-full bg-sky-300/25 blur-[130px]"
      />

      {/* Top-Right Language Switcher */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex justify-end pb-4">
        <LanguageSwitcher />
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center pb-8">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl relative"
        >
          {/* Outer Luminous 3D Rim Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1.5 rounded-[38px] bg-gradient-to-br from-cyan-300/50 via-white/30 to-blue-400/45 blur-lg opacity-80"
          />

          {/* 3D Glossy / Juicy Glass Card */}
          <div className="relative rounded-[34px] bg-gradient-to-b from-white via-[#F6FBFF] to-[#E8F4FF] backdrop-blur-3xl border-2 border-white p-7 sm:p-10 space-y-6 leading-relaxed shadow-[0_32px_72px_-10px_rgba(7,24,56,0.55),0_14px_30px_-6px_rgba(14,165,233,0.35),inset_0_3px_6px_rgba(255,255,255,1),inset_0_-8px_18px_rgba(56,189,248,0.16)]">
            {/* Top Specular Liquid-Glass Sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-2 h-10 rounded-full bg-gradient-to-b from-white to-transparent opacity-90"
            />

            {/* Company Logo Emblem & Title */}
            <div className="relative text-center space-y-4">
              <div className="relative inline-flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-sky-400/35 via-blue-400/25 to-cyan-400/35 blur-xl"
                />
                <div className="relative rounded-3xl bg-gradient-to-b from-white to-sky-50/90 border border-white px-6 py-3 shadow-[0_14px_30px_-6px_rgba(14,165,233,0.28),inset_0_2px_3px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(56,189,248,0.14)]">
                  <img
                    src="/assets/aistudio/23-logo-thai-viet-corporation-removebg-preview__1__370dbc13.png"
                    alt="Thái Việt Corporation"
                    className="h-14 sm:h-16 w-auto object-contain mx-auto"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-extrabold uppercase tracking-widest text-blue-600">
                  {t('brandName')}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
                  {t('loginTitle')}
                </h1>
                <p className="text-sm sm:text-base text-[#1E3A8A]/85 font-medium leading-relaxed">
                  {t('loginSubtitle')}
                </p>
              </div>
            </div>

            {step === 1 ? (
              <>
                {/* Official Email + OTP Login Form */}
                <form onSubmit={handleStep1Submit} className="relative space-y-4">
                  <div>
                    <label
                      htmlFor="otp-login-email"
                      className="block text-xs font-bold text-[#1E3A8A] mb-2 leading-relaxed"
                    >
                      {t('step1Label')}
                    </label>
                    <div className="relative">
                      <Mail className="w-5 h-5 text-blue-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="otp-login-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setNotice(null);
                        }}
                        placeholder={t('emailPlaceholder')}
                        autoComplete="email"
                        className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gradient-to-b from-[#EFF8FF] to-white border-2 border-sky-200/95 text-[#0F172A] placeholder:text-slate-400 text-sm sm:text-base shadow-[inset_0_2px_6px_rgba(14,165,233,0.14),0_4px_12px_rgba(14,165,233,0.08)] focus:outline-none focus:bg-white focus:border-blue-500 focus:shadow-[0_0_0_4px_rgba(59,130,246,0.18),0_10px_24px_rgba(37,99,235,0.14)] transition-all"
                      />
                    </div>
                  </div>

                  {notice && (
                    <div
                      className={`rounded-2xl p-3.5 sm:p-4 border text-xs sm:text-sm space-y-2.5 leading-relaxed ${
                        notice.type === 'warning'
                          ? 'bg-amber-50/95 border-amber-300 text-amber-950 shadow-xs'
                          : 'bg-sky-50/90 border-blue-200 text-[#1E3A8A]'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            notice.type === 'warning' ? 'text-amber-600' : 'text-blue-600'
                          }`}
                        />
                        <span className="font-medium">{notice.text}</span>
                      </div>
                      {notice.formUrl && (
                        <div className="pl-6">
                          <a
                            href={notice.formUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-105 text-white text-xs font-bold shadow-[0_6px_16px_rgba(245,158,11,0.28)] transition-all"
                          >
                            <UserPlus className="w-3.5 h-3.5 shrink-0" />
                            <span>{t('openGoogleForm')}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={sendingOtp}
                    className="w-full py-3.5 px-6 rounded-full bg-gradient-to-b from-sky-400 via-blue-600 to-blue-700 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0 text-white font-bold text-sm sm:text-base border border-white/40 shadow-[0_14px_28px_-6px_rgba(37,99,235,0.48),inset_0_2px_3px_rgba(255,255,255,0.55),inset_0_-4px_8px_rgba(15,23,42,0.22)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    {sendingOtp ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t('sendingOtpButton')}</span>
                      </>
                    ) : (
                      <>
                        <span>{t('sendOtpButton')}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Role-Based Demo / Test Login Section (100% Isolated Local Sandbox) */}
                <div className="pt-5 border-t border-sky-200/80 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
                      <FlaskConical className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>{t('demoSectionTitle')}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {t('demoSectionSubtitle')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {demoRoles.map((item) => (
                      <button
                        key={item.role}
                        type="button"
                        onClick={() => handleDemoLogin(item.role)}
                        className={`text-left rounded-2xl bg-white/90 border border-sky-200/90 px-3.5 py-2.5 shadow-2xs transition-all cursor-pointer flex items-start gap-2.5 ${item.accentClass}`}
                      >
                        <div className="mt-0.5 w-7 h-7 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                          {item.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-[#0F172A] leading-snug">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                            {item.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50/85 border border-amber-200/80 rounded-xl px-3 py-1.5 leading-relaxed">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{t('testDailyResetNote')}</span>
                  </p>
                </div>

                {/* New Employee Google Form Registration Callout */}
                <div className="bg-sky-50/80 border border-sky-200/80 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#1E3A8A]">
                    <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{t('newStaffPrompt')}</span>
                  </div>
                  <a
                    href={REGISTER_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-105 text-white text-xs font-bold shadow-[0_6px_16px_rgba(37,99,235,0.25)] transition-all whitespace-nowrap shrink-0"
                  >
                    <span>{t('newStaffRegisterBtn')}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>
              </>
            ) : (
              <form onSubmit={handleStep2Submit} className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setNotice(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t('changeEmail')}</span>
                  </button>

                  {isAdmin ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                      <Crown className="w-3.5 h-3.5 text-amber-600" />
                      <span>{t('adminAccountBadge')}</span>
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500 truncate max-w-[220px]">
                      {email}
                    </span>
                  )}
                </div>

                <div className="text-center space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A]">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t('step2Heading')}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {isAdmin
                      ? t('otpPromptAdmin', { email })
                      : isPreviewOtp
                        ? t('otpPromptPreview', { email })
                        : t('otpPromptStaff')}
                  </p>
                </div>

                {/* 4 Large Rounded-Square OTP Inputs */}
                <div className="flex items-center justify-center gap-3 sm:gap-4">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={digit}
                      aria-label={t('otpDigitAria', { n: index + 1 })}
                      onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      onPaste={handleOtpPaste}
                      disabled={verifyingOtp}
                      className="w-14 h-16 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-b from-white to-sky-50/90 border-2 border-sky-200 text-center font-mono text-2xl font-extrabold text-[#0F172A] shadow-[0_8px_18px_rgba(14,165,233,0.14),inset_0_2px_2px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(56,189,248,0.12)] focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all tabular-nums"
                    />
                  ))}
                </div>

                {notice && (
                  <div
                    className={`rounded-2xl p-3 border text-xs sm:text-sm text-center leading-relaxed ${
                      notice.type === 'warning'
                        ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                        : 'bg-sky-50/90 border-blue-200 text-[#1E3A8A]'
                    }`}
                  >
                    {notice.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={verifyingOtp || otpDigits.some((d) => !d)}
                  className="w-full py-3.5 px-6 rounded-full bg-gradient-to-b from-sky-400 via-blue-600 to-blue-700 hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-55 disabled:hover:translate-y-0 text-white font-bold text-sm sm:text-base border border-white/40 shadow-[0_14px_28px_-6px_rgba(37,99,235,0.48),inset_0_2px_3px_rgba(255,255,255,0.55),inset_0_-4px_8px_rgba(15,23,42,0.22)] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {verifyingOtp ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{t('verifyingOtpButton')}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('confirmLoginButton')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {!isAdmin && (
                  <div className="text-center">
                    <button
                      type="button"
                      disabled={sendingOtp}
                      onClick={handleStep1Submit}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${sendingOtp ? 'animate-spin' : ''}`} />
                      <span>{t('resendOtp')}</span>
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
