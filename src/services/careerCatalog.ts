import seedData from '../data/seed_data.json';
import official2026ProgramEvidenceData from '../data/official2026ProgramEvidence.json';
import officialInstitutionTuitionFactsData from '../data/officialInstitutionTuitionFacts.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import type { Institution, MajorMethodScoringRecord } from '../data/admissionsAuditedEngine';
import { MAJORS_DATA } from '../data/mockData';
import { resolveAuditedCareerProspects } from './careerProspectsService';

export interface CareerCatalogEntry {
  id: string;
  codeTT09: string;
  codeTT74?: string;
  isOfficialCode: boolean;
  name: string;
  sector: string;
  admissionsCombos: string[];
  targetJobs: string[];
  institutionCodes: string[];
  programCount: number;
  admissionRecordCount: number;
}

export interface CareerProgramEntry {
  id: string;
  majorCode: string;
  name: string;
  sector: string;
  admissionsCombos: string[];
  institutionCode: string;
  institutionName: string;
  programId: string;
  verifiedYear?: number;
  city?: string;
  region?: string;
  sourceTitle?: string;
  sourceUrls?: string[];
}

interface SeedMajor {
  codeTT09: string;
  codeTT74?: string;
  name: string;
  sector?: string;
  admissionsCombos?: string[];
  targetJobs?: string[];
}

const normalizeName = (value: string): string => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[đĐ]/g, 'd')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const slugify = (value: string): string => normalizeName(value)
  .replace(/\s+/g, '-')
  .replace(/^-|-$/g, '');

const CANONICAL_NAME_BY_CODE: Record<string, string> = {
  '7480101': 'Khoa học máy tính',
  '7480102': 'Mạng máy tính và truyền thông dữ liệu',
  '7480103': 'Kỹ thuật phần mềm',
  '7480104': 'Hệ thống thông tin',
  '7480106': 'Kỹ thuật máy tính',
  '7480107': 'Trí tuệ nhân tạo',
  '7480109': 'Khoa học dữ liệu',
  '7480201': 'Công nghệ thông tin',
  '7480202': 'An toàn thông tin',
  '7460101': 'Toán học',
  '7520114': 'Kỹ thuật cơ điện tử',
  '7520130': 'Công nghệ kỹ thuật ô tô',
  '7520208': 'Kỹ thuật vi mạch bán dẫn',
  '7520216': 'Kỹ thuật điều khiển và tự động hóa',
  '7580101': 'Kiến trúc',
  '7580201': 'Kỹ thuật xây dựng',
  '7510605': 'Logistics và Quản lý chuỗi cung ứng',
  '7340101': 'Quản trị kinh doanh',
  '7340115': 'Marketing',
  '7340120': 'Kinh doanh quốc tế',
  '7340122': 'Thương mại điện tử',
  '7340201': 'Tài chính - Ngân hàng',
  '7340205': 'Công nghệ tài chính (Fintech)',
  '7340301': 'Kế toán',
  '7340302': 'Kiểm toán',
  '7310101': 'Kinh tế',
  '7310202': 'Xây dựng Đảng và chính quyền nhà nước',
  '7310206': 'Quan hệ quốc tế',
  '7310401': 'Tâm lý học',
  '7810101': 'Du lịch',
  '7810103': 'Quản trị dịch vụ du lịch và lữ hành',
  '7810201': 'Quản trị khách sạn',
  '7810301': 'Quản lý Thể dục Thể thao',
  '7320101': 'Báo chí',
  '7320104': 'Truyền thông đa phương tiện',
  '7320108': 'Quan hệ công chúng',
  '7380101': 'Luật',
  '7380107': 'Luật kinh tế',
  '7380108': 'Luật quốc tế',
  '7720101': 'Y khoa',
  '7720201': 'Dược học',
  '7720301': 'Điều dưỡng',
  '7720401': 'Dinh dưỡng',
  '7720501': 'Răng - Hàm - Mặt',
  '7720701': 'Y tế công cộng',
  '7140103': 'Tâm lý học giáo dục',
  '7140201': 'Giáo dục Mầm non',
  '7140202': 'Giáo dục Tiểu học',
  '7140209': 'Sư phạm Toán học',
  '7140210': 'Sư phạm Tin học',
  '7140217': 'Sư phạm Ngữ văn',
  '7140218': 'Sư phạm Lịch sử',
  '7140219': 'Sư phạm Địa lý',
  '7140220': 'Sư phạm Giáo dục Thể chất',
  '7140221': 'Sư phạm Âm nhạc',
  '7140222': 'Sư phạm Mỹ thuật',
  '7140231': 'Sư phạm Tiếng Anh',
  '7140246': 'Giáo dục công dân / Pháp luật',
  '7220201': 'Ngôn ngữ Anh',
  '7220204': 'Ngôn ngữ Trung Quốc',
  '7220209': 'Ngôn ngữ Nhật',
  '7220210': 'Ngôn ngữ Hàn Quốc',
  '7210205': 'Thanh nhạc',
  '7210208': 'Diễn viên sân khấu - điện ảnh',
  '7210242': 'Diễn viên múa',
  '7210243': 'Biên đạo múa',
  '7210244': 'Huấn luyện múa',
  '7210403': 'Thiết kế đồ họa',
  '7210404': 'Thiết kế thời trang',
  '7860101': 'Nghiệp vụ An ninh / Cảnh sát (Khối CAND)',
  '7860104': 'Điều tra hình sự',
  '7860201': 'Chỉ huy tham mưu Lục quân / Quân sự',
  '7860208': 'Kỹ sư quân sự / Kỹ thuật vũ khí',
  '7640101': 'Thú y',
  '7620105': 'Chăn nuôi',
  '7620109': 'Nông học',
  '7620201': 'Lâm nghiệp',
  '7620301': 'Nuôi trồng thủy sản',
  '7540101': 'Công nghệ thực phẩm',
  '7420101': 'Sinh học',
  '7420201': 'Công nghệ sinh học',
  '7850101': 'Quản lý tài nguyên và môi trường',
};

