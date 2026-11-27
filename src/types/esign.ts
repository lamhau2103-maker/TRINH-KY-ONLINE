export type TabKey = 'create' | 'pending' | 'history' | 'search' | 'sent';

export interface StaffInfo {
  email: string;
  registered: boolean;
  hoTen?: string;
  khoi?: string;
  phongBan?: string;
  donVi?: string;
  isApprover: boolean;
  isAdmin: boolean;
  roleLabel?: string;
  formUrl?: string;
  message?: string;
  isFallback?: boolean;
  isTestAccount?: boolean;
  demoRole?: 'staff' | 'level1' | 'level2' | 'final';
  sessionDate?: string;
}

export interface ApprovalKeyword {
  keyword: string;
  hoTen: string;
  email: string;
  level: number;
  chucVu?: string;
}

export type StepStatus = 'approved' | 'rejected' | 'pending' | 'waiting';

export interface DossierAttachment {
  name: string;
  url: string;
}

export interface UploadedFilePayload {
  name: string;
  mimeType: string;
  base64: string;
}

export interface ApprovalStep {
  capBac: string;
  keyword?: string;
  level: number;
  hoTen: string;
  email?: string;
  trangThaiText: string;
  status: StepStatus;
  thoiGian?: string;
  ghiChu?: string;
}

export interface PendingDossier {
  maHoSo: string;
  tieuDe: string;
  noiDung: string;
  linkFile?: string;
  attachments: DossierAttachment[];
  emailGui: string;
  nguoiGui?: string;
  khoi?: string;
  phongBan?: string;
  donVi?: string;
  maDonVi?: string;
  donViNguon: string;
  ngayGui?: string;
  capHienTai?: string;
  rawTrangThai?: string;
  overallStatus?: StepStatus;
  ccList: string[];
  lichSu: ApprovalStep[];
}

export interface SearchDossierResult {
  maHoSo: string;
  tieuDe: string;
  noiDung: string;
  linkFile?: string;
  attachments: DossierAttachment[];
  emailGui?: string;
  nguoiGui?: string;
  khoi?: string;
  donVi?: string;
  maDonVi?: string;
  donViNguon?: string;
  ngayGui?: string;
  trangThai?: string;
  rawTrangThai?: string;
  trangThaiText: string;
  overallStatus: StepStatus;
  ccList: string[];
  logs?: ApprovalStep[];
  timeline: ApprovalStep[];
}

export interface ApprovedHistoryItem {
  maHoSo: string;
  tieuDe: string;
  noiDung?: string;
  nguoiTrinhTen?: string;
  nguoiTrinhEmail?: string;
  khoi?: string;
  donVi?: string;
  donViNguon?: string;
  maDonVi?: string;
  ngayGui?: string;
  myDecision: 'APPROVED' | 'REJECTED';
  myDecisionTime?: string;
  myNote?: string;
  trangThai: string;
  rawTrangThai?: string;
  linkFile?: string;
  attachments?: DossierAttachment[];
  ccList?: string[];
  logs?: ApprovalStep[];
  timeline?: ApprovalStep[];
}

export interface MagicLinkDossier {
  maHoSo: string;
  email: string;
  token: string;
  khoi?: string;
  donVi?: string;
  maDonVi?: string;
  donViNguon: string;
  nguoiGui?: string;
  emailGui?: string;
  ngayGui?: string;
  tieuDe: string;
  noiDung: string;
  linkFile?: string;
  attachments: DossierAttachment[];
  ccList: string[];
  lichSu: ApprovalStep[];
  coTheDuyetNgay: boolean;
  statusMessage?: string;
  rawTrangThai?: string;
  trangThaiText?: string;
  overallStatus: StepStatus;
  isFallback?: boolean;
}

export interface PrintableDossier {
  maHoSo: string;
  tieuDe: string;
  noiDung: string;
  nguoiTrinhTen: string;
  nguoiTrinhEmail: string;
  khoi?: string;
  donVi?: string;
  donViNguon?: string;
  maDonVi?: string;
  thoiGianTao?: string;
  attachments: DossierAttachment[];
  steps: ApprovalStep[];
}

export interface ApproverPayloadItem {
  keyword: string;
  role: string;
  hoTen: string;
  email: string;
  chucVu?: string;
  level: number;
}

export interface CreateDossierPayload {
  emailGui: string;
  selectedKeywords: string[];
  approvers?: ApproverPayloadItem[];
  ccKeywords: string[];
  tieuDe: string;
  maDonVi?: string;
  noiDung: string;
  linkFile?: string;
  files?: UploadedFilePayload[];
  donViNguon?: string;
  khoi?: string;
  donVi?: string;
  nguoiGui?: string;
}

export interface InitialDataResponse {
  buttons: ApprovalKeyword[];
  isApprover: boolean;
  hasExplicitIsApprover?: boolean;
  pendingDocs: PendingDossier[];
  myDocs: SearchDossierResult[];
  approvedHistory: ApprovedHistoryItem[];
  isFallback: boolean;
}

export interface CreateDossierResponse {
  success: boolean;
  maHoSo: string;
  message?: string;
  usedFallback?: boolean;
}

export interface ApproveDossierPayload {
  maHoSo: string;
  emailNguoiDuyet: string;
  token?: string;
  ketQua: 'Duyệt' | 'Từ chối';
  ghiChu: string;
}

export interface SendOtpResponse {
  success: boolean;
  unregistered?: boolean;
  isPreview?: boolean;
  message?: string;
  formUrl?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  staff?: StaffInfo;
  isPreview?: boolean;
  message?: string;
}
