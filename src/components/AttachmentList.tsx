import { ExternalLink, FileText } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { parseAttachmentsField } from '../services/api';
import type { DossierAttachment } from '../types/esign';

interface AttachmentListProps {
  attachments?: DossierAttachment[];
  fallbackLink?: string;
}

export function AttachmentList({ attachments, fallbackLink }: AttachmentListProps) {
  const { t } = useLanguage();

  const resolved =
    attachments && attachments.length > 0
      ? attachments
      : parseAttachmentsField(undefined, fallbackLink);

  if (resolved.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1.5">
      <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {t('attachmentsSectionLabel')}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {resolved.map((file, idx) => {
          const displayName =
            file.name === 'Tài liệu đính kèm'
              ? t('defaultAttachmentName')
              : file.name;
          return (
            <a
              key={`${file.url}-${idx}`}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              title={file.url}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-semibold text-[#1E3A8A] bg-sky-50/90 hover:bg-blue-100/80 border border-blue-200/90 shadow-2xs transition-colors max-w-full"
            >
              <FileText className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="truncate max-w-[260px] sm:max-w-[360px]">{displayName}</span>
              <ExternalLink className="w-3.5 h-3.5 text-blue-500/80 shrink-0" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