export function resolveStandard7DigitMajorCode(majorName: string, _sector?: string): string {
  const n = normalizeName(majorName);
  if (!n) return '';

  // 1. Pedagogy & Civic Education first so "Giáo dục pháp luật" / "Tâm lý học giáo dục" / "Sư phạm Tiếng Anh" never hijack Luật / Tâm lý học / Ngôn ngữ Anh
  const pedagogyRules: Array<[string[], string]> = [
    [['tam ly hoc giao duc', 'tam ly giao duc'], '7140103'],
    [['giao duc phap luat', 'giao duc cong dan'], '7140246'],
    [['su pham toan'], '7140209'],
    [['su pham ngu van', 'su pham van'], '7140217'],
    [['su pham tieng anh', 'su pham anh'], '7140231'],
    [['su pham tin hoc', 'su pham tin'], '7140210'],
    [['su pham lich su', 'su pham su'], '7140218'],
    [['su pham dia ly', 'su pham dia'], '7140219'],
    [['su pham giao duc the chat', 'giao duc the chat'], '7140220'],
    [['su pham am nhac', 'giao duc am nhac'], '7140221'],
    [['su pham my thuat', 'su pham mi thuat', 'giao duc my thuat'], '7140222'],
    [['giao duc tieu hoc'], '7140202'],
    [['giao duc mam non', 'su pham mam non'], '7140201'],
  ];
  for (const [kws, code] of pedagogyRules) {
    if (kws.some((kw) => n.includes(kw))) return code;
  }

  // 2. Military & Police before engineering ("Điều khiển Tàu chiến" is naval command, not 7520216)
  const defenseRules: Array<[string[], string]> = [
    [['dieu khien tau chien', 'chi huy tham muu', 'luc quan', 'hai quan', 'phong khong', 'bien phong', 'hau can quan su'], '7860201'],
    [['nghiep vu an ninh', 'nghiep vu canh sat', 'an ninh mang va phong', 'hau can cand', 'phong chay chua chay'], '7860101'],
    [['dieu tra hinh su'], '7860104'],
    [['ky su quan su', 'ky thuat vu khi', 'quan ly ky thuat he quan su'], '7860208'],
  ];
  for (const [kws, code] of defenseRules) {
    if (kws.some((kw) => n.includes(kw))) return code;
  }

  // 3. Language majors before Finance/Business ("Ngôn ngữ Anh (Tiếng Anh Tài chính - Ngân hàng)" -> 7220201)
  if (/^ngon ngu anh\b/.test(n) || n.includes('ngon ngu anh')) return '7220201';
  if (n.includes('ngon ngu trung')) return '7220204';
  if (n.includes('ngon ngu nhat')) return '7220209';
  if (n.includes('ngon ngu han')) return '7220210';

  // 4. Primary degree prefixes BEFORE substring tags inside parentheticals
  // e.g. "Khoa học máy tính (KHMT, AI, An ninh mạng, KTPM)" -> 7480101 (not 7480202)
  //      "Kinh doanh quốc tế (Logistics & Chuỗi cung ứng)" -> 7340120 (not 7510605)
  //      "Công nghệ thông tin (Khoa học dữ liệu và Trí tuệ nhân tạo)" -> 7480201
  if (/^khoa hoc may tinh\b/.test(n)) return '7480101';
  if (/^(kinh doanh quoc te|thuong mai quoc te)\b/.test(n)) return '7340120';
  if (/^cong nghe thong tin\b/.test(n)) return '7480201';
  if (/^tri tue nhan tao\b/.test(n)) return '7480107';
  if (/^khoa hoc du lieu\b/.test(n)) return '7480109';
  if (/^thiet ke do hoa\b/.test(n)) return '7210403';

  // 5. Food tech before nutrition ("Công nghệ Thực phẩm và Dinh dưỡng" -> 7540101)
  if (n.includes('cong nghe thuc pham')) return '7540101';

  const directRules: Array<[string[], string]> = [
    [['tri tue nhan tao'], '7480107'],
    [['khoa hoc du lieu'], '7480109'],
    [['an toan thong tin', 'an ninh mang', 'an toan khong gian mang'], '7480202'],
    [['khoa hoc may tinh'], '7480101'],
    [['ky thuat phan mem'], '7480103'],
    [['he thong thong tin'], '7480104'],
    [['ky thuat may tinh'], '7480106'],
    [['mang may tinh', 'truyen thong du lieu'], '7480102'],
    [['cong nghe thong tin'], '7480201'],
    [['vi mach', 'ban dan'], '7520208'],
    [['co dien tu'], '7520114'],
    [['tu dong hoa', 'ky thuat dieu khien'], '7520216'],
    [['cong nghe ky thuat o to', 'ky thuat o to'], '7520130'],
    [['kien truc'], '7580101'],
    [['logistics', 'chuoi cung ung'], '7510605'],
    [['fintech', 'cong nghe tai chinh'], '7340205'],
    [['kiem toan'], '7340302'],
    [['ke toan'], '7340301'],
    [['tai chinh ngan hang'], '7340201'],
    [['kinh doanh quoc te'], '7340120'],
    [['thuong mai dien tu'], '7340122'],
    [['quan tri kinh doanh'], '7340101'],
    [['marketing'], '7340115'],
    [['quan tri khach san'], '7810201'],
    [['quan tri dich vu du lich'], '7810103'],
    [['du lich'], '7810101'],
    [['quan he quoc te'], '7310206'],
    [['luat kinh te'], '7380107'],
    [['luat quoc te'], '7380108'],
    [['luat'], '7380101'],
    [['kinh te'], '7310101'],
    [['truyen thong da phuong tien'], '7320104'],
    [['bao chi'], '7320101'],
    [['quan he cong chung'], '7320108'],
    [['y khoa', 'bac si da khoa', 'bac si quan y', 'y sy quan y'], '7720101'],
    [['rang ham mat'], '7720501'],
    [['duoc hoc'], '7720201'],
    [['dieu duong'], '7720301'],
    [['dinh duong'], '7720401'],
    [['y te cong cong'], '7720701'],
    [['thiet ke do hoa'], '7210403'],
    [['thiet ke thoi trang'], '7210404'],
    [['thanh nhac'], '7210205'],
    [['dien vien san khau', 'san khau dien anh'], '7210208'],
    [['dien vien mua'], '7210242'],
    [['bien dao mua'], '7210243'],
    [['huan luyen mua'], '7210244'],
    [['quan ly the duc the thao'], '7810301'],
    [['tam ly hoc'], '7310401'],
    [['toan hoc', 'toan ung dung', 'toan tin'], '7460101'],
    [['xay dung dang', 'chinh quyen'], '7310202'],
    [['thu y'], '7640101'],
    [['nuoi trong thuy san'], '7620301'],
    [['benh hoc thuy san'], '7620302'],
    [['bao ve thuc vat'], '7620112'],
    [['lam nghiep'], '7620201'],
    [['nong hoc', 'khoa hoc cay trong'], '7620109'],
    [['chan nuoi'], '7620105'],
    [['cong nghe sinh hoc'], '7420201'],
    [['sinh hoc'], '7420101'],
    [['xay dung'], '7580201'],
    [['moi truong'], '7850101'],
  ];
  for (const [kws, code] of directRules) {
    if (kws.some((kw) => n.includes(kw))) return code;
  }
  return '';
}

const stripDegreePrefix = (value: string): string => String(value || '')
  .replace(/^(cử nhân|kỹ sư|bác sĩ|dược sĩ)\s+/i, '')
  .trim();

