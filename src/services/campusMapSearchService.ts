/**
 * Dịch vụ Tìm kiếm Vị trí Cơ sở Đại học Kết hợp AI Semantic Parser & Bộ Đối chiếu 3 Kịch bản:
 * 1. Có sẵn vị trí / trường cụ thể → lấy tọa độ thực tế trong CSDL (chọn đúng phân hiệu) & flyTo / fitBounds.
 * 2. Chỉ có ngành / nhóm ngành → giữ toàn cảnh Việt Nam (zoom 5.5) & hiển thị phân bố toàn quốc.
 * 3. Có cả vị trí + ngành → lọc giao theo cả 2 điều kiện & phóng to đúng khu vực đó.
 */

import {
  AUDITED_INSTITUTIONS_300,
  INSTITUTION_CODE_ALIASES
} from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { CAND_INSTITUTION_CODES } from './admissionsCalculationEngine';
import {
  PROVINCE_CENTROIDS_34,
  getActiveMapCampuses,
  type CampusCoordinateEntry
} from '../data/institutionCoordinates';
import {
  callDirectDeepSeekAPI,
  callDirectGeminiAPI,
  callDirectGroqAPI,
  getStoredApiKey,
  getStoredDeepSeekKey,
  getStoredGroqKey
} from './geminiService';
import {
  getRegionFromProvinceCity,
  normalizeProvinceKey,
  removeVietnameseTones,
  resolveProvinceAlias,
  type VietnamRegion
} from './unifiedSearchEngine';

export type CampusMapIntent =
  | 'specific_school'
  | 'location_only'
  | 'major_only'
  | 'location_and_major';

export interface CampusMapParsedQuery {
  intent: CampusMapIntent;
  schoolQueries: string[];
  locations: string[];
  majors: string[];
  summary: string;
}

export type CampusMapCameraAction =
  | { type: 'vietnamOverview'; center: [number, number]; zoom: number }
  | { type: 'flyTo'; center: [number, number]; zoom: number; targetCampusId: string }
  | { type: 'fitBounds'; bounds: [[number, number], [number, number]]; maxZoom: number };

export interface CampusMapResultItem extends CampusCoordinateEntry {
  matchedMajors: string[];
  matchReason: string;
}

export interface CampusMapSearchResult {
  status: 'success' | 'empty';
  intent: CampusMapIntent;
  parsed: CampusMapParsedQuery;
  items: CampusMapResultItem[];
  camera: CampusMapCameraAction;
  summary: string;
  aliasNotice?: string;
  usedFallback: boolean;
  fallbackNotice?: string;
  nationwideCount?: number;
  emptyReason?: string;
}

export const VIETNAM_OVERVIEW_CAMERA: Extract<CampusMapCameraAction, { type: 'vietnamOverview' }> = {
  type: 'vietnamOverview',
  center: [16.047, 108.206],
  zoom: 5.5
};

const CAMPUS_MAP_SYSTEM_PROMPT = `Bạn là bộ phân tích ngữ nghĩa truy vấn Bản đồ Cơ sở Đại học Việt Nam (NX NEXORA).
Hãy phân tích câu hỏi của thí sinh và trả về DUY NHẤT 1 đối tượng JSON hợp lệ theo đúng schema sau (không kèm markdown hoặc văn bản ngoài JSON):
{
  "intent": "specific_school" | "location_only" | "major_only" | "location_and_major",
  "schoolQueries": ["tên hoặc mã trường nêu trong mô tả, nếu có"],
  "locations": ["tỉnh/thành phố hoặc vùng miền: Hà Nội, Cần Thơ, Đà Nẵng, TP. Hồ Chí Minh, Miền Bắc, Miền Trung, Miền Nam, ĐBSCL..."],
  "majors": ["ngành hoặc nhóm ngành: CNTT, Y khoa, Logistics, Công an, Sư phạm, Trí tuệ nhân tạo..."],
  "summary": "Câu giải thích ngắn gọn bằng tiếng Việt (1-2 câu)"
}
Quy tắc phân loại intent:
- Nếu hỏi trường cụ thể (VD: "ĐH FPT Cần Thơ", "Bách khoa Hà Nội nằm ở đâu", "Y Dược Cần Thơ") -> "specific_school" (vẫn giữ tỉnh trong "locations" nếu có nói tới phân hiệu/cơ sở ở tỉnh đó).
- Nếu chỉ hỏi địa điểm (VD: "Tìm trường ở Cần Thơ", "Các trường tại Hải Phòng") -> "location_only".
- Nếu chỉ hỏi ngành/nhóm ngành mà KHÔNG có địa điểm (VD: "Các trường đào tạo Y khoa", "Ngành Trí tuệ nhân tạo") -> "major_only" (để "locations": []).
- Nếu có CẢ địa điểm/vùng miền VÀ ngành/nhóm ngành (VD: "Trường CNTT ở Đà Nẵng", "Các trường Công an khu vực phía Nam") -> "location_and_major".`;

// =========================================================================
// TIỀN XỬ LÝ CHỈ MỤC TÌM KIẾM TỐC ĐỘ O(1)
// =========================================================================

const INSTITUTION_BY_CODE = new Map(
  AUDITED_INSTITUTIONS_300.map((inst) => [inst.institution_code, inst])
);

const INSTITUTION_NORMS = AUDITED_INSTITUTIONS_300.filter(
  (inst) =>
    inst.institution_status !== 'MERGED_HISTORICAL' &&
    inst.institution_status !== 'DUPLICATE_BRANCH_ROW'
).map((inst) => {
  const cleanedShort = removeVietnameseTones(
    inst.official_name
      .replace(/^trường\s+đại\s+học\s+/i, '')
      .replace(/^đại\s+học\s+/i, '')
      .replace(/^học\s+viện\s+/i, '')
  );
  return {
    code: inst.institution_code,
    officialName: inst.official_name,
    normName: removeVietnameseTones(inst.official_name),
    shortNormName: cleanedShort,
    sector: inst.primary_sector
  };
});

interface MajorRecordSummary {
  name: string;
  norm: string;
}

const MAJORS_BY_INSTITUTION = new Map<string, MajorRecordSummary[]>();
const SEEN_MAJOR_KEY_BY_INST = new Map<string, Set<string>>();

for (const rec of AUDITED_MAJOR_METHOD_SCORING_DB) {
  if (!rec.institution_code || !rec.audited_major_name) continue;
  const code = rec.institution_code.toUpperCase();
  const norm = removeVietnameseTones(rec.audited_major_name);
  let seen = SEEN_MAJOR_KEY_BY_INST.get(code);
  if (!seen) {
    seen = new Set<string>();
    SEEN_MAJOR_KEY_BY_INST.set(code, seen);
    MAJORS_BY_INSTITUTION.set(code, []);
  }
  if (!seen.has(norm)) {
    seen.add(norm);
    MAJORS_BY_INSTITUTION.get(code)!.push({
      name: rec.audited_major_name,
      norm
    });
  }
}

