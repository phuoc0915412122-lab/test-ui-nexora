/**
 * UNIFIED SEARCH ENGINE: THEO MÔN × THEO TÊN × THEO ĐỊA ĐIỂM
 * Chuẩn hóa đầy đủ 350 tổ hợp tuyển sinh (345 chuẩn Bộ GD&ĐT + 5 mã bài thi riêng CA1–CA4 & Q00) và 300 trường đại học Việt Nam.
 * Hỗ trợ tìm kiếm tiếng Việt không dấu (fuzzy/accent-insensitive), lọc đa tiêu chí tức thì (< 2ms).
 */

import { VERIFIED_COMBINATIONS_219, VerifiedCombination } from '../data/verifiedAdmissionDatabase';
import { AUDITED_INSTITUTIONS_300, INSTITUTION_CODE_ALIASES } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { getSearchAliasesForCode } from '../data/universityAcronyms';
import { normalizeProgramKey } from '../utils/schoolProgramStats';

// =========================================================================
// 1. VIETNAMESE ACCENT & SUBJECT NORMALIZATION HELPERS
// =========================================================================
export function removeVietnameseTones(str: string): string {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[-–—/,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

/**
 * Chuẩn hóa các biến thể chính tả môn học tiếng Việt:
 * - i/y: vat li <-> vat ly, dia li <-> dia ly, triet li <-> triet ly, ki thuat <-> ky thuat
 * - Viết tắt môn GDPT mới: gdkt&pl, gdkt va pl, giao duc kinh te va phap luat -> gdktpl
 * - Dấu phân cách & ký tự đặc biệt
 */
export function normalizeSubjectSpelling(str: string): string {
  if (!str) return '';
  let s = removeVietnameseTones(str);
  // Thay thế ký tự đặc biệt & dấu phân cách
  s = s.replace(/[&,+/-]/g, ' ');
  // Chuẩn hóa i / y phổ biến trong tên môn học
  s = s
    .replace(/\bvat\s+li\b/g, 'vat ly')
    .replace(/\bdia\s+li\b/g, 'dia ly')
    .replace(/\bki\s+thuat\b/g, 'ky thuat')
    .replace(/\btriet\s+li\b/g, 'triet ly');
  // Chuẩn hóa môn GD Kinh tế & Pháp luật
  s = s
    .replace(/\bgdkt\s*pl\b/g, 'gdktpl')
    .replace(/\bgdkt&pl\b/g, 'gdktpl')
    .replace(/\bgiao\s+duc\s+kinh\s+te\s+(va\s+)?phap\s+luat\b/g, 'gdktpl')
    .replace(/\bkinh\s+te\s+(va\s+)?phap\s+luat\b/g, 'gdktpl')
    .replace(/\bkinh\s+te\s+phap\s+luat\b/g, 'gdktpl');
  // Chuẩn hóa khoảng trắng
  return s.replace(/\s+/g, ' ').trim();
}

// =========================================================================
// 1b. CANONICAL SUBJECT TAXONOMY & MATCHING
// =========================================================================
export type CanonicalSubjectId = 
  | 'toan'
  | 'vat_ly'
  | 'hoa_hoc'
  | 'sinh_hoc'
  | 'ngu_van'
  | 'lich_su'
  | 'dia_ly'
  | 'tieng_anh'
  | 'tin_hoc'
  | 'cong_nghe'
  | 'gdktpl'
  | 'tieng_nga'
  | 'tieng_phap'
  | 'tieng_trung'
  | 'tieng_duc'
  | 'tieng_nhat'
  | 'tieng_han'
  | 'my_thuat'
  | 'am_nhac'
  | 'san_khau'
  | 'tdtt'
  | 'mam_non'
  | 'bao_chi';

/**
 * Phân loại một chuỗi môn học thành Canonical ID duy nhất,
 * giúp giải quyết triệt để vấn đề lệch chính tả i/y (Vật lí/Vật lý, Địa lí/Địa lý),
 * tên viết tắt (GDKT&PL) và tránh nhầm lẫn môn năng khiếu (Hình họa, Hòa thanh, Văn hóa xã hội).
 */
export function getCanonicalSubjectId(str: string): CanonicalSubjectId | null {
  if (!str) return null;
  const s = normalizeSubjectSpelling(str).trim();

  // 1. Năng khiếu & cụm đặc thù đặt TRƯỚC Hóa học / Ngữ văn / Ngoại ngữ để chặn khớp nhầm "hinh hoa", "hoa thanh", "van hoa xa hoi", "anh bao chi"
  if (/\b(ve|my thuat|hinh hoa|trang tri|ve mau|nang khieu v|nang khieu h)\b/.test(s)) return 'my_thuat';
  if (/\b(hoa thanh|am nhac|xuong am|ky xuong am|nhac cu|chi huy dan nhac|ghi am|phat trien chu de|hat hoac nhac cu)\b/.test(s)) return 'am_nhac';
  if (/\b(san khau|nk san khau|dien xuat|bieu dien nghe thuat)\b/.test(s)) return 'san_khau';
  if (/\b(the duc|tdtt|nang khieu tdtt)\b/.test(s)) return 'tdtt';
  if (/\b(mam non|nk mam non|nang khieu mn|doc dien cam|hat mua)\b/.test(s)) return 'mam_non';
  if (/\b(bao chi|nk bao chi|anh bao chi|quay phim|truyen thong|van hoa xa hoi|thuyet minh)\b/.test(s)) return 'bao_chi';

  // 2. Môn học phức hợp & viết tắt (chặn "van hoa" & "van de" khỏi ngu_van, kiểm tra dia_ly trước vat_ly)
  if (/\b(gdktpl|gdkt|kinh te phap luat|gdcd|giao duc cong dan)\b/.test(s)) return 'gdktpl';
  if (/\b(cong nghe|cn)\b/.test(s)) return 'cong_nghe';
  if (/\b(tin hoc|tin)\b/.test(s)) return 'tin_hoc';
  if (/\b(dia ly|dia li|\bdia\b)\b/.test(s)) return 'dia_ly';
  if (/\b(lich su|\bsu\b)\b/.test(s)) return 'lich_su';
  if (!/\bvan\s+(hoa|de)\b/.test(s) && /\b(ngu van|\bvan\b|van hoc)\b/.test(s)) return 'ngu_van';
  if (/\b(sinh hoc|\bsinh\b)\b/.test(s)) return 'sinh_hoc';
  if (/\b(hoa hoc|\bhoa\b)\b/.test(s)) return 'hoa_hoc';
  if (/\b(vat ly|vat li|\bly\b|\bli\b)\b/.test(s)) return 'vat_ly';
  if (/\b(toan|toan hoc)\b/.test(s)) return 'toan';

  // 3. Ngoại ngữ (chặn "anh bao chi", "dien anh" khỏi tieng_anh; "phap luat" khỏi tieng_phap)
  if (!/\b(anh\s+bao\s+chi|dien\s+anh)\b/.test(s) && /\b(tieng anh|\banh\b)\b/.test(s)) return 'tieng_anh';
  if (/\b(tieng nga|\bnga\b)\b/.test(s)) return 'tieng_nga';
  if (!/\bphap\s+luat\b/.test(s) && /\b(tieng phap|\bphap\b)\b/.test(s)) return 'tieng_phap';
  if (/\b(tieng trung|\btrung\b)\b/.test(s)) return 'tieng_trung';
  if (/\b(tieng duc|\bduc\b)\b/.test(s)) return 'tieng_duc';
  if (/\b(tieng nhat|\bnhat\b)\b/.test(s)) return 'tieng_nhat';
  if (/\b(tieng han|\bhan\b)\b/.test(s)) return 'tieng_han';

  return null;
}

/**
 * Kiểm tra xem 2 môn học có trùng khớp không (kể cả biến thể i/y hoặc tên gọi tắt).
 * An toàn tuyệt đối với nhãn tổ hợp ghép (CA1-CA4, K01) và không khớp nhầm "Khoa học" thành "Hóa học".
 */
export function doesSubjectMatch(subjectInCombo: string, querySubject: string): boolean {
  const id2 = getCanonicalSubjectId(querySubject);

  // Nếu nhãn môn trong tổ hợp là nhãn ghép nhiều môn ("Toán + Văn + Sử + Anh", "Lý/Hóa/Sinh/Tin (x2)"),
  // so khớp trên danh sách token chuẩn hóa để bất kỳ môn thành phần nào cũng khớp chính xác.
  if (id2 && /[+/]/.test(subjectInCombo)) {
    const tokens = extractSubjectTokensFromQuery(subjectInCombo);
    if (tokens.length > 0) {
      return tokens.includes(id2);
    }
  }

  const id1 = getCanonicalSubjectId(subjectInCombo);
  if (id1 && id2) {
    return id1 === id2;
  }
  // Nếu truy vấn là 1 môn học chuẩn hóa xác định (vd: "Hóa học") còn môn trong tổ hợp không thuộc môn đó
  // (vd: "Khoa học tự nhiên", "Khoa học xã hội", "Tư duy Đọc hiểu"), tuyệt đối không dùng substring includes
  // để tránh lỗi "k[hoa hoc] xa hoi" khớp nhầm thành "hoa hoc".
  if (id2 && !id1) {
    return false;
  }
  const norm1 = normalizeSubjectSpelling(subjectInCombo);
  const norm2 = normalizeSubjectSpelling(querySubject);
  return norm1 === norm2 || norm1.includes(norm2) || norm2.includes(norm1);
}

/**
 * Tách chuỗi tìm kiếm tự do thành danh sách các môn được nhắc đến
 * Ví dụ: "toán lý hóa" -> ["toan", "vat_ly", "hoa_hoc"]
 *        "văn sử địa"  -> ["ngu_van", "lich_su", "dia_ly"]
 *        "toán tin"    -> ["toan", "tin_hoc"]
 */
export function extractSubjectTokensFromQuery(queryStr: string): CanonicalSubjectId[] {
  const norm = normalizeSubjectSpelling(queryStr);
  const detected: CanonicalSubjectId[] = [];
  // Che các cụm từ đa từ dễ gây khớp nhầm từ đơn (hinh hoa, hoa thanh, van hoa xa hoi, van de, dia ly, anh bao chi, dien anh, phap luat, khoa hoc)
  const maskedForSingleWords = norm
    .replace(/\b(hinh\s+hoa|hoa\s+thanh|van\s+hoa(\s+xa\s+hoi)?|van\s+de|dia\s+l[yi]|triet\s+l[yi]|anh\s+bao\s+chi|dien\s+anh|phap\s+luat|khoa\s+hoc(\s+(tu\s+nhien|xa\s+hoi))?)\b/g, ' ');

  const tokenMatchers: { canonical: CanonicalSubjectId; pattern: RegExp; useMasked?: boolean }[] = [
    { canonical: 'my_thuat', pattern: /\b(ve|my thuat|hinh hoa|trang tri)\b/ },
    { canonical: 'am_nhac', pattern: /\b(hoa thanh|am nhac|xuong am|ky xuong am|nhac cu|chi huy dan nhac|ghi am|phat trien chu de|hat hoac nhac cu)\b/ },
    { canonical: 'san_khau', pattern: /\b(san khau|dien xuat|bieu dien nghe thuat)\b/ },
    { canonical: 'tdtt', pattern: /\b(the duc|tdtt)\b/ },
    { canonical: 'mam_non', pattern: /\b(mam non|nang khieu mn|doc dien cam|hat mua)\b/ },
    { canonical: 'bao_chi', pattern: /\b(bao chi|anh bao chi|quay phim|truyen thong|van hoa xa hoi|thuyet minh)\b/ },
    { canonical: 'gdktpl', pattern: /\b(gdktpl|gdkt|kinh te phap luat|gdcd)\b/ },
    { canonical: 'cong_nghe', pattern: /\b(cong nghe|cn)\b/ },
    { canonical: 'tin_hoc', pattern: /\b(tin hoc|tin)\b/ },
    { canonical: 'tieng_anh', pattern: /\b(tieng anh|anh)\b/, useMasked: true },
    { canonical: 'tieng_nga', pattern: /\b(tieng nga|nga)\b/ },
    { canonical: 'tieng_phap', pattern: /\b(tieng phap|phap)\b/, useMasked: true },
    { canonical: 'tieng_trung', pattern: /\b(tieng trung)\b/ },
    { canonical: 'tieng_duc', pattern: /\b(tieng duc|duc)\b/ },
    { canonical: 'tieng_nhat', pattern: /\b(tieng nhat|nhat)\b/ },
    { canonical: 'tieng_han', pattern: /\b(tieng han)\b/ },
    { canonical: 'dia_ly', pattern: /\b(dia ly|dia li|dia)\b/ },
    { canonical: 'lich_su', pattern: /\b(lich su|su)\b/ },
    { canonical: 'ngu_van', pattern: /\b(ngu van|van)\b/, useMasked: true },
    { canonical: 'sinh_hoc', pattern: /\b(sinh hoc|sinh)\b/ },
    { canonical: 'hoa_hoc', pattern: /\b(hoa hoc|hoa)\b/, useMasked: true },
    { canonical: 'vat_ly', pattern: /\b(vat ly|vat li|ly|li)\b/, useMasked: true },
    { canonical: 'toan', pattern: /\b(toan|toan hoc)\b/ },
  ];

  for (const item of tokenMatchers) {
    const target = item.useMasked ? maskedForSingleWords : norm;
    if (item.pattern.test(target)) {
      if (!detected.includes(item.canonical)) {
        detected.push(item.canonical);
      }
    }
  }

  return detected;
}

// =========================================================================
// 2. GEOGRAPHICAL & SUBJECT DATA CONSTANTS
// =========================================================================
export const VIETNAM_REGIONS = [
  { id: 'ALL', label: 'Toàn quốc' },
  { id: 'BAC', label: 'Miền Bắc' },
  { id: 'TRUNG', label: 'Miền Trung & Tây Nguyên' },
  { id: 'NAM', label: 'Miền Nam' },
  { id: 'DBSCL', label: 'ĐBSCL' },
] as const;

export const PROVINCES_34 = [
  'TP. Hà Nội',
  'TP. Huế',
  'Cao Bằng',
  'Điện Biên',
  'Hà Tĩnh',
  'Lai Châu',
  'Lạng Sơn',
  'Nghệ An',
  'Quảng Ninh',
  'Sơn La',
  'Thanh Hóa',
  'Tuyên Quang',
  'Lào Cai',
  'Thái Nguyên',
  'Phú Thọ',
  'Bắc Ninh',
  'Hưng Yên',
  'TP. Hải Phòng',
  'Ninh Bình',
  'Quảng Trị',
  'TP. Đà Nẵng',
  'Quảng Ngãi',
  'Gia Lai',
  'Khánh Hòa',
  'Lâm Đồng',
  'Đắk Lắk',
  'TP. Hồ Chí Minh',
  'Đồng Nai',
  'Tây Ninh',
  'TP. Cần Thơ',
  'Vĩnh Long',
  'Đồng Tháp',
  'Cà Mau',
  'An Giang',
] as const;

export const SORTED_PROVINCES_34: readonly string[] = [...PROVINCES_34].sort((a, b) =>
  a.replace(/^TP\.\s*/i, '').localeCompare(b.replace(/^TP\.\s*/i, ''), 'vi')
);

export const OLD_PROVINCE_ALIASES: Record<string, { province34: (typeof PROVINCES_34)[number]; legacyLabel: string }> = {
  'thua thien hue': { province34: 'TP. Huế', legacyLabel: 'Thừa Thiên Huế' },
  'ha tay': { province34: 'TP. Hà Nội', legacyLabel: 'Hà Tây' },
  'ha giang': { province34: 'Tuyên Quang', legacyLabel: 'Hà Giang' },
  'yen bai': { province34: 'Lào Cai', legacyLabel: 'Yên Bái' },
  'bac kan': { province34: 'Thái Nguyên', legacyLabel: 'Bắc Kạn' },
  'vinh phuc': { province34: 'Phú Thọ', legacyLabel: 'Vĩnh Phúc' },
  'hoa binh': { province34: 'Phú Thọ', legacyLabel: 'Hòa Bình' },
  'bac giang': { province34: 'Bắc Ninh', legacyLabel: 'Bắc Giang' },
  'thai binh': { province34: 'Hưng Yên', legacyLabel: 'Thái Bình' },
  'hai duong': { province34: 'TP. Hải Phòng', legacyLabel: 'Hải Dương' },
  'ha nam': { province34: 'Ninh Bình', legacyLabel: 'Hà Nam' },
  'nam dinh': { province34: 'Ninh Bình', legacyLabel: 'Nam Định' },
  'quang binh': { province34: 'Quảng Trị', legacyLabel: 'Quảng Bình' },
  'quang nam': { province34: 'TP. Đà Nẵng', legacyLabel: 'Quảng Nam' },
  'kon tum': { province34: 'Quảng Ngãi', legacyLabel: 'Kon Tum' },
  'binh dinh': { province34: 'Gia Lai', legacyLabel: 'Bình Định' },
  'quy nhon': { province34: 'Gia Lai', legacyLabel: 'Quy Nhơn (Bình Định)' },
  'ninh thuan': { province34: 'Khánh Hòa', legacyLabel: 'Ninh Thuận' },
  'dak nong': { province34: 'Lâm Đồng', legacyLabel: 'Đắk Nông' },
  'binh thuan': { province34: 'Lâm Đồng', legacyLabel: 'Bình Thuận' },
  'phu yen': { province34: 'Đắk Lắk', legacyLabel: 'Phú Yên' },
  'ba ria vung tau': { province34: 'TP. Hồ Chí Minh', legacyLabel: 'Bà Rịa - Vũng Tàu' },
  'ba ria': { province34: 'TP. Hồ Chí Minh', legacyLabel: 'Bà Rịa - Vũng Tàu' },
  'vung tau': { province34: 'TP. Hồ Chí Minh', legacyLabel: 'Vũng Tàu' },
  'binh duong': { province34: 'TP. Hồ Chí Minh', legacyLabel: 'Bình Dương' },
  'binh phuoc': { province34: 'Đồng Nai', legacyLabel: 'Bình Phước' },
  'long an': { province34: 'Tây Ninh', legacyLabel: 'Long An' },
  'soc trang': { province34: 'TP. Cần Thơ', legacyLabel: 'Sóc Trăng' },
  'hau giang': { province34: 'TP. Cần Thơ', legacyLabel: 'Hậu Giang' },
  'ben tre': { province34: 'Vĩnh Long', legacyLabel: 'Bến Tre' },
  'tra vinh': { province34: 'Vĩnh Long', legacyLabel: 'Trà Vinh' },
  'tien giang': { province34: 'Đồng Tháp', legacyLabel: 'Tiền Giang' },
  'bac lieu': { province34: 'Cà Mau', legacyLabel: 'Bạc Liêu' },
  'kien giang': { province34: 'An Giang', legacyLabel: 'Kiên Giang' },
};

const PROVINCE_34_BY_KEY = new Map<string, (typeof PROVINCES_34)[number]>(
  PROVINCES_34.map((p) => [
    removeVietnameseTones(p).replace(/\./g, ' ').replace(/^(tp|tinh|thanh pho)\s+/i, '').replace(/\s+/g, ' ').trim(),
    p,
  ])
);

export interface ProvinceAliasResolution {
  matched: boolean;
  province34: (typeof PROVINCES_34)[number] | null;
  isLegacyAlias: boolean;
  legacyLabel?: string;
  note?: string;
}

export function resolveProvinceAlias(input?: string): ProvinceAliasResolution {
  if (!input) return { matched: false, province34: null, isLegacyAlias: false };
  const clean = removeVietnameseTones(input)
    .replace(/[.,\-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(tp|tinh|thanh pho)\s+/i, '')
    .trim();
  if (!clean) return { matched: false, province34: null, isLegacyAlias: false };

  const legacyHit = OLD_PROVINCE_ALIASES[clean];
  if (legacyHit) {
    return {
      matched: true,
      province34: legacyHit.province34,
      isLegacyAlias: true,
      legacyLabel: legacyHit.legacyLabel,
      note: `(nay thuộc ${legacyHit.province34})`,
    };
  }

  const direct34 = PROVINCE_34_BY_KEY.get(clean);
  if (direct34) {
    return {
      matched: true,
      province34: direct34,
      isLegacyAlias: false,
    };
  }

  // Fallback substring check for phrases like "bình định quy nhơn" or "tỉnh sóc trăng"
  for (const [aliasKey, info] of Object.entries(OLD_PROVINCE_ALIASES)) {
    if (clean === aliasKey || clean.includes(aliasKey)) {
      return {
        matched: true,
        province34: info.province34,
        isLegacyAlias: true,
        legacyLabel: info.legacyLabel,
        note: `(nay thuộc ${info.province34})`,
      };
    }
  }

  return { matched: false, province34: null, isLegacyAlias: false };
}

export const POPULAR_LOCATIONS = [
  'Tất cả',
  'TP. Hà Nội',
  'TP. Hồ Chí Minh',
  'TP. Đà Nẵng',
  'TP. Cần Thơ',
  'TP. Hải Phòng',
  'TP. Huế',
  'Thái Nguyên',
  'Nghệ An',
  'Khánh Hòa',
  'Đồng Nai',
] as const;

export const HIGH_SCHOOL_SUBJECTS = [
  'Toán',
  'Vật lý',
  'Hóa học',
  'Sinh học',
  'Ngữ văn',
  'Lịch sử',
  'Địa lý',
  'Tiếng Anh',
  'Tin học',
  'Công nghệ',
  'GD Kinh tế & Pháp luật',
  'Tiếng Nga',
  'Tiếng Pháp',
  'Tiếng Trung',
  'Tiếng Đức',
  'Tiếng Nhật',
  'Tiếng Hàn',
  'Âm nhạc',
  'Sân khấu',
  'Năng khiếu V',
  'Năng khiếu H',
] as const;

export type HighSchoolSubject = (typeof HIGH_SCHOOL_SUBJECTS)[number];

// =========================================================================
// 3. REGION DETECTOR FROM PROVINCE / CITY (EXPLICIT 63-PROVINCE TABLE)
// =========================================================================
export type VietnamRegion = 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL' | 'UNKNOWN';

export function normalizeProvinceKey(cityStr?: string): string {
  if (!cityStr) return '';
  let norm = removeVietnameseTones(cityStr).replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
  if (!norm) return '';
  norm = norm.replace(/^(tp|tinh|thanh pho)\s+/i, '').trim();
  const aliasMap: Record<string, string> = {
    'thua thien hue': 'hue',
    'tp hue': 'hue',
    'ha tay': 'ha noi',
    'ha giang': 'tuyen quang',
    'yen bai': 'lao cai',
    'bac kan': 'thai nguyen',
    'vinh phuc': 'phu tho',
    'hoa binh': 'phu tho',
    'bac giang': 'bac ninh',
    'thai binh': 'hung yen',
    'hai duong': 'hai phong',
    'ha nam': 'ninh binh',
    'nam dinh': 'ninh binh',
    'quang binh': 'quang tri',
    'quang nam': 'da nang',
    'kon tum': 'quang ngai',
    'binh dinh': 'gia lai',
    'quy nhon': 'gia lai',
    'pleiku': 'gia lai',
    'ninh thuan': 'khanh hoa',
    'nha trang': 'khanh hoa',
    'dak nong': 'lam dong',
    'binh thuan': 'lam dong',
    'da lat': 'lam dong',
    'phu yen': 'dak lak',
    'buon ma thuot': 'dak lak',
    'ba ria vung tau': 'ho chi minh',
    'ba ria': 'ho chi minh',
    'vung tau': 'ho chi minh',
    'binh duong': 'ho chi minh',
    'tphcm': 'ho chi minh',
    'hcm': 'ho chi minh',
    'sai gon': 'ho chi minh',
    'binh phuoc': 'dong nai',
    'long an': 'tay ninh',
    'soc trang': 'can tho',
    'hau giang': 'can tho',
    'ben tre': 'vinh long',
    'tra vinh': 'vinh long',
    'tien giang': 'dong thap',
    'bac lieu': 'ca mau',
    'kien giang': 'an giang',
    'tp vinh': 'nghe an',
    'ha long': 'quang ninh',
    'toan quoc': '',
  };
  return aliasMap[norm] !== undefined ? aliasMap[norm] : norm;
}

export const PROVINCE_TO_REGION: Record<string, Exclude<VietnamRegion, 'UNKNOWN'>> = {
  // Miền Bắc (25 tỉnh/thành — bao gồm đủ 10 tỉnh vùng núi & trung du phía Bắc)
  'ha noi': 'BAC',
  'hai phong': 'BAC',
  'quang ninh': 'BAC',
  'bac giang': 'BAC',
  'bac kan': 'BAC',
  'bac ninh': 'BAC',
  'cao bang': 'BAC',
  'dien bien': 'BAC',
  'ha giang': 'BAC',
  'ha nam': 'BAC',
  'hai duong': 'BAC',
  'hoa binh': 'BAC',
  'hung yen': 'BAC',
  'lai chau': 'BAC',
  'lang son': 'BAC',
  'lao cai': 'BAC',
  'nam dinh': 'BAC',
  'ninh binh': 'BAC',
  'phu tho': 'BAC',
  'son la': 'BAC',
  'thai binh': 'BAC',
  'thai nguyen': 'BAC',
  'tuyen quang': 'BAC',
  'vinh phuc': 'BAC',
  'yen bai': 'BAC',

  // Miền Trung & Tây Nguyên (19 tỉnh/thành)
  'thanh hoa': 'TRUNG',
  'nghe an': 'TRUNG',
  'ha tinh': 'TRUNG',
  'quang binh': 'TRUNG',
  'quang tri': 'TRUNG',
  'hue': 'TRUNG',
  'da nang': 'TRUNG',
  'quang nam': 'TRUNG',
  'quang ngai': 'TRUNG',
  'binh dinh': 'TRUNG',
  'phu yen': 'TRUNG',
  'khanh hoa': 'TRUNG',
  'ninh thuan': 'TRUNG',
  'binh thuan': 'TRUNG',
  'kon tum': 'TRUNG',
  'gia lai': 'TRUNG',
  'dak lak': 'TRUNG',
  'dak nong': 'TRUNG',
  'lam dong': 'TRUNG',

  // Đông Nam Bộ / Miền Nam (6 tỉnh/thành)
  'ho chi minh': 'NAM',
  'ba ria vung tau': 'NAM',
  'binh duong': 'NAM',
  'binh phuoc': 'NAM',
  'dong nai': 'NAM',
  'tay ninh': 'NAM',

  // Đồng bằng Sông Cửu Long (13 tỉnh/thành)
  'can tho': 'DBSCL',
  'long an': 'DBSCL',
  'tien giang': 'DBSCL',
  'ben tre': 'DBSCL',
  'tra vinh': 'DBSCL',
  'vinh long': 'DBSCL',
  'dong thap': 'DBSCL',
  'an giang': 'DBSCL',
  'kien giang': 'DBSCL',
  'hau giang': 'DBSCL',
  'soc trang': 'DBSCL',
  'bac lieu': 'DBSCL',
  'ca mau': 'DBSCL',
};

export function getRegionFromProvinceCity(cityStr?: string): VietnamRegion {
  const key = normalizeProvinceKey(cityStr);
  if (!key) return 'UNKNOWN';
  if (PROVINCE_TO_REGION[key]) {
    return PROVINCE_TO_REGION[key];
  }
  for (const [provinceKey, region] of Object.entries(PROVINCE_TO_REGION)) {
    if (key.includes(provinceKey)) {
      return region;
    }
  }
  return 'UNKNOWN';
}

// Precompute fast O(1) lookup maps once at module initialization
const institutionByCodeMap = new Map<string, (typeof AUDITED_INSTITUTIONS_300)[number]>();
const comboMetaByCodeMap = new Map<string, VerifiedCombination>();
const reverseAliasesByCodeMap = new Map<string, string[]>();

AUDITED_INSTITUTIONS_300.forEach(inst => {
  institutionByCodeMap.set(inst.code.toUpperCase(), inst);
});

VERIFIED_COMBINATIONS_219.forEach(combo => {
  comboMetaByCodeMap.set(combo.code.toUpperCase(), combo);
});

Object.entries(INSTITUTION_CODE_ALIASES || {}).forEach(([alias, canonical]) => {
  const upperCanonical = canonical.toUpperCase();
  const list = reverseAliasesByCodeMap.get(upperCanonical) || [];
  const lower = alias.toLowerCase();
  if (!list.includes(lower)) list.push(lower);
  reverseAliasesByCodeMap.set(upperCanonical, list);
});

AUDITED_INSTITUTIONS_300.forEach(inst => {
  const upperCode = inst.code.toUpperCase();
  const list = reverseAliasesByCodeMap.get(upperCode) || [];
  for (const alias of getSearchAliasesForCode(upperCode)) {
    const normAlias = removeVietnameseTones(alias);
    if (normAlias && !list.includes(normAlias)) {
      list.push(normAlias);
    }
  }
  reverseAliasesByCodeMap.set(upperCode, list);
});

const SECTOR_SEARCH_KEYWORDS: Record<string, string> = {
  CONG_AN_QUAN_DOI: 'cong an canh sat an ninh quoc phong quan doi cand bca',
  Y_DUOC_SUC_KHOE: 'y khoa y duoc bac si dieu duong rang ham mat suc khoe',
  CNTT_BAN_DAN_AI: 'cong nghe thong tin cntt it tri tue nhan tao ai ban dan',
  KY_THUAT_CONG_NGHE: 'ky thuat cong nghe co khi dien tu tu dong hoa xay dung',
  KINH_TE_QUAN_TRI: 'kinh te tai chinh ngan hang ke toan quan tri kinh doanh thuong mai',
  LUAT_HANH_CHINH: 'luat hanh chinh tu phap phap ly',
  SU_PHAM_GIAO_DUC: 'su pham giao duc giao vien giang day',
  XA_HOI_NHAN_VAN: 'xa hoi nhan van ngoai ngu bao chi du lich',
  KIEN_TRUC_MY_THUAT: 'kien truc my thuat thiet ke nghe thuat',
  NONG_NGHIEP_MOI_TRUONG: 'nong nghiep moi truong lam nghiep thuy san thu y tai nguyen dat dai',
  NONG_LAM_NGU_SINH_HOC: 'nong lam thuy san sinh hoc thu y moi truong',
};

const CAND_SEARCH_CODES = new Set(['CSH', 'CSS', 'ANH', 'ANS', 'HCA', 'HCB', 'HCN', 'PCH', 'PCS', 'AIS', 'T04', 'T05']);

// Precompute index of combinations & major names accepted by each institution
const comboInstitutionsMap = new Map<string, Set<string>>();
const institutionCombosMap = new Map<string, string[]>();
const institutionMajorNamesMap = new Map<string, Set<string>>();
const institutionProgramIdsMap = new Map<string, Set<string>>();

AUDITED_MAJOR_METHOD_SCORING_DB.forEach(rec => {
  const instCode = rec.institution_code;
  if (!institutionMajorNamesMap.has(instCode)) {
    institutionMajorNamesMap.set(instCode, new Set());
  }
  if (rec.audited_major_name) {
    institutionMajorNamesMap.get(instCode)!.add(rec.audited_major_name);
  }
  if (!institutionProgramIdsMap.has(instCode)) {
    institutionProgramIdsMap.set(instCode, new Set());
  }
  institutionProgramIdsMap.get(instCode)!.add(rec.program_id || rec.audited_major_name);

  if (Array.isArray(rec.subject_combinations)) {
    rec.subject_combinations.forEach(c => {
      const upper = c.trim().toUpperCase();
      if (!comboInstitutionsMap.has(upper)) {
        comboInstitutionsMap.set(upper, new Set());
      }
      comboInstitutionsMap.get(upper)!.add(instCode);

      const list = institutionCombosMap.get(instCode) || [];
      if (!list.includes(upper)) {
        list.push(upper);
        institutionCombosMap.set(instCode, list);
      }
    });
  }
});

export interface InstitutionLocationEntry {
  city: string;
  region: VietnamRegion;
  allProvinces: string[];
  allProvinceKeys: string[];
  allRegions: VietnamRegion[];
}

// Map of institution code to its cities and regions (supports multi-campus extraProvinces)
const institutionLocationMap = new Map<string, InstitutionLocationEntry>();
AUDITED_INSTITUTIONS_300.forEach(inst => {
  const primaryCity = (inst.verified_province_city || '').trim();
  const extraList = Array.isArray(inst.extraProvinces) ? inst.extraProvinces : [];
  const allProvinces = [primaryCity, ...extraList].filter(Boolean);
  const allProvinceKeys = allProvinces.map(p => normalizeProvinceKey(p)).filter(Boolean);
  const allRegions = allProvinces.map(p => getRegionFromProvinceCity(p)).filter(r => r !== 'UNKNOWN');
  institutionLocationMap.set(inst.code, {
    city: primaryCity,
    region: getRegionFromProvinceCity(primaryCity),
    allProvinces,
    allProvinceKeys,
    allRegions,
  });
});

export function matchesLocationFilter(loc: InstitutionLocationEntry | undefined, location?: string): boolean {
  if (!location || location === 'Tất cả' || location === 'ALL') return true;
  if (!loc) return false;
  if (location === 'BAC' || location === 'TRUNG' || location === 'NAM' || location === 'DBSCL') {
    if (loc.allRegions.length === 0) return false;
    if (location === 'NAM') {
      return loc.allRegions.some(r => r === 'NAM' || r === 'DBSCL');
    }
    return loc.allRegions.some(r => r === location);
  }

  const targetKey = normalizeProvinceKey(location);
  if (!targetKey) return false;
  return loc.allProvinceKeys.some(pk => pk !== '' && (pk === targetKey || pk.includes(targetKey) || targetKey.includes(pk)));
}

// =========================================================================
// 4. UNIFIED SEARCH INTERFACES & PRE-INDEXED CACHE
// =========================================================================

export type ComboCategoryFilter = 'ALL' | 'KHTN_KY_THUAT' | 'GDPT_MOI' | 'XA_HOI_NGOAI_NGU' | 'NANG_KHIEU_KHAC';
export type ComboSortOption = 'popular' | 'schools_desc' | 'majors_desc' | 'code_asc' | 'code_desc';

export interface SearchFilterParams {
  searchQuery?: string;            // Tìm theo tên, mã trường, ngành, từ khóa hoặc cụm môn
  selectedSubjects?: string[];     // Mảng các môn học cần tìm (Toán, Lý, Hóa...)
  subjectMatchMode?: 'AND' | 'OR'; // Chứa tất cả môn (AND) hay bất kỳ môn (OR)
  location?: string;               // Tỉnh/Thành phố hoặc Miền (Hà Nội, TP.HCM, BAC, NAM...)
  sector?: string;                 // Khối ngành (Kỹ thuật, Kinh tế, Y Dược...)
  category?: ComboCategoryFilter | string; // Lọc theo nhóm tổ hợp
  sortBy?: ComboSortOption;        // Sắp xếp kết quả
}

export interface ComboSearchResult {
  combo: VerifiedCombination;
  matchingSchoolsCount: number;
  sampleSchools: { code: string; name: string; city: string }[];
  matchingMajorsCount: number;
  benchmarkRange: string;
}

export interface SchoolSearchResult {
  code: string;
  officialName: string;
  city: string;
  region: VietnamRegion;
  primarySector: string;
  matchingCombos: string[];
  totalMajors: number;
  officialUrl?: string;
  badge?: string;
  provinceAliasNote?: string;
}

export interface MajorSearchResult {
  majorName: string;
  institutionCode: string;
  institutionName: string;
  city: string;
  combinations: string[];
  scale: string;
}

/**
 * Pre-indexed Item để tối ưu hóa tốc độ tìm kiếm < 1ms, tránh re-allocations
 */
interface PreindexedComboItem {
  combo: VerifiedCombination;
  normCode: string;
  normName: string;
  normDesc: string;
  normSubjects: string[];
  spellingSubjects: string[];
  matchingSchools: { code: string; name: string; city: string }[];
  matchingSchoolsCount: number;
  matchingMajorsCount: number;
  benchmarkRange: string;
}

// Khởi tạo bảng index sẵn ngay khi load module (dùng 100% dữ liệu thực từ AUDITED_MAJOR_METHOD_SCORING_DB)
const COMBO_PREFERRED_SECTORS: Record<string, string[]> = {
  A00: ['KY_THUAT_CONG_NGHE', 'CNTT_BAN_DAN_AI', 'KINH_TE_QUAN_TRI'],
  A01: ['CNTT_BAN_DAN_AI', 'KY_THUAT_CONG_NGHE', 'KINH_TE_QUAN_TRI'],
  B00: ['Y_DUOC_SUC_KHOE', 'NONG_LAM_NGU_SINH_HOC', 'SU_PHAM_GIAO_DUC'],
  B08: ['Y_DUOC_SUC_KHOE', 'NONG_LAM_NGU_SINH_HOC'],
  C00: ['LUAT_HANH_CHINH', 'XA_HOI_NHAN_VAN', 'SU_PHAM_GIAO_DUC'],
  D01: ['KINH_TE_QUAN_TRI', 'XA_HOI_NHAN_VAN', 'LUAT_HANH_CHINH', 'CNTT_BAN_DAN_AI'],
  D07: ['KINH_TE_QUAN_TRI', 'KY_THUAT_CONG_NGHE', 'Y_DUOC_SUC_KHOE'],
  X06: ['CNTT_BAN_DAN_AI', 'KY_THUAT_CONG_NGHE'],
  X26: ['CNTT_BAN_DAN_AI', 'KINH_TE_QUAN_TRI']
};

const PREINDEXED_COMBOS: PreindexedComboItem[] = VERIFIED_COMBINATIONS_219.map(combo => {
  const upperCode = combo.code.toUpperCase();
  const matchingRecords = AUDITED_MAJOR_METHOD_SCORING_DB.filter(rec =>
    Array.isArray(rec.subject_combinations) &&
    rec.subject_combinations.some(c => c.toUpperCase() === upperCode)
  );
  const countByInst = new Map<string, number>();
  const maxCutoffByInst = new Map<string, number>();
  for (const rec of matchingRecords) {
    countByInst.set(rec.institution_code, (countByInst.get(rec.institution_code) || 0) + 1);
    if (
      rec.scale_max === 30 &&
      typeof rec.audited_official_cutoff === 'number' &&
      rec.audited_official_cutoff > 10 &&
      rec.audited_official_cutoff <= 30
    ) {
      const prevMax = maxCutoffByInst.get(rec.institution_code) || 0;
      if (rec.audited_official_cutoff > prevMax) {
        maxCutoffByInst.set(rec.institution_code, rec.audited_official_cutoff);
      }
    }
  }
  const preferredSectors = COMBO_PREFERRED_SECTORS[upperCode] || [];
  const schemeOnlyInsts = AUDITED_INSTITUTIONS_300.filter(
    (inst) =>
      Array.isArray(inst.official_thpt_combinations) &&
      inst.official_thpt_combinations.some((c) => c.toUpperCase() === upperCode) &&
      !countByInst.has(inst.institution_code)
  );
  const instCodes = Array.from(new Set([...countByInst.keys(), ...schemeOnlyInsts.map((i) => i.institution_code)]));
  const matchingSchools = instCodes
    .map(code => {
      const inst = institutionByCodeMap.get(code.toUpperCase());
      if (!inst) return null;
      const sectorRank = preferredSectors.indexOf(inst.primary_sector);
      return {
        code: inst.code,
        name: inst.official_name,
        city: inst.verified_province_city || '',
        _sectorPriority: sectorRank >= 0 ? preferredSectors.length - sectorRank : 0,
        _maxCutoff: maxCutoffByInst.get(code) || 0,
        _count: countByInst.get(code) || 0
      };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => b._sectorPriority - a._sectorPriority || b._maxCutoff - a._maxCutoff || b._count - a._count)
    .map(({ code, name, city }: any) => ({ code, name, city })) as { code: string; name: string; city: string }[];

  const uniqueProgramKeys = new Set(
    matchingRecords.map(rec => `${rec.institution_code}_${normalizeProgramKey(rec.audited_major_name) || rec.program_id}`)
  );
  const thptCutoffs = matchingRecords
    .filter(rec => rec.scale_max === 30 && typeof rec.audited_official_cutoff === 'number' && rec.audited_official_cutoff > 10 && rec.audited_official_cutoff <= 30)
    .map(rec => rec.audited_official_cutoff as number)
    .sort((a, b) => a - b);
  const computedRange =
    matchingSchools.length === 0
      ? (combo.isLegacy2006 ? 'Ngừng thi KHTN/KHXH (Chương trình 2006)' : 'Chưa có dữ liệu xét tuyển')
      : thptCutoffs.length > 0
      ? `${thptCutoffs[0].toFixed(2)} – ${thptCutoffs[thptCutoffs.length - 1].toFixed(2)}`
      : 'Theo thang điểm riêng / đề án trường';

  return {
    combo: { ...combo, benchmarkRange: computedRange },
    normCode: combo.code.toLowerCase(),
    normName: removeVietnameseTones(combo.name),
    normDesc: removeVietnameseTones(combo.description),
    normSubjects: combo.subjects.map(s => removeVietnameseTones(s)),
    spellingSubjects: combo.subjects.map(s => normalizeSubjectSpelling(s)),
    matchingSchools,
    matchingSchoolsCount: matchingSchools.length,
    matchingMajorsCount: uniqueProgramKeys.size,
    benchmarkRange: computedRange,
  };
});

/**
 * 1. SEARCH COMBINATIONS (Theo Môn × Theo Tên × Theo Cụm Đa Môn × Theo Địa Điểm × Theo Nhóm)
 */
export function searchCombinations(params: SearchFilterParams): ComboSearchResult[] {
  const {
    searchQuery = '',
    selectedSubjects = [],
    subjectMatchMode = 'AND',
    location = 'Tất cả',
    category = 'ALL',
    sortBy = 'popular',
  } = params;

  const rawQuery = searchQuery.trim();
  const normQuery = removeVietnameseTones(rawQuery);
  const spellingQuery = normalizeSubjectSpelling(rawQuery);
  const queryTokens = rawQuery ? extractSubjectTokensFromQuery(rawQuery) : [];
  const normLocation = removeVietnameseTones(location);
  const isAllLocation = !location || location === 'Tất cả' || location === 'ALL';
  const isAllCategory = !category || category === 'ALL';

  type ScoredCombo = {
    item: PreindexedComboItem;
    score: number;
    scopedSchools: { code: string; name: string; city: string }[];
  };

  const matchesSelectedLocation = (instCode: string): boolean => {
    return matchesLocationFilter(institutionLocationMap.get(instCode), location);
  };

  const filtered: ScoredCombo[] = [];

  for (const item of PREINDEXED_COMBOS) {
    const { combo, normCode, normName, normDesc } = item;

    // --- A. Lọc theo Danh mục Tổ hợp (Category) ---
    if (!isAllCategory && combo.category !== category) {
      continue;
    }

    // --- B. Lọc theo Môn học đã chọn qua Chips/Drawer ---
    if (selectedSubjects.length > 0) {
      if (subjectMatchMode === 'AND') {
        // Tổ hợp phải chứa TẤT CẢ môn đã chọn (sử dụng đối soát chuẩn hóa i/y và alias)
        const hasAll = selectedSubjects.every(selSub => {
          return combo.subjects.some(cs => doesSubjectMatch(cs, selSub));
        });
        if (!hasAll) continue;
      } else {
        // Tổ hợp chứa ÍT NHẤT 1 môn đã chọn
        const hasAny = selectedSubjects.some(selSub => {
          return combo.subjects.some(cs => doesSubjectMatch(cs, selSub));
        });
        if (!hasAny) continue;
      }
    }

    // --- C. Lọc theo Địa điểm (tính đúng số trường thuộc khu vực / tỉnh đã chọn) ---
    let scopedSchools = item.matchingSchools;
    if (!isAllLocation) {
      scopedSchools = item.matchingSchools.filter(s => matchesSelectedLocation(s.code));
      if (scopedSchools.length === 0) continue;
    }

    // --- D. Lọc theo Tên / Mã / Cụm Môn Tự Nhiên & Tính điểm độ khớp ---
    let matchScore = 0;
    if (normQuery) {
      // 1. Khớp mã tổ hợp (A00, A01, X06...)
      const codeMatch = normCode.includes(normQuery);
      if (normCode === normQuery) {
        matchScore += 1000;
      } else if (normCode.startsWith(normQuery)) {
        matchScore += 500;
      } else if (codeMatch) {
        matchScore += 250;
      }

      // 2. Khớp cụm môn tự nhiên (ví dụ người dùng gõ "toán lý hóa", "văn sử địa", "toán tin"...)
      let multiTokenMatch = false;
      if (queryTokens.length >= 2) {
        multiTokenMatch = queryTokens.every(qToken => {
          return combo.subjects.some(cs => getCanonicalSubjectId(cs) === qToken);
        });
        if (multiTokenMatch) {
          matchScore += 400 + (queryTokens.length * 50);
        }
      } else if (queryTokens.length === 1) {
        multiTokenMatch = combo.subjects.some(cs => getCanonicalSubjectId(cs) === queryTokens[0]);
        if (multiTokenMatch) {
          matchScore += 350;
        }
      }

      // 3. Khớp tên hoặc mô tả hoặc trường đào tạo tiêu biểu
      const nameMatch = normName.includes(normQuery) || normalizeSubjectSpelling(combo.name).includes(spellingQuery);
      if (nameMatch) matchScore += 100;

      const descMatch = normDesc.includes(normQuery);
      if (descMatch) matchScore += 50;

      const schoolMatch = scopedSchools.some(s => removeVietnameseTones(s.name).includes(normQuery));
      if (schoolMatch) matchScore += 30;

      if (!codeMatch && !multiTokenMatch && !nameMatch && !descMatch && !schoolMatch) {
        continue;
      }
    }

    filtered.push({ item, score: matchScore, scopedSchools });
  }

  // --- E. Sắp xếp kết quả (luôn đẩy tổ hợp 0 trường · 0 ngành xuống cuối, Chương trình 2006 cũ xuống chót) ---
  const getTier = (c: ScoredCombo): number => {
    const hasMatch = c.scopedSchools.length > 0 || c.item.matchingMajorsCount > 0;
    if (hasMatch) return 0;
    return c.item.combo.isLegacy2006 ? 2 : 1;
  };

  filtered.sort((a, b) => {
    if (normQuery && a.score !== b.score && (a.item.normCode === normQuery || b.item.normCode === normQuery)) {
      return b.score - a.score;
    }
    const tierDiff = getTier(a) - getTier(b);
    if (tierDiff !== 0) return tierDiff;

    if (normQuery && sortBy === 'popular') {
      if (b.score !== a.score) return b.score - a.score;
      return (a.item.combo.popularRank || 999) - (b.item.combo.popularRank || 999);
    }
    if (sortBy === 'popular') {
      const rankDiff = (a.item.combo.popularRank || 999) - (b.item.combo.popularRank || 999);
      if (rankDiff !== 0) return rankDiff;
      const schoolDiff = b.scopedSchools.length - a.scopedSchools.length;
      if (schoolDiff !== 0) return schoolDiff;
      return a.item.combo.code.localeCompare(b.item.combo.code);
    }
    if (sortBy === 'schools_desc') {
      return b.scopedSchools.length - a.scopedSchools.length || a.item.combo.code.localeCompare(b.item.combo.code);
    }
    if (sortBy === 'majors_desc') {
      return b.item.matchingMajorsCount - a.item.matchingMajorsCount || a.item.combo.code.localeCompare(b.item.combo.code);
    }
    if (sortBy === 'code_asc') {
      return a.item.combo.code.localeCompare(b.item.combo.code);
    }
    if (sortBy === 'code_desc') {
      return b.item.combo.code.localeCompare(a.item.combo.code);
    }
    return 0;
  });

  // Chuyển đổi sang định dạng ComboSearchResult
  return filtered.map(({ item, scopedSchools }) => ({
    combo: item.combo,
    matchingSchoolsCount: scopedSchools.length,
    sampleSchools: scopedSchools.slice(0, 3),
    matchingMajorsCount: item.matchingMajorsCount,
    benchmarkRange: item.benchmarkRange,
  }));
}

interface PreindexedInstitutionItem {
  inst: (typeof AUDITED_INSTITUTIONS_300)[number];
  codeLower: string;
  aliasesNorm: string[];
  normName: string;
  normAddr: string;
  majorsNormList: string[];
  sectorKeywordsNorm: string;
  loc: InstitutionLocationEntry | undefined;
  sampleCombos: string[];
  totalMajors: number;
}

const PREINDEXED_INSTITUTIONS: PreindexedInstitutionItem[] = AUDITED_INSTITUTIONS_300.map(inst => {
  const upperCode = inst.code.toUpperCase();
  const aliasesNorm = reverseAliasesByCodeMap.get(upperCode) || [];
  const majorSet = institutionMajorNamesMap.get(inst.code) || new Set<string>();
  const majorsNormList = Array.from(majorSet).map(m => removeVietnameseTones(m));
  const sectorBase = SECTOR_SEARCH_KEYWORDS[inst.primary_sector] || '';
  const candExtra = CAND_SEARCH_CODES.has(upperCode) ? 'cong an canh sat an ninh cand bca' : '';
  const sectorKeywordsNorm = [sectorBase, candExtra, removeVietnameseTones(inst.primary_sector.replace(/_/g, ' '))].filter(Boolean).join(' ');
  const sampleCombos = (institutionCombosMap.get(inst.code) || []).slice(0, 5);
  const totalMajors = (institutionProgramIdsMap.get(inst.code) || new Set<string>()).size;

  return {
    inst,
    codeLower: inst.code.toLowerCase(),
    aliasesNorm,
    normName: removeVietnameseTones(inst.official_name),
    normAddr: removeVietnameseTones(inst.detailed_address_and_history || ''),
    majorsNormList,
    sectorKeywordsNorm,
    loc: institutionLocationMap.get(inst.code),
    sampleCombos,
    totalMajors,
  };
});

interface PreindexedMajorItem {
  result: MajorSearchResult;
  majorNorm: string;
  instNorm: string;
  codeLower: string;
  aliasesNorm: string[];
  loc: InstitutionLocationEntry | undefined;
  comboSubjectsNorm: string[];
}

const PREINDEXED_MAJORS: PreindexedMajorItem[] = (() => {
  const items: PreindexedMajorItem[] = [];
  const seenMajors = new Set<string>();

  for (const rec of AUDITED_MAJOR_METHOD_SCORING_DB) {
    const uniqueKey = `${rec.institution_code}:${rec.audited_major_name}`;
    if (seenMajors.has(uniqueKey)) continue;
    seenMajors.add(uniqueKey);

    const upperCode = rec.institution_code.toUpperCase();
    const inst = institutionByCodeMap.get(upperCode);
    const city = inst?.verified_province_city || '';
    const combos = rec.subject_combinations || ['A00', 'A01'];

    const comboSubjectSet = new Set<string>();
    for (const comboCode of combos) {
      const cMeta = comboMetaByCodeMap.get(comboCode.trim().toUpperCase());
      if (cMeta) {
        for (const s of cMeta.subjects) {
          comboSubjectSet.add(removeVietnameseTones(s));
        }
      }
    }

    items.push({
      result: {
        majorName: rec.audited_major_name,
        institutionCode: rec.institution_code,
        institutionName: inst?.official_name || rec.institution_code,
        city,
        combinations: combos,
        scale: rec.audited_official_scale || 'THANG_30',
      },
      majorNorm: removeVietnameseTones(rec.audited_major_name),
      instNorm: removeVietnameseTones(inst?.official_name || ''),
      codeLower: rec.institution_code.toLowerCase(),
      aliasesNorm: reverseAliasesByCodeMap.get(upperCode) || [],
      loc: institutionLocationMap.get(rec.institution_code),
      comboSubjectsNorm: Array.from(comboSubjectSet),
    });
  }
  return items;
})();

/**
 * 2. SEARCH UNIVERSITIES (Theo Tên/Mã/Alias/Ngành × Theo Địa điểm × Theo Môn tuyển)
 */
export function searchInstitutions(params: SearchFilterParams): SchoolSearchResult[] {
  const {
    searchQuery = '',
    selectedSubjects = [],
    location = 'Tất cả',
    sector = 'ALL',
  } = params;

  const rawQuery = searchQuery.trim();
  const normQuery = removeVietnameseTones(rawQuery);
  const isAllLocation = !location || location === 'Tất cả' || location === 'ALL';
  const locationAlias = !isAllLocation ? resolveProvinceAlias(location) : null;
  const queryAlias = rawQuery ? resolveProvinceAlias(rawQuery) : null;

  // Map of institutions that offer the selected subjects
  let validInstForSubjects: Set<string> | null = null;
  if (selectedSubjects.length > 0) {
    validInstForSubjects = new Set();
    const matchingCombos = searchCombinations({ selectedSubjects, subjectMatchMode: 'OR' });
    matchingCombos.forEach(c => {
      const insts = comboInstitutionsMap.get(c.combo.code);
      if (insts) {
        insts.forEach(i => validInstForSubjects!.add(i));
      }
    });
  }

  const results: SchoolSearchResult[] = [];
  for (const entry of PREINDEXED_INSTITUTIONS) {
    const { inst, codeLower, aliasesNorm, normName, normAddr, majorsNormList, sectorKeywordsNorm, loc, sampleCombos, totalMajors } = entry;

    // A. Lọc theo Sector
    if (sector !== 'ALL' && inst.primary_sector !== sector) {
      continue;
    }

    // B. Lọc theo Địa điểm (tỉnh/thành 34 đơn vị, extraProvinces, alias tỉnh cũ, miền)
    if (!isAllLocation && !matchesLocationFilter(loc, location)) {
      continue;
    }

    // C. Lọc theo Môn học tuyển sinh
    if (validInstForSubjects && !validInstForSubjects.has(inst.code)) {
      continue;
    }

    // D. Lọc theo Tên / Mã / Alias / Tên ngành / Từ khóa nhóm ngành / Tên tỉnh cũ (NQ 202/2025)
    const provinceAliasMatch = Boolean(
      queryAlias?.matched && queryAlias.province34 && matchesLocationFilter(loc, queryAlias.province34)
    );
    if (normQuery) {
      const codeMatch = codeLower.includes(normQuery);
      const aliasMatch = aliasesNorm.some(a => a === normQuery || a.includes(normQuery));
      const nameMatch = normName.includes(normQuery);
      const addrMatch = normAddr.includes(normQuery);
      const majorMatch = majorsNormList.some(m => m.includes(normQuery));
      const sectorMatch = sectorKeywordsNorm.includes(normQuery);
      if (!codeMatch && !aliasMatch && !nameMatch && !addrMatch && !majorMatch && !sectorMatch && !provinceAliasMatch) {
        continue;
      }
    }

    const provinceAliasNote =
      queryAlias?.isLegacyAlias && provinceAliasMatch
        ? queryAlias.note
        : locationAlias?.isLegacyAlias
        ? locationAlias.note
        : undefined;

    results.push({
      code: inst.code,
      officialName: inst.official_name,
      city: inst.verified_province_city || '',
      region: loc?.region || 'UNKNOWN',
      primarySector: inst.primary_sector,
      matchingCombos: sampleCombos,
      totalMajors,
      officialUrl: inst.official_scheme_or_cutoff_url,
      ...(provinceAliasNote ? { provinceAliasNote } : {}),
    });
  }

  return results;
}

/**
 * 3. SEARCH MAJORS (Theo Tên Ngành × Theo Môn × Theo Địa Điểm)
 */
export function searchMajors(params: SearchFilterParams): MajorSearchResult[] {
  const {
    searchQuery = '',
    selectedSubjects = [],
    location = 'Tất cả',
  } = params;

  const normQuery = removeVietnameseTones(searchQuery);
  const normSelectedSubjects = selectedSubjects.map(s => removeVietnameseTones(s));
  const isAllLocation = !location || location === 'Tất cả' || location === 'ALL';

  const results: MajorSearchResult[] = [];
  for (const item of PREINDEXED_MAJORS) {
    // A. Lọc theo Địa điểm
    if (!isAllLocation && !matchesLocationFilter(item.loc, location)) {
      continue;
    }

    // B. Lọc theo Môn
    if (normSelectedSubjects.length > 0) {
      const hasComboMatch = normSelectedSubjects.some(normSel =>
        item.comboSubjectsNorm.some(cs => cs.includes(normSel))
      );
      if (!hasComboMatch) continue;
    }

    // C. Lọc theo Tên ngành / Trường / Mã / Alias
    if (normQuery) {
      const aliasMatch = item.aliasesNorm.some(a => a === normQuery || a.includes(normQuery));
      if (
        !item.majorNorm.includes(normQuery) &&
        !item.instNorm.includes(normQuery) &&
        !item.codeLower.includes(normQuery) &&
        !aliasMatch
      ) {
        continue;
      }
    }

    results.push(item.result);
  }

  return results;
}