const baseNormalizeName = (value: string): string => normalizeName(
  stripDegreePrefix(value).replace(/\s*\([^)]*\)/g, ' ').replace(/\s*—.*$/, ' ')
);

const INSTITUTION_TUITION_OVERRIDES_MLN: Record<string, number> = {
  BUV: 350,
  RMU: 350,
  FUV: 450,
  VIN: 350,
  FPT: 58,
  UEF: 65,
  HSU: 65,
  HIU: 65,
  DTH: 65,
  DVL: 55,
  DKC: 45,
  NTT: 45,
  PKA: 36,
  DTU: 34,
  DNC: 38,
  DTD: 28,
  VTT: 20,
  YCT: 55,
  KCC: 16.6,
  // Public / Autonomous university verified midpoints (prevents flat ~29tr across distinct campuses)
  QHI: 37,
  QSC: 36,
  BKA: 34,
  QSB: 33,
  BVH: 32,
  KHA: 24,
  NTH: 30,
  KSA: 37,
  UEH: 37,
  DDK: 29,
  SPK: 32,
  IUH: 33,
  DCN: 24,
  GHA: 18,
  TLA: 20,
  GTA: 19,
  TCT: 31,
  LPH: 31,
  LPS: 37,
  TMU: 26,
  DKS: 21,
  DLS: 21,
  DAV: 39,
  YHB: 42,
  HMU: 42,
  HQT: 38,
  TBD: 26,
  DHV: 24,
  HPU: 29,
  DSG: 42,
  SIU: 64,
  DLH: 25,
  DNT: 34,
  SDU: 16.5,
  TTG: 17,
  DBG: 16,
  DHL: 16.8,
  DVD: 17,
  DNU: 17.5,
  DNB: 16.5,
  EIU: 48,
  DTV: 26,
  BVU: 28,
  DPT: 24,
  DVP: 25,
  DLA: 26,
  DQT: 26,
  DVH: 24,
  UKB: 28,
  UMT: 46,
  DPQ: 25,
  DDA: 29,
  NHP: 18,
  LCDF: 68,
  SPH: 19,
  SPS: 18,
  YDS: 52,
};

export function normalizeRecordCutoffToScale30(rec: MajorMethodScoringRecord): {
  score30: number | null;
  scaleNote: string;
} {
  const raw = Number(rec.audited_official_cutoff);
  const scale = String(rec.audited_official_scale || 'THANG_30').toUpperCase();
  if (scale === 'THANG_10') {
    if (!Number.isFinite(raw) || raw <= 0 || raw > 10) return { score30: null, scaleNote: '' };
    return {
      score30: Number((raw * 3).toFixed(2)),
      scaleNote: `Quy đổi từ thang 10 (${raw}/10)`
    };
  }
  if (scale === 'THANG_40') {
    if (!Number.isFinite(raw) || raw <= 0 || raw > 40) return { score30: null, scaleNote: '' };
    return {
      score30: Number(((raw / 40) * 30).toFixed(2)),
      scaleNote: `Quy đổi từ thang 40 (${raw}/40)`
    };
  }
  if (scale === 'THANG_100') {
    const norm100 = Number(rec.analytical_normalized_100);
    const val = Number.isFinite(norm100) && norm100 > 0 ? norm100 : raw;
    if (!Number.isFinite(val) || val <= 0) return { score30: null, scaleNote: '' };
    return {
      score30: Number((val * 0.3).toFixed(2)),
      scaleNote: `Quy đổi từ thang 100 (${val}/100)`
    };
  }
  if (!Number.isFinite(raw) || raw <= 0) return { score30: null, scaleNote: '' };
  if (raw > 35 && raw <= 100) {
    return {
      score30: Number((raw * 0.3).toFixed(2)),
      scaleNote: `Quy đổi từ thang 100 (${raw}/100)`
    };
  }
  if (raw > 35) return { score30: null, scaleNote: '' };
  return { score30: Number(raw.toFixed(2)), scaleNote: '' };
}

export function isPedagogyMajorOrRecord(majorCode?: string, majorName?: string): boolean {
  const code = String(majorCode || '').trim();
  if (code.startsWith('71402')) return true;
  const n = normalizeName(majorName || '');
  if (!n) return false;
  return /^(su pham\b|giao duc (mam non|tieu hoc|dac biet|cong dan|the chat|quoc phong|chinh tri|phap luat)\b)/.test(n);
}

interface OfficialTuitionFactRow {
  institutionCode?: string;
  programCode?: string;
  programName?: string;
  annualVnd?: number;
}

const OFFICIAL_TUITION_BY_INST_CODE = (() => {
  const map = new Map<string, OfficialTuitionFactRow[]>();
  const facts = ((officialInstitutionTuitionFactsData as any)?.facts || []) as OfficialTuitionFactRow[];
  for (const row of facts) {
    const rawInst = String(row.institutionCode || '').toUpperCase();
    const parenMatch = rawInst.match(/\(([A-Z0-9]{2,5})\)/);
    const code = (parenMatch ? parenMatch[1] : rawInst).trim();
    if (!code || !Number.isFinite(Number(row.annualVnd))) continue;
    let bucket = map.get(code);
    if (!bucket) {
      bucket = [];
      map.set(code, bucket);
    }
    bucket.push(row);
  }
  return map;
})();