const PROVINCE_PHRASE_ALIASES: Array<{ phrase: string; value: string; isBoundaryWord?: boolean }> = [
  { phrase: 'dong bang song cuu long', value: 'REGION:DBSCL' },
  { phrase: 'ba ria vung tau', value: 'TP. Hồ Chí Minh' },
  { phrase: 'thua thien hue', value: 'TP. Huế' },
  { phrase: 'tp ho chi minh', value: 'TP. Hồ Chí Minh' },
  { phrase: 'tp hcm', value: 'TP. Hồ Chí Minh' },
  { phrase: 'ho chi minh', value: 'TP. Hồ Chí Minh' },
  { phrase: 'tphcm', value: 'TP. Hồ Chí Minh', isBoundaryWord: true },
  { phrase: 'sai gon', value: 'TP. Hồ Chí Minh' },
  { phrase: 'dong nam bo', value: 'REGION:NAM' },
  { phrase: 'mien nam', value: 'REGION:NAM' },
  { phrase: 'phia nam', value: 'REGION:NAM' },
  { phrase: 'mien bac', value: 'REGION:BAC' },
  { phrase: 'phia bac', value: 'REGION:BAC' },
  { phrase: 'mien trung', value: 'REGION:TRUNG' },
  { phrase: 'tay nguyen', value: 'REGION:TRUNG' },
  { phrase: 'mien tay', value: 'REGION:DBSCL' },
  { phrase: 'dbscl', value: 'REGION:DBSCL', isBoundaryWord: true },
  { phrase: 'can tho', value: 'TP. Cần Thơ' },
  { phrase: 'ha noi', value: 'TP. Hà Nội' },
  { phrase: 'da nang', value: 'TP. Đà Nẵng' },
  { phrase: 'hai phong', value: 'TP. Hải Phòng' },
  { phrase: 'an giang', value: 'An Giang' },
  { phrase: 'bac giang', value: 'Bắc Ninh' },
  { phrase: 'bac kan', value: 'Thái Nguyên' },
  { phrase: 'bac ninh', value: 'Bắc Ninh' },
  { phrase: 'bac lieu', value: 'Cà Mau' },
  { phrase: 'ben tre', value: 'Vĩnh Long' },
  { phrase: 'binh dinh', value: 'Gia Lai' },
  { phrase: 'quy nhon', value: 'Gia Lai' },
  { phrase: 'binh duong', value: 'TP. Hồ Chí Minh' },
  { phrase: 'binh phuoc', value: 'Đồng Nai' },
  { phrase: 'binh thuan', value: 'Lâm Đồng' },
  { phrase: 'ca mau', value: 'Cà Mau' },
  { phrase: 'cao bang', value: 'Cao Bằng' },
  { phrase: 'dak lak', value: 'Đắk Lắk' },
  { phrase: 'dak nong', value: 'Lâm Đồng' },
  { phrase: 'dien bien', value: 'Điện Biên' },
  { phrase: 'buon ma thuot', value: 'Đắk Lắk' },
  { phrase: 'dong nai', value: 'Đồng Nai' },
  { phrase: 'dong thap', value: 'Đồng Tháp' },
  { phrase: 'gia lai', value: 'Gia Lai' },
  { phrase: 'ha giang', value: 'Tuyên Quang' },
  { phrase: 'ha nam', value: 'Ninh Bình' },
  { phrase: 'ha tinh', value: 'Hà Tĩnh' },
  { phrase: 'hai duong', value: 'TP. Hải Phòng' },
  { phrase: 'hau giang', value: 'TP. Cần Thơ' },
  { phrase: 'hoa binh', value: 'Phú Thọ' },
  { phrase: 'hung yen', value: 'Hưng Yên' },
  { phrase: 'khanh hoa', value: 'Khánh Hòa' },
  { phrase: 'nha trang', value: 'Khánh Hòa' },
  { phrase: 'kien giang', value: 'An Giang' },
  { phrase: 'kon tum', value: 'Quảng Ngãi' },
  { phrase: 'lai chau', value: 'Lai Châu' },
  { phrase: 'lam dong', value: 'Lâm Đồng' },
  { phrase: 'lang son', value: 'Lạng Sơn' },
  { phrase: 'da lat', value: 'Lâm Đồng' },
  { phrase: 'lao cai', value: 'Lào Cai' },
  { phrase: 'long an', value: 'Tây Ninh' },
  { phrase: 'nam dinh', value: 'Ninh Bình' },
  { phrase: 'nghe an', value: 'Nghệ An' },
  { phrase: 'ninh binh', value: 'Ninh Bình' },
  { phrase: 'ninh thuan', value: 'Khánh Hòa' },
  { phrase: 'phu tho', value: 'Phú Thọ' },
  { phrase: 'phu yen', value: 'Đắk Lắk' },
  { phrase: 'quang binh', value: 'Quảng Trị' },
  { phrase: 'quang nam', value: 'TP. Đà Nẵng' },
  { phrase: 'quang ngai', value: 'Quảng Ngãi' },
  { phrase: 'quang ninh', value: 'Quảng Ninh' },
  { phrase: 'quang tri', value: 'Quảng Trị' },
  { phrase: 'soc trang', value: 'TP. Cần Thơ' },
  { phrase: 'son la', value: 'Sơn La' },
  { phrase: 'tay ninh', value: 'Tây Ninh' },
  { phrase: 'thai binh', value: 'Hưng Yên' },
  { phrase: 'thai nguyen', value: 'Thái Nguyên' },
  { phrase: 'thanh hoa', value: 'Thanh Hóa' },
  { phrase: 'tien giang', value: 'Đồng Tháp' },
  { phrase: 'tra vinh', value: 'Vĩnh Long' },
  { phrase: 'tuyen quang', value: 'Tuyên Quang' },
  { phrase: 'vinh long', value: 'Vĩnh Long' },
  { phrase: 'vinh phuc', value: 'Phú Thọ' },
  { phrase: 'yen bai', value: 'Lào Cai' },
  { phrase: 'vung tau', value: 'TP. Hồ Chí Minh' },
  { phrase: 'tp hue', value: 'TP. Huế' },
  { phrase: 'hue', value: 'TP. Huế', isBoundaryWord: true },
  { phrase: 'hcm', value: 'TP. Hồ Chí Minh', isBoundaryWord: true }
];

