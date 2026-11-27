import type {
  ApprovalKeyword,
  ApprovalStep,
  ApproveDossierPayload,
  ApprovedHistoryItem,
  CreateDossierPayload,
  CreateDossierResponse,
  DossierAttachment,
  InitialDataResponse,
  MagicLinkDossier,
  PendingDossier,
  SearchDossierResult,
  SendOtpResponse,
  StaffInfo,
  StepStatus,
  VerifyOtpResponse,
} from '../types/esign';

export const GAS_API_URL =
  'https://script.google.com/macros/s/AKfycbzTzeHRrzMKpBQ_FzwUf3oUVDwufFEGri3eFTbE9oT2aQIY-Ja8YwXb-CW31gyLMFra/exec';

export const REGISTER_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScLMyFck9uFDtrrMnQR5hemKt9t_49XXbNNr_ZmYVb-c2tReg/viewform';

export const ADMIN_EMAILS = ['adminmailtvc@gmail.com', 'lamhau2103@gmail.com'];
export const TEST_ACCOUNT_EMAILS = [
  'nhanvien.trai@thaiviet.com.vn',
  'qlv1@thaiviet.com.vn',
  'ketoan@thaiviet.com.vn',
  'audit@thaiviet.com.vn',
];
export const ADMIN_OTP_CODE = '8008';
export const PREVIEW_OTP_CODE = '1234';

export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function isTestExperienceEmail(email: string): boolean {
  return TEST_ACCOUNT_EMAILS.includes(email.trim().toLowerCase());
}