export function estimateSchoolProgramTuitionMln(
  inst: Institution,
  majorCode?: string,
  majorName?: string,
  anchorAvgMln?: number
): number {
  const code = String(inst?.institution_code || '').toUpperCase().trim();
  const cleanMajorCode = String(majorCode || '').replace(new RegExp(`^${code}_+`), '').trim();
  const resolvedCode = cleanMajorCode || resolveStandard7DigitMajorCode(majorName || '', inst?.primary_sector);
  const nmNorm = normalizeName(majorName || '');
  const isPedagogy = isPedagogyMajorOrRecord(resolvedCode, majorName);
  if (isPedagogy) return 0;
  const isCivilianTrack = /\bdan su\b/.test(nmNorm);
  if (
    (inst?.primary_sector === 'CONG_AN_QUAN_DOI' || inst?.ownership_type === 'Công an / Quân đội' || resolvedCode.startsWith('786') || code === 'ZNH') &&
    !isCivilianTrack
  ) {
    return 0;
  }
  const isClcOrIntl = /\b(clc|ctclc|chat luong cao|tien tien|elitech|tieng anh|tang cuong|quoc te|pohe|nhat|pfiev|tai nang|isb)\b/.test(nmNorm);

  // 1. Lookup exact program annualVnd from officialInstitutionTuitionFacts.json (CTU/TCT, HCMUS/QST, etc.)
  const officialRows = OFFICIAL_TUITION_BY_INST_CODE.get(code);
  if (officialRows && officialRows.length > 0 && (nmNorm || resolvedCode)) {
    const cleanTarget = normalizeName(String(majorName || '').replace(/\(\*\)/g, ''));
    const rowIsClcOrIntl = (row: OfficialTuitionFactRow): boolean => {
      const pn = normalizeName(String(row.programName || ''));
      const pc = String(row.programCode || '').trim().toUpperCase();
      return /\b(clc|ctclc|chat luong cao|tien tien|elitech|tieng anh|tang cuong|quoc te|pohe|nhat|pfiev|tai nang|isb)\b/.test(pn) || /(_DKD|_CLC|_TT|_TN|C)$/.test(pc);
    };
    const matchingTrackRows = officialRows.filter((r) => rowIsClcOrIntl(r) === isClcOrIntl);
    const searchPool = matchingTrackRows.length > 0 ? matchingTrackRows : officialRows;
    const exactMatch =
      searchPool.find((r) => resolvedCode && String(r.programCode || '').trim() === resolvedCode) ||
      searchPool.find((r) => normalizeName(String(r.programName || '').replace(/\(\*\)/g, '')) === cleanTarget) ||
      searchPool.find((r) => {
        const pn = normalizeName(String(r.programName || '').replace(/\(\*\)/g, ''));
        return pn.length >= 5 && cleanTarget.length >= 5 && (pn.includes(cleanTarget) || cleanTarget.includes(pn));
      });
    if (exactMatch && typeof exactMatch.annualVnd === 'number' && exactMatch.annualVnd > 0) {
      return Number((exactMatch.annualVnd / 1_000_000).toFixed(1));
    }
  }

  // 2. Track & major-specific official profiles across flagship universities
  if (code === 'YHB' || code === 'HMU') {
    if (nmNorm.includes('rang ham mat')) return 80;
    if (nmNorm.includes('y khoa')) return 55.2;
    if (nmNorm.includes('cong tac xa hoi') || nmNorm.includes('tam ly hoc') || nmNorm.includes('y te cong cong')) return 19.1;
    if (nmNorm.includes('dieu duong') || nmNorm.includes('ho sinh') || nmNorm.includes('dinh duong')) return 31;
    return 42;
  }
  if (code === 'BKA') {
    if (isClcOrIntl || nmNorm.includes('ke toan') || nmNorm.includes('global ict') || nmNorm.includes('it e')) return 55;
    return 32;
  }
  if (code === 'QSB') {
    if (isClcOrIntl) return 84;
    return 32;
  }
  if (code === 'KHA') return isClcOrIntl ? 54 : 24;
  if (code === 'NTH') return isClcOrIntl ? 52 : 27;
  if (code === 'KSA') return isClcOrIntl ? 62 : 37;
  if (code === 'BVH') return isClcOrIntl ? 52 : 32;
  if (code === 'SPK') return isClcOrIntl ? 52 : 32;
  if (code === 'DDK') return isClcOrIntl ? 42 : 29;
  if (code === 'LPH') return isClcOrIntl ? 58 : 31;
  if (code === 'LPS') return isClcOrIntl ? 72 : 37;
  if (code === 'TCT') return isClcOrIntl ? 44 : 28.63;
  if (code === 'YCT') {
    if (nmNorm.includes('y khoa') || nmNorm.includes('rang ham mat')) return 71.1;
    if (nmNorm.includes('duoc hoc') || nmNorm.includes('y hoc co truyen') || nmNorm.includes('y hoc du phong')) return 62.0;
    if (nmNorm.includes('ky thuat')) return 55.0;
    return 50.1;
  }
  if (code === 'KCC') {
    if (nmNorm.includes('quan tri') || nmNorm.includes('tai chinh') || nmNorm.includes('ke toan') || nmNorm.includes('luat') || nmNorm.includes('ngon ngu') || nmNorm.includes('logistics') || nmNorm.includes('quan ly')) return 16.1;
    return 17.2;
  }
  if (code === 'DNC') {
    if (nmNorm.includes('y khoa') || nmNorm.includes('rang ham mat')) return 90.0;
    if (nmNorm.includes('duoc hoc')) return 60.0;
    if (nmNorm.includes('xet nghiem') || nmNorm.includes('hinh anh') || nmNorm.includes('dieu duong') || nmNorm.includes('y sinh')) return 45.0;
    return isClcOrIntl ? 65.0 : 34.0;
  }
  if (code === 'DTD') {
    if (nmNorm.includes('duoc hoc')) return 52.0;
    if (nmNorm.includes('dieu duong') || nmNorm.includes('dinh duong') || nmNorm.includes('thu y')) return 40.0;
    return 26.0;
  }
  if (code === 'VTT') {
    if (nmNorm.includes('y khoa') || nmNorm.includes('rang ham mat')) return 64.6;
    if (nmNorm.includes('duoc hoc')) return 44.6;
    if (nmNorm.includes('luat')) return 12.1;
    return 18.0;
  }
  if (code === 'QSC') return isClcOrIntl ? 58 : 36;
  if (code === 'QHI') return isClcOrIntl ? 45 : 37;

  if (typeof INSTITUTION_TUITION_OVERRIDES_MLN[code] === 'number') {
    const base = INSTITUTION_TUITION_OVERRIDES_MLN[code];
    if (isCivilianTrack) return Math.max(24, Number((base * 0.95).toFixed(1)));
    return isClcOrIntl && base < 80 ? Number((base * 1.45).toFixed(1)) : base;
  }

  if (inst?.institution_status === 'PRIVATE') {
    if (typeof anchorAvgMln === 'number' && Number.isFinite(anchorAvgMln) && anchorAvgMln > 0) {
      return isClcOrIntl ? Number((anchorAvgMln * 1.35).toFixed(1)) : anchorAvgMln;
    }
    const basePrivate =
      /y khoa|rang ham mat/.test(nmNorm) ? 68
      : /duoc hoc/.test(nmNorm) ? 48
      : /dieu duong|xet nghiem|hinh anh|phuc hoi|dinh duong/.test(nmNorm) ? 38
      : /cong nghe thong tin|tri tue nhan tao|ky thuat phan mem|khoa hoc may tinh/.test(nmNorm) ? 36
      : /ngon ngu|truyen thong|marketing|logistics|kinh doanh/.test(nmNorm) ? 32
      : 29;
    return isClcOrIntl ? Number((basePrivate * 1.4).toFixed(1)) : basePrivate;
  }

  if (typeof anchorAvgMln === 'number' && Number.isFinite(anchorAvgMln) && anchorAvgMln > 0) {
    return anchorAvgMln;
  }
  const sectorAvg = getSectorTuitionBenchmark(inst?.primary_sector || '')?.avg2026_2027;
  const sectorRounded = typeof sectorAvg === 'number' && Number.isFinite(sectorAvg) ? Number(sectorAvg.toFixed(1)) : 23.5;
  const majorBias =
    /y khoa|rang ham mat/.test(nmNorm) ? 12
    : /duoc hoc/.test(nmNorm) ? 6
    : /cong nghe thong tin|tri tue nhan tao|ban dan|vi mach/.test(nmNorm) ? 3
    : /nong|lam|thuy san|moi truong/.test(nmNorm) ? -3
    : 0;
  const baseSector = Math.max(15.5, Number((sectorRounded + majorBias).toFixed(1)));
  return isClcOrIntl ? Number((baseSector * 1.45).toFixed(1)) : baseSector;
}