interface MajorLexiconRule {
  canonical: string;
  triggers: string[];
  matchTokens: string[];
  sectors?: string[];
  policeOnly?: boolean;
  militaryOnly?: boolean;
}

const MAJOR_LEXICON_RULES: MajorLexiconRule[] = [
  {
    canonical: 'Trí tuệ nhân tạo',
    triggers: ['tri tue nhan tao', 'artificial intelligence'],
    matchTokens: ['tri tue nhan tao', 'ai ']
  },
  {
    canonical: 'Công nghệ thông tin',
    triggers: ['cong nghe thong tin', 'cntt', 'it ', 'khoa hoc may tinh', 'ky thuat phan mem', 'an toan thong tin'],
    matchTokens: ['cong nghe thong tin', 'khoa hoc may tinh', 'ky thuat phan mem', 'an toan thong tin', 'he thong thong tin', 'mang may tinh', 'tri tue nhan tao', 'khoa hoc du lieu'],
    sectors: ['CNTT_BAN_DAN_AI']
  },
  {
    canonical: 'Vi mạch bán dẫn',
    triggers: ['ban dan', 'vi mach'],
    matchTokens: ['vi mach', 'ban dan', 'dien tu vien thong'],
    sectors: ['CNTT_BAN_DAN_AI']
  },
  {
    canonical: 'Công an nhân dân',
    triggers: ['cong an', 'canh sat', 'an ninh nhan dan', 'cand', 'phong chay chua chay', 'pccc'],
    matchTokens: ['nghiep vu an ninh', 'nghiep vu canh sat', 'phong chay', 'ky thuat cong an', 'xay dung dang va chinh quyen nha nuoc', 'cong an'],
    policeOnly: true
  },
  {
    canonical: 'Quân đội / Sĩ quan',
    triggers: ['quan doi', 'si quan', 'quoc phong', 'bien phong'],
    matchTokens: ['si quan', 'quan su', 'chi huy', 'hau can quan', 'bien phong'],
    militaryOnly: true
  },
  {
    canonical: 'Y khoa & Y Dược',
    triggers: ['y khoa', 'y duoc', 'rang ham mat', 'y hoc co truyen', 'y hoc du phong', 'duoc hoc', 'dieu duong', 'bac si'],
    matchTokens: ['y khoa', 'rang ham mat', 'duoc hoc', 'y hoc co truyen', 'dieu duong', 'ky thuat xet nghiem y hoc', 'y te cong cong'],
    sectors: ['Y_DUOC_SUC_KHOE']
  },
  {
    canonical: 'Logistics & Chuỗi cung ứng',
    triggers: ['logistics', 'chuoi cung ung', 'khai thac van tai'],
    matchTokens: ['logistics', 'chuoi cung ung', 'khai thac van tai', 'kinh te van tai']
  },
  {
    canonical: 'Sư phạm Âm nhạc',
    triggers: ['su pham am nhac', 'am nhac'],
    matchTokens: ['su pham am nhac', 'am nhac', 'thanh nhac']
  },
  {
    canonical: 'Sư phạm',
    triggers: ['su pham', 'giao duc tieu hoc', 'giao duc mam non'],
    matchTokens: ['su pham', 'giao duc tieu hoc', 'giao duc mam non'],
    sectors: ['SU_PHAM_GIAO_DUC']
  },
  {
    canonical: 'Luật',
    triggers: ['luat kinh te', 'nganh luat', 'luat hoc', 'truong luat', 'luat'],
    matchTokens: ['luat', 'phap luat'],
    sectors: ['LUAT_HANH_CHINH']
  },
  {
    canonical: 'Kinh tế & Quản trị',
    triggers: ['kinh te', 'quan tri kinh doanh', 'tai chinh', 'ke toan', 'kiem toan', 'marketing', 'ngan hang', 'thuong mai'],
    matchTokens: ['kinh te', 'quan tri', 'tai chinh', 'ke toan', 'marketing', 'kinh doanh quoc te'],
    sectors: ['KINH_TE_QUAN_TRI']
  },
  {
    canonical: 'Kiến trúc & Xây dựng',
    triggers: ['kien truc', 'xay dung', 'quy hoach'],
    matchTokens: ['kien truc', 'ky thuat xay dung', 'quy hoach vung va do thi']
  },
  {
    canonical: 'Báo chí & Truyền thông',
    triggers: ['bao chi', 'truyen thong', 'quan he cong chung'],
    matchTokens: ['bao chi', 'truyen thong', 'quan he cong chung']
  },
  {
    canonical: 'Kỹ thuật Ô tô & Cơ khí',
    triggers: ['o to', 'co khi', 'co dien tu', 'tu dong hoa'],
    matchTokens: ['ky thuat o to', 'cong nghe ky thuat o to', 'ky thuat co khi', 'co dien tu', 'tu dong hoa'],
    sectors: ['KY_THUAT_CONG_NGHE']
  },
  {
    canonical: 'Ngôn ngữ Anh',
    triggers: ['ngon ngu anh', 'tieng anh'],
    matchTokens: ['ngon ngu anh'],
    sectors: ['NGON_NGU_QUOC_TE']
  }
];

const SCHOOL_NAME_HINTS: Array<{ pattern: RegExp; code: string }> = [
  { pattern: /\b(fpt|dai hoc fpt|dh fpt)\b/, code: 'FPT' },
  { pattern: /\b(rmit|dai hoc rmit)\b/, code: 'RMU' },
  { pattern: /\b(bach khoa ha noi|bkhn|hust)\b/, code: 'BKA' },
  { pattern: /\b(bach khoa hcm|bach khoa tp hcm|hcmut|qsb)\b/, code: 'QSB' },
  { pattern: /\b(bach khoa da nang)\b/, code: 'DDK' },
  { pattern: /\b(kinh te quoc dan|neu)\b/, code: 'KHA' },
  { pattern: /\b(ngoai thuong|ftu)\b/, code: 'NTH' },
  { pattern: /\b(kinh te tp ?hcm|kinh te ho chi minh|ueh)\b/, code: 'KSA' },
  { pattern: /\b(y ha noi|dai hoc y ha noi|hmu)\b/, code: 'YHB' },
  { pattern: /\b(y duoc tp ?hcm|y duoc ho chi minh|yds)\b/, code: 'YDS' },
  { pattern: /\b(y duoc can tho|yct)\b/, code: 'YCT' },
  { pattern: /\b(dai hoc can tho|dh can tho|ctu)\b/, code: 'TCT' },
  { pattern: /\b(su pham ha noi|hnue)\b/, code: 'SPH' },
  { pattern: /\b(su pham tp ?hcm|hcmue)\b/, code: 'SPS' },
  { pattern: /\b(su pham ky thuat tp ?hcm|hcmute|spk)\b/, code: 'SPK' },
  { pattern: /\b(cong nghe thong tin.*dhqg|uit)\b/, code: 'QSC' },
  { pattern: /\b(buu chinh vien thong|ptit|bvh)\b/, code: 'BVH' },
  { pattern: /\b(hoc vien canh sat|csnd|csh)\b/, code: 'CSH' },
  { pattern: /\b(hoc vien an ninh|annd|anh)\b/, code: 'ANH' },
  { pattern: /\b(dai hoc canh sat|css)\b/, code: 'CSS' },
  { pattern: /\b(dai hoc an ninh|ans)\b/, code: 'ANS' },
  { pattern: /\b(kien truc tp ?hcm|kien truc ho chi minh|kts)\b/, code: 'KTS' },
  { pattern: /\b(duy tan|dtu)\b/, code: 'DTU' },
  { pattern: /\b(thang long|dtl)\b/, code: 'DTL' },
  { pattern: /\b(phenikaa|pka)\b/, code: 'PKA' },
  { pattern: /\b(vinuni|vin ?uni)\b/, code: 'VIN' },
  { pattern: /\b(buv|anh quoc viet nam)\b/, code: 'BUV' },
  { pattern: /\b(hang hai|hhp)\b/, code: 'HHP' }
];

