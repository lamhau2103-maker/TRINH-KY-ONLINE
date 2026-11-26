export type TabKey = 'create' | 'pending' | 'search';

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
  emailGui: string;
  nguoiGui?: string;
  khoi?: string;
  phongBan?: string;
  donViNguon: string;
  ngayGui?: string;
  capHienTai?: string;
  ccList: string[];
  lichSu: ApprovalStep[];
}

export interface SearchDossierResult {
  maHoSo: string;
  tieuDe: string;
  noiDung: string;
  linkFile?: string;
  emailGui?: string;
  nguoiGui?: string;
  donViNguon?: string;
  ngayGui?: string;
  trangThaiText: string;
  overallStatus: StepStatus;
  ccList: string[];
  timeline: ApprovalStep[];
}

export interface MagicLinkDossier {
  maHoSo: string;
  email: string;
  token: string;
  donViNguon: string;
  nguoiGui?: string;
  emailGui?: string;
  ngayGui?: string;
  tieuDe: string;
  noiDung: string;
  linkFile?: string;
  ccList: string[];
  lichSu: ApprovalStep[];
  coTheDuyetNgay: boolean;
  statusMessage?: string;
  trangThaiText?: string;
  overallStatus: StepStatus;
  isFallback?: boolean;
}

export interface CreateDossierPayload {
  emailGui: string;
  selectedKeywords: string[];
  ccKeywords: string[];
  tieuDe: string;
  noiDung: string;
  linkFile: string;
  donViNguon?: string;
  nguoiGui?: string;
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