const MAJOR_FAMILY_MATCHERS: Array<{
  matchesQuery: (n: string) => boolean;
  matchesRecord: (rn: string, instCode?: string) => boolean;
}> = [
  {
    matchesQuery: (n) => n === '7480201' || n === 'cong nghe thong tin' || n === 'cntt',
    matchesRecord: (rn, instCode) =>
      /\bcong nghe thong tin\b|\bcntt\b/.test(rn) ||
      (instCode === 'BKA' &&
        /\b(khoa hoc may tinh|ky thuat may tinh|khoa hoc du lieu va tri tue nhan tao|global ict|it1|it2|it e6|it e7|it e10)\b/.test(rn)),
  },
  { matchesQuery: (n) => n === '7460101' || /^toan hoc\b|^toan ung dung\b|^toan tin\b/.test(n), matchesRecord: (rn) => /^toan (hoc|ung dung|tin)\b/.test(rn) && !/su pham/.test(rn) },
  { matchesQuery: (n) => n === '7480107' || n === 'tri tue nhan tao', matchesRecord: (rn) => rn.includes('tri tue nhan tao') && !/^cong nghe thong tin\b/.test(rn) },
  { matchesQuery: (n) => n === '7480109' || n === 'khoa hoc du lieu', matchesRecord: (rn) => rn.includes('khoa hoc du lieu') },
  { matchesQuery: (n) => /vi mach|ban dan/.test(n), matchesRecord: (rn) => /vi mach|ban dan/.test(rn) },
  { matchesQuery: (n) => /su pham.*the chat|^giao duc the chat$/.test(n), matchesRecord: (rn) => /^(su pham )?giao duc the chat$/.test(rn) },
  { matchesQuery: (n) => /quan ly the duc the thao|huan luyen the thao/.test(n), matchesRecord: (rn) => /quan ly the duc the thao|huan luyen the thao/.test(rn) },
  { matchesQuery: (n) => /chi huy tham muu|luc quan/.test(n), matchesRecord: (rn) => /chi huy.*tham muu|hau can quan su/.test(rn) },
  { matchesQuery: (n) => /nghiep vu an ninh|nghiep vu canh sat|dieu tra hinh su/.test(n), matchesRecord: (rn) => /nghiep vu an ninh|nghiep vu canh sat|an ninh mang va phong|hau can cand|phong chay chua chay/.test(rn) },
  { matchesQuery: (n) => /ky su quan su|ky thuat vu khi/.test(n), matchesRecord: (rn) => /quan ly ky thuat he quan su|ten lua|ra da|ky thuat hoa hoc|ky thuat cong binh|trinh sat ky thuat/.test(rn) },
  { matchesQuery: (n) => /su pham toan/.test(n), matchesRecord: (rn) => /^su pham toan/.test(rn) },
  { matchesQuery: (n) => /su pham tin/.test(n), matchesRecord: (rn) => /^su pham tin/.test(rn) },
  { matchesQuery: (n) => /su pham tieng anh|su pham anh/.test(n), matchesRecord: (rn) => /^su pham (tieng )?anh/.test(rn) },
  { matchesQuery: (n) => /su pham ngu van|su pham van/.test(n), matchesRecord: (rn) => /^su pham (ngu )?van/.test(rn) },
  { matchesQuery: (n) => /su pham vat ly|su pham ly/.test(n), matchesRecord: (rn) => /^su pham (vat )?ly/.test(rn) },
  { matchesQuery: (n) => /su pham hoa/.test(n), matchesRecord: (rn) => /^su pham hoa/.test(rn) },
  { matchesQuery: (n) => /su pham sinh/.test(n), matchesRecord: (rn) => /^su pham sinh/.test(rn) },
  { matchesQuery: (n) => /su pham lich su|su pham su/.test(n), matchesRecord: (rn) => /^su pham (lich )?su/.test(rn) },
  { matchesQuery: (n) => /su pham dia/.test(n), matchesRecord: (rn) => /^su pham dia/.test(rn) },
  { matchesQuery: (n) => /su pham am nhac/.test(n), matchesRecord: (rn) => /su pham am nhac/.test(rn) },
  { matchesQuery: (n) => /su pham my thuat/.test(n), matchesRecord: (rn) => /su pham my thuat/.test(rn) },
  { matchesQuery: (n) => /giao duc tieu hoc/.test(n), matchesRecord: (rn) => /giao duc tieu hoc/.test(rn) },
  { matchesQuery: (n) => /giao duc mam non|su pham mam non/.test(n), matchesRecord: (rn) => /giao duc mam non|su pham mam non/.test(rn) },
  { matchesQuery: (n) => /thanh nhac|bieu dien am nhac/.test(n), matchesRecord: (rn) => /thanh nhac|am nhac|nhac cu|piano/.test(rn) && !/su pham/.test(rn) },
  { matchesQuery: (n) => /dien vien|san khau|dien anh|dao dien|bien dao mua/.test(n), matchesRecord: (rn) => /dien vien|san khau|dien anh|dao dien|mua|quay phim/.test(rn) },
];

const seedMajors = ((seedData as any).majorCatalogLevelIV || []) as SeedMajor[];
const institutionsByCode = new Map<string, Institution>(
  AUDITED_INSTITUTIONS_300.map((institution) => [institution.institution_code, institution])
);
const admissionsByMajor = new Map<string, MajorMethodScoringRecord[]>();
const admissionsByBaseMajor = new Map<string, MajorMethodScoringRecord[]>();
const admissionsByCode = new Map<string, MajorMethodScoringRecord[]>();
const indexedDbRecords: Array<{ rec: MajorMethodScoringRecord; norm: string; baseNorm: string; resolvedCode: string }> = [];

const seedCodeByName = new Map<string, string>();
for (const major of seedMajors) {
  seedCodeByName.set(normalizeName(major.name), major.codeTT09);
  const baseKey = baseNormalizeName(major.name);
  if (baseKey && !seedCodeByName.has(baseKey)) {
    seedCodeByName.set(baseKey, major.codeTT09);
  }
}

