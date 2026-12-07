import { MajorMethodScoringRecord } from '../data/admissionsAuditedEngine';

export interface SchoolProgramSummary {
  /** Số ngành gốc tiêu biểu đã đối soát (gộp chuyên ngành, CLC, phân hiệu, phương thức khác nhau) */
  baseMajorCount: number;
  /** Số chương trình / mã xét tuyển tiêu biểu riêng biệt (không cộng trùng nhiều phương thức của cùng 1 CT) */
  programCount: number;
  /** Tổng số bản ghi điểm chuẩn × phương thức trong CSDL đối soát */
  recordCount: number;
  /** Trường có tách chuyên ngành / hệ đào tạo / phân hiệu làm số CT > số ngành gốc */
  hasProgramVariants: boolean;
  /** Trường công bố kèm mã chương trình xét tuyển (VD: BKA với IT1, ET1, EE2, EM-E17...) */
  usesProgramCodes: boolean;
  /** Nhãn hiển thị gọn trên thẻ trường trong danh sách 300 trường */
  cardBadgeLabel: string;
  /** Nhãn Tab 2 trong trang hồ sơ chi tiết trường */
  tabProgramsLabel: string;
  /** Dòng quy mô dữ liệu đối soát ở Tab 1 Tổng quan */
  overviewScaleText: string;
}

const METHOD_SUFFIX_REGEX = /\s*(?:-|—)\s*(?:xét|xt|đánh giá|đgnl|đgtd|tsa|hsa|v-act|spt|kết hợp|chứng chỉ|học bạ).*$/i;
const PROGRAM_CODE_REGEX = /\(([A-Z]{2,5}(?:-[A-Z0-9]{1,4})?[0-9]{0,2}(?:\s*-\s*Mới\s*20\d{2})?)\)/i;
const PAREN_CONTENT_REGEX = /\s*\([^)]*\)/g;

/**
 * Chuẩn hóa tên chương trình (giữ lại mã CT / hệ đào tạo / phân hiệu, chỉ bỏ hậu tố phương thức).
 */
export function normalizeProgramKey(majorName: string): string {
  return String(majorName || '')
    .trim()
    .replace(METHOD_SUFFIX_REGEX, '')
    .replace(/&/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Chuẩn hóa tên ngành gốc (bỏ phần trong ngoặc như mã CT, hệ CLC, phân hiệu, và hậu tố phương thức).
 */
export function normalizeBaseMajorKey(majorName: string): string {
  const withoutMethod = String(majorName || '').trim().replace(METHOD_SUFFIX_REGEX, '');
  const withoutParens = withoutMethod.replace(PAREN_CONTENT_REGEX, ' ');
  return withoutParens
    .replace(/&/g, ' - ')
    .replace(/\s*[-–—]+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Tổng hợp chính xác số lượng ngành gốc, chương trình/mã xét tuyển và bản ghi phương thức cho một trường.
 */
export function summarizeSchoolPrograms(records: readonly MajorMethodScoringRecord[]): SchoolProgramSummary {
  const baseMajors = new Set<string>();
  const programs = new Set<string>();
  let codedRecords = 0;

  for (const rec of records) {
    if (!rec || !rec.audited_major_name) continue;
    const rawName = rec.audited_major_name.trim();
    if (!rawName) continue;

    const pKey = normalizeProgramKey(rawName);
    const bKey = normalizeBaseMajorKey(rawName) || pKey;
    programs.add(pKey);
    baseMajors.add(bKey);

    if (PROGRAM_CODE_REGEX.test(rawName)) {
      codedRecords += 1;
    }
  }

  const baseMajorCount = baseMajors.size;
  const programCount = programs.size;
  const recordCount = records.length;
  const hasProgramVariants = programCount > baseMajorCount;
  const usesProgramCodes = recordCount > 0 && codedRecords / recordCount >= 0.3;

  let cardBadgeLabel = '';
  let tabProgramsLabel = '';
  let overviewScaleText = '';

  if (programCount === 0) {
    cardBadgeLabel = 'Chưa có bản ghi';
    tabProgramsLabel = '2. Ngành tuyển sinh (0)';
    overviewScaleText = 'Đang cập nhật dữ liệu ngành đối soát 2026.';
  } else if (hasProgramVariants) {
    cardBadgeLabel = `${baseMajorCount} ngành · ${programCount} chương trình`;
    tabProgramsLabel = `2. Ngành & Chương trình (${baseMajorCount} ngành · ${programCount} chương trình)`;
    overviewScaleText = `Dữ liệu đối soát 2026: ${baseMajorCount} ngành gốc (${programCount} chương trình/chuyên ngành · ${recordCount} bản ghi phương thức; xem đủ danh mục tại Đề án chính thức của trường)`;
  } else if (usesProgramCodes) {
    cardBadgeLabel = `${programCount} chương trình`;
    tabProgramsLabel = `2. Chương trình tuyển sinh (${programCount})`;
    overviewScaleText = `Dữ liệu đối soát 2026: ${programCount} chương trình/mã xét tuyển tiêu biểu (${recordCount} bản ghi phương thức; xem đủ danh mục tại Đề án chính thức của trường)`;
  } else {
    cardBadgeLabel = `${baseMajorCount} ngành đối soát`;
    tabProgramsLabel = `2. Ngành tuyển sinh (${baseMajorCount})`;
    overviewScaleText =
      recordCount > baseMajorCount
        ? `Dữ liệu đối soát 2026: ${baseMajorCount} ngành tiêu biểu (${recordCount} bản ghi phương thức; xem đủ danh mục tại Đề án chính thức của trường)`
        : `Dữ liệu đối soát 2026: ${baseMajorCount} ngành tiêu biểu đã đối soát (xem đủ danh mục tại Đề án chính thức của trường)`;
  }

  return {
    baseMajorCount,
    programCount,
    recordCount,
    hasProgramVariants,
    usesProgramCodes,
    cardBadgeLabel,
    tabProgramsLabel,
    overviewScaleText,
  };
}
