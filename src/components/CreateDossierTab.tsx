import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  GitFork,
  Image as ImageIcon,
  Loader2,
  Lock,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  UploadCloud,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import { createDossier } from '../services/api';
import type { ApprovalKeyword, StaffInfo, UploadedFilePayload } from '../types/esign';
import { ApproverMultiSelect } from './ApproverMultiSelect';

interface CreateDossierTabProps {
  staffInfo: StaffInfo;
  buttons: ApprovalKeyword[];
  buttonsLoading: boolean;
  onNavigateToSearch: (maHoSo: string) => void;
  onDossierCreated?: () => void;
  onFallbackUsed?: () => void;
}

interface PipelineStage {
  level: number;
  members: ApprovalKeyword[];
}

interface SelectedUploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  mimeType: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'png',
  'jpg',
  'jpeg',
]);

function getFileExtension(filename: string): string {
  const parts = filename.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

function isImageFile(file: { name: string; mimeType: string }): boolean {
  if (file.mimeType.startsWith('image/')) return true;
  const ext = getFileExtension(file.name);
  return ext === 'png' || ext === 'jpg' || ext === 'jpeg';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function readFileAsBase64Payload(file: File): Promise<UploadedFilePayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const cleanBase64 = result.includes(',') ? result.split(',')[1] || '' : result;
      if (!cleanBase64) {
        reject(new Error(`Empty base64 for ${file.name}`));
        return;
      }
      resolve({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64: cleanBase64,
      });
    };
    reader.onerror = () => {
      reject(reader.error || new Error(`Failed reading ${file.name}`));
    };
    reader.readAsDataURL(file);
  });
}