for (const record of AUDITED_MAJOR_METHOD_SCORING_DB) {
  const nameKey = normalizeName(record.audited_major_name);
  const baseKey = baseNormalizeName(record.audited_major_name);
  const sector = institutionsByCode.get(record.institution_code)?.primary_sector;
  const resolvedCode =
    seedCodeByName.get(nameKey) ||
    resolveStandard7DigitMajorCode(record.audited_major_name, sector) ||
    seedCodeByName.get(baseKey) ||
    '';

  const records = admissionsByMajor.get(nameKey) || [];
  records.push(record);
  admissionsByMajor.set(nameKey, records);

  if (baseKey) {
    const baseRecords = admissionsByBaseMajor.get(baseKey) || [];
    baseRecords.push(record);
    admissionsByBaseMajor.set(baseKey, baseRecords);
  }

  if (resolvedCode) {
    const codeRecords = admissionsByCode.get(resolvedCode) || [];
    codeRecords.push(record);
    admissionsByCode.set(resolvedCode, codeRecords);
  }

  indexedDbRecords.push({ rec: record, norm: nameKey, baseNorm: baseKey, resolvedCode });
}

function getMatchedDbRecords(majorQuery: string): MajorMethodScoringRecord[] {
  const raw = String(majorQuery || '').trim();
  const n = normalizeName(raw);
  const bn = baseNormalizeName(raw);
  if (!n && !bn) return [];

  const matched = new Map<string, MajorMethodScoringRecord>();
  const directCode = /^\d{7}$/.test(raw)
    ? raw
    : (seedCodeByName.get(n) || resolveStandard7DigitMajorCode(raw) || seedCodeByName.get(bn) || '');

  if (directCode) {
    for (const r of admissionsByCode.get(directCode) || []) {
      matched.set(r.record_id, r);
    }
  }
  for (const r of admissionsByMajor.get(n) || []) {
    matched.set(r.record_id, r);
  }
  for (const r of admissionsByBaseMajor.get(bn) || []) {
    matched.set(r.record_id, r);
  }
  const familyRule = MAJOR_FAMILY_MATCHERS.find((f) => f.matchesQuery(n) || (bn && f.matchesQuery(bn)));
  if (familyRule) {
    for (const item of indexedDbRecords) {
      if (familyRule.matchesRecord(item.norm, item.rec.institution_code)) {
        matched.set(item.rec.record_id, item.rec);
      }
    }
  }
  return [...matched.values()];
}

function isEnvironmentOrAgricultureMajor(majorName: string, codeTT09?: string): boolean {
  const n = normalizeName(majorName);
  const c = String(codeTT09 || '').trim();
  if (/su pham|an ninh|canh sat|quan su|ngon ngu|trung quoc|bien dao mua|thanh nhac|ngan hang|di san/.test(n)) {
    return false;
  }
  if (/^(762|764|785|74402|74403|7519002|7580211|7540105)/.test(c)) {
    return true;
  }
  return /\b(nong nghiep|nong hoc|lam nghiep|lam hoc|lam sinh|thuy san|hai san|chan nuoi|thu y|moi truong|tai nguyen|dat dai|khuyen nong|cay trong|bao ve thuc vat|sinh thai|khoa hoc dat|khi tuong|thuy van|hai duong|kiem lam|rau hoa qua|dia chat)\b/.test(
    n
  );
}

// Strict canonical deduplication keyed by 7-digit codeTT09 (when mapped) or base name key
const catalogByCanonicalKey = new Map<string, CareerCatalogEntry>();
const programIdsByCanonicalKey = new Map<string, Set<string>>();

for (const major of seedMajors) {
  const canonicalKey = major.codeTT09 || ('NAME:' + normalizeName(major.name));
  const matchedRecords = getMatchedDbRecords(major.codeTT09);
  const fallbackRecords = matchedRecords.length > 0 ? matchedRecords : getMatchedDbRecords(major.name);
  const comboSet = new Set(major.admissionsCombos || []);
  const institutionSet = new Set<string>();
  const programIds = new Set<string>();
  for (const r of fallbackRecords) {
    r.subject_combinations?.forEach((c) => comboSet.add(c));
    institutionSet.add(r.institution_code);
    programIds.add(r.program_id);
  }
  programIdsByCanonicalKey.set(canonicalKey, programIds);
  const resolvedName = CANONICAL_NAME_BY_CODE[major.codeTT09] || major.name;
  catalogByCanonicalKey.set(canonicalKey, {
    id: major.codeTT09,
    codeTT09: major.codeTT09,
    codeTT74: major.codeTT74,
    isOfficialCode: true,
    name: resolvedName,
    sector: isEnvironmentOrAgricultureMajor(resolvedName, major.codeTT09)
      ? 'NONG_NGHIEP_MOI_TRUONG'
      : major.sector || 'NGANH_KHAC',
    admissionsCombos: [...comboSet].sort(),
    targetJobs: [...new Set(major.targetJobs || [])],
    institutionCodes: [...institutionSet].sort(),
    programCount: programIds.size,
    admissionRecordCount: fallbackRecords.length
  });
}