function containsPhrase(normText: string, phrase: string, isBoundaryWord = false): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (isBoundaryWord) {
    return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(normText);
  }
  return new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`).test(normText) || (!phrase.includes(' ') && false) || normText.includes(` ${phrase} `) || normText === phrase || normText.startsWith(`${phrase} `) || normText.endsWith(` ${phrase}`);
}

export function extractLocationsFromText(rawText: string): string[] {
  const norm = removeVietnameseTones(rawText);
  if (!norm) return [];
  const found: string[] = [];
  let working = ` ${norm} `;

  for (const item of PROVINCE_PHRASE_ALIASES) {
    if (containsPhrase(norm, item.phrase, item.isBoundaryWord)) {
      if (!found.includes(item.value)) {
        found.push(item.value);
      }
      working = working.replace(new RegExp(`\\b${item.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), ' ');
    }
  }

  // Bổ sung nhận diện các biến thể tỉnh viết chuẩn qua normalizeProvinceKey
  if (found.length === 0) {
    const tokens = norm.split(' ');
    for (let len = 3; len >= 2; len--) {
      for (let i = 0; i <= tokens.length - len; i++) {
        const sub = tokens.slice(i, i + len).join(' ');
        const pKey = normalizeProvinceKey(sub);
        if (pKey && PROVINCE_CENTROIDS_34[pKey]) {
          const label = PROVINCE_CENTROIDS_34[pKey].label;
          if (!found.includes(label)) found.push(label);
        }
      }
    }
  }

  return found;
}

export function extractMajorsFromText(rawText: string): string[] {
  const norm = ` ${removeVietnameseTones(rawText)} `;
  const found: string[] = [];
  const matchedTriggers: string[] = [];

  for (const rule of MAJOR_LEXICON_RULES) {
    for (const trig of rule.triggers) {
      const cleanTrig = trig.trim();
      const matched = new RegExp(`(?:^|\\s)${cleanTrig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s|,|\\.)`).test(norm);
      if (matched) {
        const coveredByMoreSpecific = matchedTriggers.some((prev) => prev.includes(cleanTrig));
        if (!coveredByMoreSpecific && !found.includes(rule.canonical)) {
          found.push(rule.canonical);
          matchedTriggers.push(cleanTrig);
        }
        break;
      }
    }
  }

  // Fallback lấy tên ngành tự do sau chữ "ngành" nếu chưa nằm trong bảng từ khóa sẵn
  if (found.length === 0) {
    const m = norm.match(/\bnganh\s+([a-z0-9\s]{3,40}?)(?:\s+(?:o|tai|khu vuc|mien|phia|vung|cua)\b|$)/);
    if (m && m[1]) {
      const candidate = m[1].trim();
      if (candidate.length >= 3) found.push(candidate);
    }
  }

  return found;
}

export function extractSchoolQueriesFromText(rawText: string, detectedLocations: string[]): string[] {
  const foundCodes: string[] = [];
  const norm = removeVietnameseTones(rawText);

  // 1. Mã trường viết hoa trong câu gốc (VD: BKA, FPT, KHA, CSH)
  const rawTokens = String(rawText || '').split(/[\s,.;:!?()]+/).filter(Boolean);
  for (const tok of rawTokens) {
    const upper = tok.toUpperCase();
    if (/^[A-Z0-9]{3,5}$/.test(upper) && upper === tok && (INSTITUTION_BY_CODE.has(upper) || INSTITUTION_CODE_ALIASES[upper])) {
      const resolved = INSTITUTION_CODE_ALIASES[upper] || upper;
      if (INSTITUTION_BY_CODE.has(resolved) && !foundCodes.includes(resolved)) {
        foundCodes.push(resolved);
      }
    }
  }

  // 2. Tên viết tắt / tên phổ thông đặc trưng
  for (const hint of SCHOOL_NAME_HINTS) {
    if (hint.pattern.test(norm) && INSTITUTION_BY_CODE.has(hint.code) && !foundCodes.includes(hint.code)) {
      foundCodes.push(hint.code);
    }
  }

  // 3. Khớp trực tiếp tên trường đầy đủ khi người dùng hỏi đích danh 1 trường
  if (foundCodes.length === 0 && /\b(dh|dai hoc|hoc vien|truong)\b/.test(norm)) {
    const hasGenericPlural = /\b(cac truong|nhung truong|tim truong|truong nao|truong dao tao)\b/.test(norm);
    const hasLocationPrepositionBeforeCity = /\b(o|tai|khu vuc|vung|mien|phia)\s+/.test(norm);
    if (!hasGenericPlural) {
      for (const inst of INSTITUTION_NORMS) {
        const isPureProvinceName = Boolean(PROVINCE_CENTROIDS_34[normalizeProvinceKey(inst.shortNormName)]);
        if (isPureProvinceName) {
          // Chỉ coi "Đại học Cần Thơ" / "ĐH Đà Nẵng" là tên trường khi đứng liền ngay sau "đh/đại học"
          if (!hasLocationPrepositionBeforeCity && new RegExp(`\\b(dh|dai hoc)\\s+${inst.shortNormName}\\b`).test(norm)) {
            if (!foundCodes.includes(inst.code)) foundCodes.push(inst.code);
          }
          continue;
        }
        if (inst.shortNormName.length >= 6 && norm.includes(inst.shortNormName)) {
          if (!foundCodes.includes(inst.code)) foundCodes.push(inst.code);
        }
      }
    }
  }

  // Tránh nhận nhầm "Cần Thơ" trong "Tìm trường ở Cần Thơ" thành ĐH Cần Thơ
  if (detectedLocations.length > 0 && /\b(cac truong|tim truong|truong nao|truong dao tao)\b/.test(norm)) {
    return foundCodes.filter((c) => c !== 'TCT' || /\b(dai hoc can tho|dh can tho|ctu|tct)\b/.test(norm));
  }

  return foundCodes;
}