export function getTodayDateKey(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const FALLBACK_BUTTONS: ApprovalKeyword[] = [
  {
    keyword: 'QLT A',
    hoTen: 'Nguyễn Quốc Bảo',
    email: 'qlta@thaiviet.com.vn',
    level: 1,
    chucVu: 'Quản Lý Trại A',
  },
  {
    keyword: 'QLV 1',
    hoTen: 'Trần Minh Tuấn',
    email: 'qlv1@thaiviet.com.vn',
    level: 2,
    chucVu: 'Quản Lý Vùng 1',
  },
  {
    keyword: 'QLV 2',
    hoTen: 'Võ Thanh Hải',
    email: 'qlv2@thaiviet.com.vn',
    level: 2,
    chucVu: 'Quản Lý Vùng 2',
  },
  {
    keyword: 'GDV 1',
    hoTen: 'Đặng Văn Hùng',
    email: 'gdv1@thaiviet.com.vn',
    level: 3,
    chucVu: 'Giám Đốc Vùng 1',
  },
  {
    keyword: 'BP KY SU',
    hoTen: 'Phạm Hữu Nghĩa',
    email: 'kysu@thaiviet.com.vn',
    level: 4,
    chucVu: 'Bộ Phận Kỹ Sư',
  },
  {
    keyword: 'BP KE TOAN',
    hoTen: 'Huỳnh Ngọc Mai',
    email: 'ketoan@thaiviet.com.vn',
    level: 4,
    chucVu: 'Bộ Phận Kế Toán',
  },
  {
    keyword: 'BP THU MUA',
    hoTen: 'Lý Minh Khoa',
    email: 'thumua@thaiviet.com.vn',
    level: 4,
    chucVu: 'Bộ Phận Thu Mua',
  },
  {
    keyword: 'AUDIT',
    hoTen: 'Lê Thị Thu Hà',
    email: 'audit@thaiviet.com.vn',
    level: 5,
    chucVu: 'Kiểm Soát Nội Bộ',
  },
  {
    keyword: 'TONG GIAM DOC',
    hoTen: 'Phạm Hoàng Long',
    email: 'tgd@thaiviet.com.vn',
    level: 6,
    chucVu: 'Tổng Giám Đốc',
  },
];

const FALLBACK_STAFF_MAP: Record<string, StaffInfo> = {
  'adminmailtvc@gmail.com': {
    email: 'adminmailtvc@gmail.com',
    registered: true,
    hoTen: 'Quản Trị Viên TVC',
    khoi: 'Ban Hệ Thống',
    phongBan: 'Quản Trị Hệ Thống',
    donVi: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
    isApprover: true,
    isAdmin: true,
    roleLabel: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
    isFallback: false,
  },
  'lamhau2103@gmail.com': {
    email: 'lamhau2103@gmail.com',
    registered: true,
    hoTen: 'Lâm Hậu (Admin)',
    khoi: 'Ban Hệ Thống',
    phongBan: 'Quản Trị Hệ Thống',
    donVi: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
    isApprover: true,
    isAdmin: true,
    roleLabel: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
    isFallback: false,
  },
  'nhanvien.trai@thaiviet.com.vn': {
    email: 'nhanvien.trai@thaiviet.com.vn',
    registered: true,
    hoTen: 'Nguyễn Văn An',
    khoi: 'Khối Trại',
    phongBan: 'Trại Heo 1',
    donVi: 'Khối Trại - Trại Heo 1',
    isApprover: false,
    isAdmin: false,
    isFallback: true,
  },
  'qlta@thaiviet.com.vn': {
    email: 'qlta@thaiviet.com.vn',
    registered: true,
    hoTen: 'Nguyễn Quốc Bảo',
    khoi: 'Khối Trại',
    phongBan: 'Quản Lý Trại A',
    donVi: 'Khối Trại - Quản Lý Trại A',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
  'qlv1@thaiviet.com.vn': {
    email: 'qlv1@thaiviet.com.vn',
    registered: true,
    hoTen: 'Trần Minh Tuấn',
    khoi: 'Khối Vùng',
    phongBan: 'Quản Lý Vùng 1',
    donVi: 'Khối Vùng - Quản Lý Vùng 1',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
  'kysu@thaiviet.com.vn': {
    email: 'kysu@thaiviet.com.vn',
    registered: true,
    hoTen: 'Phạm Hữu Nghĩa',
    khoi: 'Khối Kỹ Thuật',
    phongBan: 'Bộ Phận Kỹ Sư',
    donVi: 'Khối Kỹ Thuật - Bộ Phận Kỹ Sư',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
  'ketoan@thaiviet.com.vn': {
    email: 'ketoan@thaiviet.com.vn',
    registered: true,
    hoTen: 'Huỳnh Ngọc Mai',
    khoi: 'Khối Tài Chính',
    phongBan: 'Bộ Phận Kế Toán',
    donVi: 'Khối Tài Chính - Bộ Phận Kế Toán',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
  'audit@thaiviet.com.vn': {
    email: 'audit@thaiviet.com.vn',
    registered: true,
    hoTen: 'Lê Thị Thu Hà',
    khoi: 'Ban Kiểm Soát',
    phongBan: 'Audit Nội Bộ',
    donVi: 'Ban Kiểm Soát - Audit Nội Bộ',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
  'tgd@thaiviet.com.vn': {
    email: 'tgd@thaiviet.com.vn',
    registered: true,
    hoTen: 'Phạm Hoàng Long',
    khoi: 'Ban Điều Hành',
    phongBan: 'Tổng Giám Đốc',
    donVi: 'Ban Điều Hành - Tổng Giám Đốc',
    isApprover: true,
    isAdmin: false,
    isFallback: true,
  },
};

const LEGACY_FALLBACK_DOSSIERS_KEY = 'tv_esign_fallback_dossiers_v6';
const LEGACY_DAILY_TEST_DOSSIERS_KEY = 'tv_esign_daily_test_dossiers_v1';
const DEMO_STORAGE_PREFIX = 'TVC_DEMO_DATA_';
const SEEN_DOCS_STORAGE_PREFIX = 'tvc_esign_seen_docs_';

export function getDocReadTrackingKey(doc: {
  maHoSo: string;
  trangThai?: string;
  rawTrangThai?: string;
  logs?: unknown[];
}): string {
  const statusPart = doc.trangThai ?? doc.rawTrangThai ?? '';
  const logsLen = doc.logs ? doc.logs.length : 0;
  return `${doc.maHoSo}_${statusPart}_${logsLen}`;
}

function getSeenDocsStorageKey(userEmail: string): string {
  return `${SEEN_DOCS_STORAGE_PREFIX}${userEmail.trim().toLowerCase()}`;
}

export function getSeenDocKeys(userEmail: string): string[] {
  const clean = userEmail.trim();
  if (!clean) return [];
  try {
    const raw = localStorage.getItem(getSeenDocsStorageKey(clean));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function markDocKeyAsSeen(userEmail: string, trackingKey: string): string[] {
  const clean = userEmail.trim();
  if (!clean || !trackingKey) return getSeenDocKeys(clean);
  const current = getSeenDocKeys(clean);
  if (current.includes(trackingKey)) return current;
  const next = [...current, trackingKey];
  try {
    localStorage.setItem(getSeenDocsStorageKey(clean), JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function getDemoStorageKey(): string {
  return `${DEMO_STORAGE_PREFIX}${getTodayDateKey()}`;
}

export function createDemoStaffSession(
  role: 'staff' | 'level1' | 'level2' | 'final',
): StaffInfo {
  const sessionDate = getTodayDateKey();
  switch (role) {
    case 'level1':
      return {
        email: 'qlta@thaiviet.com.vn',
        registered: true,
        hoTen: 'Nguyễn Quốc Bảo (QLT A)',
        khoi: 'Khối Trại',
        phongBan: 'Quản Lý Trại A',
        donVi: 'Khối Trại - Quản Lý Trại A',
        isApprover: true,
        isAdmin: false,
        isFallback: true,
        isTestAccount: true,
        demoRole: 'level1',
        sessionDate,
      };
    case 'level2':
      return {
        email: 'qlv1@thaiviet.com.vn',
        registered: true,
        hoTen: 'Trần Minh Tuấn (QLV 1)',
        khoi: 'Khối Vùng',
        phongBan: 'Quản Lý Vùng 1',
        donVi: 'Khối Vùng - Quản Lý Vùng 1',
        isApprover: true,
        isAdmin: false,
        isFallback: true,
        isTestAccount: true,
        demoRole: 'level2',
        sessionDate,
      };
    case 'final':
      return {
        email: 'tgd@thaiviet.com.vn',
        registered: true,
        hoTen: 'Phạm Hoàng Long (Ban Điều Hành)',
        khoi: 'Ban Điều Hành',
        phongBan: 'Tổng Giám Đốc',
        donVi: 'Ban Điều Hành - Tổng Giám Đốc',
        isApprover: true,
        isAdmin: false,
        isFallback: true,
        isTestAccount: true,
        demoRole: 'final',
        sessionDate,
      };
    default:
      return {
        email: 'nhanvien.trai@thaiviet.com.vn',
        registered: true,
        hoTen: 'Nguyễn Văn An (Nhân viên Test)',
        khoi: 'Khối Trại',
        phongBan: 'Kho Heo / Trại 1',
        donVi: 'Khối Trại - Kho Heo / Trại 1',
        isApprover: false,
        isAdmin: false,
        isFallback: true,
        isTestAccount: true,
        demoRole: 'staff',
        sessionDate,
      };
  }
}

export function isApproverUser(staff: StaffInfo, buttons: ApprovalKeyword[]): boolean {
  if (staff.isTestAccount) {
    return Boolean(staff.isAdmin || staff.isApprover);
  }
  if (staff.isAdmin || staff.isApprover || isAdminEmail(staff.email)) {
    return true;
  }
  const lower = staff.email.trim().toLowerCase();
  return buttons.some((b) => b.email && b.email.trim().toLowerCase() === lower);
}

interface DailyTestStorePayload {
  date: string;
  dossiers: SearchDossierResult[];
}

export function purgeExpiredTestData(): void {
  const todayKey = getDemoStorageKey();
  try {
    localStorage.removeItem(LEGACY_FALLBACK_DOSSIERS_KEY);
    localStorage.removeItem(LEGACY_DAILY_TEST_DOSSIERS_KEY);

    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DEMO_STORAGE_PREFIX) && k !== todayKey) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }

    const raw = localStorage.getItem(todayKey);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<DailyTestStorePayload>;
    if (!parsed || parsed.date !== getTodayDateKey()) {
      localStorage.removeItem(todayKey);
    }
  } catch {
    try {
      localStorage.removeItem(todayKey);
    } catch {
      // ignore
    }
  }
}

export function clearDemoTestData(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(DEMO_STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
    }
    localStorage.removeItem(LEGACY_FALLBACK_DOSSIERS_KEY);
    localStorage.removeItem(LEGACY_DAILY_TEST_DOSSIERS_KEY);
  } catch {
    // ignore
  }
}

function readTestStore(): SearchDossierResult[] {
  purgeExpiredTestData();
  try {
    const raw = localStorage.getItem(getDemoStorageKey());
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DailyTestStorePayload>;
      if (parsed && parsed.date === getTodayDateKey() && Array.isArray(parsed.dossiers)) {
        return parsed.dossiers;
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function writeTestStore(list: SearchDossierResult[]) {
  try {
    const payload: DailyTestStorePayload = {
      date: getTodayDateKey(),
      dossiers: list,
    };
    localStorage.setItem(getDemoStorageKey(), JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function formatNowVi(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

type AnyRecord = Record<string, unknown>;

function isRecord(val: unknown): val is AnyRecord {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function getStr(obj: AnyRecord, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
    }
    if (typeof val === 'number' && !Number.isNaN(val)) {
      return String(val);
    }
  }
  return '';
}

function getBool(obj: AnyRecord, keys: string[]): boolean | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') {
      const lower = val.trim().toLowerCase();
      if (lower === 'true' || lower === 'yes' || lower === '1' || lower === 'success' || lower === 'ok') {
        return true;
      }
      if (lower === 'false' || lower === 'no' || lower === '0' || lower === 'error' || lower === 'fail') {
        return false;
      }
    }
  }
  return undefined;
}

function unwrapPayload(raw: unknown): unknown {
  if (isRecord(raw)) {
    const status = getStr(raw, ['status', 'result', 'code']).toLowerCase();
    const okFlag = getBool(raw, ['success', 'ok']);
    if (status === 'error' || status === 'fail' || okFlag === false) {
      const errMsg = getStr(raw, ['message', 'error', 'msg', 'detail']);
      if (errMsg) {
        throw new Error(errMsg);
      }
    }
    if ('data' in raw && raw.data !== undefined && raw.data !== null) {
      return raw.data;
    }
  }
  return raw;
}

function extractArray(raw: unknown, preferredKeys: string[]): AnyRecord[] {
  if (Array.isArray(raw)) {
    return raw.filter(isRecord);
  }
  if (isRecord(raw)) {
    for (const key of preferredKeys) {
      const candidate = raw[key];
      if (Array.isArray(candidate)) {
        return candidate.filter(isRecord);
      }
    }
    if ('data' in raw) {
      return extractArray(raw.data, preferredKeys);
    }
  }
  return [];
}

function parseCcField(rawCc: unknown): string[] {
  if (Array.isArray(rawCc)) {
    return rawCc
      .map((item) => {
        if (typeof item === 'string') return item.trim();
        if (isRecord(item)) {
          const kw = getStr(item, ['keyword', 'capBac']);
          const name = getStr(item, ['hoTen', 'name', 'email']);
          return kw && name ? `${kw} (${name})` : kw || name;
        }
        return '';
      })
      .filter(Boolean);
  }
  if (typeof rawCc === 'string' && rawCc.trim()) {
    return rawCc
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

export function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractFilenameFromUrl(url: string, fallbackIndex = 1): string {
  try {
    const parsed = new URL(url.trim());
    const pathname = decodeURIComponent(parsed.pathname || '');
    const segments = pathname.split('/').filter(Boolean);
    const lastSeg = segments[segments.length - 1] || '';

    // Google Drive links typically look like /file/d/<id>/view or /folders/<id>
    if (
      parsed.hostname.includes('drive.google.com') ||
      parsed.hostname.includes('docs.google.com')
    ) {
      if (lastSeg && !['view', 'edit', 'preview', 'usp=sharing', 'open'].includes(lastSeg.toLowerCase()) && /\.[a-z0-9]{2,6}$/i.test(lastSeg)) {
        return lastSeg;
      }
      return fallbackIndex > 1 ? `Tài liệu đính kèm (${fallbackIndex})` : 'Tài liệu đính kèm';
    }

    if (lastSeg && lastSeg.length <= 120 && /\.[a-z0-9]{2,6}$/i.test(lastSeg)) {
      return lastSeg;
    }
  } catch {
    // ignore URL parse error
  }
  return fallbackIndex > 1 ? `Tài liệu đính kèm (${fallbackIndex})` : 'Tài liệu đính kèm';
}

export function parseAttachmentsField(
  rawAttachments: unknown,
  fallbackLinkFile?: string,
): DossierAttachment[] {
  const results: DossierAttachment[] = [];
  const seenKeys = new Set<string>();

  const pushEntry = (nameRaw: string, urlRaw: string) => {
    const cleanUrl = urlRaw.trim();
    const cleanName = nameRaw.trim();
    const hasSafeUrl = isSafeHttpUrl(cleanUrl);
    if (!hasSafeUrl && (!cleanName || cleanUrl !== '')) return;

    const dedupeKey = hasSafeUrl ? `url:${cleanUrl}` : `name:${cleanName.toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);

    const resolvedName =
      cleanName || extractFilenameFromUrl(cleanUrl, results.length + 1);
    results.push({ name: resolvedName, url: hasSafeUrl ? cleanUrl : '' });
  };

  let source: unknown = rawAttachments;
  if (typeof source === 'string' && source.trim().startsWith('[')) {
    try {
      source = JSON.parse(source.trim());
    } catch {
      // ignore invalid JSON
    }
  }

  if (Array.isArray(source)) {
    for (const item of source) {
      if (typeof item === 'string') {
        pushEntry('', item);
      } else if (isRecord(item)) {
        const url = getStr(item, ['url', 'link', 'href', 'fileUrl', 'linkFile']);
        const name = getStr(item, ['name', 'fileName', 'title', 'tenFile', 'ten']);
        if (url || name) pushEntry(name, url);
      }
    }
  } else if (typeof source === 'string' && source.trim()) {
    const parts = source
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const p of parts) {
      pushEntry('', p);
    }
  }

  if (results.length === 0 && fallbackLinkFile && fallbackLinkFile.trim()) {
    const parts = fallbackLinkFile
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const p of parts) {
      pushEntry('', p);
    }
  }

  return results;
}

export function isDossierCompleted(rawTrangThai?: string, overallStatus?: StepStatus): boolean {
  if (overallStatus === 'approved') return true;
  if (!rawTrangThai) return false;
  const normalized = rawTrangThai
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return (
    normalized === 'HOAN_TAT' ||
    normalized.includes('HOAN_TAT') ||
    normalized.includes('HOAN TAT') ||
    normalized.includes('HOAN THANH')
  );
}

export function isFinalLevelApproved(
  rawTrangThai?: string,
  overallStatus?: StepStatus,
  steps?: ApprovalStep[],
): boolean {
  if (rawTrangThai && rawTrangThai.trim().toUpperCase() === 'HOAN_TAT') return true;
  if (isDossierCompleted(rawTrangThai, overallStatus)) return true;
  if (Array.isArray(steps) && steps.length > 0 && steps.every((s) => s.status === 'approved')) {
    return true;
  }
  return false;
}

export function normalizeStepStatus(rawStatus: string): StepStatus {
  const s = rawStatus
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (
    s.includes('tu choi') ||
    s.includes('reject') ||
    s.includes('denied') ||
    s.includes('huy') ||
    s.includes('khong duyet')
  ) {
    return 'rejected';
  }
  if (
    s.includes('hoan_tat') ||
    s.includes('hoan tat') ||
    s.includes('da duyet') ||
    (s.includes('duyet') && !s.includes('cho duyet') && !s.includes('chua duyet')) ||
    s.includes('approved') ||
    s.includes('hoan thanh') ||
    s.includes('done') ||
    s.includes('completed')
  ) {
    return 'approved';
  }
  if (
    s.includes('dang cho') ||
    s.includes('cho duyet') ||
    s.includes('pending') ||
    s.includes('current') ||
    s.includes('toi luot') ||
    s.includes('dang giu')
  ) {
    return 'pending';
  }
  return 'waiting';
}

function normalizeStep(item: AnyRecord, index: number): ApprovalStep {
  const capBac =
    getStr(item, ['role', 'capBac', 'CapBac', 'cap', 'Cap', 'keyword', 'Keyword', 'chucVu']) ||
    'Bộ phận phê duyệt';
  const keyword = getStr(item, ['keyword', 'Keyword', 'role', 'capBac', 'CapBac']);
  const hoTen =
    getStr(item, ['name', 'hoTen', 'HoTen', 'ten', 'nguoiDuyet', 'NguoiDuyet', 'approver']) ||
    'Chưa xác định';
  const email = getStr(item, ['email', 'Email', 'emailNguoiDuyet', 'nguoiDuyetEmail']);
  const trangThaiText =
    getStr(item, ['trangThai', 'TrangThai', 'status', 'ketQua', 'KetQua', 'state', 'decision']) ||
    'Chưa tới lượt';
  const thoiGian = getStr(item, [
    'approvedAt',
    'ApprovedAt',
    'decisionTime',
    'ngayGioDuyet',
    'thoiGian',
    'ThoiGian',
    'ngayDuyet',
    'timestamp',
    'updatedAt',
    'time',
  ]);
  const ghiChu = getStr(item, ['note', 'ghiChu', 'GhiChu', 'comment', 'lyDo', 'nhanXet']);
  const levelRaw = item.level ?? item.Level ?? item.thuTu ?? item.step;
  const parsedLevel = typeof levelRaw === 'number' ? levelRaw : Number(levelRaw);

  return {
    capBac,
    keyword: keyword || undefined,
    level: Number.isFinite(parsedLevel) && parsedLevel > 0 ? parsedLevel : index + 1,
    hoTen,
    email: email || undefined,
    trangThaiText,
    status: normalizeStepStatus(trangThaiText),
    thoiGian: thoiGian || undefined,
    ghiChu: ghiChu || undefined,
  };
}

function parseStepsField(rawSteps: unknown): ApprovalStep[] {
  if (Array.isArray(rawSteps)) {
    return rawSteps.filter(isRecord).map((item, idx) => normalizeStep(item, idx));
  }
  if (typeof rawSteps === 'string' && rawSteps.trim() !== '') {
    const trimmed = rawSteps.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter(isRecord).map((item, idx) => normalizeStep(item, idx));
        }
      } catch {
        // Fallback
      }
    }
    return trimmed
      .split(/\n|;/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => ({
        capBac: 'Bộ phận phê duyệt',
        level: idx + 1,
        hoTen: line,
        trangThaiText: 'Đã duyệt',
        status: normalizeStepStatus(line),
      }));
  }
  return [];
}

async function fetchGasGet(params: Record<string, string>): Promise<unknown> {
  const search = new URLSearchParams(params);
  const url = `${GAS_API_URL}?${search.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchGasPost(
  payload: Record<string, unknown>,
  timeoutMs = 14000,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(GAS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const text = await response.text();
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

function buildGenericFallbackStaff(email: string): StaffInfo {
  const lower = email.trim().toLowerCase();
  if (FALLBACK_STAFF_MAP[lower]) {
    return FALLBACK_STAFF_MAP[lower];
  }
  const localPart = lower.split('@')[0] || 'nhansu';
  const prettyName = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');

  const isApproverGuess = FALLBACK_BUTTONS.some((b) => b.email.toLowerCase() === lower);

  return {
    email: email.trim(),
    registered: true,
    hoTen: prettyName || 'Nhân sự Thái Việt',
    khoi: 'Khối Văn Phòng',
    phongBan: 'Phòng Nghiệp Vụ Nội Bộ',
    donVi: 'Khối Văn Phòng - Phòng Nghiệp Vụ Nội Bộ',
    isApprover: isApproverGuess,
    isAdmin: isAdminEmail(lower),
    isFallback: true,
  };
}

// 1. Send 4-digit OTP for Login Step 1
export async function sendLoginOtp(email: string): Promise<SendOtpResponse> {
  const cleanEmail = email.trim();
  if (isAdminEmail(cleanEmail)) {
    return { success: true, isPreview: false };
  }

  if (isTestExperienceEmail(cleanEmail)) {
    return {
      success: true,
      isPreview: true,
      message: 'Tài khoản trải nghiệm (test): nhập mã 1234. Dữ liệu tự động xóa trong ngày.',
    };
  }

  try {
    const raw = await fetchGasGet({
      action: 'sendOtp',
      email: cleanEmail,
    });
    if (isRecord(raw)) {
      const okFlag = getBool(raw, ['success', 'ok', 'sent']);
      const unregisteredFlag = getBool(raw, ['unregistered', 'notRegistered', 'chuaDangKy']);
      const statusStr = getStr(raw, ['status']).toLowerCase();
      const message = getStr(raw, ['message', 'msg', 'error']);
      const formUrl = getStr(raw, ['formUrl', 'googleForm', 'registerUrl', 'linkDangKy']);

      if (unregisteredFlag === true || okFlag === false || statusStr === 'error' || statusStr === 'fail') {
        return {
          success: false,
          unregistered: unregisteredFlag ?? true,
          message: message || 'Email chưa được đăng ký trong hệ thống.',
          formUrl: formUrl && isSafeHttpUrl(formUrl) ? formUrl : REGISTER_FORM_URL,
        };
      }
      return {
        success: true,
        isPreview: false,
        message: message || undefined,
      };
    }
    return { success: true, isPreview: false };
  } catch {
    return {
      success: true,
      isPreview: true,
      message: 'Đang chạy ở Chế độ Preview: sử dụng mã OTP 1234 để kiểm thử.',
    };
  }
}

// 2. Verify 4-digit OTP (including permanent Admin 8008)
export async function verifyLoginOtp(email: string, otp: string): Promise<VerifyOtpResponse> {
  const cleanEmail = email.trim();
  const lower = cleanEmail.toLowerCase();
  const cleanOtp = otp.trim();

  // Official Admin account check with permanent code 8008 (100% live company data)
  if (isAdminEmail(lower)) {
    if (cleanOtp === ADMIN_OTP_CODE) {
      const adminProfile = FALLBACK_STAFF_MAP[lower] || {
        email: cleanEmail,
        registered: true,
        hoTen: 'Quản Trị Viên Hệ Thống',
        khoi: 'Ban Hệ Thống',
        phongBan: 'Quản Trị Toàn Hệ Thống',
        donVi: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
        isApprover: true,
        isAdmin: true,
        roleLabel: 'Quản Trị Viên Hệ Thống — Admin Toàn Hệ Thống',
      };
      return {
        success: true,
        staff: {
          ...adminProfile,
          isFallback: false,
          isTestAccount: false,
        },
        isPreview: false,
      };
    }
    return {
      success: false,
      message: 'Mã xác thực Admin không chính xác. Vui lòng thử lại.',
    };
  }

  // Test experience accounts: isolated daily-expiring sandbox (OTP 1234)
  if (isTestExperienceEmail(lower)) {
    if (cleanOtp === PREVIEW_OTP_CODE) {
      const testStaff = buildGenericFallbackStaff(cleanEmail);
      return {
        success: true,
        isPreview: true,
        staff: {
          ...testStaff,
          isFallback: true,
          isTestAccount: true,
          sessionDate: getTodayDateKey(),
        },
      };
    }
    return {
      success: false,
      isPreview: true,
      message: 'Tài khoản trải nghiệm (test): vui lòng nhập mã 1234.',
    };
  }

  try {
    const raw = await fetchGasGet({
      action: 'verifyOtp',
      email: cleanEmail,
      otp: cleanOtp,
    });

    if (isRecord(raw)) {
      const okFlag = getBool(raw, ['success', 'ok', 'verified', 'valid']);
      const statusStr = getStr(raw, ['status']).toLowerCase();
      const message = getStr(raw, ['message', 'msg', 'error']);

      if (okFlag === false || statusStr === 'error' || statusStr === 'fail') {
        return {
          success: false,
          message: message || 'Mã OTP không chính xác hoặc đã hết hạn.',
        };
      }

      const dataObj = isRecord(raw.data) ? raw.data : raw;
      const khoi = getStr(dataObj, ['khoi', 'Khoi', 'khoiQuanLy', 'division']);
      const phongBan = getStr(dataObj, ['phongBan', 'PhongBan', 'donVi', 'DonVi', 'department']);
      const hoTen = getStr(dataObj, ['hoTen', 'HoTen', 'ten', 'name', 'fullName']);
      const isApproverFlag =
        getBool(dataObj, ['isApprover', 'coQuyenDuyet', 'approver']) ??
        FALLBACK_BUTTONS.some((b) => b.email.toLowerCase() === lower);
      const isAdminFlag = getBool(dataObj, ['isAdmin', 'admin']) ?? isAdminEmail(lower);

      return {
        success: true,
        isPreview: false,
        staff: {
          email: cleanEmail,
          registered: true,
          hoTen: hoTen || undefined,
          khoi: khoi || undefined,
          phongBan: phongBan || undefined,
          donVi: [khoi, phongBan].filter(Boolean).join(' - ') || undefined,
          isApprover: isApproverFlag,
          isAdmin: isAdminFlag,
          isTestAccount: false,
          isFallback: false,
        },
      };
    }
  } catch {
    // Fallback Preview Mode accepts 1234 (marked as daily-expiring test session)
    if (cleanOtp === PREVIEW_OTP_CODE) {
      const fallbackStaff = buildGenericFallbackStaff(cleanEmail);
      return {
        success: true,
        isPreview: true,
        staff: {
          ...fallbackStaff,
          isTestAccount: true,
          sessionDate: getTodayDateKey(),
        },
      };
    }
    return {
      success: false,
      isPreview: true,
      message: 'Chế độ Preview: vui lòng nhập mã test 1234.',
    };
  }

  return {
    success: false,
    message: 'Không thể xác thực OTP lúc này.',
  };
}

// 3. Magic Link Verification & Quick Approval Loader
export async function fetchMagicLinkDossier(
  maHoSo: string,
  email: string,
  token: string,
): Promise<MagicLinkDossier> {
  const cleanCode = maHoSo.trim();
  const cleanEmail = email.trim();
  const cleanToken = token.trim();

  try {
    const raw = await fetchGasGet({
      action: 'magicLink',
      maHoSo: cleanCode,
      email: cleanEmail,
      token: cleanToken,
    });

    const unwrapped = unwrapPayload(raw);
    const record = isRecord(unwrapped) ? unwrapped : isRecord(raw) ? raw : {};

    const coTheDuyetNgay =
      getBool(record, ['coTheDuyetNgay', 'canApprove', 'choPhepDuyet']) ??
      (isRecord(raw) ? getBool(raw, ['coTheDuyetNgay', 'canApprove']) : undefined) ??
      false;

    const khoi = getStr(record, ['khoi', 'Khoi']);
    const donVi = getStr(record, ['donVi', 'DonVi', 'phongBan', 'PhongBan']);
    const maDonVi = getStr(record, ['maDonVi', 'MaDonVi', 'maTrai', 'maBoPhan', 'unitCode']);
    const donViNguon =
      [khoi, donVi].filter(Boolean).join(' - ') ||
      getStr(record, ['donViNguon', 'donVi']) ||
      'Nội bộ Thái Việt';

    const rawTimeline =
      record.lichSu ??
      record.LichSu ??
      record.timeline ??
      record.Timeline ??
      record.steps ??
      record.loTrinh;
    const lichSu = parseStepsField(rawTimeline);
    const rawCc = record.ccList ?? record.cc ?? record.ccKeywords ?? record.nguoiNhanCC;
    const rawStatusText = getStr(record, ['trangThai', 'TrangThai', 'status']) || 'Đang trình ký';
    const statusMessage = getStr(record, ['thongBao', 'statusMessage', 'message', 'msg']);
    const linkFile = getStr(record, ['linkFile', 'LinkFile', 'fileLink', 'link']) || undefined;
    const rawAttachments = record.attachments ?? record.Attachments ?? record.files ?? record.chungTu;
    const attachments = parseAttachmentsField(rawAttachments, linkFile);

    return {
      maHoSo: getStr(record, ['maHoSo', 'MaHoSo', 'code']) || cleanCode,
      email: cleanEmail,
      token: cleanToken,
      khoi: khoi || undefined,
      donVi: donVi || undefined,
      maDonVi: maDonVi || undefined,
      donViNguon,
      nguoiGui:
        getStr(record, ['nguoiTrinhTen', 'nguoiGui', 'NguoiGui', 'hoTenNguoiGui']) || undefined,
      emailGui: getStr(record, ['nguoiTrinhEmail', 'emailGui', 'EmailGui']) || undefined,
      ngayGui: getStr(record, ['thoiGianTao', 'ngayGui', 'NgayGui', 'ngayTao']) || undefined,
      tieuDe: getStr(record, ['tieuDe', 'TieuDe', 'title']) || `Hồ sơ ${cleanCode}`,
      noiDung: getStr(record, ['noiDung', 'NoiDung', 'content', 'description']),
      linkFile,
      attachments,
      ccList: parseCcField(rawCc),
      lichSu,
      coTheDuyetNgay,
      statusMessage: statusMessage || undefined,
      rawTrangThai: rawStatusText,
      trangThaiText: rawStatusText,
      overallStatus: normalizeStepStatus(rawStatusText),
      isFallback: false,
    };
  } catch {
    // Check today's test store (no fake sample dossiers)
    const store = readTestStore();
    const lowerEmail = cleanEmail.toLowerCase();
    const matched = store.find((d) => d.maHoSo.toLowerCase() === cleanCode.toLowerCase());

    if (!matched) {
      return {
        maHoSo: cleanCode,
        email: cleanEmail,
        token: cleanToken,
        donViNguon: 'Thái Việt Corporation',
        tieuDe: cleanCode,
        noiDung: '',
        attachments: [],
        ccList: [],
        lichSu: [],
        coTheDuyetNgay: false,
        trangThaiText: 'Chưa có dữ liệu hồ sơ',
        overallStatus: 'waiting',
        isFallback: true,
      };
    }

    const myPendingStep = matched.timeline.find(
      (s) => s.status === 'pending' && (s.email || '').toLowerCase() === lowerEmail,
    );
    const myAnyStep = matched.timeline.find(
      (s) => (s.email || '').toLowerCase() === lowerEmail,
    );

    const coTheDuyetNgay =
      matched.overallStatus === 'pending' &&
      (Boolean(myPendingStep) || (!myAnyStep && matched.timeline.some((s) => s.status === 'pending')));

    let statusMessage = '';
    if (!coTheDuyetNgay) {
      if (matched.overallStatus === 'approved') {
        statusMessage = 'Hồ sơ đã hoàn tất toàn bộ lộ trình phê duyệt.';
      } else if (matched.overallStatus === 'rejected') {
        statusMessage = 'Hồ sơ đã bị từ chối trong lộ trình xử lý.';
      } else if (myAnyStep?.status === 'approved') {
        statusMessage = 'Bạn đã phê duyệt hồ sơ này trước đó.';
      } else {
        statusMessage = 'Hồ sơ hiện chưa tới lượt hoặc đã qua bước xử lý của bạn.';
      }
    }

    return {
      maHoSo: matched.maHoSo,
      email: cleanEmail,
      token: cleanToken,
      khoi: matched.khoi,
      donVi: matched.donVi,
      maDonVi: matched.maDonVi,
      donViNguon: matched.donViNguon || 'Thái Việt Corporation',
      nguoiGui: matched.nguoiGui,
      emailGui: matched.emailGui,
      ngayGui: matched.ngayGui,
      tieuDe: matched.tieuDe,
      noiDung: matched.noiDung,
      linkFile: matched.linkFile,
      attachments:
        matched.attachments && matched.attachments.length > 0
          ? matched.attachments
          : parseAttachmentsField(undefined, matched.linkFile),
      ccList: matched.ccList || [],
      lichSu: matched.timeline,
      coTheDuyetNgay,
      statusMessage: statusMessage || undefined,
      rawTrangThai: matched.rawTrangThai,
      trangThaiText: matched.trangThaiText,
      overallStatus: matched.overallStatus,
      isFallback: true,
    };
  }
}

function mapApprovalButtonsList(items: AnyRecord[]): ApprovalKeyword[] {
  return items
    .map((item): ApprovalKeyword | null => {
      const keyword = getStr(item, ['keyword', 'Keyword', 'key', 'ma', 'role', 'capBac', 'code']);
      if (!keyword) return null;
      const hoTen = getStr(item, ['hoTen', 'HoTen', 'ten', 'name', 'fullName']) || keyword;
      const email = getStr(item, ['email', 'Email', 'mail']);
      const chucVu = getStr(item, ['chucVu', 'ChucVu', 'role', 'phongBan', 'title']);
      const levelRaw = item.level ?? item.Level ?? item.cap ?? item.capBac ?? item.thuTu ?? 99;
      const parsedLevel = Number(levelRaw);

      return {
        keyword,
        hoTen,
        email,
        level: Number.isFinite(parsedLevel) ? parsedLevel : 99,
        chucVu: chucVu || undefined,
      };
    })
    .filter((item): item is ApprovalKeyword => item !== null)
    .sort((a, b) => a.level - b.level || a.keyword.localeCompare(b.keyword));
}

export async function getApprovalButtons(): Promise<{
  buttons: ApprovalKeyword[];
  isFallback: boolean;
}> {
  try {
    const raw = await fetchGasGet({ action: 'getButtons' });
    const unwrapped = unwrapPayload(raw);
    const items = extractArray(unwrapped, ['buttons', 'approvers', 'keywords', 'list', 'items', 'data']);
    const mapped = mapApprovalButtonsList(items);

    if (mapped.length > 0) {
      return { buttons: mapped, isFallback: false };
    }
  } catch {
    // Fallback
  }

  return { buttons: FALLBACK_BUTTONS, isFallback: true };
}

export async function createDossier(
  payload: CreateDossierPayload,
  availableButtons: ApprovalKeyword[] = FALLBACK_BUTTONS,
  options?: { isTestAccount?: boolean },
): Promise<CreateDossierResponse> {
  const uploadedFiles = payload.files || [];
  const buttonMap = new Map(availableButtons.map((b) => [b.keyword, b]));

  const approversPayload =
    payload.approvers && payload.approvers.length > 0
      ? payload.approvers
      : payload.selectedKeywords.map((kw, idx) => {
          const info = buttonMap.get(kw);
          return {
            keyword: kw,
            role: kw,
            hoTen: info?.hoTen || kw,
            email: info?.email || '',
            chucVu: info?.chucVu,
            level: info?.level ?? idx + 1,
          };
        });

  // Official production accounts submit 100% directly to Google Apps Script (submitDoc)
  if (!options?.isTestAccount) {
    try {
      const hasFiles = uploadedFiles.length > 0;
      const raw = await fetchGasPost(
        {
          action: 'submitDoc',
          emailGui: payload.emailGui.trim(),
          selectedKeywords: payload.selectedKeywords,
          approvers: approversPayload,
          ccKeywords: payload.ccKeywords,
          tieuDe: payload.tieuDe.trim(),
          maDonVi: (payload.maDonVi || '').trim(),
          noiDung: payload.noiDung.trim(),
          linkFile: (payload.linkFile || '').trim(),
          files: uploadedFiles.map((f) => ({
            name: f.name,
            mimeType: f.mimeType,
            base64: f.base64,
          })),
        },
        hasFiles ? 45000 : 14000,
      );

      const unwrapped = unwrapPayload(raw);
      const record = isRecord(unwrapped) ? unwrapped : isRecord(raw) ? raw : {};
      const maHoSo =
        getStr(record, ['maHoSo', 'MaHoSo', 'ma_ho_so', 'code', 'id', 'documentId']) ||
        (isRecord(raw) ? getStr(raw, ['maHoSo', 'MaHoSo', 'code', 'id']) : '');

      const message =
        getStr(record, ['message', 'msg']) ||
        (isRecord(raw) ? getStr(raw, ['message', 'msg']) : '');

      if (maHoSo) {
        return {
          success: true,
          maHoSo,
          message: message || undefined,
          usedFallback: false,
        };
      }

      return {
        success: false,
        maHoSo: '',
        message: message || undefined,
        usedFallback: false,
      };
    } catch (err) {
      return {
        success: false,
        maHoSo: '',
        message: err instanceof Error ? err.message : undefined,
        usedFallback: false,
      };
    }
  }

  // Test experience accounts save into daily-expiring local store (auto-deleted each day)
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const rand = Math.floor(100 + Math.random() * 900);
  const generatedCode = `TVC-${datePart}-${rand}`;

  const approvers = [...approversPayload]
    .map((item) => ({
      kw: item.keyword || item.role,
      level: item.level,
      hoTen: item.hoTen,
      email: item.email,
    }))
    .sort((a, b) => a.level - b.level || a.kw.localeCompare(b.kw));

  const minLevel = approvers[0]?.level ?? 1;
  const firstApproverNames = approvers
    .filter((a) => a.level === minLevel)
    .map((a) => a.kw)
    .join(', ');

  const timeline: ApprovalStep[] = approvers.map((item) => {
    const isFirstStage = item.level === minLevel;
    return {
      capBac: item.kw,
      keyword: item.kw,
      level: item.level,
      hoTen: item.hoTen,
      email: item.email,
      trangThaiText: isFirstStage ? 'Đang giữ hồ sơ' : 'Chưa tới lượt',
      status: isFirstStage ? 'pending' : 'waiting',
    };
  });

  const ccDisplay = payload.ccKeywords.map((kw) => {
    const info = buttonMap.get(kw);
    return info ? `${kw} (${info.hoTen})` : kw;
  });

  const cleanLink = (payload.linkFile || '').trim();
  const cleanUnitCode = (payload.maDonVi || '').trim();
  const demoFileAttachments: DossierAttachment[] = uploadedFiles.map((f) => ({
    name: f.name,
    url: '',
  }));
  const linkAttachments = parseAttachmentsField(undefined, cleanLink);
  const combinedAttachments = [...demoFileAttachments, ...linkAttachments];

  const newDossier: SearchDossierResult = {
    maHoSo: generatedCode,
    tieuDe: payload.tieuDe.trim(),
    noiDung: payload.noiDung.trim(),
    linkFile: cleanLink || undefined,
    attachments: combinedAttachments,
    emailGui: payload.emailGui.trim(),
    nguoiGui: payload.nguoiGui || payload.emailGui.trim(),
    khoi: payload.khoi,
    donVi: payload.donVi,
    maDonVi: cleanUnitCode || undefined,
    donViNguon: payload.donViNguon || 'Nội bộ Thái Việt',
    ngayGui: formatNowVi(),
    trangThai: 'DANG_DUYET',
    rawTrangThai: 'DANG_DUYET',
    trangThaiText: firstApproverNames ? `Đang chờ ${firstApproverNames} duyệt` : 'Đang trình ký',
    overallStatus: 'pending',
    ccList: ccDisplay,
    logs: [],
    timeline,
  };

  const store = readTestStore();
  writeTestStore([newDossier, ...store]);

  return {
    success: true,
    maHoSo: generatedCode,
    message: 'Hồ sơ thử nghiệm đã được tạo (tự động xóa cuối ngày).',
    usedFallback: true,
  };
}

function mapPendingDossierRecord(item: AnyRecord, idx: number): PendingDossier {
  const maHoSo =
    getStr(item, ['maHoSo', 'MaHoSo', 'ma_ho_so', 'id', 'code']) || `HS-${idx + 1}`;
  const tieuDe =
    getStr(item, ['tieuDe', 'TieuDe', 'title', 'subject']) || 'Tờ trình không có tiêu đề';
  const noiDung = getStr(item, ['noiDung', 'NoiDung', 'content', 'description', 'chiTiet']);
  const linkFile = getStr(item, [
    'linkFile',
    'LinkFile',
    'fileLink',
    'link',
    'attachment',
    'taiLieu',
  ]);
  const rawAttachments = item.attachments ?? item.Attachments ?? item.files ?? item.chungTu;
  const attachments = parseAttachmentsField(rawAttachments, linkFile);
  const emailGui = getStr(item, [
    'nguoiTrinhEmail',
    'emailGui',
    'EmailGui',
    'nguoiGuiEmail',
    'senderEmail',
    'email',
  ]);
  const nguoiGui = getStr(item, [
    'nguoiTrinhTen',
    'nguoiGui',
    'NguoiGui',
    'tenNguoiGui',
    'hoTenNguoiGui',
    'senderName',
  ]);
  const khoi = getStr(item, ['khoi', 'Khoi', 'khoiNguon']);
  const phongBan = getStr(item, [
    'phongBan',
    'PhongBan',
    'donVi',
    'DonVi',
    'donViNguon',
    'department',
  ]);
  const maDonVi = getStr(item, ['maDonVi', 'MaDonVi', 'maTrai', 'maBoPhan', 'unitCode']);
  const donViNguon =
    [khoi, phongBan].filter(Boolean).join(' - ') ||
    getStr(item, ['donViNguon', 'donVi', 'DonVi', 'phongBan']) ||
    'Nội bộ Thái Việt';
  const ngayGui = getStr(item, [
    'thoiGianTao',
    'ngayGui',
    'NgayGui',
    'ngayTao',
    'createdAt',
    'timestamp',
    'thoiGian',
  ]);
  const capHienTai = getStr(item, ['capHienTai', 'CapHienTai', 'currentStep', 'keyword']);
  const rawTrangThai = getStr(item, ['trangThai', 'TrangThai', 'status']);

  const rawHistory =
    item.lichSu ??
    item.LichSu ??
    item.history ??
    item.steps ??
    item.capTruoc ??
    item.timeline ??
    item.logs ??
    item.approvalHistory;

  const rawCc = item.ccList ?? item.cc ?? item.ccKeywords ?? item.nguoiNhanCC;
  const lichSu = parseStepsField(rawHistory);

  return {
    maHoSo,
    tieuDe,
    noiDung,
    linkFile: linkFile || undefined,
    attachments,
    emailGui,
    nguoiGui: nguoiGui || undefined,
    khoi: khoi || undefined,
    phongBan: phongBan || undefined,
    donVi: phongBan || undefined,
    maDonVi: maDonVi || undefined,
    donViNguon,
    ngayGui: ngayGui || undefined,
    capHienTai: capHienTai || undefined,
    rawTrangThai: rawTrangThai || undefined,
    overallStatus: rawTrangThai ? normalizeStepStatus(rawTrangThai) : undefined,
    ccList: parseCcField(rawCc),
    lichSu,
  };
}

export async function getPendingDossiers(
  email: string,
  options?: { isTestAccount?: boolean },
): Promise<{ dossiers: PendingDossier[]; isFallback: boolean }> {
  const cleanEmail = email.trim();
  const lowerEmail = cleanEmail.toLowerCase();

  if (options?.isTestAccount) {
    const store = readTestStore();
    const isAdmin = isAdminEmail(lowerEmail);
    const filtered = store
      .filter((d) => {
        if (d.overallStatus === 'rejected') return false;
        if (isAdmin) {
          return d.timeline.some((s) => s.status === 'pending');
        }
        return d.timeline.some(
          (s) => s.status === 'pending' && (s.email || '').toLowerCase() === lowerEmail,
        );
      })
      .map((d): PendingDossier => {
        const myStep = isAdmin
          ? d.timeline.find((s) => s.status === 'pending')
          : d.timeline.find(
              (s) => s.status === 'pending' && (s.email || '').toLowerCase() === lowerEmail,
            );
        const currentLevel = myStep?.level ?? 1;
        const relevantProgress = d.timeline.filter((s) => s.level <= currentLevel);

        return {
          maHoSo: d.maHoSo,
          tieuDe: d.tieuDe,
          noiDung: d.noiDung,
          linkFile: d.linkFile,
          attachments:
            d.attachments && d.attachments.length > 0
              ? d.attachments
              : parseAttachmentsField(undefined, d.linkFile),
          emailGui: d.emailGui || '',
          nguoiGui: d.nguoiGui,
          khoi: d.khoi,
          donVi: d.donVi,
          maDonVi: d.maDonVi,
          donViNguon: d.donViNguon || 'Nội bộ Thái Việt',
          ngayGui: d.ngayGui,
          capHienTai: myStep?.capBac,
          rawTrangThai: d.rawTrangThai,
          overallStatus: d.overallStatus,
          ccList: d.ccList || [],
          lichSu: relevantProgress,
        };
      });

    return { dossiers: filtered, isFallback: true };
  }

  try {
    const raw = await fetchGasGet({
      action: 'getPending',
      email: cleanEmail,
    });
    const unwrapped = unwrapPayload(raw);
    const items = extractArray(unwrapped, ['pendingDocs', 'pending', 'hoSo', 'dossiers', 'list', 'items', 'data']);

    return { dossiers: items.map(mapPendingDossierRecord), isFallback: false };
  } catch {
    // Official login shows empty data when no live records or unreachable (no fake mock dossiers)
    return { dossiers: [], isFallback: false };
  }
}

export async function approveDossier(
  payload: ApproveDossierPayload,
  options?: { isTestAccount?: boolean },
): Promise<{ message?: string; usedFallback?: boolean }> {
  if (!options?.isTestAccount) {
    const bodyPayload: Record<string, unknown> = {
      action: 'approve',
      maHoSo: payload.maHoSo,
      emailNguoiDuyet: payload.emailNguoiDuyet.trim(),
      ketQua: payload.ketQua,
      ghiChu: payload.ghiChu.trim(),
    };
    if (payload.token) {
      bodyPayload.token = payload.token;
    }

    const raw = await fetchGasPost(bodyPayload);

    const unwrapped = unwrapPayload(raw);
    const record = isRecord(unwrapped) ? unwrapped : isRecord(raw) ? raw : {};
    const message = getStr(record, ['message', 'msg']);
    return { message: message || undefined, usedFallback: false };
  }

  const store = readTestStore();
  const nowStr = formatNowVi();
  const lowerApprover = payload.emailNguoiDuyet.trim().toLowerCase();

  const updated = store.map((dossier) => {
    if (dossier.maHoSo !== payload.maHoSo) return dossier;

    let targetIdx = dossier.timeline.findIndex(
      (s) => s.status === 'pending' && (s.email || '').toLowerCase() === lowerApprover,
    );
    if (targetIdx === -1) {
      targetIdx = dossier.timeline.findIndex((s) => s.status === 'pending');
    }
    if (targetIdx === -1) return dossier;

    const targetLevel = dossier.timeline[targetIdx].level;
    const isApprove = payload.ketQua === 'Duyệt';

    let nextTimeline = dossier.timeline.map((step, i) => {
      if (i === targetIdx) {
        return {
          ...step,
          status: (isApprove ? 'approved' : 'rejected') as StepStatus,
          trangThaiText: isApprove ? 'Đã duyệt' : 'Từ chối',
          thoiGian: nowStr,
          ghiChu: payload.ghiChu.trim() || undefined,
        };
      }
      return step;
    });

    if (isApprove) {
      const sameLevelSteps = nextTimeline.filter((s) => s.level === targetLevel);
      const allSameLevelApproved = sameLevelSteps.every((s) => s.status === 'approved');

      if (allSameLevelApproved) {
        const higherLevels = nextTimeline
          .filter((s) => s.level > targetLevel && s.status === 'waiting')
          .map((s) => s.level);
        if (higherLevels.length > 0) {
          const nextMinLevel = Math.min(...higherLevels);
          nextTimeline = nextTimeline.map((s) =>
            s.level === nextMinLevel && s.status === 'waiting'
              ? { ...s, status: 'pending' as StepStatus, trangThaiText: 'Đang giữ hồ sơ' }
              : s,
          );
        }
      }
    }

    const nextPending = nextTimeline.filter((s) => s.status === 'pending');
    const allApproved = nextTimeline.every((s) => s.status === 'approved');
    const nextTrangThai = !isApprove ? 'TU_CHOI' : allApproved ? 'HOAN_TAT' : 'DANG_DUYET';
    const nextLogs = nextTimeline.filter(
      (s) => s.status === 'approved' || s.status === 'rejected',
    );

    return {
      ...dossier,
      timeline: nextTimeline,
      logs: nextLogs,
      trangThai: nextTrangThai,
      rawTrangThai: nextTrangThai,
      overallStatus: !isApprove
        ? ('rejected' as StepStatus)
        : allApproved
          ? ('approved' as StepStatus)
          : ('pending' as StepStatus),
      trangThaiText: !isApprove
        ? `Đã từ chối tại ${dossier.timeline[targetIdx].capBac}`
        : allApproved
          ? 'Hoàn tất phê duyệt'
          : `Đang chờ ${nextPending.map((p) => p.capBac).join(', ')} duyệt`,
    };
  });

  writeTestStore(updated);

  return {
    message:
      payload.ketQua === 'Duyệt'
        ? `Đã phê duyệt hồ sơ ${payload.maHoSo} thành công.`
        : `Đã từ chối hồ sơ ${payload.maHoSo}.`,
    usedFallback: true,
  };
}

export async function searchDossiers(
  query: string,
  userEmail: string = '',
  options?: { isTestAccount?: boolean },
): Promise<{ results: SearchDossierResult[]; isFallback: boolean }> {
  const clean = query.trim();

  if (options?.isTestAccount) {
    const store = readTestStore();
    const q = clean.toLowerCase();
    const filtered = store.filter(
      (d) =>
        d.maHoSo.toLowerCase().includes(q) ||
        d.tieuDe.toLowerCase().includes(q) ||
        (d.donViNguon || '').toLowerCase().includes(q),
    );
    return { results: filtered, isFallback: true };
  }

  try {
    const raw = await fetchGasGet({
      action: 'search',
      maHoSo: clean,
      email: userEmail.trim(),
    });
    const unwrapped = unwrapPayload(raw);

    let records: AnyRecord[] = [];
    if (Array.isArray(unwrapped)) {
      records = unwrapped.filter(isRecord);
    } else if (isRecord(unwrapped)) {
      const arr = extractArray(unwrapped, ['results', 'hoSo', 'dossiers', 'list', 'items', 'data']);
      if (arr.length > 0) {
        records = arr;
      } else if (getStr(unwrapped, ['maHoSo', 'MaHoSo', 'tieuDe', 'TieuDe'])) {
        records = [unwrapped];
      }
    }

    const mapped = records.map((item, idx): SearchDossierResult => {
      const maHoSo =
        getStr(item, ['maHoSo', 'MaHoSo', 'ma_ho_so', 'id', 'code']) || `HS-${idx + 1}`;
      const tieuDe = getStr(item, ['tieuDe', 'TieuDe', 'title', 'subject']) || 'Tờ trình trình ký';
      const noiDung = getStr(item, ['noiDung', 'NoiDung', 'content', 'description']);
      const linkFile = getStr(item, ['linkFile', 'LinkFile', 'fileLink', 'link', 'attachment']);
      const rawAttachments = item.attachments ?? item.Attachments ?? item.files ?? item.chungTu;
      const attachments = parseAttachmentsField(rawAttachments, linkFile);
      const emailGui = getStr(item, ['nguoiTrinhEmail', 'emailGui', 'EmailGui', 'senderEmail']);
      const nguoiGui = getStr(item, ['nguoiTrinhTen', 'nguoiGui', 'NguoiGui', 'tenNguoiGui', 'hoTen']);
      const khoi = getStr(item, ['khoi', 'Khoi']);
      const phongBan = getStr(item, ['phongBan', 'PhongBan', 'donVi', 'DonVi', 'donViNguon']);
      const maDonVi = getStr(item, ['maDonVi', 'MaDonVi', 'maTrai', 'maBoPhan', 'unitCode']);
      const donViNguon = [khoi, phongBan].filter(Boolean).join(' - ') || undefined;
      const ngayGui = getStr(item, [
        'thoiGianTao',
        'ngayGui',
        'NgayGui',
        'ngayTao',
        'createdAt',
        'timestamp',
      ]);

      const rawTimeline =
        item.timeline ??
        item.Timeline ??
        item.steps ??
        item.loTrinh ??
        item.LoTrinh ??
        item.lichSu ??
        item.LichSu ??
        item.capDuyet;

      const timeline = parseStepsField(rawTimeline);
      const rawCc = item.ccList ?? item.cc ?? item.ccKeywords ?? item.nguoiNhanCC;

      const rawStatus =
        getStr(item, ['trangThai', 'TrangThai', 'status', 'ketQua', 'KetQua']) ||
        (timeline.some((s) => s.status === 'rejected')
          ? 'Từ chối'
          : timeline.length > 0 && timeline.every((s) => s.status === 'approved')
            ? 'HOAN_TAT'
            : 'Đang trình ký');

      return {
        maHoSo,
        tieuDe,
        noiDung,
        linkFile: linkFile || undefined,
        attachments,
        emailGui: emailGui || undefined,
        nguoiGui: nguoiGui || undefined,
        khoi: khoi || undefined,
        donVi: phongBan || undefined,
        maDonVi: maDonVi || undefined,
        donViNguon,
        ngayGui: ngayGui || undefined,
        rawTrangThai: rawStatus,
        trangThaiText: rawStatus === 'HOAN_TAT' ? 'Hoàn tất phê duyệt' : rawStatus,
        overallStatus: normalizeStepStatus(rawStatus),
        ccList: parseCcField(rawCc),
        timeline,
      };
    });

    return { results: mapped, isFallback: false };
  } catch {
    return { results: [], isFallback: false };
  }
}

function mapSearchDossierRecord(item: AnyRecord, idx: number): SearchDossierResult {
  const maHoSo =
    getStr(item, ['maHoSo', 'MaHoSo', 'ma_ho_so', 'id', 'code']) || `HS-${idx + 1}`;
  const tieuDe = getStr(item, ['tieuDe', 'TieuDe', 'title', 'subject']) || 'Tờ trình trình ký';
  const noiDung = getStr(item, ['noiDung', 'NoiDung', 'content', 'description']);
  const linkFile = getStr(item, ['linkFile', 'LinkFile', 'fileLink', 'link', 'attachment']);
  const rawAttachments = item.attachments ?? item.Attachments ?? item.files ?? item.chungTu;
  const attachments = parseAttachmentsField(rawAttachments, linkFile);
  const emailGui = getStr(item, ['nguoiTrinhEmail', 'emailGui', 'EmailGui', 'senderEmail']);
  const nguoiGui = getStr(item, ['nguoiTrinhTen', 'nguoiGui', 'NguoiGui', 'tenNguoiGui', 'hoTen']);
  const khoi = getStr(item, ['khoi', 'Khoi']);
  const phongBan = getStr(item, ['phongBan', 'PhongBan', 'donVi', 'DonVi', 'donViNguon']);
  const maDonVi = getStr(item, ['maDonVi', 'MaDonVi', 'maTrai', 'maBoPhan', 'unitCode']);
  const donViNguon =
    [khoi, phongBan].filter(Boolean).join(' - ') ||
    getStr(item, ['donViNguon']) ||
    undefined;
  const ngayGui = getStr(item, [
    'thoiGianTao',
    'ngayGui',
    'NgayGui',
    'ngayTao',
    'createdAt',
    'timestamp',
  ]);

  const rawLogs = item.logs ?? item.Logs;
  const parsedLogs = Array.isArray(rawLogs) ? parseStepsField(rawLogs) : undefined;

  const rawTimeline =
    item.timeline ??
    item.Timeline ??
    item.approvers ??
    item.steps ??
    item.loTrinh ??
    item.LoTrinh ??
    item.lichSu ??
    item.LichSu ??
    item.capDuyet ??
    rawLogs;

  const timeline = parseStepsField(rawTimeline);
  const effectiveLogs =
    parsedLogs !== undefined
      ? parsedLogs
      : timeline.filter((s) => s.status === 'approved' || s.status === 'rejected');

  const rawCc = item.ccList ?? item.cc ?? item.ccKeywords ?? item.nguoiNhanCC;

  const explicitTrangThai = getStr(item, ['trangThai', 'TrangThai', 'status', 'ketQua', 'KetQua']);
  const rawStatus =
    explicitTrangThai ||
    (timeline.some((s) => s.status === 'rejected')
      ? 'TU_CHOI'
      : timeline.length > 0 && timeline.every((s) => s.status === 'approved')
        ? 'HOAN_TAT'
        : 'DANG_DUYET');

  return {
    maHoSo,
    tieuDe,
    noiDung,
    linkFile: linkFile || undefined,
    attachments,
    emailGui: emailGui || undefined,
    nguoiGui: nguoiGui || undefined,
    khoi: khoi || undefined,
    donVi: phongBan || undefined,
    maDonVi: maDonVi || undefined,
    donViNguon,
    ngayGui: ngayGui || undefined,
    trangThai: explicitTrangThai || rawStatus,
    rawTrangThai: rawStatus,
    trangThaiText: rawStatus === 'HOAN_TAT' ? 'Hoàn tất phê duyệt' : rawStatus,
    overallStatus: normalizeStepStatus(rawStatus),
    ccList: parseCcField(rawCc),
    logs: effectiveLogs,
    timeline,
  };
}

function mapApprovedHistoryRecord(item: AnyRecord, idx: number): ApprovedHistoryItem {
  const maHoSo =
    getStr(item, ['maHoSo', 'MaHoSo', 'ma_ho_so', 'id', 'code']) || `HS-${idx + 1}`;
  const tieuDe = getStr(item, ['tieuDe', 'TieuDe', 'title', 'subject']) || 'Tờ trình trình ký';
  const noiDung = getStr(item, ['noiDung', 'NoiDung', 'content', 'description']);
  const linkFile = getStr(item, ['linkFile', 'LinkFile', 'fileLink', 'link', 'attachment']);
  const rawAttachments = item.attachments ?? item.Attachments ?? item.files ?? item.chungTu;
  const attachments = parseAttachmentsField(rawAttachments, linkFile);
  const nguoiTrinhEmail = getStr(item, [
    'nguoiTrinhEmail',
    'emailGui',
    'EmailGui',
    'senderEmail',
  ]);
  const nguoiTrinhTen = getStr(item, [
    'nguoiTrinhTen',
    'nguoiGui',
    'NguoiGui',
    'tenNguoiGui',
    'hoTen',
  ]);
  const khoi = getStr(item, ['khoi', 'Khoi']);
  const phongBan = getStr(item, ['phongBan', 'PhongBan', 'donVi', 'DonVi', 'donViNguon']);
  const maDonVi = getStr(item, ['maDonVi', 'MaDonVi', 'maTrai', 'maBoPhan', 'unitCode']);
  const donViNguon =
    [khoi, phongBan].filter(Boolean).join(' - ') ||
    getStr(item, ['donViNguon']) ||
    undefined;
  const ngayGui = getStr(item, [
    'thoiGianTao',
    'ngayGui',
    'NgayGui',
    'ngayTao',
    'createdAt',
  ]);

  const rawDecision = getStr(item, [
    'myDecision',
    'decision',
    'ketQua',
    'myStatus',
    'status',
  ]).toUpperCase();
  const isRejectedDecision =
    rawDecision.includes('REJECT') ||
    rawDecision.includes('TU_CHOI') ||
    rawDecision.includes('TU CHOI') ||
    rawDecision.includes('KHONG');

  const myDecisionTime = getStr(item, [
    'myDecisionTime',
    'approvedAt',
    'decisionTime',
    'thoiGian',
    'updatedAt',
  ]);
  const myNote = getStr(item, ['myNote', 'note', 'ghiChu', 'comment', 'lyDo']);
  const trangThaiRaw =
    getStr(item, ['trangThai', 'TrangThai', 'overallStatus', 'docStatus']) || 'DANG_DUYET';

  const rawLogs = item.logs ?? item.Logs;
  const rawTimeline =
    item.timeline ??
    item.Timeline ??
    item.approvers ??
    item.steps ??
    item.lichSu ??
    item.LichSu ??
    rawLogs;
  const timeline = parseStepsField(rawTimeline);
  const logs = Array.isArray(rawLogs) ? parseStepsField(rawLogs) : undefined;
  const rawCc = item.ccList ?? item.cc ?? item.ccKeywords ?? item.nguoiNhanCC;

  return {
    maHoSo,
    tieuDe,
    noiDung: noiDung || undefined,
    nguoiTrinhTen: nguoiTrinhTen || undefined,
    nguoiTrinhEmail: nguoiTrinhEmail || undefined,
    khoi: khoi || undefined,
    donVi: phongBan || undefined,
    donViNguon,
    maDonVi: maDonVi || undefined,
    ngayGui: ngayGui || undefined,
    myDecision: isRejectedDecision ? 'REJECTED' : 'APPROVED',
    myDecisionTime: myDecisionTime || undefined,
    myNote: myNote || undefined,
    trangThai: trangThaiRaw,
    rawTrangThai: trangThaiRaw,
    linkFile: linkFile || undefined,
    attachments,
    ccList: parseCcField(rawCc),
    logs,
    timeline: timeline.length > 0 ? timeline : undefined,
  };
}

export async function getSentDossiers(
  userEmail: string,
  options?: { isTestAccount?: boolean },
): Promise<{ dossiers: SearchDossierResult[]; isFallback: boolean }> {
  const cleanEmail = userEmail.trim();
  const lowerEmail = cleanEmail.toLowerCase();

  if (!cleanEmail) {
    return { dossiers: [], isFallback: Boolean(options?.isTestAccount) };
  }

  if (options?.isTestAccount) {
    const store = readTestStore();
    const mine = store
      .filter((d) => (d.emailGui || '').trim().toLowerCase() === lowerEmail)
      .map((d) => ({
        ...d,
        trangThai: d.trangThai || d.rawTrangThai || 'DANG_DUYET',
        logs:
          d.logs ||
          d.timeline.filter((s) => s.status === 'approved' || s.status === 'rejected'),
      }));
    return { dossiers: mine, isFallback: true };
  }

  for (const action of ['getSent', 'getMySent']) {
    try {
      const raw = await fetchGasGet({
        action,
        email: cleanEmail,
      });
      const unwrapped = unwrapPayload(raw);
      const arr = Array.isArray(unwrapped)
        ? unwrapped.filter(isRecord)
        : extractArray(unwrapped, ['myDocs', 'sent', 'results', 'hoSo', 'dossiers', 'list', 'items', 'data']);
      if (arr.length > 0 || Array.isArray(unwrapped)) {
        return {
          dossiers: arr.map(mapSearchDossierRecord),
          isFallback: false,
        };
      }
    } catch {
      // try next action
    }
  }

  return { dossiers: [], isFallback: false };
}

export async function getInitialData(
  userEmail: string,
  options?: { isTestAccount?: boolean; fallbackIsApprover?: boolean },
): Promise<InitialDataResponse> {
  const cleanEmail = userEmail.trim();
  const lowerEmail = cleanEmail.toLowerCase();

  if (options?.isTestAccount) {
    const store = readTestStore();
    const isAdmin = isAdminEmail(lowerEmail);
    const pendingRes = await getPendingDossiers(cleanEmail, { isTestAccount: true });
    const myDocsRes = await getSentDossiers(cleanEmail, { isTestAccount: true });

    const approvedHistory: ApprovedHistoryItem[] = [];
    for (const d of store) {
      const mySteps = isAdmin
        ? d.timeline.filter((s) => s.status === 'approved' || s.status === 'rejected')
        : d.timeline.filter(
            (s) =>
              (s.email || '').trim().toLowerCase() === lowerEmail &&
              (s.status === 'approved' || s.status === 'rejected'),
          );
      if (mySteps.length === 0) continue;
      const actedStep = mySteps[mySteps.length - 1];
      const normalizedOverall = d.timeline.some((s) => s.status === 'rejected')
        ? 'TU_CHOI'
        : d.timeline.length > 0 && d.timeline.every((s) => s.status === 'approved')
          ? 'HOAN_TAT'
          : 'DANG_DUYET';

      approvedHistory.push({
        maHoSo: d.maHoSo,
        tieuDe: d.tieuDe,
        noiDung: d.noiDung,
        nguoiTrinhTen: d.nguoiGui,
        nguoiTrinhEmail: d.emailGui,
        khoi: d.khoi,
        donVi: d.donVi,
        donViNguon: d.donViNguon,
        maDonVi: d.maDonVi,
        ngayGui: d.ngayGui,
        myDecision: actedStep.status === 'rejected' ? 'REJECTED' : 'APPROVED',
        myDecisionTime: actedStep.thoiGian,
        myNote: actedStep.ghiChu,
        trangThai: normalizedOverall,
        rawTrangThai: normalizedOverall,
        linkFile: d.linkFile,
        attachments: d.attachments,
        ccList: d.ccList,
        logs: d.logs || d.timeline.filter((s) => s.status === 'approved' || s.status === 'rejected'),
        timeline: d.timeline,
      });
    }

    const isApp =
      Boolean(options?.fallbackIsApprover) ||
      isAdmin ||
      FALLBACK_BUTTONS.some((b) => b.email.toLowerCase() === lowerEmail);

    return {
      buttons: FALLBACK_BUTTONS,
      isApprover: isApp,
      hasExplicitIsApprover: true,
      pendingDocs: pendingRes.dossiers,
      myDocs: myDocsRes.dossiers,
      approvedHistory,
      isFallback: true,
    };
  }

  try {
    const raw = await fetchGasGet({
      action: 'getInitialData',
      email: cleanEmail,
      _t: String(Date.now()),
    });
    const unwrapped = unwrapPayload(raw);
    const record = isRecord(unwrapped) ? unwrapped : isRecord(raw) ? raw : {};

    const rawButtons = extractArray(record, [
      'buttons',
      'approvers',
      'keywords',
      'danhSachCapDuyet',
      'capDuyet',
    ]);
    let buttons = mapApprovalButtonsList(rawButtons);
    if (buttons.length === 0) {
      const btnRes = await getApprovalButtons();
      buttons = btnRes.buttons;
    }

    const explicitApprover = getBool(record, ['isApprover', 'coQuyenDuyet', 'approver']);
    const derivedApprover =
      explicitApprover ??
      (isAdminEmail(lowerEmail) ||
        Boolean(options?.fallbackIsApprover) ||
        buttons.some((b) => b.email && b.email.trim().toLowerCase() === lowerEmail));

    const rawPending = extractArray(record, [
      'pendingForMe',
      'pendingDocs',
      'pending',
      'hoSoChoDuyet',
      'dossiers',
    ]);
    const rawMyDocs = extractArray(record, [
      'myDocs',
      'sentDocs',
      'sent',
      'hoSoDaGui',
    ]);
    const rawHistory = extractArray(record, [
      'approvedHistory',
      'history',
      'lichSuDaDuyet',
      'lichSuPheDuyet',
    ]);

    return {
      buttons,
      isApprover: derivedApprover,
      hasExplicitIsApprover: explicitApprover !== undefined,
      pendingDocs: rawPending.map(mapPendingDossierRecord),
      myDocs: rawMyDocs.map(mapSearchDossierRecord),
      approvedHistory: rawHistory.map(mapApprovedHistoryRecord),
      isFallback: false,
    };
  } catch {
    const [btnRes, pendingRes, sentRes] = await Promise.all([
      getApprovalButtons(),
      getPendingDossiers(cleanEmail, { isTestAccount: false }),
      getSentDossiers(cleanEmail, { isTestAccount: false }),
    ]);

    const derivedApprover =
      isAdminEmail(lowerEmail) ||
      Boolean(options?.fallbackIsApprover) ||
      btnRes.buttons.some((b) => b.email && b.email.trim().toLowerCase() === lowerEmail);

    return {
      buttons: btnRes.buttons,
      isApprover: derivedApprover,
      hasExplicitIsApprover: false,
      pendingDocs: pendingRes.dossiers,
      myDocs: sentRes.dossiers,
      approvedHistory: [],
      isFallback: btnRes.isFallback,
    };
  }
}
