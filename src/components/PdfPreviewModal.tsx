import { Download, FileText, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import type { PrintableDossier } from '../types/esign';
import { EofficeSheetContent } from './DossierPrintSheet';

interface PdfPreviewModalProps {
  dossier: PrintableDossier | null;
  onClose: () => void;
  onDownloadPdf: (dossier: PrintableDossier) => void;
}

export function PdfPreviewModal({
  dossier,
  onClose,
  onDownloadPdf,
}: PdfPreviewModalProps) {
  const { t } = useLanguage();

  return (
    <AnimatePresence>
      {dossier && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/55 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-preview-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-[28px] bg-slate-100 border border-white/80 shadow-[0_28px_72px_rgba(15,23,42,0.35)] overflow-hidden"
          >
            {/* Top Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-white/95 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h3
                    id="pdf-preview-modal-title"
                    className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate"
                  >
                    {t('pdfPreviewModalTitle')}
                  </h3>
                  <div className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                    {dossier.maHoSo}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onDownloadPdf(dossier)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>{t('downloadSavePdfButton')}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('closePreviewButton')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <X className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">{t('closePreviewButton')}</span>
                </button>
              </div>
            </div>

            {/* Scrollable A4 Paper Viewport */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-200/80">
              <div className="mx-auto max-w-[794px] bg-white rounded-lg shadow-[0_12px_36px_rgba(15,23,42,0.14)] border border-slate-200 p-6 sm:p-10">
                <EofficeSheetContent dossier={dossier} />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