export function CreateDossierTab({
  staffInfo,
  buttons,
  buttonsLoading,
  onNavigateToSearch,
  onDossierCreated,
  onFallbackUsed,
}: CreateDossierTabProps) {
  const { lang, t } = useLanguage();
  const [selectedTo, setSelectedTo] = useState<string[]>([]);
  const [selectedCc, setSelectedCc] = useState<string[]>([]);
  const [tieuDe, setTieuDe] = useState('');
  const [maDonVi, setMaDonVi] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<SelectedUploadFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [createdMessage, setCreatedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [approverSearch, setApproverSearch] = useState('');
  const [approverGroupFilter, setApproverGroupFilter] = useState<'all' | 'farm_region' | 'dept_exec'>('all');

  const handleToChange = (nextTo: string[]) => {
    setSelectedTo(nextTo);
    setValidationMsg(null);
    const toSet = new Set(nextTo);
    setSelectedCc((prev) => prev.filter((k) => !toSet.has(k)));
  };

  const toggleApproverKeyword = (keyword: string) => {
    if (selectedTo.includes(keyword)) {
      handleToChange(selectedTo.filter((k) => k !== keyword));
    } else {
      handleToChange([...selectedTo, keyword]);
    }
  };

  const isFarmOrRegionRole = (item: ApprovalKeyword): boolean => {
    const upperKw = item.keyword.toUpperCase();
    return (
      upperKw.startsWith('QLT') ||
      upperKw.startsWith('QLV') ||
      item.level === 1 ||
      item.level === 2
    );
  };

  const filteredApproverOptions = useMemo(() => {
    const q = approverSearch.trim().toLowerCase();
    return buttons.filter((opt) => {
      if (approverGroupFilter === 'farm_region' && !isFarmOrRegionRole(opt)) {
        return false;
      }
      if (approverGroupFilter === 'dept_exec' && isFarmOrRegionRole(opt)) {
        return false;
      }
      if (!q) return true;
      return (
        opt.keyword.toLowerCase().includes(q) ||
        opt.hoTen.toLowerCase().includes(q) ||
        (opt.chucVu || '').toLowerCase().includes(q) ||
        (opt.email || '').toLowerCase().includes(q)
      );
    });
  }, [buttons, approverGroupFilter, approverSearch]);

  const selectedToSet = useMemo(() => new Set(selectedTo), [selectedTo]);

  const pipelineStages: PipelineStage[] = useMemo(() => {
    const selectedSet = new Set(selectedTo);
    const chosen = buttons
      .filter((b) => selectedSet.has(b.keyword))
      .sort((a, b) => a.level - b.level || a.keyword.localeCompare(b.keyword));

    const stageMap = new Map<number, ApprovalKeyword[]>();
    for (const item of chosen) {
      if (!stageMap.has(item.level)) {
        stageMap.set(item.level, []);
      }
      stageMap.get(item.level)!.push(item);
    }

    return Array.from(stageMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([level, members]) => ({ level, members }));
  }, [buttons, selectedTo]);

  const sortedToKeywords = useMemo(
    () => pipelineStages.flatMap((stage) => stage.members.map((m) => m.keyword)),
    [pipelineStages],
  );

  const appendIncomingFiles = (incomingList: FileList | File[]) => {
    const incoming = Array.from(incomingList);
    if (incoming.length === 0) return;

    setValidationMsg(null);
    const accepted: SelectedUploadFile[] = [];

    for (const file of incoming) {
      const ext = getFileExtension(file.name);
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        setValidationMsg(t('errFileUnsupported', { name: file.name }));
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setValidationMsg(t('errFileTooLarge', { name: file.name }));
        continue;
      }

      accepted.push({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
      });
    }

    if (accepted.length > 0) {
      setSelectedFiles((prev) => {
        const existingKeys = new Set(prev.map((item) => `${item.name}::${item.size}`));
        const uniqueNew = accepted.filter(
          (item) => !existingKeys.has(`${item.name}::${item.size}`),
        );
        return [...prev, ...uniqueNew];
      });
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      appendIncomingFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendIncomingFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveFile = (id: string) => {
    setSelectedFiles((prev) => prev.filter((item) => item.id !== id));
    setValidationMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);

    if (sortedToKeywords.length === 0) {
      setValidationMsg(t('errSelectApprover'));
      return;
    }

    if (!tieuDe.trim()) {
      setValidationMsg(t('errEnterTitle'));
      return;
    }

    if (!noiDung.trim()) {
      setValidationMsg(t('errEnterContent'));
      return;
    }

    setSubmitting(true);
    try {
      let encodedFiles: UploadedFilePayload[] = [];
      if (selectedFiles.length > 0) {
        try {
          encodedFiles = await Promise.all(
            selectedFiles.map((item) => readFileAsBase64Payload(item.file)),
          );
        } catch (err) {
          const failedName =
            err instanceof Error && err.message ? err.message : selectedFiles[0]?.name || 'file';
          setValidationMsg(t('errFileReadFailed', { name: failedName }));
          return;
        }
      }

      const approverMap = new Map(buttons.map((b) => [b.keyword, b]));
      const approversPayload = sortedToKeywords.map((kw, idx) => {
        const info = approverMap.get(kw);
        return {
          keyword: kw,
          role: kw,
          hoTen: info?.hoTen || kw,
          email: info?.email || '',
          chucVu: info?.chucVu,
          level: info?.level ?? idx + 1,
        };
      });

      const result = await createDossier(
        {
          emailGui: staffInfo.email,
          selectedKeywords: sortedToKeywords,
          approvers: approversPayload,
          ccKeywords: selectedCc,
          tieuDe,
          maDonVi: maDonVi.trim(),
          noiDung,
          linkFile: '',
          files: encodedFiles,
          donViNguon: staffInfo.donVi,
          khoi: staffInfo.khoi,
          donVi: staffInfo.phongBan,
          nguoiGui: staffInfo.hoTen,
        },
        buttons,
        { isTestAccount: Boolean(staffInfo.isTestAccount) },
      );

      if (!result.success || !result.maHoSo) {
        setValidationMsg(result.message || t('errNetworkSubmit'));
        return;
      }

      if (result.usedFallback) {
        onFallbackUsed?.();
      }
      setCreatedCode(result.maHoSo);
      setCreatedMessage(result.message || null);
      setCopied(false);
      onDossierCreated?.();
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!createdCode) return;
    try {
      await navigator.clipboard.writeText(createdCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const el = document.createElement('textarea');
      el.value = createdCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleResetAfterCreate = () => {
    setCreatedCode(null);
    setCreatedMessage(null);
    setTieuDe('');
    setMaDonVi('');
    setNoiDung('');
    setSelectedFiles([]);
    setSelectedTo([]);
    setSelectedCc([]);
    setValidationMsg(null);
  };

  return (
    <div className="space-y-4 leading-relaxed">
      {/* Compact Page Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A] text-balance">
            {t('createPageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 truncate">
            {t('createPageSubtitle')}
          </p>
        </div>

        {(selectedTo.length > 0 || selectedCc.length > 0) && (
          <button
            type="button"
            onClick={() => {
              setSelectedTo([]);
              setSelectedCc([]);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-700 hover:text-[#0F172A] bg-white/85 hover:bg-white border border-blue-200/80 shadow-2xs transition-all cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('resetRouteButton')}</span>
          </button>
        )}
      </div>

      {/* 2-Column 60% Left (Step 1: Content & Attachments) / 40% Right (Step 2: Approval Route & Submit) */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-[60fr_40fr] gap-5 items-stretch"
      >
        {/* LEFT COLUMN (60%) — 01. Thông Tin & Nội Dung Tờ Trình */}
        <section className="rounded-[26px] bg-gradient-to-br from-white/95 via-sky-50/90 to-blue-50/80 backdrop-blur-2xl border border-white shadow-[0_18px_46px_rgba(14,165,233,0.12)] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Card Header + Compact Source Unit Badge at Top Right */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-sky-200/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white font-extrabold text-xs flex items-center justify-center shadow-[0_6px_14px_rgba(37,99,235,0.28)] shrink-0">
                  01
                </span>
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                  {t('section01Title').replace(/^01\.\s*/, '')}
                </h2>
              </div>

              <div
                title={t('sourceUnitLabel')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100/80 border border-blue-200/90 text-[#1E3A8A] text-[11px] font-bold max-w-full shadow-2xs"
              >
                <Lock className="w-3 h-3 text-blue-600 shrink-0" />
                <span className="truncate max-w-[240px]">
                  {staffInfo.donVi || staffInfo.hoTen || staffInfo.email}
                </span>
              </div>
            </div>

            {/* Row 1: Title (70%) + Farm/Dept Code (30%) */}
            <div className="grid grid-cols-1 md:grid-cols-[70fr_30fr] gap-3.5">
              <div>
                <label
                  htmlFor="dossier-title"
                  className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
                >
                  {t('titleLabel')} <span className="text-rose-500">*</span>
                </label>
                <input
                  id="dossier-title"
                  type="text"
                  value={tieuDe}
                  onChange={(e) => {
                    setTieuDe(e.target.value);
                    setValidationMsg(null);
                  }}
                  placeholder={t('titlePlaceholder')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-blue-200/85 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="dossier-unit-code"
                  className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
                >
                  {t('unitCodeLabel')}
                </label>
                <input
                  id="dossier-unit-code"
                  type="text"
                  value={maDonVi}
                  onChange={(e) => setMaDonVi(e.target.value)}
                  placeholder={t('unitCodePlaceholder')}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white border border-blue-200/85 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            {/* Row 2: Spacious Multi-line Content */}
            <div>
              <label
                htmlFor="dossier-content"
                className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
              >
                {t('contentLabel')} <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="dossier-content"
                rows={7}
                value={noiDung}
                onChange={(e) => {
                  setNoiDung(e.target.value);
                  setValidationMsg(null);
                }}
                placeholder={t('contentPlaceholder')}
                className="w-full px-3.5 py-3 text-sm rounded-2xl bg-white border border-blue-200/85 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all resize-y leading-relaxed min-h-[156px]"
              />
            </div>

            {/* Row 3: Modern Drag & Drop Attachments Zone (with selected files inside) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="dossier-file-upload"
                  className="block text-xs sm:text-sm font-bold text-[#0F172A]"
                >
                  {t('attachmentLabel')}
                </label>
                {selectedFiles.length > 0 && (
                  <span className="text-xs font-bold text-blue-700 tabular-nums">
                    {t('selectedFilesCount', { n: selectedFiles.length })}
                  </span>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="dossier-file-upload"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                onChange={handleFileInputChange}
                className="sr-only"
              />

              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-4 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                  isDragging
                    ? 'border-blue-500 bg-sky-100/75 scale-[1.005]'
                    : 'border-sky-300 bg-sky-50/55 hover:bg-sky-50/90'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left">
                  <div className="w-10 h-10 rounded-xl bg-white border border-sky-200 text-sky-600 flex items-center justify-center shrink-0 shadow-2xs">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                      {t('uploadDropzoneText')}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-600">
                      {t('uploadDropzoneNote')}
                    </p>
                  </div>
                </div>

                {selectedFiles.length > 0 && (
                  <ul
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3.5 pt-3 border-t border-sky-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2 cursor-default"
                  >
                    {selectedFiles.map((item) => {
                      const FileIcon = isImageFile(item) ? ImageIcon : FileText;
                      return (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-white border border-sky-200/90 shadow-2xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                              <FileIcon className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#0F172A] truncate">
                                {item.name}
                              </div>
                              <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                                {formatFileSize(item.size)}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFile(item.id);
                            }}
                            aria-label={t('removeFileAria', { name: item.name })}
                            className="w-6 h-6 rounded-full inline-flex items-center justify-center text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN (40%) — 02. Luồng Phê Duyệt & Thông Báo (CC) */}
        <section className="rounded-[26px] bg-gradient-to-br from-white/95 via-cyan-50/80 to-sky-100/70 backdrop-blur-2xl border border-white shadow-[0_18px_46px_rgba(6,182,212,0.13)] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            {/* Card 02 Header */}
            <div className="flex items-center justify-between gap-2.5 pb-3 border-b border-cyan-200/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-extrabold text-xs flex items-center justify-center shadow-[0_6px_14px_rgba(6,182,212,0.28)] shrink-0">
                  02
                </span>
                <h2 className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                  {t('section02Title').replace(/^02\.\s*/, '')}
                </h2>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0">
                {t('stageCountBadge', { n: pipelineStages.length })}
              </span>
            </div>

            {/* Unified Smart Approver Selector (TO) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  {t('selectToHeader')} <span className="text-rose-500">*</span>
                </span>
                <span className="text-xs font-bold text-blue-700 tabular-nums">
                  {t('selectedCountBadge', { n: selectedTo.length })}
                </span>
              </div>

              {buttonsLoading ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-9 rounded-xl bg-sky-100/80" />
                  <div className="h-36 rounded-2xl bg-sky-100/60" />
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={approverSearch}
                      onChange={(e) => setApproverSearch(e.target.value)}
                      placeholder={t('smartApproverSearchPlaceholder')}
                      className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-white border border-blue-200/85 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
                    />
                    {approverSearch && (
                      <button
                        type="button"
                        onClick={() => setApproverSearch('')}
                        aria-label={t('clearSearchAria')}
                        className="p-1 rounded-full text-slate-400 hover:text-[#0F172A] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Quick Group Filter Tabs */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-sky-100/75 border border-blue-200/60">
                    {(
                      [
                        { key: 'all', label: t('approverFilterAll') },
                        { key: 'farm_region', label: t('approverFilterFarmRegion') },
                        { key: 'dept_exec', label: t('approverFilterDeptExec') },
                      ] as const
                    ).map((tab) => {
                      const active = approverGroupFilter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setApproverGroupFilter(tab.key)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer truncate ${
                            active
                              ? 'bg-white text-blue-700 shadow-2xs'
                              : 'text-slate-600 hover:text-[#0F172A]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Clickable Checklist (1-second click, Level hidden) */}
                  <div className="max-h-[184px] overflow-y-auto rounded-2xl bg-white/95 border border-blue-200/85 divide-y divide-sky-100/80 shadow-2xs">
                    {filteredApproverOptions.length === 0 ? (
                      <div className="py-5 px-3 text-center text-xs text-slate-500">
                        {t('noMatchingApprover')}
                      </div>
                    ) : (
                      filteredApproverOptions.map((opt) => {
                        const checked = selectedToSet.has(opt.keyword);
                        return (
                          <button
                            key={opt.keyword}
                            type="button"
                            onClick={() => toggleApproverKeyword(opt.keyword)}
                            className={`w-full px-3 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                              checked ? 'bg-sky-50/90 hover:bg-sky-100/70' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-all ${
                                checked
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-white border-slate-300 text-transparent'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 text-xs leading-snug">
                                <span className="font-bold text-[#0F172A] truncate">
                                  {opt.hoTen}
                                </span>
                                <span className="text-slate-300" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-semibold text-blue-700 truncate">
                                  {opt.keyword}
                                </span>
                              </div>
                              {(opt.chucVu || opt.email) && (
                                <div className="text-[11px] text-slate-500 truncate">
                                  {opt.chucVu && opt.chucVu !== opt.keyword
                                    ? `${opt.chucVu}${opt.email ? ` · ${opt.email}` : ''}`
                                    : opt.email}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Vertical Pipeline Preview */}
            <div className="space-y-2 pt-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                {t('livePreviewHeading')}
              </div>

              {pipelineStages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-cyan-300/90 bg-white/75 py-4 px-3 text-center">
                  <GitFork className="w-5 h-5 text-cyan-600 mx-auto mb-1" />
                  <p className="text-xs font-bold text-[#0F172A]">{t('noStageSelectedTitle')}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{t('noStageSelectedDesc')}</p>
                </div>
              ) : (
                <div className="relative pl-5 space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
                  {/* Continuous Vertical Connector Spine */}
                  {pipelineStages.length > 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute left-[7px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-blue-400 via-cyan-400 to-teal-400 rounded-full"
                    />
                  )}

                  {pipelineStages.map((stage) => {
                    const isParallel = stage.members.length >= 2;
                    return (
                      <div key={stage.level} className="relative">
                        {/* Timeline Node */}
                        <span
                          aria-hidden="true"
                          className="absolute -left-5 top-3 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 ring-4 ring-white shadow-2xs"
                        />

                        <div
                          className={`rounded-xl px-3 py-2 border transition-all ${
                            isParallel
                              ? 'bg-cyan-50/95 border-cyan-400 shadow-2xs'
                              : 'bg-white/95 border-blue-200/80 shadow-2xs'
                          }`}
                        >
                          {isParallel && (
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 text-white text-[10px] font-bold">
                                <Users className="w-3 h-3" />
                                <span>{t('parallelStageBadge')}</span>
                              </span>
                            </div>
                          )}

                          <div className="space-y-1">
                            {stage.members.map((member) => (
                              <div
                                key={member.keyword}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="min-w-0 truncate">
                                  <span className="font-bold text-[#0F172A]">{member.hoTen}</span>
                                  <span className="text-slate-300 mx-1.5" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="font-semibold text-blue-700">
                                    {member.keyword}
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => toggleApproverKeyword(member.keyword)}
                                  aria-label={t('removeTagAria', { kw: member.keyword })}
                                  className="p-0.5 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Compact CC Selector Below Live Preview */}
            <div className="pt-1">
              <ApproverMultiSelect
                id="select-cc-recipients"
                label={t('selectCcLabel')}
                placeholder={t('selectCcPlaceholder')}
                searchPlaceholder={t('selectCcSearchPlaceholder')}
                options={buttons}
                selectedKeywords={selectedCc}
                disabledKeywords={selectedTo}
                disabledReason={t('alreadySelectedAsApprover')}
                tagTone="slate"
                openDirection="up"
                onChange={setSelectedCc}
              />
            </div>
          </div>

          {/* Primary Action Area at Bottom of Right Column */}
          <div className="space-y-2.5 pt-2 border-t border-cyan-200/70">
            {validationMsg && (
              <div
                role="alert"
                className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{validationMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 hover:brightness-105 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base shadow-[0_10px_26px_rgba(37,99,235,0.34)] transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t('publishingButton')}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{t('publishButton')}</span>
                </>
              )}
            </button>
          </div>
        </section>
      </form>

      {/* Frosted White Congratulatory Modal */}
      <AnimatePresence>
        {createdCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="created-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-md frosted-glass-card bg-white/90 p-6 sm:p-8 space-y-6 leading-relaxed"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-[0_8px_20px_rgba(37,99,235,0.28)] shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h3
                      id="created-modal-title"
                      className="text-lg sm:text-xl font-extrabold text-[#0F172A]"
                    >
                      {t('modalSuccessTitle')}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {lang === 'vi' && createdMessage ? createdMessage : t('modalSuccessDesc')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResetAfterCreate}
                  aria-label={t('closeModalAria')}
                  className="p-1.5 rounded-full text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-sky-50/90 border border-blue-200 p-5 space-y-3 text-center">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1E3A8A] block">
                  {t('modalCodeLabel')}
                </span>
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-wider tabular-nums select-all">
                  {createdCode}
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    copied
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-[#1E293B] hover:bg-[#0F172A] text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t('copiedCodeButton')}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t('copyCodeButton')}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const code = createdCode;
                    handleResetAfterCreate();
                    onNavigateToSearch(code);
                  }}
                  className="flex-1 py-3 px-5 rounded-full text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:brightness-105 shadow-[0_8px_20px_rgba(37,99,235,0.25)] transition-all cursor-pointer whitespace-nowrap"
                >
                  {t('trackProgressButton')}
                </button>
                <button
                  type="button"
                  onClick={handleResetAfterCreate}
                  className="py-3 px-5 rounded-full text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition-all cursor-pointer whitespace-nowrap"
                >
                  {t('createAnotherButton')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
