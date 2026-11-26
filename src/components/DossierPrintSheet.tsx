import { useLanguage } from '../contexts/LanguageContext';
import type { PrintableDossier } from '../types/esign';

interface DossierPrintSheetProps {
  dossier: PrintableDossier | null;
}

const LOGO_URL = '/assets/aistudio/23-logo-thai-viet-corporation-removebg-preview__1__370dbc13.png';

export function EofficeSheetContent({ dossier }: { dossier: PrintableDossier }) {
  const { t } = useLanguage();

  const unitDisplay =
    [dossier.khoi, dossier.donVi].filter(Boolean).join(' - ') ||
    dossier.donViNguon ||
    'Thái Việt Corporation';

  const submitterDisplay =
    dossier.nguoiTrinhTen && dossier.nguoiTrinhEmail && dossier.nguoiTrinhTen !== dossier.nguoiTrinhEmail
      ? `${dossier.nguoiTrinhTen} — ${dossier.nguoiTrinhEmail}`
      : dossier.nguoiTrinhTen || dossier.nguoiTrinhEmail || '—';

  const sortedSteps = [...dossier.steps].sort((a, b) => a.level - b.level);
  const approvedSteps = sortedSteps.filter((s) => s.status === 'approved');
  const signatureSteps = approvedSteps.length > 0 ? approvedSteps : sortedSteps;

  return (
    <div className="bg-white text-slate-900 font-sans leading-relaxed">
      {/* Header */}
      <header className="flex items-start justify-between gap-4 pb-4 border-b-2 border-slate-900">
        <div className="flex items-center gap-3">
          <img
            src={LOGO_URL}
            alt="Thai Viet Corporation"
            className="h-14 w-auto object-contain"
          />
          <div>
            <div className="text-base font-extrabold tracking-wide text-slate-900 uppercase">
              {t('pdfCompanyName')}
            </div>
            <div className="text-[11px] font-semibold text-slate-600">
              {t('portalSubtitle')}
            </div>
          </div>
        </div>

        <div className="text-right space-y-0.5">
          <h1 className="text-lg font-extrabold tracking-wide text-slate-900 uppercase">
            {t('pdfDocTitle')}
          </h1>
          <div className="text-xs text-slate-800">
            <span className="font-semibold">{t('pdfCodeLabel')}</span>{' '}
            <span className="font-mono font-bold tabular-nums">{dossier.maHoSo}</span>
          </div>
          {dossier.thoiGianTao && (
            <div className="text-xs text-slate-700">
              <span className="font-semibold">{t('pdfCreatedDateLabel')}</span>{' '}
              <span className="font-mono tabular-nums">{dossier.thoiGianTao}</span>
            </div>
          )}
        </div>
      </header>

      {/* Block 1 — Thông tin Đơn vị trình & Hồ sơ */}
      <section className="mt-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-1.5">
          {t('pdfBlock1Title')}
        </h2>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <tbody>
            <tr>
              <th className="w-44 border border-slate-400 bg-slate-100 px-3 py-2 text-left font-bold text-slate-800">
                {t('pdfSubmitterLabel')}
              </th>
              <td className="border border-slate-400 px-3 py-2 text-slate-900">
                {submitterDisplay}
              </td>
            </tr>
            <tr>
              <th className="border border-slate-400 bg-slate-100 px-3 py-2 text-left font-bold text-slate-800">
                {t('pdfUnitLabel')}
              </th>
              <td className="border border-slate-400 px-3 py-2 text-slate-900">
                <span>{unitDisplay}</span>
                {dossier.maDonVi && (
                  <span className="ml-2 font-mono font-semibold text-slate-800">
                    ({t('pdfUnitCodeInline')}: {dossier.maDonVi})
                  </span>
                )}
              </td>
            </tr>
            <tr>
              <th className="border border-slate-400 bg-slate-100 px-3 py-2 text-left font-bold text-slate-800">
                {t('pdfTitleLabel')}
              </th>
              <td className="border border-slate-400 px-3 py-2 font-bold text-slate-950">
                {dossier.tieuDe}
              </td>
            </tr>
            <tr>
              <th className="border border-slate-400 bg-slate-100 px-3 py-2 text-left font-bold text-slate-800">
                {t('pdfStatusLabel')}
              </th>
              <td className="border border-slate-400 px-3 py-2 font-extrabold uppercase text-emerald-800">
                {t('pdfStatusCompleted')}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Block 2 — Chứng từ đính kèm */}
      <section className="mt-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-1.5">
          {t('pdfBlock2Title')}
        </h2>
        <div className="border border-slate-400 px-3 py-2.5 text-xs text-slate-900">
          {dossier.attachments.length === 0 ? (
            <span className="text-slate-600 italic">{t('pdfNoAttachments')}</span>
          ) : (
            <ul className="space-y-1">
              {dossier.attachments.map((file, idx) => (
                <li key={`${file.name}-${file.url}-${idx}`} className="flex items-start gap-2">
                  <span aria-hidden="true" className="font-bold text-slate-900">
                    ☑
                  </span>
                  <span className="font-medium break-all">{file.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Block 3 — Nội dung trình ký */}
      <section className="mt-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-1.5">
          {t('pdfBlock3Title')}
        </h2>
        <div className="border border-slate-400 px-3.5 py-3 text-xs text-slate-900 whitespace-pre-line leading-relaxed min-h-[72px]">
          {dossier.noiDung || '—'}
        </div>
      </section>

      {/* Block 4 — Quá trình phê duyệt & Ý kiến các cấp */}
      <section className="mt-4">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-1.5">
          {t('pdfBlock4Title')}
        </h2>
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-400 px-2.5 py-2 text-left font-bold text-slate-900 w-[22%]">
                {t('pdfColRole')}
              </th>
              <th className="border border-slate-400 px-2.5 py-2 text-left font-bold text-slate-900 w-[26%]">
                {t('pdfColApprover')}
              </th>
              <th className="border border-slate-400 px-2.5 py-2 text-left font-bold text-slate-900 w-[24%]">
                {t('pdfColStatusTime')}
              </th>
              <th className="border border-slate-400 px-2.5 py-2 text-left font-bold text-slate-900 w-[28%]">
                {t('pdfColNote')}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedSteps.map((step, idx) => (
              <tr key={`${step.capBac}-${idx}`}>
                <td className="border border-slate-400 px-2.5 py-2 align-top font-bold text-slate-900">
                  {step.capBac} - {t('pdfLevelLabel')} {step.level}
                </td>
                <td className="border border-slate-400 px-2.5 py-2 align-top text-slate-900">
                  <div className="font-semibold">{step.hoTen}</div>
                  {step.email && (
                    <div className="text-[11px] text-slate-600 break-all">{step.email}</div>
                  )}
                </td>
                <td className="border border-slate-400 px-2.5 py-2 align-top text-slate-900">
                  <div className="font-bold">
                    {step.status === 'approved'
                      ? t('statusApproved')
                      : step.status === 'rejected'
                        ? t('statusRejected')
                        : step.trangThaiText}
                  </div>
                  {step.thoiGian && (
                    <div className="font-mono text-[11px] tabular-nums text-slate-700 mt-0.5">
                      {step.thoiGian}
                    </div>
                  )}
                </td>
                <td className="border border-slate-400 px-2.5 py-2 align-top text-slate-800 whitespace-pre-line">
                  {step.ghiChu || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Block 5 — Sơ đồ chữ ký điện tử cuối trang */}
      <section className="mt-5 print-avoid-break">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-2">
          {t('pdfBlock5Title')}
        </h2>
        <div
          className="grid gap-2.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(Math.max(signatureSteps.length, 1), 4)}, minmax(0, 1fr))`,
          }}
        >
          {signatureSteps.map((step, idx) => (
            <div
              key={`sig-${step.capBac}-${idx}`}
              className="border border-slate-400 px-3 py-2.5 text-center flex flex-col justify-between min-h-[104px] bg-slate-50/40"
            >
              <div className="text-[11px] font-extrabold uppercase text-slate-900">
                {step.capBac}
              </div>
              <div className="my-1.5 py-1 px-2 border border-dashed border-emerald-700 text-[10px] font-bold uppercase text-emerald-800">
                {t('pdfSignedElectronically')}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">{step.hoTen}</div>
                {step.thoiGian && (
                  <div className="text-[10px] font-mono tabular-nums text-slate-700 mt-0.5">
                    {step.thoiGian}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <footer className="mt-5 pt-2.5 border-t border-slate-300 text-center text-[11px] italic text-slate-600">
          {t('pdfFooterNote')}
        </footer>
      </section>
    </div>
  );
}

export function DossierPrintSheet({ dossier }: DossierPrintSheetProps) {
  if (!dossier) {
    return null;
  }

  return (
    <div id="eoffice-print-sheet" className="hidden print-only">
      <EofficeSheetContent dossier={dossier} />
    </div>
  );
}