for (const [nameKey, records] of admissionsByMajor) {
  const rawName = records[0]?.audited_major_name;
  if (!rawName) continue;

  const inferredSector = records[0]?.institution_code
    ? (institutionsByCode.get(records[0].institution_code)?.primary_sector || 'NGANH_KHAC')
    : 'NGANH_KHAC';
  const program7Match = records
    .map((r) => String(r.program_id || '').match(/(?:_|^)(\d{7})(?:$|_)/)?.[1])
    .find(Boolean);
  const baseKey = baseNormalizeName(rawName);
  const directStd =
    seedCodeByName.get(nameKey) ||
    seedCodeByName.get(baseKey) ||
    resolveStandard7DigitMajorCode(rawName, inferredSector);
  const existingByBaseName = baseKey
    ? [...catalogByCanonicalKey.entries()].find(([, m]) => baseNormalizeName(m.name) === baseKey)?.[0]
    : undefined;
  const stdCode = directStd || program7Match || '';
  const canonicalKey = existingByBaseName || stdCode || ('NAME:' + (baseKey || nameKey));

  let major = catalogByCanonicalKey.get(canonicalKey);
  if (!major) {
    const cleanUnmapped = stripDegreePrefix(rawName);
    const displayName = (stdCode && CANONICAL_NAME_BY_CODE[stdCode]) || cleanUnmapped || rawName;
    const rawSlug = slugify(displayName) || 'major';
    let id = stdCode || ('UNMAPPED-' + rawSlug);
    if (!stdCode && [...catalogByCanonicalKey.values()].some((m) => m.id === id)) {
      let suffix = 2;
      while ([...catalogByCanonicalKey.values()].some((m) => m.id === `${id}-${suffix}`)) {
        suffix++;
      }
      id = `${id}-${suffix}`;
    }
    const sectorStr = isEnvironmentOrAgricultureMajor(displayName, stdCode)
      ? 'NONG_NGHIEP_MOI_TRUONG'
      : String(inferredSector || '');
    const prefix4Display =
      program7Match ? program7Match.slice(0, 4)
      : sectorStr === 'SU_PHAM_GIAO_DUC' ? '7140'
      : sectorStr === 'Y_DUOC_SUC_KHOE' ? '7720'
      : sectorStr === 'LUAT_HANH_CHINH' ? '7380'
      : sectorStr === 'CNTT_BAN_DAN_AI' ? '7480'
      : sectorStr === 'KINH_TE_QUAN_TRI' ? '7340'
      : sectorStr === 'KY_THUAT_CONG_NGHE' ? '7520'
      : sectorStr === 'KIEN_TRUC_NGHE_THUAT_TDTT' ? '7210'
      : sectorStr === 'NONG_NGHIEP_MOI_TRUONG' ? '7620'
      : sectorStr === 'CONG_AN_QUAN_DOI' ? '7860'
      : '7310';
    major = {
      id,
      codeTT09: stdCode || `${prefix4Display} · Đề án`,
      isOfficialCode: Boolean(stdCode),
      name: displayName,
      sector: sectorStr,
      admissionsCombos: [],
      targetJobs: [],
      institutionCodes: [],
      programCount: 0,
      admissionRecordCount: 0
    };
    catalogByCanonicalKey.set(canonicalKey, major);
  }

  const comboSet = new Set(major.admissionsCombos);
  const institutionSet = new Set(major.institutionCodes);
  const previousProgramIds = programIdsByCanonicalKey.get(canonicalKey) || new Set<string>();
  const sectorVotes = new Map<string, number>();

  for (const record of records) {
    record.subject_combinations?.forEach((combo) => comboSet.add(combo));
    institutionSet.add(record.institution_code);
    previousProgramIds.add(record.program_id);

    const sector = institutionsByCode.get(record.institution_code)?.primary_sector;
    if (sector) sectorVotes.set(sector, (sectorVotes.get(sector) || 0) + 1);
  }

  programIdsByCanonicalKey.set(canonicalKey, previousProgramIds);
  major.admissionsCombos = [...comboSet].sort();
  major.institutionCodes = [...institutionSet].sort();
  major.programCount = previousProgramIds.size;
  major.admissionRecordCount += records.length;

  if (isEnvironmentOrAgricultureMajor(major.name, major.codeTT09)) {
    major.sector = 'NONG_NGHIEP_MOI_TRUONG';
  } else if (!major.isOfficialCode && sectorVotes.size > 0) {
    major.sector = [...sectorVotes.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  }
}

for (const major of catalogByCanonicalKey.values()) {
  const nameKey = normalizeName(major.name);
  const baseNameKey = normalizeName(major.name.replace(/\s*\([^)]*\)/g, ' '));
  const seedMatches = seedMajors.filter((candidate) =>
    candidate.codeTT09 === major.codeTT09 ||
    Boolean(major.codeTT74 && candidate.codeTT74 === major.codeTT74) ||
    normalizeName(candidate.name) === nameKey ||
    (baseNameKey.length >= 6 && normalizeName(candidate.name) === baseNameKey)
  );
  const pathways = MAJORS_DATA.filter((pathway) => {
    if (pathway.code === major.codeTT09 || pathway.code === major.codeTT74) return true;
    const pathwayName = normalizeName(pathway.name.replace(/\s*\([^)]*\)/g, ' '));
    return pathwayName.length >= 6 && (
      pathwayName === nameKey ||
      pathwayName === baseNameKey ||
      pathwayName.startsWith(baseNameKey) ||
      baseNameKey.startsWith(pathwayName)
    );
  });
  const prospectFallback = resolveAuditedCareerProspects(major.name, major.institutionCodes[0] || '');
  if (major.codeTT09 === '7480107' || major.codeTT09 === '7480109') {
    const familyRecs = getMatchedDbRecords(major.codeTT09);
    const comboSet = new Set(major.admissionsCombos);
    const instSet = new Set(major.institutionCodes);
    for (const r of familyRecs) {
      r.subject_combinations?.forEach((c) => comboSet.add(c));
      instSet.add(r.institution_code);
    }
    major.admissionsCombos = [...comboSet].sort();
    major.institutionCodes = [...instSet].sort();
  }
  major.targetJobs = [...new Set([
    ...major.targetJobs,
    ...seedMatches.flatMap((s) => s.targetJobs || []),
    ...pathways.flatMap((pathway) => pathway.directlyRelatedJobs || []),
    ...(prospectFallback.directlyRelatedJobs || [])
  ])].filter(Boolean).slice(0, 6);
}

export const CAREER_CATALOG: CareerCatalogEntry[] = [...catalogByCanonicalKey.values()]
  .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

const NON_UNIQUE_PLACEHOLDER_KEYS = new Set([
  'dang cap nhat',
  'chinh thuc',
  'khong co ma',
  'ai-major',
  'na',
  'n a',
]);

export function getSelectableMajorKey(major: {
  id?: string | null;
  codeTT09?: string | null;
  name?: string | null;
} | null | undefined): string {
  if (!major) return '';
  const id = String(major.id || '').trim();
  const code = String(major.codeTT09 || '').trim();
  const name = String(major.name || '').trim();
  if (id && !NON_UNIQUE_PLACEHOLDER_KEYS.has(normalizeName(id)) && id !== 'major_Đang cập nhật') {
    return id;
  }
  if (/^\d{7}$/.test(code)) {
    return code;
  }
  return name;
}

export function resolveCatalogMajorByKey(
  selectedKey: string | null | undefined,
  catalogList: CareerCatalogEntry[] = CAREER_CATALOG
): CareerCatalogEntry | null {
  const key = String(selectedKey || '').trim();
  if (!key) return null;
  const normKey = normalizeName(key);
  if (!normKey || NON_UNIQUE_PLACEHOLDER_KEYS.has(normKey)) return null;

  // 1. Unique internal catalog ID first (handles all UNMAPPED-* entries safely)
  const byId = catalogList.find((m) => m.id === key);
  if (byId) return byId;

  // 2. Official 7-digit TT09 / 6-digit TT74 code only (never match placeholder strings)
  if (/^\d{6,7}$/.test(key)) {
    const byCode = catalogList.find((m) => m.codeTT09 === key || m.codeTT74 === key);
    if (byCode) return byCode;
  }

  // 3. Exact normalized major name
  const byExactName = catalogList.find((m) => normalizeName(m.name) === normKey);
  if (byExactName) return byExactName;

  // 4. Parenthetical base name match when unambiguous
  const stripParens = (v: string) => normalizeName(v.replace(/\s*\([^)]*\)/g, ' '));
  return catalogList.find((m) => stripParens(m.name) === stripParens(key)) || null;
}

/**
 * Resolve occupation options from the selected major, including direct seed
 * links, parent major names (ignoring bracketed specializations), and audited
 * sector career prospects so no catalog entry renders an empty job list.
 */
