import { useId } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

function VietnamFlagIcon({ clipId }: { clipId: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[18px] h-[18px] rounded-full shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.15)]"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="9" cy="9" r="9" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="18" height="18" fill="#DA251D" />
        <polygon
          fill="#FFFF00"
          points="9,4.4 10.09,7.5 13.37,7.58 10.76,9.57 11.7,12.72 9,10.85 6.3,12.72 7.24,9.57 4.63,7.58 7.91,7.5"
        />
        <circle cx="9" cy="9" r="8.65" stroke="rgba(15,23,42,0.12)" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

function ThailandFlagIcon({ clipId }: { clipId: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-[18px] h-[18px] rounded-full shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.15)]"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="9" cy="9" r="9" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="18" height="3" fill="#A51931" />
        <rect x="0" y="3" width="18" height="3" fill="#F4F5F8" />
        <rect x="0" y="6" width="18" height="6" fill="#2D2A4A" />
        <rect x="0" y="12" width="18" height="3" fill="#F4F5F8" />
        <rect x="0" y="15" width="18" height="3" fill="#A51931" />
        <circle cx="9" cy="9" r="8.65" stroke="rgba(15,23,42,0.14)" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const baseId = useId();
  const vnClipId = `${baseId}-vn-flag`;
  const thClipId = `${baseId}-th-flag`;

  return (
    <div
      role="group"
      aria-label="Language Switcher"
      className="inline-flex items-center gap-1 bg-white/80 backdrop-blur-md p-1 rounded-full border border-sky-200/80 shadow-sm shrink-0"
    >
      <button
        type="button"
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'vi'
            ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
            : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50/70'
        }`}
      >
        <VietnamFlagIcon clipId={vnClipId} />
        <span>Tiếng Việt</span>
      </button>

      <button
        type="button"
        onClick={() => setLang('th')}
        aria-pressed={lang === 'th'}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'th'
            ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md'
            : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50/70'
        }`}
      >
        <ThailandFlagIcon clipId={thClipId} />
        <span>ภาษาไทย</span>
      </button>
    </div>
  );
}