/**
 * Bộ phân tích ngữ nghĩa cục bộ (Fallback 0-cost không phụ thuộc mạng hay API key)
 */
export function parseCampusQueryLocally(rawQuery: string): CampusMapParsedQuery {
  const cleaned = String(rawQuery || '').trim();
  const locations = extractLocationsFromText(cleaned);
  const schoolQueries = extractSchoolQueriesFromText(cleaned, locations);
  const majors = extractMajorsFromText(cleaned);

  let intent: CampusMapIntent = 'location_only';
  if (schoolQueries.length > 0) {
    intent = 'specific_school';
  } else if (majors.length > 0 && locations.length > 0) {
    intent = 'location_and_major';
  } else if (majors.length > 0) {
    intent = 'major_only';
  } else {
    intent = 'location_only';
  }

  let summary = '';
  if (intent === 'specific_school') {
    summary = `Đang hiển thị vị trí cơ sở thực tế của ${schoolQueries.join(', ')}${locations.length ? ` tại ${locations.join(', ')}` : ''}.`;
  } else if (intent === 'location_and_major') {
    summary = `Đã lọc các trường đào tạo nhóm ${majors.join(', ')} tại ${locations.join(', ')}.`;
  } else if (intent === 'major_only') {
    summary = `Hiển thị phân bố toàn quốc các trường đại học đào tạo ${majors.join(', ')}.`;
  } else {
    summary = locations.length > 0
      ? `Danh sách các cơ sở đại học tại ${locations.join(', ')}.`
      : `Kết quả tra cứu bản đồ cơ sở đại học trên toàn quốc.`;
  }

  return {
    intent,
    schoolQueries,
    locations,
    majors,
    summary
  };
}

function formatLocationDisplay(loc: string): string {
  if (loc === 'REGION:BAC') return 'Miền Bắc';
  if (loc === 'REGION:TRUNG') return 'Miền Trung';
  if (loc === 'REGION:NAM') return 'Khu vực phía Nam';
  if (loc === 'REGION:DBSCL') return 'ĐBSCL';
  return loc;
}

function normalizeLocationToken(loc: string): string {
  const raw = String(loc || '').trim();
  if (!raw) return '';
  if (raw.startsWith('REGION:')) return raw;
  const norm = removeVietnameseTones(raw);
  if (/\b(mien bac|phia bac|bac bo)\b/.test(norm)) return 'REGION:BAC';
  if (/\b(mien trung|tay nguyen|trung bo)\b/.test(norm)) return 'REGION:TRUNG';
  if (/\b(mien nam|phia nam|dong nam bo)\b/.test(norm)) return 'REGION:NAM';
  if (/\b(dbscl|dong bang song cuu long|mien tay)\b/.test(norm)) return 'REGION:DBSCL';
  const pKey = normalizeProvinceKey(raw);
  if (pKey && PROVINCE_CENTROIDS_34[pKey]) {
    return PROVINCE_CENTROIDS_34[pKey].label;
  }
  return raw;
}

function detectLegacyProvinceNotice(rawQuery: string): string | undefined {
  const norm = removeVietnameseTones(rawQuery);
  if (!norm) return undefined;
  const notes: string[] = [];
  for (const item of PROVINCE_PHRASE_ALIASES) {
    if (item.value.startsWith('REGION:')) continue;
    if (containsPhrase(norm, item.phrase, item.isBoundaryWord)) {
      const resolved = resolveProvinceAlias(item.phrase);
      if (resolved.isLegacyAlias && resolved.legacyLabel && resolved.note) {
        const entry = `${resolved.legacyLabel} ${resolved.note}`;
        if (!notes.includes(entry)) notes.push(entry);
      }
    }
  }
  if (notes.length === 0) return undefined;
  return `Ánh xạ địa danh cũ (NQ 202/2025/QH15): ${notes.join(' · ')}.`;
}

const LEGACY_SUBPROVINCE_KEYWORDS: Array<{ triggers: string[]; campusTokens: string[] }> = [
  { triggers: ['binh dinh', 'quy nhon'], campusTokens: ['binh dinh', 'quy nhon', 'an phu thinh', 'dqn', 'fpt qn', 'fpt_quy_nhon'] },
  { triggers: ['kon tum'], campusTokens: ['kon tum', 'ddp'] },
  { triggers: ['ha nam', 'phu ly'], campusTokens: ['ha nam', 'phu ly', 'nam cao', 'sph_ha_nam'] },
  { triggers: ['nam dinh'], campusTokens: ['nam dinh', 'dkk_nam_dinh'] },
  { triggers: ['thai binh'], campusTokens: ['thai binh', 'ytb', 'dtb'] },
  { triggers: ['hai duong'], campusTokens: ['hai duong', 'chi linh', 'dhl', 'dkt'] },
  { triggers: ['bac giang'], campusTokens: ['bac giang', 'dbg'] },
  { triggers: ['ba ria', 'vung tau'], campusTokens: ['ba ria', 'vung tau', 'bvu', 'pvu'] },
  { triggers: ['binh duong'], campusTokens: ['binh duong', 'tdm', 'eiu', 'vgu', 'dbd'] },
  { triggers: ['soc trang'], campusTokens: ['soc trang'] },
  { triggers: ['hau giang'], campusTokens: ['hau giang', 'vtt'] },
];

function filterLegacySubProvinceCampuses(
  candidates: CampusCoordinateEntry[],
  rawQuery: string
): CampusCoordinateEntry[] {
  const qNorm = removeVietnameseTones(rawQuery);
  if (!qNorm || candidates.length <= 1) return candidates;
  for (const rule of LEGACY_SUBPROVINCE_KEYWORDS) {
    if (rule.triggers.some((t) => qNorm.includes(t))) {
      const matched = candidates.filter((c) => {
        const cText = removeVietnameseTones(`${c.campusId} ${c.institutionCode} ${c.campusName} ${c.address}`);
        return rule.campusTokens.some((tok) => cText.includes(tok));
      });
      if (matched.length > 0) return matched;
    }
  }
  return candidates;
}