export function getTargetJobsForMajor(major: CareerCatalogEntry | null | undefined): string[] {
  if (!major) return [];

  const majorCodes = new Set([major.id, major.codeTT09, major.codeTT74].filter(Boolean));
  const majorName = normalizeName(major.name);
  const baseMajorName = normalizeName(major.name.replace(/\s*\([^)]*\)/g, ' '));
  const directlyLinkedMajors = seedMajors.filter((candidate) => {
    const candidateName = normalizeName(candidate.name);
    return (
      majorCodes.has(candidate.codeTT09) ||
      Boolean(candidate.codeTT74 && majorCodes.has(candidate.codeTT74)) ||
      candidateName === majorName ||
      (baseMajorName.length >= 6 && candidateName === baseMajorName)
    );
  });
  const relatedPathways = MAJORS_DATA.filter((pathway) => {
    if (majorCodes.has(pathway.code)) return true;
    const pathwayName = normalizeName(pathway.name.replace(/\s*\([^)]*\)/g, ' '));
    return pathwayName.length >= 6 && (
      pathwayName === majorName ||
      pathwayName === baseMajorName ||
      pathwayName.startsWith(baseMajorName) ||
      baseMajorName.startsWith(pathwayName)
    );
  });
  const prospectFallback = resolveAuditedCareerProspects(major.name, major.institutionCodes?.[0] || '');

  return [...new Set([
    ...(major.targetJobs || []),
    ...directlyLinkedMajors.flatMap((candidate) => candidate.targetJobs || []),
    ...relatedPathways.flatMap((pathway) => pathway.directlyRelatedJobs || []),
    ...(prospectFallback.directlyRelatedJobs || [])
  ])].filter(Boolean).slice(0, 6);
}

const majorCatalogByName = new Map(CAREER_CATALOG.map((major) => [normalizeName(major.name), major]));
const programsByInstitutionAndId = new Map<string, CareerProgramEntry>();

for (const record of AUDITED_MAJOR_METHOD_SCORING_DB) {
  const id = record.institution_code + ':' + record.program_id;
  const major = majorCatalogByName.get(normalizeName(record.audited_major_name));
  const institution = institutionsByCode.get(record.institution_code);
  const existing = programsByInstitutionAndId.get(id);

  if (existing) {
    record.subject_combinations?.forEach((combo) => {
      if (!existing.admissionsCombos.includes(combo)) existing.admissionsCombos.push(combo);
    });
    existing.admissionsCombos.sort();
    continue;
  }

  programsByInstitutionAndId.set(id, {
    id,
    majorCode: major?.codeTT09 || resolveStandard7DigitMajorCode(record.audited_major_name, institution?.primary_sector),
    name: record.audited_major_name,
    sector: major?.sector || institution?.primary_sector || 'NGANH_KHAC',
    admissionsCombos: [...new Set(record.subject_combinations || [])].sort(),
    institutionCode: record.institution_code,
    institutionName: institution?.official_name || record.institution_code,
    programId: record.program_id
  });
}

const official2026ProgramEvidence = official2026ProgramEvidenceData as CareerProgramEntry[];

for (const evidence of official2026ProgramEvidence) {
  const existing = [...programsByInstitutionAndId.values()].find((program) =>
    program.institutionCode === evidence.institutionCode &&
    (program.majorCode === evidence.majorCode ||
      normalizeName(program.name) === normalizeName(evidence.name))
  );
  if (!existing) {
    programsByInstitutionAndId.set(evidence.id, { ...evidence });
    continue;
  }
  existing.admissionsCombos = [...new Set([...existing.admissionsCombos, ...evidence.admissionsCombos])].sort();
  existing.verifiedYear = evidence.verifiedYear;
  existing.city = evidence.city;
  existing.region = evidence.region;
  existing.sourceTitle = evidence.sourceTitle;
  existing.sourceUrls = [...new Set([...(existing.sourceUrls || []), ...(evidence.sourceUrls || [])])];
}

for (const major of seedMajors) {
  const hasProgram = [...programsByInstitutionAndId.values()].some(
    (program) => normalizeName(program.name) === normalizeName(major.name)
  );
  if (hasProgram) continue;

  const id = 'SEED:' + major.codeTT09;
  programsByInstitutionAndId.set(id, {
    id,
    majorCode: major.codeTT09,
    name: major.name,
    sector: major.sector || 'NGANH_KHAC',
    admissionsCombos: [...new Set(major.admissionsCombos || [])].sort(),
    institutionCode: '',
    institutionName: '',
    programId: major.codeTT09
  });
}

export const CAREER_PROGRAM_CATALOG: CareerProgramEntry[] = [...programsByInstitutionAndId.values()]
  .sort((a, b) =>
    a.name.localeCompare(b.name, 'vi') ||
    a.institutionName.localeCompare(b.institutionName, 'vi') ||
    a.programId.localeCompare(b.programId, 'vi')
  );

export const CAREER_PROGRAM_COUNTS = {
  programChoices: CAREER_PROGRAM_CATALOG.length,
  uniqueMajorNames: CAREER_CATALOG.length
};

export const CAREER_CATALOG_COUNTS = {
  uniqueMajors: CAREER_CATALOG.length,
  admissionRecords: AUDITED_MAJOR_METHOD_SCORING_DB.length
};

export function getMajorAdmissionRecords(
  majorName: string,
  comboCode?: string | null
): MajorMethodScoringRecord[] {
  const queryInput = /^\d{4}\s*·\s*Đề án/i.test(String(majorName || ''))
    ? ''
    : majorName;
  const resolved = !queryInput || /^UNMAPPED-/i.test(String(majorName || ''))
    ? resolveCatalogMajorByKey(majorName)
    : null;
  const effectiveQuery = resolved ? (resolved.isOfficialCode ? resolved.codeTT09 : resolved.name) : queryInput;
  const records = getMatchedDbRecords(effectiveQuery);
  if (!comboCode) return records;
  const normalizedCombo = comboCode.trim().toUpperCase();
  return records.filter((record) =>
    record.subject_combinations?.some((combo) => combo.trim().toUpperCase() === normalizedCombo)
  );
}

export function getSectorTuitionBenchmark(sector: string) {
  const benchmarks = ((seedData as any).sectorTuitionBenchmarks?.sectors || []) as Array<{
    id: string;
    name: string;
    avg2026_2027: number;
    note?: string;
  }>;
  const benchmark = benchmarks.find((item) => item.id === sector);
  if (benchmark) return benchmark;

  const nationalAverage = (seedData as any).sectorTuitionBenchmarks?.nationalAverageMlnYear;
  return typeof nationalAverage === 'number'
    ? {
      id: 'NATIONAL_AVERAGE',
      name: 'Bình quân toàn quốc',
      avg2026_2027: nationalAverage,
      note: 'Mức bình quân tham khảo, không phải học phí của một trường cụ thể.'
    }
    : null;
}
