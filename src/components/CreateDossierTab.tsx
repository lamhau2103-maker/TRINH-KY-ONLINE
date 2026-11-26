import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  Building2,
  CheckCircle2,
  Copy,
  FileText,
  GitFork,
  Hash,
  Image as ImageIcon,
  Loader2,
  Lock,
  RotateCcw,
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

  const handleToChange = (nextTo: string[]) => {
    setSelectedTo(nextTo);
    setValidationMsg(null);
    const toSet = new Set(nextTo);
    setSelectedCc((prev) => prev.filter((k) => !toSet.has(k)));
  };

  // Partition mandatory approvers into 3 groups: QLT, QLV, Senior/Department
  const { qltOptions, qlvOptions, seniorDeptOptions } = useMemo(() => {
    const qlt: ApprovalKeyword[] = [];
    const qlv: ApprovalKeyword[] = [];
    const seniorDept: ApprovalKeyword[] = [];

    for (const item of buttons) {
      const upperKw = item.keyword.toUpperCase();
      if (upperKw.startsWith('QLT') || item.level === 1) {
        qlt.push(item);
      } else if (upperKw.startsWith('QLV') || item.level === 2) {
        qlv.push(item);
      } else {
        seniorDept.push(item);
      }
    }

    return { qltOptions: qlt, qlvOptions: qlv, seniorDeptOptions: seniorDept };
  }, [buttons]);

  const selectedQlt = useMemo(() => {
    const set = new Set(qltOptions.map((o) => o.keyword));
    return selectedTo.filter((k) => set.has(k));
  }, [qltOptions, selectedTo]);

  const selectedQlv = useMemo(() => {
    const set = new Set(qlvOptions.map((o) => o.keyword));
    return selectedTo.filter((k) => set.has(k));
  }, [qlvOptions, selectedTo]);

  const selectedSeniorDept = useMemo(() => {
    const set = new Set(seniorDeptOptions.map((o) => o.keyword));
    return selectedTo.filter((k) => set.has(k));
  }, [seniorDeptOptions, selectedTo]);

  const handleGroupToChange = (groupOptions: ApprovalKeyword[], nextGroupSelected: string[]) => {
    const groupSet = new Set(groupOptions.map((o) => o.keyword));
    const preservedOtherGroups = selectedTo.filter((k) => !groupSet.has(k));
    handleToChange([...preservedOtherGroups, ...nextGroupSelected]);
  };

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

      const result = await createDossier(
        {
          emailGui: staffInfo.email,
          selectedKeywords: sortedToKeywords,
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
    <div className="space-y-6 leading-relaxed">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] text-balance leading-relaxed">
            {t('createPageTitle')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-600 leading-relaxed">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#0F172A] bg-white/80 hover:bg-white border border-blue-100 shadow-xs transition-all cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('resetRouteButton')}</span>
          </button>
        )}
      </div>

      {/* Luminous Frosted Workspace Canvas */}
      <div className="rounded-[34px] bg-gradient-to-br from-sky-200/45 via-blue-100/35 to-cyan-100/45 p-4 sm:p-6 lg:p-7 border border-white/85 shadow-[0_24px_64px_rgba(14,165,233,0.12)]">
        {/* 2-Column 52% / 48% Frosted Glass Layout */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-[52fr_48fr] gap-6 items-start"
        >
          {/* Left Column (52%) */}
          <div className="space-y-6">
            {/* Section 01 — Ocean Blue Frosted Card */}
            <section className="relative z-30 rounded-[28px] bg-gradient-to-br from-white/95 via-sky-50/90 to-blue-100/70 backdrop-blur-2xl border-2 border-blue-200/90 shadow-[0_18px_46px_rgba(37,99,235,0.14)] p-6 sm:p-7 space-y-5">
              <div className="flex items-start gap-3.5 pb-3 border-b border-blue-200/70">
                <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white font-extrabold text-sm flex items-center justify-center shadow-[0_8px_18px_rgba(37,99,235,0.3)] shrink-0">
                  01
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                    {t('section01Title').replace(/^01\.\s*/, '')}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {t('section01Subtitle')}
                  </p>
                </div>
              </div>

              {buttonsLoading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="h-14 rounded-2xl bg-sky-100/70" />
                    <div className="h-14 rounded-2xl bg-sky-100/70" />
                  </div>
                  <div className="h-14 rounded-2xl bg-sky-100/70" />
                  <div className="h-14 rounded-2xl bg-sky-100/70" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-3.5 rounded-2xl bg-gradient-to-br from-blue-100/65 via-sky-50/90 to-cyan-50/85 border border-blue-200/90 p-4 shadow-inner">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                        {t('selectToHeader')}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/90 border border-blue-200 text-[11px] font-bold text-blue-700 tabular-nums shadow-xs">
                        {t('selectedCountBadge', { n: selectedTo.length })}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white/75 border border-sky-200/80 p-2.5 shadow-xs">
                        <ApproverMultiSelect
                          id="select-to-qlt"
                          label={t('qltGroupLabel')}
                          placeholder={t('qltPlaceholder')}
                          searchPlaceholder={t('qltSearchPlaceholder')}
                          options={qltOptions}
                          selectedKeywords={selectedQlt}
                          tagTone="blue"
                          onChange={(next) => handleGroupToChange(qltOptions, next)}
                        />
                      </div>

                      <div className="rounded-2xl bg-white/75 border border-blue-200/80 p-2.5 shadow-xs">
                        <ApproverMultiSelect
                          id="select-to-qlv"
                          label={t('qlvGroupLabel')}
                          placeholder={t('qlvPlaceholder')}
                          searchPlaceholder={t('qlvSearchPlaceholder')}
                          options={qlvOptions}
                          selectedKeywords={selectedQlv}
                          tagTone="blue"
                          onChange={(next) => handleGroupToChange(qlvOptions, next)}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/75 border border-indigo-200/75 p-2.5 shadow-xs">
                      <ApproverMultiSelect
                        id="select-to-senior"
                        label={t('seniorGroupLabel')}
                        placeholder={t('seniorPlaceholder')}
                        searchPlaceholder={t('seniorSearchPlaceholder')}
                        options={seniorDeptOptions}
                        selectedKeywords={selectedSeniorDept}
                        tagTone="blue"
                        onChange={(next) => handleGroupToChange(seniorDeptOptions, next)}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/80 border border-sky-200/90 p-3.5 shadow-xs">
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
                      onChange={setSelectedCc}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Section 02 — Live Parallel Pipeline (Cyan-Teal Frosted Card) */}
            <section className="relative z-10 rounded-[28px] bg-gradient-to-br from-white/95 via-cyan-50/85 to-teal-50/70 backdrop-blur-2xl border-2 border-cyan-200/90 shadow-[0_18px_46px_rgba(6,182,212,0.14)] p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-cyan-200/70">
                <div className="flex items-start gap-3.5">
                  <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-teal-500 text-white font-extrabold text-sm flex items-center justify-center shadow-[0_8px_18px_rgba(6,182,212,0.3)] shrink-0">
                    02
                  </span>
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                      {t('section02Title').replace(/^02\.\s*/, '')}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {t('section02Subtitle')}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold tabular-nums whitespace-nowrap shrink-0 shadow-[0_4px_12px_rgba(6,182,212,0.28)]">
                  {t('stageCountBadge', { n: pipelineStages.length })}
                </span>
              </div>

              {pipelineStages.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-cyan-300/80 bg-white/75 py-9 px-4 text-center shadow-inner">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500/15 to-blue-500/15 border border-cyan-200 flex items-center justify-center mx-auto mb-2.5">
                    <GitFork className="w-6 h-6 text-cyan-600" />
                  </div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    {t('noStageSelectedTitle')}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    {t('noStageSelectedDesc')}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {pipelineStages.map((stage, stageIdx) => {
                    const isParallel = stage.members.length >= 2;
                    return (
                      <React.Fragment key={stage.level}>
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.16 }}
                          className={`rounded-2xl p-4 border transition-all ${
                            isParallel
                              ? 'bg-gradient-to-br from-cyan-50/95 to-sky-50/90 border-cyan-400 shadow-[0_8px_24px_rgba(6,182,212,0.16)]'
                              : 'bg-white/90 border-cyan-200/80 shadow-xs'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                              {t('stageLevelLabel', { lv: stage.level })}
                            </span>

                            {isParallel && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 text-white text-[11px] font-bold shadow-xs">
                                <Users className="w-3 h-3" />
                                <span>{t('parallelBadge', { n: stage.members.length })}</span>
                              </span>
                            )}
                          </div>

                          {!isParallel ? (
                            <div className="mt-2 text-sm font-bold text-[#0F172A]">
                              {stage.members[0].keyword}{' '}
                              <span className="font-medium text-slate-600">
                                ({stage.members[0].hoTen})
                              </span>
                            </div>
                          ) : (
                            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {stage.members.map((member) => (
                                <div
                                  key={member.keyword}
                                  className="px-3 py-2 rounded-xl bg-white/95 border border-cyan-200 flex items-center justify-between gap-2 shadow-xs"
                                >
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#0F172A] truncate">
                                      {member.keyword}
                                    </div>
                                    <div className="text-[11px] text-slate-600 truncate">
                                      {member.hoTen}
                                    </div>
                                  </div>
                                  <span className="text-[10px] font-bold text-cyan-800 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded-full shrink-0">
                                    {t('peerBadge')}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>

                        {stageIdx < pipelineStages.length - 1 && (
                          <div className="flex justify-center py-0.5" aria-hidden="true">
                            <ArrowDown className="w-4 h-4 text-cyan-600" />
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Column (48%) — Section 03 (Indigo-Sky Frosted Card) */}
          <div className="relative z-10">
            <section className="rounded-[28px] bg-gradient-to-br from-white/95 via-indigo-50/75 to-sky-100/70 backdrop-blur-2xl border-2 border-indigo-200/85 shadow-[0_18px_46px_rgba(79,70,229,0.13)] p-6 sm:p-7 space-y-5">
              <div className="flex items-start gap-3.5 pb-3 border-b border-indigo-200/70">
                <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white font-extrabold text-sm flex items-center justify-center shadow-[0_8px_18px_rgba(79,70,229,0.3)] shrink-0">
                  03
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A]">
                    {t('section03Title').replace(/^03\.\s*/, '')}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {t('section03Subtitle')}
                  </p>
                </div>
              </div>

              {/* Locked Source Unit Card */}
              <div className="rounded-2xl bg-gradient-to-r from-blue-600/10 via-indigo-500/10 to-cyan-500/10 border border-blue-200/90 p-4 flex items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-sm shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-800/80">
                      {t('sourceUnitLabel')}
                    </div>
                    <div className="text-sm font-extrabold text-[#0F172A] truncate">
                      {staffInfo.donVi || staffInfo.hoTen || staffInfo.email}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-indigo-200 text-[11px] font-bold text-[#1E3A8A] shrink-0 shadow-xs">
                  <Lock className="w-3 h-3 text-indigo-600" />
                  <span>{t('lockedBadge')}</span>
                </span>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-white/75 border border-indigo-100/90 p-3.5 shadow-xs">
                  <label
                    htmlFor="dossier-title"
                    className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
                  >
                    {t('titleLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-indigo-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      id="dossier-title"
                      type="text"
                      value={tieuDe}
                      onChange={(e) => {
                        setTieuDe(e.target.value);
                        setValidationMsg(null);
                      }}
                      placeholder={t('titlePlaceholder')}
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-2xl bg-white border border-blue-200/80 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/75 border border-indigo-100/90 p-3.5 shadow-xs">
                  <label
                    htmlFor="dossier-unit-code"
                    className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
                  >
                    {t('unitCodeLabel')}
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-indigo-500 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      id="dossier-unit-code"
                      type="text"
                      value={maDonVi}
                      onChange={(e) => {
                        setMaDonVi(e.target.value);
                      }}
                      placeholder={t('unitCodePlaceholder')}
                      className="w-full pl-10 pr-4 py-3 text-sm rounded-2xl bg-white border border-blue-200/80 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-white/75 border border-indigo-100/90 p-3.5 shadow-xs">
                  <label
                    htmlFor="dossier-content"
                    className="block text-xs sm:text-sm font-bold text-[#0F172A] mb-1.5"
                  >
                    {t('contentLabel')} <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="dossier-content"
                    rows={5}
                    value={noiDung}
                    onChange={(e) => {
                      setNoiDung(e.target.value);
                      setValidationMsg(null);
                    }}
                    placeholder={t('contentPlaceholder')}
                    className="w-full px-4 py-3 text-sm rounded-2xl bg-white border border-blue-200/80 text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all resize-y leading-relaxed"
                  />
                </div>

                <div className="rounded-2xl bg-white/75 border border-indigo-100/90 p-3.5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dossier-file-upload"
                      className="block text-xs sm:text-sm font-bold text-[#0F172A]"
                    >
                      {t('attachmentLabel')}
                    </label>
                    {selectedFiles.length > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[11px] font-bold tabular-nums">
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
                    className={`border-2 border-dashed border-sky-300 bg-sky-50/50 hover:bg-sky-50 rounded-xl p-5 text-center cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 ${
                      isDragging ? 'border-blue-500 bg-sky-100/75 scale-[1.01]' : ''
                    }`}
                  >
                    <div className="w-11 h-11 rounded-2xl bg-white/90 border border-sky-200 text-sky-600 flex items-center justify-center mx-auto mb-2.5 shadow-2xs">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                      {t('uploadDropzoneText')}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-1">
                      {t('uploadDropzoneNote')}
                    </p>
                    <p className="text-[11px] text-sky-700 font-medium mt-1">
                      {t('uploadAddMoreHint')}
                    </p>
                  </div>

                  {selectedFiles.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {selectedFiles.map((item) => {
                        const FileIcon = isImageFile(item) ? ImageIcon : FileText;
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white border border-sky-200/90 shadow-2xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0">
                                <FileIcon className="w-4 h-4 text-blue-600" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-semibold text-[#0F172A] truncate">
                                  {item.name}
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                                  {formatFileSize(item.size)}
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveFile(item.id)}
                              aria-label={t('removeFileAria', { name: item.name })}
                              className="w-7 h-7 rounded-full inline-flex items-center justify-center text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              {validationMsg && (
                <div
                  role="alert"
                  className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>{validationMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-105 disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-[0_10px_26px_rgba(37,99,235,0.34)] transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30"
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
            </section>
          </div>
        </form>
      </div>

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