function doesCampusMatchLocations(campus: CampusCoordinateEntry, locations: string[]): boolean {
  if (!locations || locations.length === 0) return true;
  const cProvKey = normalizeProvinceKey(campus.province);
  const cRegion = campus.region === 'UNKNOWN' ? getRegionFromProvinceCity(campus.province) : campus.region;

  for (const loc of locations) {
    const normalized = normalizeLocationToken(loc);
    if (!normalized) continue;
    if (normalized === 'REGION:BAC') {
      if (cRegion === 'BAC') return true;
    } else if (normalized === 'REGION:TRUNG') {
      if (cRegion === 'TRUNG') return true;
    } else if (normalized === 'REGION:NAM') {
      // Hỗ trợ tìm "khu vực phía Nam" gồm Đông Nam Bộ (TP.HCM, Đồng Nai, Bình Dương...)
      if (cRegion === 'NAM' || cRegion === 'DBSCL') return true;
    } else if (normalized === 'REGION:DBSCL') {
      if (cRegion === 'DBSCL') return true;
    } else {
      const targetKey = normalizeProvinceKey(normalized);
      if (targetKey && cProvKey && (cProvKey === targetKey || cProvKey.includes(targetKey) || targetKey.includes(cProvKey))) {
        return true;
      }
    }
  }
  return false;
}

function matchMajorsForInstitution(instCode: string, majorQueries: string[]): { matched: boolean; matchedMajors: string[] } {
  if (!majorQueries || majorQueries.length === 0) {
    return { matched: true, matchedMajors: [] };
  }
  const inst = INSTITUTION_BY_CODE.get(instCode);
  const instMajors = MAJORS_BY_INSTITUTION.get(instCode) || [];
  const matchedNames: string[] = [];

  for (const mq of majorQueries) {
    const qNorm = removeVietnameseTones(mq);
    if (!qNorm) continue;

    // Kiểm tra theo từ điển nhóm ngành trước (ưu tiên khớp đúng canonical trước khi mở rộng trigger)
    const exactRule = MAJOR_LEXICON_RULES.find((rule) => removeVietnameseTones(rule.canonical) === qNorm);
    const matchedRules = exactRule
      ? [exactRule]
      : MAJOR_LEXICON_RULES.filter((rule) =>
          rule.triggers.some((t) => qNorm.includes(t.trim()) || t.trim().includes(qNorm))
        );

    if (matchedRules.length > 0) {
      for (const rule of matchedRules) {
        if (rule.policeOnly) {
          if (CAND_INSTITUTION_CODES.has(instCode)) {
            matchedNames.push(...instMajors.slice(0, 3).map((m) => m.name));
            if (matchedNames.length === 0) matchedNames.push('Đào tạo khối Công an nhân dân');
          }
          continue;
        }
        if (rule.militaryOnly) {
          if (inst?.primary_sector === 'CONG_AN_QUAN_DOI' && !CAND_INSTITUTION_CODES.has(instCode)) {
            matchedNames.push(...instMajors.slice(0, 3).map((m) => m.name));
            if (matchedNames.length === 0) matchedNames.push('Đào tạo khối Quân đội');
          }
          continue;
        }
        for (const m of instMajors) {
          if (rule.matchTokens.some((tok) => m.norm.includes(tok.trim()))) {
            matchedNames.push(m.name);
          }
        }
        if (matchedNames.length === 0 && rule.sectors && inst && rule.sectors.includes(inst.primary_sector)) {
          matchedNames.push(...instMajors.slice(0, 2).map((m) => m.name));
        }
      }
    } else {
      // Tìm trực tiếp tên ngành người dùng nhập
      for (const m of instMajors) {
        if (m.norm.includes(qNorm) || qNorm.includes(m.norm)) {
          matchedNames.push(m.name);
        }
      }
    }
  }

  const deduped = Array.from(new Set(matchedNames));
  return { matched: deduped.length > 0, matchedMajors: deduped.slice(0, 6) };
}

function matchInstitutionsBySchoolQueries(schoolQueries: string[]): Set<string> {
  const matchedCodes = new Set<string>();
  for (const rawQ of schoolQueries) {
    const qTrim = String(rawQ || '').trim();
    if (!qTrim) continue;
    const upper = qTrim.toUpperCase();
    const BRANCH_PARENT_MAP: Record<string, string> = { NTS: 'NTH', YHT: 'YHB' };
    const resolvedAlias = BRANCH_PARENT_MAP[upper] || INSTITUTION_CODE_ALIASES[upper] || upper;
    if (INSTITUTION_BY_CODE.has(resolvedAlias)) {
      matchedCodes.add(resolvedAlias);
      continue;
    }

    const qNorm = removeVietnameseTones(qTrim);
    for (const hint of SCHOOL_NAME_HINTS) {
      if (hint.pattern.test(qNorm)) matchedCodes.add(hint.code);
    }
    for (const inst of INSTITUTION_NORMS) {
      if (
        inst.normName.includes(qNorm) ||
        (qNorm.length >= 5 && inst.shortNormName.includes(qNorm)) ||
        (inst.shortNormName.length >= 6 && qNorm.includes(inst.shortNormName))
      ) {
        matchedCodes.add(inst.code);
      }
    }
  }
  return matchedCodes;
}

function computeCameraForItems(intent: CampusMapIntent, items: CampusCoordinateEntry[]): CampusMapCameraAction {
  if (intent === 'major_only' || items.length === 0) {
    return VIETNAM_OVERVIEW_CAMERA;
  }
  if (items.length === 1) {
    return {
      type: 'flyTo',
      center: [items[0].lat, items[0].lng],
      zoom: 15,
      targetCampusId: items[0].campusId
    };
  }
  let minLat = items[0].lat;
  let maxLat = items[0].lat;
  let minLng = items[0].lng;
  let maxLng = items[0].lng;
  for (const item of items) {
    if (item.lat < minLat) minLat = item.lat;
    if (item.lat > maxLat) maxLat = item.lat;
    if (item.lng < minLng) minLng = item.lng;
    if (item.lng > maxLng) maxLng = item.lng;
  }
  const latPad = Math.max(0.03, (maxLat - minLat) * 0.14);
  const lngPad = Math.max(0.03, (maxLng - minLng) * 0.14);
  return {
    type: 'fitBounds',
    bounds: [
      [minLat - latPad, minLng - lngPad],
      [maxLat + latPad, maxLng + lngPad]
    ],
    maxZoom: 14
  };
}

/**
 * Thử gọi AI API hiện có (DeepSeek / Gemini / Groq) để bóc tách JSON ngữ nghĩa;
 * nếu lỗi, timeout hoặc chưa có key thì fallback về bộ phân tích cục bộ.
 */
async function parseCampusQueryWithAI(
  rawQuery: string,
  options?: { skipAI?: boolean }
): Promise<{ parsed: CampusMapParsedQuery; usedFallback: boolean; fallbackNotice?: string }> {
  const localParsed = parseCampusQueryLocally(rawQuery);
  if (options?.skipAI) {
    return { parsed: localParsed, usedFallback: false };
  }

  const groqKey = getStoredGroqKey();

  if (!groqKey) {
    return {
      parsed: localParsed,
      usedFallback: true,
      fallbackNotice: 'Đang dùng bộ phân tích ngữ nghĩa cục bộ Nexora.'
    };
  }

  try {
    let rawJsonText = '';
    const promptMsg = [{ role: 'user', content: `Phân tích truy vấn bản đồ trường đại học: "${rawQuery}"` }];

    const aiPromise = (async () => {
      const res = await callDirectGroqAPI(groqKey, promptMsg, CAMPUS_MAP_SYSTEM_PROMPT);
      return res.text;
    })();

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('AI_TIMEOUT')), 9500);
    });

    rawJsonText = await Promise.race([aiPromise, timeoutPromise]);
    const cleaned = rawJsonText.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    const jsonObj = JSON.parse(match ? match[0] : cleaned);

    const validIntents: CampusMapIntent[] = ['specific_school', 'location_only', 'major_only', 'location_and_major'];
    const aiIntent: CampusMapIntent = validIntents.includes(jsonObj?.intent) ? jsonObj.intent : localParsed.intent;
    const aiSchools = Array.isArray(jsonObj?.schoolQueries) ? jsonObj.schoolQueries.map(String).filter(Boolean) : [];
    const aiLocations = Array.isArray(jsonObj?.locations) ? jsonObj.locations.map(String).filter(Boolean) : [];
    const aiMajors = Array.isArray(jsonObj?.majors) ? jsonObj.majors.map(String).filter(Boolean) : [];
    const aiSummary = typeof jsonObj?.summary === 'string' && jsonObj.summary.trim() ? jsonObj.summary.trim() : localParsed.summary;

    // Hòa hợp với thực thể địa phương để bảo đảm không bỏ sót tỉnh/mã trường Việt Nam
    const mergedSchools = aiSchools.length > 0 ? aiSchools : localParsed.schoolQueries;
    const mergedLocations = aiLocations.length > 0 ? aiLocations.map(normalizeLocationToken) : localParsed.locations;
    const mergedMajors = aiMajors.length > 0 ? aiMajors : localParsed.majors;

    let finalIntent = aiIntent;
    if (mergedSchools.length > 0) finalIntent = 'specific_school';
    else if (mergedMajors.length > 0 && mergedLocations.length > 0) finalIntent = 'location_and_major';
    else if (mergedMajors.length > 0 && mergedLocations.length === 0) finalIntent = 'major_only';
    else if (mergedLocations.length > 0 && mergedMajors.length === 0) finalIntent = 'location_only';

    return {
      parsed: {
        intent: finalIntent,
        schoolQueries: mergedSchools,
        locations: mergedLocations,
        majors: mergedMajors,
        summary: aiSummary
      },
      usedFallback: false
    };
  } catch {
    return {
      parsed: localParsed,
      usedFallback: true,
      fallbackNotice: 'Kết nối AI tạm gián đoạn — đã tự động chuyển sang bộ đối chiếu cục bộ Nexora.'
    };
  }
}

/**
 * Thực thi truy vấn tìm kiếm bản đồ theo đúng 3 kịch bản hiển thị
 */
export async function resolveCampusMapSearch(
  rawQuery: string,
  options?: { skipAI?: boolean }
): Promise<CampusMapSearchResult> {
  const trimmed = String(rawQuery || '').trim();
  const activeCampuses = getActiveMapCampuses();

  if (!trimmed) {
    return {
      status: 'success',
      intent: 'location_only',
      parsed: {
        intent: 'location_only',
        schoolQueries: [],
        locations: [],
        majors: [],
        summary: 'Hiển thị toàn bộ các cơ sở đại học chính quy trên bản đồ Việt Nam.'
      },
      items: activeCampuses.map((c) => ({ ...c, matchedMajors: [], matchReason: c.province })),
      camera: VIETNAM_OVERVIEW_CAMERA,
      summary: 'Đang hiển thị toàn cảnh các cơ sở đại học trên lãnh thổ Việt Nam.',
      usedFallback: false
    };
  }

  const { parsed, usedFallback, fallbackNotice } = await parseCampusQueryWithAI(trimmed, options);
  const aliasNotice = detectLegacyProvinceNotice(trimmed);
  const normalizedLocations = parsed.locations.map(normalizeLocationToken).filter(Boolean);

  // TRƯỜNG HỢP 1A: TÌM TRƯỜNG CỤ THỂ (ưu tiên chọn đúng phân hiệu nếu có nhắc tỉnh/vùng)
  if (parsed.intent === 'specific_school' && parsed.schoolQueries.length > 0) {
    const matchedCodes = matchInstitutionsBySchoolQueries(parsed.schoolQueries);
    let candidates = activeCampuses.filter((c) => matchedCodes.has(c.institutionCode));

    if (normalizedLocations.length > 0) {
      const branchFiltered = candidates.filter((c) => doesCampusMatchLocations(c, normalizedLocations));
      if (branchFiltered.length > 0) {
        candidates = branchFiltered;
      }
    }

    if (candidates.length === 0) {
      return {
        status: 'empty',
        intent: 'specific_school',
        parsed,
        items: [],
        camera: VIETNAM_OVERVIEW_CAMERA,
        summary: `Không tìm thấy cơ sở nào khớp "${trimmed}".`,
        emptyReason: `Không tìm thấy cơ sở giáo dục khớp tên hoặc mã "${parsed.schoolQueries.join(', ')}"${normalizedLocations.length ? ` tại ${normalizedLocations.map(formatLocationDisplay).join(', ')}` : ''}.`,
        usedFallback,
        fallbackNotice,
        aliasNotice
      };
    }

    const resultItems: CampusMapResultItem[] = candidates.map((c) => {
      const mInfo = matchMajorsForInstitution(c.institutionCode, parsed.majors);
      return {
        ...c,
        matchedMajors: mInfo.matchedMajors,
        matchReason: `${c.campusName} · ${c.province}`
      };
    });

    return {
      status: 'success',
      intent: 'specific_school',
      parsed,
      items: resultItems,
      camera: computeCameraForItems('specific_school', resultItems),
      summary: `Đã định vị ${resultItems.length} cơ sở của ${Array.from(matchedCodes).join(', ')}${normalizedLocations.length ? ` tại ${normalizedLocations.map(formatLocationDisplay).join(', ')}` : ''}.`,
      usedFallback,
      fallbackNotice,
      aliasNotice
    };
  }

  // TRƯỜNG HỢP 1B: CHỈ CÓ VỊ TRÍ / ĐỊA ĐIỂM
  if (parsed.intent === 'location_only' && normalizedLocations.length > 0) {
    const candidates = filterLegacySubProvinceCampuses(
      activeCampuses.filter((c) => doesCampusMatchLocations(c, normalizedLocations)),
      trimmed
    );
    if (candidates.length === 0) {
      return {
        status: 'empty',
        intent: 'location_only',
        parsed,
        items: [],
        camera: VIETNAM_OVERVIEW_CAMERA,
        summary: `Chưa ghi nhận cơ sở đại học chính quy tại ${normalizedLocations.map(formatLocationDisplay).join(', ')} trong danh bạ 300 trường.`,
        emptyReason: `Hiện chưa có cơ sở đại học trong danh bạ 300 trường tại ${normalizedLocations.map(formatLocationDisplay).join(', ')}.`,
        usedFallback,
        fallbackNotice,
        aliasNotice
      };
    }

    const resultItems: CampusMapResultItem[] = candidates.map((c) => ({
      ...c,
      matchedMajors: [],
      matchReason: `Cơ sở tại ${c.province}`
    }));

    return {
      status: 'success',
      intent: 'location_only',
      parsed,
      items: resultItems,
      camera: computeCameraForItems('location_only', resultItems),
      summary: `Tìm thấy ${resultItems.length} cơ sở đại học tại ${normalizedLocations.map(formatLocationDisplay).join(', ')}.`,
      usedFallback,
      fallbackNotice,
      aliasNotice
    };
  }

  // Lọc theo ngành (phục vụ Trường hợp 2 & Trường hợp 3)
  const majorMatchedByCode = new Map<string, string[]>();
  for (const inst of AUDITED_INSTITUTIONS_300) {
    if (inst.institution_status === 'MERGED_HISTORICAL' || inst.institution_status === 'DUPLICATE_BRANCH_ROW') continue;
    const res = matchMajorsForInstitution(inst.institution_code, parsed.majors);
    if (res.matched) {
      majorMatchedByCode.set(inst.institution_code, res.matchedMajors);
    }
  }

  // TRƯỜNG HỢP 2: CHỈ CÓ NGÀNH / NHÓM NGÀNH (KHÔNG NÊU ĐỊA ĐIỂM) -> Giữ toàn cảnh Việt Nam
  if (parsed.intent === 'major_only' || normalizedLocations.length === 0) {
    const nationwideItems: CampusMapResultItem[] = activeCampuses
      .filter((c) => majorMatchedByCode.has(c.institutionCode))
      .map((c) => ({
        ...c,
        matchedMajors: majorMatchedByCode.get(c.institutionCode) || [],
        matchReason: (majorMatchedByCode.get(c.institutionCode) || []).slice(0, 2).join(' · ') || c.province
      }));

    if (nationwideItems.length === 0) {
      return {
        status: 'empty',
        intent: 'major_only',
        parsed,
        items: [],
        camera: VIETNAM_OVERVIEW_CAMERA,
        summary: `Không tìm thấy trường đào tạo ngành khớp "${trimmed}".`,
        emptyReason: `Chưa tìm thấy ngành đào tạo khớp với "${parsed.majors.join(', ') || trimmed}" trong CSDL 300 trường.`,
        usedFallback,
        fallbackNotice
      };
    }

    const uniqueInsts = new Set(nationwideItems.map((i) => i.institutionCode)).size;
    return {
      status: 'success',
      intent: 'major_only',
      parsed,
      items: nationwideItems,
      camera: VIETNAM_OVERVIEW_CAMERA,
      summary: `Tìm thấy ${uniqueInsts} trường (${nationwideItems.length} cơ sở) đào tạo ${parsed.majors.join(', ')} trải khắp Việt Nam.`,
      usedFallback,
      fallbackNotice
    };
  }

  // TRƯỜNG HỢP 3: KẾT HỢP CẢ VỊ TRÍ VÀ NGÀNH / NHÓM NGÀNH
  const rawLocationMajorCandidates = activeCampuses.filter(
    (c) => majorMatchedByCode.has(c.institutionCode) && doesCampusMatchLocations(c, normalizedLocations)
  );
  const intersectedItems: CampusMapResultItem[] = filterLegacySubProvinceCampuses(
    rawLocationMajorCandidates,
    trimmed
  ).map((c) => ({
      ...c,
      matchedMajors: majorMatchedByCode.get(c.institutionCode) || [],
      matchReason: `${c.province} · ${(majorMatchedByCode.get(c.institutionCode) || []).slice(0, 2).join(', ')}`
    }));

    if (intersectedItems.length === 0) {
    const nationwideCount = activeCampuses.filter((c) => majorMatchedByCode.has(c.institutionCode)).length;
    const locLabel = normalizedLocations.map(formatLocationDisplay).join(', ');
    return {
      status: 'empty',
      intent: 'location_and_major',
      parsed,
      items: [],
      camera: VIETNAM_OVERVIEW_CAMERA,
      nationwideCount,
      summary: `Chưa có trường đào tạo ${parsed.majors.join(', ')} tại ${locLabel}.`,
      emptyReason: nationwideCount > 0
        ? `Hiện tại chưa có trường đào tạo ${parsed.majors.join(', ')} đặt cơ sở tại ${locLabel}. Toàn quốc hiện có ${nationwideCount} cơ sở đào tạo ngành này.`
        : `Không tìm thấy trường đào tạo ${parsed.majors.join(', ')} tại ${locLabel}.`,
      usedFallback,
      fallbackNotice,
      aliasNotice
    };
  }

  const uniqueSchools = new Set(intersectedItems.map((i) => i.institutionCode)).size;
  return {
    status: 'success',
    intent: 'location_and_major',
    parsed,
    items: intersectedItems,
    camera: computeCameraForItems('location_and_major', intersectedItems),
    summary: `Tìm thấy ${uniqueSchools} trường (${intersectedItems.length} cơ sở) đào tạo ${parsed.majors.join(', ')} tại ${normalizedLocations.map(formatLocationDisplay).join(', ')}.`,
    usedFallback,
    fallbackNotice,
    aliasNotice
  };
}
