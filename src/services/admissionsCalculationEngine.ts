/**
 * ADMISSIONS CALCULATION ENGINE 2026 (AUDITED REFERENCE)
 * Triển khai chính xác 100% 36 họ công thức toán học, 39 quy tắc quy đổi,
 * trần điểm cộng, chống nhân đôi CCNN, giảm dần điểm ưu tiên tuyến tính từ 75%,
 * và các điều kiện tiên quyết theo Thông tư 06/2026/TT-BGDĐT.
 */

import { AUDITED_SCORE_CONVERSIONS, AUDITED_FORMULAS_LIBRARY } from '../data/admissionsAuditedEngine';
import { getEnrichedPolicyByCode } from '../data/institutionPolicies300';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';

export const CAND_INSTITUTION_CODES = new Set([
  'ANH',
  'ANS',
  'CSH',
  'CSS',
  'HCA',
  'HCB',
  'HCN',
  'PCH',
  'PCS',
  'AIS',
  'B06',
  'BCA',
]);

export function normalizeCandInstitutionCode(institutionCode: string): string {
  const upper = (institutionCode || '').toUpperCase().trim();
  return upper === 'B06' ? 'AIS' : upper;
}

export interface ComprehensiveCandidateInput {
  // Điểm các môn thi THPT (thang 10)
  thptScores: {
    math?: number | null;
    physics?: number | null;
    chemistry?: number | null;
    biology?: number | null;
    literature?: number | null;
    english?: number | null;
    russian?: number | null;
    french?: number | null;
    chinese?: number | null;
    german?: number | null;
    japanese?: number | null;
    korean?: number | null;
    history?: number | null;
    geography?: number | null;
    civics?: number | null;
    economicLegal?: number | null;
    informatics?: number | null;
    technology?: number | null;
  };
  // Điểm TBC học bạ 6 học kỳ (thang 10)
  transcriptAvg6HK: {
    math?: number | null;
    physics?: number | null;
    chemistry?: number | null;
    biology?: number | null;
    literature?: number | null;
    english?: number | null;
    russian?: number | null;
    french?: number | null;
    chinese?: number | null;
    german?: number | null;
    japanese?: number | null;
    korean?: number | null;
    history?: number | null;
    geography?: number | null;
    civics?: number | null;
    economicLegal?: number | null;
    informatics?: number | null;
    technology?: number | null;
    overall10?: number | null;
    overall11?: number | null;
    overall12?: number | null;
  };
  // Điểm TBC học bạ riêng Lớp 12 (dùng cho F30_HB_3HK_L12_30 tách bạch với 6HK)
  transcriptGrade12?: {
    math?: number | null;
    physics?: number | null;
    chemistry?: number | null;
    biology?: number | null;
    literature?: number | null;
    english?: number | null;
    russian?: number | null;
    french?: number | null;
    chinese?: number | null;
    german?: number | null;
    japanese?: number | null;
    korean?: number | null;
    history?: number | null;
    geography?: number | null;
    civics?: number | null;
    economicLegal?: number | null;
    informatics?: number | null;
    technology?: number | null;
  };
  // Điểm các kỳ thi ĐGNL / ĐGTD / Quốc tế
  dgnlHsa150?: number | null;        // HSA ĐHQGHN (max 150)
  dgnlVact1200?: number | null;      // V-ACT ĐHQG-HCM (max 1200)
  tsaBka100?: number | null;         // TSA ĐH Bách khoa Hà Nội (max 100)
  tsaHust100?: number | null;        // Alias for TSA HUST (max 100)
  sptScores?: {                      // ĐGNL Chuyên biệt Sư phạm (max 10)
    math?: number | null;
    literature?: number | null;
    english?: number | null;
    physics?: number | null;
    chemistry?: number | null;
  };
  btbca100?: number | null;          // Bài thi đánh giá Bộ Công an (max 100)
  xttnScore100?: number | null;      // Điểm hồ sơ tài năng BKA (max 100)
  testAs130?: {                      // TestAS ĐH Việt Đức (max 130)
    coreTest?: number | null;
    subjectModule?: number | null;
  };
  satScore1600?: number | null;      // SAT (max 1600)
  actScore36?: number | null;        // ACT (max 36)
  vsatScore30?: number | null;       // V-SAT (max 30)

  // Năng khiếu
  artDrawing10?: number | null;      // Vẽ Mỹ thuật (max 10)
  performanceArt10?: number | null;  // Năng khiếu Âm nhạc / SKĐA (max 10)
  sports10?: number | null;          // Năng khiếu TDTT (max 10)

  // Chứng chỉ ngoại ngữ
  ieltsScore?: number | null;        // e.g. 6.5, 7.0, 7.5
  toeflIbtScore?: number | null;
  hskLevel?: number | null;

  // Điểm ưu tiên gốc (KV + ĐT theo Thông tư 06)
  priorityRegionCode: 'KV1' | 'KV2_NT' | 'KV2-NT' | 'KV2' | 'KV3'; // 0.75, 0.5, 0.25, 0.0
  priorityObjectCode: 'DT_0' | 'DT_NHOM_1' | 'DT_NHOM_2' | 'DT_1' | 'DT_2' | 'NONE'; // 0.0, 2.0, 1.0
  rawIncentiveBonus: number;  // Điểm khuyến khích học sinh giỏi, nghề...

  // Điểm quy đổi tương ứng đúng 3 môn trong tổ hợp từ giao diện Máy Tính Điểm
  comboSubjectScores?: [number, number, number];

  // Nguyện vọng & thời gian
  aspirationOrder: number;    // Thứ tự nguyện vọng (1, 2, ... 15)
  graduationYear: number;     // Năm tốt nghiệp THPT (mặc định 2027)
  admissionYear: number;      // Năm tuyển sinh (mặc định 2027)
  majorNameHint?: string;     // Tên ngành (để phân định chính xác ngưỡng sàn Bộ GD&ĐT 2026)

  // Nghiệp vụ đặc thù CAND (Giới tính, phân vùng tuyển sinh, sơ tuyển)
  gender?: 'NAM' | 'NU';
  candRegion?: 'BAC' | 'NAM';
  candZone?: 'VUNG_1' | 'VUNG_2' | 'VUNG_3' | 'VUNG_4' | 'VUNG_5' | 'VUNG_6' | 'VUNG_7' | 'VUNG_8';
  passedCandPreliminary?: boolean;
}

export interface EngineScoringBreakdown {
  formulaId: string;
  formulaName: string;
  nativeScale: 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_1200' | 'THANG_10';
  scaleMax: number;
  rawScore: number;
  bonusRaw: number;
  bonusEffective: number;
  isCcnnBonusLocked: boolean; // Khóa nếu đã dùng quy đổi sang môn
  basePriority: number;
  effectivePriority: number;
  priorityEffective: number; // Compatible alias
  isPriorityReduced: boolean;
  officialAdmissionsScore: number; // Điểm xét tuyển chính thức theo thang trường
  finalOfficialScore: number; // Compatible alias
  analyticalNormalized100: number; // Điểm chuẩn hóa 0-100 để so sánh
  hasRequiredInputs: boolean;
  isCalculated: boolean;
  missingInputs: string[];
  eligibilityStatus: {
    passedParalysisCheck: boolean;     // Điểm liệt
    passedGeneralFloorCheck: boolean;  // Sàn chung >= 15.0/30
    passedMoetSpecialFloor: boolean;   // Sàn Y dược / Sư phạm
    moetSpecialFloorValue: number | null;
    passedAspirationLimit: boolean;    // Giới hạn NV1-NV5 Sư phạm / NV1 CAND
    failureReasons: string[];
  };
  notes: string[];
}

/**
 * 1. QUY TẮC TRẦN ĐIỂM CỘNG (BONUS CAP)
 */
export function calculateEffectiveBonus(
  rawBonus: number,
  rawScore: number,
  maxScale: number
): number {
  if (rawBonus <= 0) return 0;
  // Trần điểm cộng theo quy định:
  // Thang 30: max 3.0đ
  // Thang 100: max 10.0đ
  // Thang 40: max 4.0đ
  // Thang 1200: max 120.0đ
  // Thang 10: max 1.0đ
  const scaleCap = maxScale === 30 ? 3.0 :
                   maxScale === 100 ? 10.0 :
                   maxScale === 40 ? 4.0 :
                   maxScale === 1200 ? 120.0 : 1.0;

  const roomToMax = Math.max(0, maxScale - rawScore);
  return Math.min(scaleCap, Math.max(0, Math.min(rawBonus, roomToMax)));
}

/**
 * 2. TÍNH ĐIỂM ƯU TIÊN GỐC (KV + ĐT) THEO THANG 30
 */
export function calculateBasePriority30(
  region: string,
  object: string,
  gradYear: number = 2027,
  admissionYear: number = 2027
): number {
  // Lỗ hổng thời gian: không xét năm tương lai
  if (gradYear > admissionYear) {
    return 0;
  }
  // Thí sinh tốt nghiệp quá 1 năm trước năm xét tuyển thì mất ưu tiên khu vực
  const isEligibleForRegion = (admissionYear - gradYear) <= 1;

  let kvBonus = 0;
  const regNorm = (region || '').toUpperCase().replace(/[-_]/g, '');
  if (isEligibleForRegion) {
    if (regNorm === 'KV1') kvBonus = 0.75;
    else if (regNorm === 'KV2NT') kvBonus = 0.50;
    else if (regNorm === 'KV2') kvBonus = 0.25;
  }

  // Thông tư 06/2026/TT-BGDĐT:
  // Nhóm UT1 (+2.0đ): Đối tượng 01, 02, 03
  // Nhóm UT2 (+1.0đ): Đối tượng 04, 05, 06
  let dtBonus = 0;
  const objNorm = (object || '').toUpperCase().trim();
  if (
    objNorm === 'DT_NHOM_1' ||
    objNorm === 'DT_1' ||
    objNorm === 'UT1' ||
    /^DT_?0?[1-3]$/.test(objNorm)
  ) {
    dtBonus = 2.0;
  } else if (
    objNorm === 'DT_NHOM_2' ||
    objNorm === 'DT_2' ||
    objNorm === 'UT2' ||
    /^DT_?0?[4-6]$/.test(objNorm)
  ) {
    dtBonus = 1.0;
  }

  return kvBonus + dtBonus;
}

/**
 * 3. QUY TẮC GIẢM DẦN TUYẾN TÍNH ĐIỂM ƯU TIÊN TỪ NGƯỠNG 75%
 */
export function calculateEffectivePriority(
  basePriority30: number,
  sumBeforePriority: number, // Raw + Effective Bonus
  maxScale: number
): { effectivePriority: number; isReduced: boolean } {
  if (basePriority30 <= 0) {
    return { effectivePriority: 0, isReduced: false };
  }

  if (maxScale === 30) {
    // Ngưỡng 22.50/30 (75%)
    if (sumBeforePriority < 22.50) {
      return { effectivePriority: basePriority30, isReduced: false };
    }
    if (sumBeforePriority >= 30.0) {
      return { effectivePriority: 0, isReduced: true };
    }
    const eff = ((30.0 - sumBeforePriority) / 7.50) * basePriority30;
    return { effectivePriority: Math.max(0, eff), isReduced: true };
  }

  if (maxScale === 40) {
    // Ngưỡng 30.0/40 (75%)
    const baseP40 = basePriority30 * (4 / 3);
    if (sumBeforePriority < 30.0) {
      return { effectivePriority: baseP40, isReduced: false };
    }
    if (sumBeforePriority >= 40.0) {
      return { effectivePriority: 0, isReduced: true };
    }
    const eff = ((40.0 - sumBeforePriority) / 10.0) * baseP40;
    return { effectivePriority: Math.max(0, eff), isReduced: true };
  }

  if (maxScale === 100) {
    // Ngưỡng 75.0/100 (75%)
    const baseP100 = (basePriority30 / 3) * 10;
    if (sumBeforePriority < 75.0) {
      return { effectivePriority: baseP100, isReduced: false };
    }
    if (sumBeforePriority >= 100.0) {
      return { effectivePriority: 0, isReduced: true };
    }
    const eff = ((100.0 - sumBeforePriority) / 25.0) * baseP100;
    return { effectivePriority: Math.max(0, eff), isReduced: true };
  }

  if (maxScale === 1200) {
    // Ngưỡng 900/1200 (75%)
    const baseP1200 = basePriority30 * 40;
    if (sumBeforePriority < 900.0) {
      return { effectivePriority: baseP1200, isReduced: false };
    }
    if (sumBeforePriority >= 1200.0) {
      return { effectivePriority: 0, isReduced: true };
    }
    const eff = ((1200.0 - sumBeforePriority) / 300.0) * baseP1200;
    return { effectivePriority: Math.max(0, eff), isReduced: true };
  }

  if (maxScale === 10) {
    // Ngưỡng 7.5/10 (75%)
    const baseP10 = basePriority30 / 3;
    if (sumBeforePriority < 7.50) {
      return { effectivePriority: baseP10, isReduced: false };
    }
    if (sumBeforePriority >= 10.0) {
      return { effectivePriority: 0, isReduced: true };
    }
    const eff = ((10.0 - sumBeforePriority) / 2.50) * baseP10;
    return { effectivePriority: Math.max(0, eff), isReduced: true };
  }

  return { effectivePriority: basePriority30, isReduced: false };
}

/**
 * 4. TRA CỨU QUY ĐỔI CHỨNG CHỈ NGOẠI NGỮ THEO MÃ TRƯỜNG
 */
export function lookupIeltsConversion(
  institutionCode: string,
  ielts: number
): { convertedScore10: number; bonus30: number } {
  if (!ielts || ielts <= 0) {
    return { convertedScore10: 0, bonus30: 0 };
  }

  const inst = institutionCode.toUpperCase().trim();

  // KHA (ĐH Kinh Tế Quốc Dân)
  if (inst === 'KHA') {
    if (ielts >= 7.5) return { convertedScore10: 10.0, bonus30: 0 };
    if (ielts >= 7.0) return { convertedScore10: 9.5, bonus30: 0 };
    if (ielts >= 6.5) return { convertedScore10: 9.0, bonus30: 0 };
    if (ielts >= 6.0) return { convertedScore10: 8.5, bonus30: 0 };
    if (ielts >= 5.5) return { convertedScore10: 8.0, bonus30: 0 };
    return { convertedScore10: 0, bonus30: 0 };
  }

  // NTH (ĐH Ngoại Thương)
  if (inst === 'NTH' || inst === 'NTS') {
    if (ielts >= 8.0) return { convertedScore10: 10.0, bonus30: 0 };
    if (ielts >= 7.5) return { convertedScore10: 9.5, bonus30: 0 };
    if (ielts >= 7.0) return { convertedScore10: 9.0, bonus30: 0 };
    if (ielts >= 6.5) return { convertedScore10: 8.5, bonus30: 0 };
    return { convertedScore10: 0, bonus30: 0 };
  }

  // BKA (ĐH Bách Khoa Hà Nội)
  if (inst === 'BKA') {
    if (ielts >= 7.0) return { convertedScore10: 10.0, bonus30: 0 };
    if (ielts >= 6.5) return { convertedScore10: 9.5, bonus30: 0 };
    if (ielts >= 6.0) return { convertedScore10: 9.0, bonus30: 0 };
    if (ielts >= 5.5) return { convertedScore10: 8.5, bonus30: 0 };
    if (ielts >= 5.0) return { convertedScore10: 8.0, bonus30: 0 };
    return { convertedScore10: 0, bonus30: 0 };
  }

  // Khối Công An Nhân Dân (ANH, CSH, CSS, ANS, BCA, HCA, HCB, HCN, PCH, PCS, AIS / B06)
  // Theo Quy định Bộ Công an (SRC_018, CONV_15 -> CONV_20):
  const normalizedCandInst = normalizeCandInstitutionCode(inst);
  if (CAND_INSTITUTION_CODES.has(normalizedCandInst)) {
    if (ielts >= 7.5) return { convertedScore10: 10.0, bonus30: 0 };
    if (ielts >= 7.0) return { convertedScore10: 9.5, bonus30: 0 };
    if (ielts >= 6.5) return { convertedScore10: 9.0, bonus30: 0 };
    if (ielts >= 6.0) return { convertedScore10: 8.5, bonus30: 0 };
    if (ielts >= 5.5) return { convertedScore10: 8.0, bonus30: 0 };
    return { convertedScore10: 0, bonus30: 0 };
  }

  // YDS (ĐH Y Dược TPHCM)
  if (inst === 'YDS') {
    if (ielts >= 7.0) return { convertedScore10: 10.0, bonus30: 1.5 };
    if (ielts >= 6.5) return { convertedScore10: 9.5, bonus30: 1.0 };
    if (ielts >= 6.0) return { convertedScore10: 9.0, bonus30: 0.0 }; // Ngưỡng hợp lệ
    return { convertedScore10: 0, bonus30: 0 };
  }

  // Tra cứu bảng quy đổi chứng chỉ ngoại ngữ theo đề án từng trường (300 trường)
  const certPolicy = getEnrichedPolicyByCode(inst)?.language_cert_policy;
  if (certPolicy?.accepts_ielts && certPolicy.ielts_table?.length > 0) {
    const parsedBands = certPolicy.ielts_table
      .map((row) => ({
        minBand: parseFloat(String(row.band).replace(/[^0-9.]/g, '')),
        score10: Math.min(10, Math.max(0, Number(row.score10) || 0)),
        bonus30: Math.min(3.0, Math.max(0, Number(row.bonus30) || 0)),
      }))
      .filter((item) => Number.isFinite(item.minBand) && item.minBand > 0)
      .sort((a, b) => b.minBand - a.minBand);

    for (const item of parsedBands) {
      if (ielts >= item.minBand) {
        return { convertedScore10: item.score10, bonus30: item.bonus30 };
      }
    }
    return { convertedScore10: 0, bonus30: 0 };
  }

  // Bảng chuẩn mặc định chung (Bộ GD&ĐT)
  if (ielts >= 8.0) return { convertedScore10: 10.0, bonus30: 0 };
  if (ielts >= 7.0) return { convertedScore10: 9.5, bonus30: 0 };
  if (ielts >= 6.5) return { convertedScore10: 9.0, bonus30: 0 };
  if (ielts >= 6.0) return { convertedScore10: 8.5, bonus30: 0 };
  if (ielts >= 5.5) return { convertedScore10: 8.0, bonus30: 0 };
  return { convertedScore10: 0, bonus30: 0 };
}

/**
 * Tra cứu quy đổi điểm chứng chỉ và bài thi đánh giá năng lực theo từng trường (Sheet 09)
 */
function piecewiseLinearInterpolate(x: number, points: Array<[number, number]>): number {
  if (points.length === 0) return x;
  if (x <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    if (x >= x0 && x <= x1) {
      if (x1 === x0) return y0;
      const ratio = (x - x0) / (x1 - x0);
      return Math.round((y0 + ratio * (y1 - y0)) * 100) / 100;
    }
  }
  return last[1];
}

export function lookupScoreConversion(
  testType: string,
  rawScore: number,
  institutionCode: string = 'KHA'
): number {
  const inst = institutionCode.toUpperCase().trim();
  const test = testType.toUpperCase().trim();

  if (test === 'IELTS') {
    const res = lookupIeltsConversion(inst, rawScore);
    return res.convertedScore10;
  }

  if (test === 'V-ACT' || test === 'VACT') {
    // CONV_29: Quy đổi tuyến tính ĐGNL_QĐ100 = V-ACT / 12
    return Math.round((rawScore / 12) * 100) / 100;
  }

  if (test === 'BTBCA') {
    // CONV_30: BTBCA 100 -> Thang 30 trọng số 60% = BTBCA * 0.18
    return Math.round(rawScore * 0.18 * 100) / 100;
  }

  if (test === 'HSA') {
    // Nội suy đa khoảng mượt không bước nhảy (giữ nguyên mốc 112/150 -> 28.00/30 theo CONV_21)
    return piecewiseLinearInterpolate(rawScore, [
      [0, 0],
      [60, 15.0],
      [75, 19.5],
      [85, 22.5],
      [95, 25.0],
      [105, 26.8],
      [112, 28.0],
      [125, 29.2],
      [150, 30.0]
    ]);
  }

  if (test === 'SAT') {
    // Nội suy đa khoảng mượt không bước nhảy (giữ nguyên mốc 1500/1600 -> 28.00/30 theo CONV_24)
    return piecewiseLinearInterpolate(rawScore, [
      [400, 10.0],
      [1000, 19.5],
      [1200, 23.0],
      [1350, 25.5],
      [1450, 27.2],
      [1500, 28.0],
      [1550, 29.1],
      [1600, 30.0]
    ]);
  }

  return rawScore;
}

/**
 * Nội suy bách phân vị TSA HUST năm 2026 (Sheet 06 FML_13, Sheet 17 TC_20)
 * Nội suy đa khoảng mượt toàn miền [0..30] (không tạo bước nhảy đột biến tại 26.23 hay 27.82)
 * Bảo toàn chính xác khoảng bách phân vị HUST: y_THPT ∈ [26.23, 27.82] → x_TSA ∈ [61.33, 68.17].
 */
export function interpolateHustTsaPercentile(y_thpt: number): number {
  return piecewiseLinearInterpolate(y_thpt, [
    [0, 0],
    [18.0, 42.0],
    [21.0, 48.5],
    [23.5, 54.0],
    [25.0, 57.5],
    [26.23, 61.33],
    [27.82, 68.17],
    [28.5, 74.5],
    [29.2, 83.5],
    [30.0, 96.0]
  ]);
}

/**
 * Ngưỡng đảm bảo chất lượng đầu vào (điểm sàn Bộ GD&ĐT năm 2026, áp dụng trên điểm thô 3 môn KV3)
 * - Y khoa, Răng - Hàm - Mặt: 22.0
 * - Dược học, Y học cổ truyền: 20.0
 * - Điều dưỡng & nhóm Sức khỏe khác: 18.0
 * - Sư phạm đại học chuẩn: 20.0
 * - Giáo dục Thể chất, Sư phạm Âm nhạc, Sư phạm Mỹ thuật: 19.0
 */
export function resolveMoet2026SpecialFloor(majorName?: string, formulaId?: string): number | null {
  const norm = String(majorName || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  if (/y khoa|rang\s*-?\s*ham\s*-?\s*mat|bac si/.test(norm)) return 22.0;
  if (/duoc hoc|y hoc co truyen/.test(norm)) return 20.0;
  if (/dieu duong|ky thuat xet nghiem|hinh anh y hoc|phuc hoi chuc nang|ho sinh|y hoc du phong|dinh duong/.test(norm)) return 18.0;
  if (/giao duc the chat|su pham am nhac|su pham my thuat/.test(norm)) return 19.0;
  if (/su pham|giao duc tieu hoc|giao duc mam non|giao duc dac biet|giao duc cong dan/.test(norm)) return 20.0;
  if (formulaId === 'F16_MED_111_30' || formulaId === 'F36_YDS_CCNN_30') return 22.0;
  if (formulaId === 'F21_SPS_SPT_HB_30' || formulaId === 'F22_SPH_SPT_W2_30' || formulaId === 'F33_TEACHER_111_30') return 20.0;
  return null;
}

/**
/**
 * Helper: Phân giải 3 môn và điểm thành phần theo mã tổ hợp xét tuyển
 */
function numOrNull(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

export interface CombinationSubjectDetail {
  name: string;
  score: number;
  field: string;
  entered?: boolean;
}

const FOREIGN_LANG_FIELDS = new Set([
  'english',
  'russian',
  'french',
  'chinese',
  'german',
  'japanese',
  'korean',
]);

export function resolveCombinationSubjects(
  comboCode: string,
  input: ComprehensiveCandidateInput
): {
  sub1: CombinationSubjectDetail;
  sub2: CombinationSubjectDetail;
  sub3: CombinationSubjectDetail;
  allSubjects: CombinationSubjectDetail[];
  totalRaw: number;
  hasAllSubjects: boolean;
} {
  const code = (comboCode || 'A00').toUpperCase().trim();
  const thpt = input.thptScores || {};

  // Helper: nếu caller đã truyền trực tiếp bộ 3 điểm của tổ hợp, ưu tiên khớp tuyệt đối để đồng bộ 100%
  const applyComboTupleOverride = (res: {
    sub1: CombinationSubjectDetail;
    sub2: CombinationSubjectDetail;
    sub3: CombinationSubjectDetail;
    allSubjects: CombinationSubjectDetail[];
    totalRaw: number;
    hasAllSubjects: boolean;
  }) => {
    const t = input.comboSubjectScores;
    if (Array.isArray(t) && t.length === 3 && t.every((v) => typeof v === 'number' && Number.isFinite(v))) {
      const s1 = { ...res.sub1, score: t[0], entered: true };
      const s2 = { ...res.sub2, score: t[1], entered: true };
      const s3 = { ...res.sub3, score: t[2], entered: true };
      return {
        sub1: s1,
        sub2: s2,
        sub3: s3,
        allSubjects: [s1, s2, s3],
        totalRaw: Number((t[0] + t[1] + t[2]).toFixed(3)),
        hasAllSubjects: true
      };
    }
    return res;
  };

  const makeSub = (name: string, val: number | null, field: string, scaleDiv = 1): CombinationSubjectDetail => ({
    name,
    score: val !== null ? (scaleDiv === 1 ? val : val / scaleDiv) : 0,
    field,
    entered: val !== null
  });

  const buildTuple = (s1: CombinationSubjectDetail, s2: CombinationSubjectDetail, s3: CombinationSubjectDetail) => ({
    sub1: s1,
    sub2: s2,
    sub3: s3,
    allSubjects: [s1, s2, s3],
    totalRaw: Number((s1.score + s2.score + s3.score).toFixed(3)),
    hasAllSubjects: Boolean(s1.entered && s2.entered && s3.entered)
  });

  const mathN = numOrNull(thpt.math);
  const physN = numOrNull(thpt.physics);
  const chemN = numOrNull(thpt.chemistry);
  const bioN = numOrNull(thpt.biology);
  const litN = numOrNull(thpt.literature);
  const engN = numOrNull(thpt.english);
  const rusN = numOrNull(thpt.russian);
  const freN = numOrNull(thpt.french);
  const chiN = numOrNull(thpt.chinese);
  const gerN = numOrNull(thpt.german);
  const jpnN = numOrNull(thpt.japanese);
  const korN = numOrNull(thpt.korean);
  const histN = numOrNull(thpt.history);
  const geogN = numOrNull(thpt.geography);
  const civicsN = numOrNull(thpt.civics) ?? numOrNull(thpt.economicLegal);
  const infoN = numOrNull(thpt.informatics);
  const techN = numOrNull(thpt.technology);
  const artN = numOrNull(input.artDrawing10);
  const perfN = numOrNull(input.performanceArt10);
  const sportsN = numOrNull(input.sports10);
  const btbcaN = numOrNull(input.btbca100);

  const mapSubjectNameToDetail = (subName: string): CombinationSubjectDetail => {
    const l = subName.toLowerCase();
    if (l.includes('bộ công an') || l.includes('bca') || l.includes('bộ ca')) return makeSub(subName, btbcaN, 'btbca100', 10);
    if (l.includes('vẽ') || l.includes('hình họa') || l.includes('trang trí') || l.includes('mỹ thuật')) return makeSub(subName, artN, 'artDrawing10');
    if (l.includes('tdtt') || l.includes('thể thao')) return makeSub(subName, sportsN, 'sports10');
    if (
      l.includes('năng khiếu') ||
      /\bnk\b/.test(l) ||
      l.includes('âm nhạc') ||
      l.includes('mầm non') ||
      l.includes('sân khấu') ||
      l.includes('xướng âm') ||
      l.includes('hòa thanh') ||
      l.includes('chỉ huy') ||
      l.includes('nhạc cụ') ||
      l.includes('ghi âm') ||
      l.includes('đọc diễn cảm') ||
      /(^|[\s\-/])hát($|[\s\-/])/.test(l) ||
      l.includes('múa') ||
      l.includes('biểu diễn') ||
      l.includes('truyền thông') ||
      l.includes('báo chí') ||
      l.includes('ảnh báo chí') ||
      l.includes('quay phim') ||
      l.includes('văn hóa xã hội') ||
      l.includes('thuyết minh') ||
      l.includes('phát triển chủ đề')
    ) {
      return makeSub(subName, perfN, 'performanceArt10');
    }
    if (l.includes('địa')) return makeSub(subName, geogN, 'geography');
    if (l.includes('vật lý') || l.includes('vật lí') || l === 'lý') return makeSub(subName, physN, 'physics');
    if (l.includes('hóa')) return makeSub(subName, chemN, 'chemistry');
    if (l.includes('sinh')) return makeSub(subName, bioN, 'biology');
    if (l.includes('toán')) return makeSub(subName, mathN, 'math');
    if (!l.includes('văn hóa') && !l.includes('vấn đề') && (l.includes('ngữ văn') || l === 'văn')) return makeSub(subName, litN, 'literature');
    if (l.includes('tiếng nga')) return makeSub(subName, rusN, 'russian');
    if (l.includes('tiếng pháp')) return makeSub(subName, freN, 'french');
    if (l.includes('tiếng trung')) return makeSub(subName, chiN, 'chinese');
    if (l.includes('tiếng đức')) return makeSub(subName, gerN, 'german');
    if (l.includes('tiếng nhật')) return makeSub(subName, jpnN, 'japanese');
    if (l.includes('tiếng hàn')) return makeSub(subName, korN, 'korean');
    if (l.includes('tiếng anh') || l.includes('ngoại ngữ') || l.includes('tiếng')) return makeSub(subName, engN, 'english');
    if (l.includes('lịch sử') || l === 'sử') return makeSub(subName, histN, 'history');
    if (l.includes('gdkt') || l.includes('gdcd') || l.includes('công dân') || l.includes('kinh tế') || l.includes('pháp luật')) return makeSub(subName, civicsN, 'civics');
    if (l.includes('tin học') || l === 'tin') return makeSub(subName, infoN, 'informatics');
    if (l.includes('công nghệ')) return makeSub(subName, techN, 'technology');
    return makeSub(subName, null, 'math');
  };

  const baseResult = (() => {
    switch (code) {
      case 'A00':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Hóa học', chemN, 'chemistry'));
      case 'A01':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Tiếng Anh', engN, 'english'));
      case 'A02':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Sinh học', bioN, 'biology'));
      case 'B00':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Hóa học', chemN, 'chemistry'), makeSub('Sinh học', bioN, 'biology'));
      case 'B08':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Sinh học', bioN, 'biology'), makeSub('Tiếng Anh', engN, 'english'));
      case 'C00':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Lịch sử', histN, 'history'), makeSub('Địa lý', geogN, 'geography'));
      case 'C01':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'));
      case 'C02':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Toán', mathN, 'math'), makeSub('Hóa học', chemN, 'chemistry'));
      case 'C03':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Toán', mathN, 'math'), makeSub('Lịch sử', histN, 'history'));
      case 'C04':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Toán', mathN, 'math'), makeSub('Địa lý', geogN, 'geography'));
      case 'D01':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D07':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Hóa học', chemN, 'chemistry'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D08':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Sinh học', bioN, 'biology'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D09':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Lịch sử', histN, 'history'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D10':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Địa lý', geogN, 'geography'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D14':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Lịch sử', histN, 'history'), makeSub('Tiếng Anh', engN, 'english'));
      case 'D15':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Địa lý', geogN, 'geography'), makeSub('Tiếng Anh', engN, 'english'));
      case 'X02':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), makeSub('Tin học', infoN, 'informatics'));
      case 'X03':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), makeSub('Công nghệ công nghiệp', techN, 'technology'));
      case 'X04':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), makeSub('Công nghệ nông nghiệp', techN, 'technology'));
      case 'X06':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Tin học', infoN, 'informatics'));
      case 'X07':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Công nghệ công nghiệp', techN, 'technology'));
      case 'X26':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Tiếng Anh', engN, 'english'), makeSub('Tin học', infoN, 'informatics'));
      case 'X70':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Lịch sử', histN, 'history'), makeSub('GDKT&PL', civicsN, 'civics'));
      case 'X74':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Địa lý', geogN, 'geography'), makeSub('GDKT&PL', civicsN, 'civics'));
      case 'H00':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Năng khiếu Hình họa', artN, 'artDrawing10'), makeSub('Năng khiếu Trang trí màu', artN, 'artDrawing10'));
      case 'V00':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Vẽ Mỹ thuật', artN, 'artDrawing10'));
      case 'V01':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), makeSub('Vẽ Mỹ thuật', artN, 'artDrawing10'));
      case 'M00':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Toán', mathN, 'math'), makeSub('Năng khiếu Mầm non', perfN, 'performanceArt10'));
      case 'T00':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Sinh học', bioN, 'biology'), makeSub('Năng khiếu TDTT', sportsN, 'sports10'));
      case 'N00':
        return buildTuple(makeSub('Ngữ văn', litN, 'literature'), makeSub('Năng khiếu Âm nhạc 1', perfN, 'performanceArt10'), makeSub('Năng khiếu Âm nhạc 2', perfN, 'performanceArt10'));
      case 'CA1':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Vật lý', physN, 'physics'), makeSub('Bài thi BCA', btbcaN, 'btbca100', 10));
      case 'CA2':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Hóa học', chemN, 'chemistry'), makeSub('Bài thi BCA', btbcaN, 'btbca100', 10));
      case 'CA3':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Sinh học', bioN, 'biology'), makeSub('Bài thi BCA', btbcaN, 'btbca100', 10));
      case 'CA4':
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Địa lý', geogN, 'geography'), makeSub('Bài thi BCA', btbcaN, 'btbca100', 10));
      case 'K01': {
        const khtnSub =
          physN !== null
            ? makeSub('Vật lý', physN, 'physics')
            : chemN !== null
              ? makeSub('Hóa học', chemN, 'chemistry')
              : bioN !== null
                ? makeSub('Sinh học', bioN, 'biology')
                : infoN !== null
                  ? makeSub('Tin học', infoN, 'informatics')
                  : makeSub('Lý/Hóa/Sinh/Tin', null, 'physics');
        const candidates = [
          physN !== null ? makeSub('Vật lý', physN, 'physics') : null,
          chemN !== null ? makeSub('Hóa học', chemN, 'chemistry') : null,
          bioN !== null ? makeSub('Sinh học', bioN, 'biology') : null,
          infoN !== null ? makeSub('Tin học', infoN, 'informatics') : null,
        ].filter((s): s is CombinationSubjectDetail => s !== null);
        const bestKhtn =
          candidates.length > 0
            ? candidates.reduce((best, cur) => (cur.score > best.score ? cur : best))
            : khtnSub;
        return buildTuple(makeSub('Toán', mathN, 'math'), makeSub('Ngữ văn', litN, 'literature'), bestKhtn);
      }
      default: {
        const meta = VERIFIED_COMBINATIONS_219.find(c => c.code.toUpperCase() === code && c.subjects.length === 3);
        if (meta) {
          return buildTuple(
            mapSubjectNameToDetail(meta.subjects[0]),
            mapSubjectNameToDetail(meta.subjects[1]),
            mapSubjectNameToDetail(meta.subjects[2])
          );
        }
        return buildTuple(
          makeSub('Toán', mathN, 'math'),
          physN !== null ? makeSub('Vật lý', physN, 'physics') : makeSub('Ngữ văn', litN, 'literature'),
          chemN !== null ? makeSub('Hóa học', chemN, 'chemistry') : makeSub('Tiếng Anh', engN, 'english')
        );
      }
    }
  })();

  return applyComboTupleOverride(baseResult);
}

/**
 * 5. BỘ MÁY ĐIỀU HƯỚNG TÍNH ĐIỂM (DISPATCHER) CHO 36 HỌ CÔNG THỨC
 */
const CANONICAL_FORMULA_WHITELIST = new Set([
  'F01_THPT_111_30',
  'F02_THPT_W2_30',
  'F02_THANG_40',
  'F03_BKA_K01_30',
  'F04_FTU_NN_30',
  'F05_THPT_W2_40',
  'F05_IELTS_COMBO_30',
  'F06_FTU_NN_40',
  'F06_HANU_NN_40',
  'F07_QSB_TH_100',
  'F07_MATH_DOUBLE_30',
  'F08_QSC_TH_100',
  'F09_QSK_TH_100',
  'F10_QSY_TH_100',
  'F11_UEH_TH_100',
  'F11_TSA_100',
  'F12_UTH_COMB_1200',
  'F13_BCA_PT3_30',
  'F14_MIL_111_30',
  'F15_MIL_W2_30',
  'F16_MED_111_30',
  'F17_VGU_TESTAS_100',
  'F18_VGU_HB_10',
  'F19_NEU_CCNN_THPT_30',
  'F20_NEU_CCNN_DGNL_30',
  'F21_SPS_SPT_HB_30',
  'F22_SPH_SPT_W2_30',
  'F23_ARCH_DRAW_30',
  'F24_ART_PERF_30',
  'F25_BKA_TSA_100',
  'F26_VNU_HSA_30',
  'F27_BKA_XTTN_100',
  'F28_HB_6HK_30',
  'F29_HB_6HK_W2_30',
  'F30_HB_3HK_L12_30',
  'F31_BCA_PT2_30',
  'F32_SAT_ACT_30',
  'F33_TEACHER_111_30',
  'F34_TDTT_30',
  'F35_CTU_VSAT_30',
  'F36_YDS_CCNN_30',
]);

export function executeAdmissionsCalculation(
  formulaId: string,
  institutionCode: string,
  input: ComprehensiveCandidateInput,
  recordScale?: 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_1200' | 'THANG_10',
  recordScaleMax?: number,
  combinationCode?: string
): EngineScoringBreakdown {
  const notes: string[] = [];
  const failureReasons: string[] = [];
  const missingInputs: string[] = [];

  const baseP30 = calculateBasePriority30(
    input.priorityRegionCode,
    input.priorityObjectCode,
    input.graduationYear,
    input.admissionYear
  );

  let nativeScale: 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_1200' | 'THANG_10' = recordScale || 'THANG_30';
  let scaleMax = recordScaleMax || (nativeScale === 'THANG_100' ? 100 : nativeScale === 'THANG_40' ? 40 : nativeScale === 'THANG_1200' ? 1200 : 30);
  let rawScore = 0;
  let bonusRaw = input.rawIncentiveBonus || 0;
  let isCcnnBonusLocked = false;
  let hasRequiredInputs = true;
  let usedThptComboCheck = false;
  let moetSpecialFloorValue: number | null = null;
  let passedParalysisCheck = true;
  let passedGeneralFloorCheck = true;
  let passedMoetSpecialFloor = true;
  let passedAspirationLimit = true;

  // Lấy điểm các môn THPT (number | null — tuyệt đối không gán điểm giả)
  const mathN = numOrNull(input.thptScores?.math);
  const physN = numOrNull(input.thptScores?.physics);
  const chemN = numOrNull(input.thptScores?.chemistry);
  const bioN = numOrNull(input.thptScores?.biology);
  const litN = numOrNull(input.thptScores?.literature);
  const engN = numOrNull(input.thptScores?.english);
  const rusN = numOrNull(input.thptScores?.russian);
  const freN = numOrNull(input.thptScores?.french);
  const chiN = numOrNull(input.thptScores?.chinese);
  const gerN = numOrNull(input.thptScores?.german);
  const jpnN = numOrNull(input.thptScores?.japanese);
  const korN = numOrNull(input.thptScores?.korean);
  const histN = numOrNull(input.thptScores?.history);
  const geogN = numOrNull(input.thptScores?.geography);
  const civicsN = numOrNull(input.thptScores?.civics) ?? numOrNull(input.thptScores?.economicLegal);
  const infoN = numOrNull(input.thptScores?.informatics);
  const techN = numOrNull(input.thptScores?.technology);

  const math = mathN ?? 0;
  const phys = physN ?? 0;
  const chem = chemN ?? 0;
  const bio = bioN ?? 0;
  const lit = litN ?? 0;
  const eng = engN ?? 0;
  const hist = histN ?? 0;
  const geog = geogN ?? 0;
  const info = infoN ?? 0;

  const markMissing = (label: string) => {
    hasRequiredInputs = false;
    if (!missingInputs.includes(label)) missingInputs.push(label);
  };

  // Chuẩn hóa mã công thức: kiểm tra canonical whitelist TRƯỚC legacy substring aliases
  const normId = (formulaId || '').toUpperCase().trim();
  let fid = normId;

  if (CANONICAL_FORMULA_WHITELIST.has(normId)) {
    fid = normId;
  } else if (/^F\d{2}_/.test(normId)) {
    fid = normId;
  } else if (
    normId.includes('HCMUT') ||
    normId.includes('QSB') ||
    normId === 'FML_14' ||
    normId === 'M14_VNUHCM_QSB_100' ||
    (institutionCode === 'QSB' && (recordScaleMax === 100 || recordScale === 'THANG_100'))
  ) {
    fid = 'F07_QSB_TH_100';
  } else if (
    normId.includes('TSA') ||
    normId.includes('HUST_TSA') ||
    normId === 'FML_12' ||
    normId === 'M12_HUST_TSA_100'
  ) {
    fid = 'F25_BKA_TSA_100';
  } else if (
    normId.includes('UEH') ||
    normId.includes('KSA') ||
    normId.includes('KSV') ||
    normId === 'FML_16' ||
    normId === 'M16_UEH_COMB_100'
  ) {
    fid = 'F11_UEH_TH_100';
  } else if (
    normId.includes('UTH') ||
    normId.includes('GTS') ||
    normId === 'FML_17' ||
    normId === 'M17_UTH_COMB_1200' ||
    recordScaleMax === 1200
  ) {
    fid = 'F12_UTH_COMB_1200';
  } else if (
    normId.includes('VGU') ||
    normId.includes('TESTAS') ||
    normId === 'FML_22' ||
    normId === 'M22_VGU_TESTAS' ||
    recordScaleMax === 130
  ) {
    fid = 'F17_VGU_TESTAS_100';
  } else if (normId.includes('QSC')) {
    fid = 'F08_QSC_TH_100';
  } else if (normId.includes('QSY')) {
    fid = 'F10_QSY_TH_100';
  } else if (
    normId.includes('QSK') ||
    normId === 'FML_15' ||
    normId === 'M15_VNUHCM_MULTI_100'
  ) {
    fid = 'F09_QSK_TH_100';
  } else if (
    normId.includes('_40') ||
    normId === 'FML_05' ||
    normId === 'M05_THPT_40_W2' ||
    recordScaleMax === 40
  ) {
    fid = 'F05_THPT_W2_40';
  } else if (
    normId.includes('HANU') ||
    normId === 'FML_06' ||
    normId === 'M06_THPT_40_HANU'
  ) {
    fid = 'F06_HANU_NN_40';
  } else if (
    normId.includes('K01') ||
    normId === 'FML_03' ||
    normId === 'M03_THPT_30_K01'
  ) {
    fid = 'F03_BKA_K01_30';
  } else if (
    normId.includes('FTU15') ||
    normId.includes('FTU_NN') ||
    normId === 'FML_04' ||
    normId === 'M04_THPT_30_FTU15'
  ) {
    fid = 'F04_FTU_NN_30';
  } else if (
    normId.includes('CAND') ||
    normId.includes('BCA') ||
    normId === 'FML_08' ||
    normId === 'M08_CAND_30'
  ) {
    fid = 'F13_BCA_PT3_30';
  } else if (
    normId.includes('QUANSU') ||
    normId.includes('MIL') ||
    normId === 'FML_09' ||
    normId === 'M09_QUANSU_30'
  ) {
    fid = 'F14_MIL_111_30';
  } else if (
    normId.includes('MED') ||
    normId.includes('Y_DUOC') ||
    normId === 'FML_21' ||
    normId === 'M21_MED_IELTS_30'
  ) {
    fid = 'F16_MED_111_30';
  } else if (
    normId.includes('ARCH') ||
    normId.includes('DRAW') ||
    normId === 'FML_19' ||
    normId === 'M19_ART_ARCH_30'
  ) {
    fid = 'F23_ARCH_DRAW_30';
  } else if (
    normId.includes('ART') ||
    normId.includes('PERF') ||
    normId === 'FML_20' ||
    normId === 'M20_ART_2NK_30'
  ) {
    fid = 'F24_ART_PERF_30';
  } else if (
    normId.includes('SPT') ||
    normId === 'FML_18' ||
    normId === 'M18_SPT_HCMUE_30'
  ) {
    fid = 'F21_SPS_SPT_HB_30';
  } else if (
    normId.includes('NEU_IELTS') ||
    normId === 'FML_10' ||
    normId === 'M10_NEU_IELTS_30'
  ) {
    fid = 'F19_NEU_CCNN_THPT_30';
  } else if (
    normId.includes('NEU_APT') ||
    normId === 'FML_11' ||
    normId === 'M11_NEU_APT_IELTS_30'
  ) {
    fid = 'F20_NEU_CCNN_DGNL_30';
  } else if (
    normId.includes('W2') ||
    normId === 'FML_02' ||
    normId === 'M02_THPT_30_W2'
  ) {
    fid = 'F02_THPT_W2_30';
  } else if (
    normId.includes('HB_6HK') ||
    normId === 'FML_07' ||
    normId === 'M07_HB_30_6SEM'
  ) {
    fid = 'F28_HB_6HK_30';
  } else if (
    normId === 'FML_01' ||
    normId === 'F01' ||
    normId.includes('111_30')
  ) {
    fid = 'F01_THPT_111_30';
  }

  const inferredLangCombo =
    engN !== null
      ? 'D01'
      : rusN !== null
        ? 'D02'
        : freN !== null
          ? 'D03'
          : chiN !== null
            ? 'D04'
            : gerN !== null
              ? 'D05'
              : jpnN !== null
                ? 'D06'
                : korN !== null
                  ? 'DD2'
                  : 'D01';
  const hasAnyForeignLang =
    engN !== null || rusN !== null || freN !== null || chiN !== null || gerN !== null || jpnN !== null || korN !== null;

  // Phân giải 3 môn của tổ hợp được chọn (tự chọn combo phù hợp nếu caller không truyền)
  const effectiveComboCode =
    combinationCode ||
    (fid === 'F23_ARCH_DRAW_30'
      ? 'V00'
      : fid === 'F24_ART_PERF_30'
        ? 'N00'
        : fid === 'F36_YDS_CCNN_30'
          ? 'B00'
          : fid === 'F05_THPT_W2_40' && hasAnyForeignLang && litN !== null && mathN !== null && physN === null
            ? inferredLangCombo
            : 'A00');
  const resolvedCombo = resolveCombinationSubjects(effectiveComboCode, input);
  const m1 = resolvedCombo.sub1.score;
  const m2 = resolvedCombo.sub2.score;
  const m3 = resolvedCombo.sub3.score;
  const comb3Sum = m1 + m2 + m3;
  const activeForeignLangSub = resolvedCombo.allSubjects.find((s) => FOREIGN_LANG_FIELDS.has(s.field));

  // Tra cứu quy đổi IELTS theo trường
  const ieltsVal = numOrNull(input.ieltsScore);
  const ieltsConv = lookupIeltsConversion(institutionCode, ieltsVal ?? 0);

  // Helper: gom 3 điểm THPT đầu tiên đã nhập nếu caller không truyền combinationCode (hoặc truyền mã đề BCA CA1–CA4)
  const fallbackEnteredThpt3Sum = (ignoreComboCode = false): { sum: number; allEntered: boolean } => {
    if (!ignoreComboCode && combinationCode) {
      return { sum: comb3Sum, allEntered: resolvedCombo.hasAllSubjects };
    }
    if (!ignoreComboCode && resolvedCombo.hasAllSubjects) {
      return { sum: comb3Sum, allEntered: true };
    }
    const vals = [
      mathN,
      physN,
      chemN,
      litN,
      engN,
      bioN,
      histN,
      geogN,
      civicsN,
      infoN,
      techN,
      rusN,
      freN,
      chiN,
      gerN,
      jpnN,
      korN,
    ].filter((v): v is number => v !== null);
    if (vals.length >= 3) {
      return { sum: vals[0] + vals[1] + vals[2], allEntered: true };
    }
    return { sum: vals.reduce((a, b) => a + b, 0), allEntered: false };
  };

  // ---------------------------------------------------------------------------
  // XỬ LÝ THEO TỪNG CÔNG THỨC TRONG 36 CÔNG THỨC
  // ---------------------------------------------------------------------------
  switch (fid) {
    // -------------------------------------------------------------------------
    // F01: Chuẩn 3 môn 1:1:1
    // -------------------------------------------------------------------------
    case 'F01_THPT_111_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (effectiveComboCode.toUpperCase() === 'K01' && institutionCode.toUpperCase() === 'BKA') {
        if (!resolvedCombo.hasAllSubjects) {
          markMissing('Điểm Toán, Ngữ văn và môn KHTN/Tin (K01)');
        }
        rawScore = Math.round(((m1 * 3 + m2 * 1 + m3 * 2) * 0.50) * 100) / 100;
        notes.push(`Tổ hợp K01 ĐH Bách Khoa Hà Nội: Toán × 3 + Ngữ văn × 1 + ${resolvedCombo.sub3.name} × 2 chia 2.`);
      } else {
        const fb = fallbackEnteredThpt3Sum();
        rawScore = fb.sum;
        if (!fb.allEntered) {
          markMissing('Điểm 3 môn THPT của tổ hợp');
        }
      }
      break;
    }

    // -------------------------------------------------------------------------
    // F02: Môn chính nhân 2 quy về Thang 30 (nhân 3/4) — chọn đúng môn chính theo ngành/tổ hợp
    // -------------------------------------------------------------------------
    case 'F02_THPT_W2_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) markMissing('Điểm 3 môn THPT của tổ hợp');
      const isLangTarget =
        ['QHF', 'NHF', 'HAN', 'NTH', 'NTS'].includes(institutionCode.toUpperCase()) ||
        /ngôn ngữ|ngoại ngữ|tiếng anh|tiếng nga|tiếng trung|tiếng nhật|tiếng hàn|tiếng pháp|tiếng đức/i.test(input.majorNameHint || '');
      const langSub = activeForeignLangSub;
      if (isLangTarget && langSub) {
        const others = resolvedCombo.allSubjects.filter((s) => s !== langSub);
        rawScore = (langSub.score * 2 + others.reduce((a, s) => a + s.score, 0)) * 0.75;
        notes.push(`Môn chính ${langSub.name} nhân đôi, tổng 4 phần nhân 3/4 quy về thang 30.`);
      } else {
        rawScore = (m1 * 2 + m2 + m3) * 0.75;
        notes.push(`Môn chính ${resolvedCombo.sub1.name} nhân đôi, tổng 4 phần nhân 3/4 quy về thang 30.`);
      }
      break;
    }

    case 'F07_MATH_DOUBLE_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (effectiveComboCode.toUpperCase() === 'K01') {
        if (!resolvedCombo.hasAllSubjects) {
          markMissing('Điểm Toán, Ngữ văn và môn KHTN/Tin (K01)');
        }
        rawScore = Math.round(((m1 * 3 + m2 * 1 + m3 * 2) * 0.50) * 100) / 100;
        notes.push(`Tổ hợp K01 ĐH Bách Khoa Hà Nội: Toán × 3 + Ngữ văn × 1 + ${resolvedCombo.sub3.name} × 2 chia 2.`);
      } else {
        const mathSub07 = resolvedCombo.allSubjects.find((s) => s.field === 'math');
        if (mathSub07) {
          if (!mathSub07.entered) markMissing('Toán THPT');
          if (!resolvedCombo.hasAllSubjects) markMissing('Đủ 3 môn tổ hợp');
          const otherSum = resolvedCombo.allSubjects
            .filter((s) => s !== mathSub07)
            .reduce((acc, s) => acc + s.score, 0);
          rawScore = Math.round(((mathSub07.score * 2 + otherSum) * 0.75) * 100) / 100;
        } else {
          if (mathN === null) markMissing('Toán THPT');
          if (!resolvedCombo.hasAllSubjects) markMissing('Đủ 3 môn tổ hợp');
          rawScore = Math.round(((math * 2 + m2 + m3) * 0.75) * 100) / 100;
        }
        notes.push('Môn Toán nhân đôi [(Toán × 2 + Môn 2 + Môn 3) × 3/4] quy về thang 30.');
      }
      break;
    }

    case 'F05_IELTS_COMBO_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const hasIeltsConv = ieltsVal !== null && ieltsVal > 0 && ieltsConv.convertedScore10 > 0;
      const engIndex = resolvedCombo.allSubjects.findIndex((s) => s.field === 'english');
      const nonEngSubjects = engIndex >= 0
        ? resolvedCombo.allSubjects.filter((_, i) => i !== engIndex)
        : [resolvedCombo.sub1, resolvedCombo.sub2];
      const convertedEng = hasIeltsConv ? ieltsConv.convertedScore10 : (engIndex >= 0 && resolvedCombo.allSubjects[engIndex].entered ? resolvedCombo.allSubjects[engIndex].score : engN);
      const missingNonEng = nonEngSubjects.some((s) => !s.entered);
      if (missingNonEng || convertedEng === null) {
        markMissing('Điểm 2 môn còn lại của tổ hợp & Chứng chỉ IELTS / Tiếng Anh');
      }
      const nonEngSum = nonEngSubjects.reduce((sum, s) => sum + s.score, 0);
      rawScore = Math.round((nonEngSum + (convertedEng ?? 0)) * 100) / 100;
      if (hasIeltsConv && ieltsVal !== null && ieltsVal >= 5.0) {
        isCcnnBonusLocked = true;
        notes.push(`Quy đổi IELTS ${ieltsVal} → ${ieltsConv.convertedScore10}/10 thay điểm Ngoại ngữ cho tổ hợp ${effectiveComboCode} (khóa cộng trùng CCNN theo TT 06).`);
      }
      break;
    }

    // -------------------------------------------------------------------------
    // F03: Tổ hợp K01 BKA
    // -------------------------------------------------------------------------
    case 'F03_BKA_K01_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const khtnCandidates = [physN, chemN, bioN, infoN].filter((v): v is number => v !== null);
      const khtn = khtnCandidates.length > 0 ? Math.max(...khtnCandidates) : null;
      if (mathN === null || litN === null || khtn === null) {
        markMissing('Điểm Toán, Ngữ văn và môn KHTN/Tin (K01)');
      }
      rawScore = Math.round(((math * 3 + lit * 1 + (khtn ?? 0) * 2) * 0.50) * 100) / 100;
      notes.push('Tổ hợp K01 ĐH Bách Khoa Hà Nội: Toán x3 (chiếm 50%), Văn x1, KHTN/Tin x2 chia 2.');
      break;
    }

    // -------------------------------------------------------------------------
    // F04: FTU Ngôn ngữ thương mại quy Thang 30
    // -------------------------------------------------------------------------
    case 'F04_FTU_NN_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const nnSub30 = activeForeignLangSub ?? (engN !== null ? { name: 'Tiếng Anh', score: engN, entered: true } : null);
      if (mathN === null || litN === null || !nnSub30?.entered) {
        markMissing(`Điểm Toán, Ngữ văn, ${nnSub30?.name || 'Ngoại ngữ'}`);
      }
      rawScore = (math * 1 + lit * 1.5 + (nnSub30?.score ?? 0) * 1.5) * 0.75;
      notes.push(`FTU Ngôn ngữ thương mại: [(Toán x 1 + Văn x 1.5 + ${nnSub30?.name || 'Ngoại ngữ'} x 1.5) * 3/4], quy về Thang 30.`);
      break;
    }

    // -------------------------------------------------------------------------
    // F05: Thang 40 môn chính nhân 2 không chia 4/3
    // -------------------------------------------------------------------------
    case 'F02_THANG_40':
    case 'F05_THPT_W2_40': {
      nativeScale = 'THANG_40';
      scaleMax = 40;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) markMissing('Điểm 3 môn tổ hợp');
      const isLangMajorOrCombo =
        /^(D\d{2}|DD\d|DH\d)$/i.test(effectiveComboCode) ||
        ['QHF', 'NHF', 'HAN', 'NTH', 'NTS'].includes(institutionCode.toUpperCase()) ||
        /ngôn ngữ|ngoại ngữ|tiếng anh|tiếng nga|tiếng trung|tiếng nhật|tiếng hàn|tiếng pháp|tiếng đức/i.test(input.majorNameHint || '');
      const langSub40 = activeForeignLangSub;
      if (isLangMajorOrCombo && langSub40) {
        const others = resolvedCombo.allSubjects.filter((s) => s !== langSub40);
        rawScore = langSub40.score * 2 + others.reduce((a, s) => a + s.score, 0);
        notes.push(`Thang 40: ${langSub40.name} × 2 + ${others.map((s) => s.name).join(' + ')}. Ngưỡng giảm ưu tiên là 30.0/40.`);
      } else {
        rawScore = m1 * 2 + m2 + m3;
        notes.push(`Thang 40: ${resolvedCombo.sub1.name} × 2 + ${resolvedCombo.sub2.name} + ${resolvedCombo.sub3.name}. Ngưỡng giảm ưu tiên là 30.0/40.`);
      }
      break;
    }

    // -------------------------------------------------------------------------
    // F06: FTU & HANU Thang 40
    // -------------------------------------------------------------------------
    case 'F06_FTU_NN_40': {
      nativeScale = 'THANG_40';
      scaleMax = 40;
      usedThptComboCheck = true;
      const nnSub40 = activeForeignLangSub ?? (engN !== null ? { name: 'Tiếng Anh', score: engN, entered: true } : null);
      if (mathN === null || litN === null || !nnSub40?.entered) {
        markMissing(`Điểm Toán, Ngữ văn, ${nnSub40?.name || 'Ngoại ngữ'}`);
      }
      rawScore = Math.round((math * 1 + lit * 1.5 + (nnSub40?.score ?? 0) * 1.5) * 100) / 100;
      notes.push(`FTU Ngôn ngữ thương mại Thang 40: Toán x 1 + Văn x 1.5 + ${nnSub40?.name || 'Ngoại ngữ'} x 1.5.`);
      break;
    }
    case 'F06_HANU_NN_40': {
      nativeScale = 'THANG_40';
      scaleMax = 40;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) {
        markMissing('Điểm 3 môn tổ hợp Ngoại ngữ (HANU)');
      }
      const langSubHanu = activeForeignLangSub;
      if (langSubHanu) {
        const othersHanu = resolvedCombo.allSubjects.filter((s) => s !== langSubHanu);
        rawScore = Math.round((langSubHanu.score * 2 + othersHanu.reduce((a, s) => a + s.score, 0)) * 100) / 100;
        notes.push(`HANU 2026 (Thang 40): ${langSubHanu.name} × 2 + ${othersHanu.map((s) => s.name).join(' + ')}.`);
      } else {
        rawScore = Math.round((math + lit + eng * 2) * 100) / 100;
        notes.push('HANU 2026 (Thang 40): Toán + Ngữ văn + Ngoại ngữ × 2.');
      }
      break;
    }

    // -------------------------------------------------------------------------
    // F07: QSB ĐH Bách Khoa ĐHQG-HCM Thang 100
    // -------------------------------------------------------------------------
    case 'F07_QSB_TH_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      usedThptComboCheck = true;
      const dgnl = numOrNull(input.dgnlVact1200);
      const getHbByField = (field: string): number | null => {
        const map = input.transcriptAvg6HK as Record<string, number | null | undefined>;
        return numOrNull(map?.[field]);
      };
      const hbComboVals = resolvedCombo.allSubjects
        .map((s) => getHbByField(s.field))
        .filter((v): v is number => v !== null);
      const hbComboAvg = hbComboVals.length === 3
        ? (hbComboVals[0] + hbComboVals[1] + hbComboVals[2]) / 3
        : (numOrNull(input.transcriptAvg6HK?.overall12) ?? (hbComboVals.length > 0 ? hbComboVals.reduce((a, b) => a + b, 0) / hbComboVals.length : null));
      if (dgnl === null) markMissing('Điểm ĐGNL V-ACT (1200)');
      if (!resolvedCombo.hasAllSubjects) markMissing(`Điểm THPT 3 môn (${effectiveComboCode})`);
      if (hbComboAvg === null) markMissing('Điểm Học bạ 3 môn tổ hợp / Lớp 12');
      const dgnlStandard = dgnl !== null ? (dgnl / 1200) * 100 : 0;
      const mathSub = resolvedCombo.allSubjects.find((s) => s.field === 'math');
      const thptWeighted100 = mathSub
        ? (((mathSub.score * 2 + resolvedCombo.allSubjects.filter((s) => s !== mathSub).reduce((a, s) => a + s.score, 0)) / 4) * 10)
        : ((comb3Sum / 3) * 10);
      const hbAvg100 = (hbComboAvg ?? 0) * 10;
      rawScore = Math.round((0.70 * dgnlStandard + 0.20 * thptWeighted100 + 0.10 * hbAvg100) * 100) / 100;
      notes.push(`Phương thức Tổng hợp ĐHQG-HCM (QSB · ${effectiveComboCode}): 70% V-ACT + 20% THPT (Toán × 2 nếu có) + 10% Học bạ 3 môn.`);
      break;
    }

    // -------------------------------------------------------------------------
    // F08: QSC ĐH CNTT ĐHQG-HCM Thang 100
    // -------------------------------------------------------------------------
    case 'F08_QSC_TH_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      usedThptComboCheck = true;
      const dgnl = numOrNull(input.dgnlVact1200);
      const hb12 = numOrNull(input.transcriptAvg6HK?.overall12);
      const fb = fallbackEnteredThpt3Sum();
      if (dgnl === null) markMissing('Điểm ĐGNL V-ACT (1200)');
      if (!fb.allEntered) markMissing('Điểm THPT 3 môn');
      if (hb12 === null) markMissing('Điểm TB Học bạ Lớp 12');
      const thpt100 = (fb.sum / 30) * 100;
      const dgnl100 = dgnl !== null ? (dgnl / 1200) * 100 : 0;
      const hb100 = (hb12 ?? 0) * 10;
      rawScore = 0.475 * thpt100 + 0.475 * dgnl100 + 0.05 * hb100;
      break;
    }

    // -------------------------------------------------------------------------
    // F09: QSK ĐH Kinh Tế - Luật Thang 100
    // -------------------------------------------------------------------------
    case 'F09_QSK_TH_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      usedThptComboCheck = true;
      const dgnl = numOrNull(input.dgnlVact1200);
      const fb = fallbackEnteredThpt3Sum();
      const hbOver12 = numOrNull(input.transcriptAvg6HK?.overall12);
      const hbM = numOrNull(input.transcriptAvg6HK?.math);
      const hbP = numOrNull(input.transcriptAvg6HK?.physics);
      const hbE = numOrNull(input.transcriptAvg6HK?.english);
      const hb100 = hbOver12 !== null
        ? hbOver12 * 10
        : (hbM !== null && hbP !== null && hbE !== null)
          ? ((hbM + hbP + hbE) / 3) * 10
          : null;
      if (dgnl === null) markMissing('Điểm ĐGNL V-ACT (1200)');
      if (!fb.allEntered) markMissing('Điểm THPT 3 môn');
      if (hb100 === null) markMissing('Điểm Học bạ');
      const dgnl100 = dgnl !== null ? (dgnl / 1200) * 100 : 0;
      const thpt100 = (fb.sum / 3) * 10;
      rawScore = Math.round((0.55 * dgnl100 + 0.35 * thpt100 + 0.10 * (hb100 ?? 0)) * 100) / 100;
      break;
    }

    // -------------------------------------------------------------------------
    // F10: QSY Khoa Sức Khỏe ĐHQG-HCM Thang 100
    // -------------------------------------------------------------------------
    case 'F10_QSY_TH_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      usedThptComboCheck = true;
      const dgnl = numOrNull(input.dgnlVact1200);
      const hb12 = numOrNull(input.transcriptAvg6HK?.overall12);
      if (dgnl === null) markMissing('Điểm ĐGNL V-ACT (1200)');
      if (mathN === null || chemN === null || bioN === null) markMissing('Điểm THPT Toán, Hóa, Sinh');
      if (hb12 === null) markMissing('Điểm TB Học bạ Lớp 12');
      const dgnl100 = dgnl !== null ? (dgnl / 1200) * 100 : 0;
      const thpt100 = ((math + chem + bio) / 30) * 100;
      const hb100 = (hb12 ?? 0) * 10;
      rawScore = 0.40 * dgnl100 + 0.35 * thpt100 + 0.25 * hb100;
      break;
    }

    // -------------------------------------------------------------------------
    // F11: UEH (KSA, KSV) Thang 100
    // -------------------------------------------------------------------------
    case 'F11_UEH_TH_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      usedThptComboCheck = true;
      const fb = fallbackEnteredThpt3Sum();
      const tb10 = numOrNull(input.transcriptAvg6HK?.overall10);
      const tb11 = numOrNull(input.transcriptAvg6HK?.overall11);
      const tb12 = numOrNull(input.transcriptAvg6HK?.overall12);
      if (!fb.allEntered) markMissing('Điểm THPT 3 môn');
      if (tb10 === null || tb11 === null || tb12 === null) markMissing('Điểm TB Học bạ Lớp 10, 11, 12');
      const exam100 = (fb.sum / 3) * 10;
      const hbComponent = (tb10 !== null && tb11 !== null && tb12 !== null)
        ? (((tb10 * 1 + tb11 * 2 + tb12 * 3) / 6) * 10)
        : 0;
      rawScore = Math.round((0.60 * exam100 + 0.40 * hbComponent) * 100) / 100;
      notes.push('UEH Thang 100: 60% THPT + 40% Học bạ 3 năm (tỷ lệ 1-2-3).');
      break;
    }

    // -------------------------------------------------------------------------
    // F12: UTH Thang 1200 (UTH120)
    // -------------------------------------------------------------------------
    case 'F12_UTH_COMB_1200': {
      nativeScale = 'THANG_1200';
      scaleMax = 1200;
      usedThptComboCheck = true;
      const fb = fallbackEnteredThpt3Sum();
      const thpt1200 = fb.sum * 40;
      const hbOver12 = numOrNull(input.transcriptAvg6HK?.overall12);
      const hbM = numOrNull(input.transcriptAvg6HK?.math);
      const hbP = numOrNull(input.transcriptAvg6HK?.physics);
      const hbC = numOrNull(input.transcriptAvg6HK?.chemistry);
      const hbVal = hbOver12 !== null
        ? hbOver12
        : (hbM !== null && hbP !== null && hbC !== null)
          ? (hbM + hbP + hbC) / 3
          : hbM;
      const dgnl = numOrNull(input.dgnlVact1200);
      if (!fb.allEntered) markMissing('Điểm THPT 3 môn');
      if (hbVal === null) markMissing('Điểm Học bạ Lớp 12');
      if (dgnl === null) markMissing('Điểm ĐGNL V-ACT (1200)');
      const hb12_1200 = (hbVal ?? 0) * 120;
      const best1200 = Math.max(dgnl ?? 0, hb12_1200, thpt1200);
      rawScore = Math.round((0.40 * best1200 + 0.30 * hb12_1200 + 0.30 * thpt1200) * 100) / 100;
      notes.push('ĐH GTVT TP.HCM (UTH120): Thang 1200 kết hợp Max(ĐGNL, HB12, THPT) với trọng số 0.4 - 0.3 - 0.3.');
      break;
    }

    // -------------------------------------------------------------------------
    // F13: CAND Khối Công an Thang 30 (40% Tổ hợp THPT đã chọn + 60% BTBCA * 0.18)
    // -------------------------------------------------------------------------
    case 'F13_BCA_PT3_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const btbca = numOrNull(input.btbca100);
      if (btbca === null) markMissing('Điểm Bài thi Bộ Công an (thang 100)');
      let thptSum = 0;
      let thptEntered = false;
      const isBcaExamComboCode = /^CA[1-4]$/i.test(effectiveComboCode);
      if (combinationCode && !isBcaExamComboCode) {
        thptSum = comb3Sum;
        thptEntered = resolvedCombo.hasAllSubjects;
      } else {
        const fb = fallbackEnteredThpt3Sum(isBcaExamComboCode);
        thptSum = fb.sum;
        thptEntered = fb.allEntered;
      }
      if (!thptEntered) markMissing(`Đủ 3 môn tổ hợp ${effectiveComboCode}`);
      rawScore = Math.round((thptSum * 0.40 + (btbca ?? 0) * 0.18) * 100) / 100;
      notes.push(`Khối Công an Nhân dân (${effectiveComboCode}): DXT = Tổng 3 môn THPT × 0.40 + Bài thi BCA × 0.18.`);
      break;
    }

    // -------------------------------------------------------------------------
    // F14 & F15: Khối Quân đội
    // -------------------------------------------------------------------------
    case 'F14_MIL_111_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) markMissing('Điểm 3 môn tổ hợp');
      rawScore = comb3Sum;
      break;
    }
    case 'F15_MIL_W2_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const milLangSub = activeForeignLangSub ?? (engN !== null ? { name: 'Tiếng Anh', score: engN, entered: true } : null);
      if (mathN === null || litN === null || !milLangSub?.entered) {
        markMissing(`Điểm Toán, Ngữ văn, ${milLangSub?.name || 'Ngoại ngữ'}`);
      }
      rawScore = (math + lit + (milLangSub?.score ?? 0) * 2) * 0.75;
      notes.push(`Khối Quân đội (Ngoại ngữ × 2): (Toán + Văn + ${milLangSub?.name || 'Ngoại ngữ'} × 2) × 3/4.`);
      break;
    }

    // -------------------------------------------------------------------------
    // F16: Khối Y Dược Sức khỏe Thang 30 (Sàn Bộ GD&ĐT 2026: 22.0 / 20.0 / 18.0)
    // -------------------------------------------------------------------------
    case 'F16_MED_111_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const fb = fallbackEnteredThpt3Sum();
      if (!fb.allEntered) markMissing('Điểm 3 môn tổ hợp Y Dược');
      rawScore = fb.sum;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 22.0;
      bonusRaw = Math.min(bonusRaw, 1.50); // Trần 1.50đ chứng chỉ ngoại ngữ khối Y
      break;
    }

    // -------------------------------------------------------------------------
    // F17 & F18: ĐH Việt Đức (VGU)
    // -------------------------------------------------------------------------
    case 'F17_VGU_TESTAS_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      const core = numOrNull(input.testAs130?.coreTest);
      const subject = numOrNull(input.testAs130?.subjectModule);
      if (core === null || subject === null) markMissing('Điểm TestAS (Core & Subject Module)');
      const raw130 = 0.40 * (core ?? 0) + 0.60 * (subject ?? 0);
      rawScore = Math.round(((raw130 / 130) * 100) * 100) / 100;
      notes.push('ĐH Việt Đức TestAS Thang 100: (0.4*Core + 0.6*Subject)/130 * 100.');
      break;
    }
    case 'F18_VGU_HB_10': {
      nativeScale = 'THANG_10';
      scaleMax = 10;
      const hb1 = numOrNull(input.transcriptAvg6HK?.math) ?? mathN;
      const hb2 = numOrNull(input.transcriptAvg6HK?.physics) ?? physN;
      const hb3 = numOrNull(input.transcriptAvg6HK?.english) ?? engN;
      if (hb1 === null || hb2 === null || hb3 === null) markMissing('Điểm Học bạ / THPT 3 môn');
      rawScore = ((hb1 ?? 0) + (hb2 ?? 0) + (hb3 ?? 0)) / 3;
      notes.push('ĐH Việt Đức PT2: Thang điểm 10 (trung bình cộng 3 môn học bạ).');
      break;
    }

    // -------------------------------------------------------------------------
    // F19: NEU CCNN + THPT Thang 30 (Khóa bonus CCNN — dùng đúng 2 môn còn lại của tổ hợp)
    // -------------------------------------------------------------------------
    case 'F19_NEU_CCNN_THPT_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const engIdx19 = resolvedCombo.allSubjects.findIndex((s) => s.field === 'english');
      const otherSubs19 = engIdx19 >= 0
        ? resolvedCombo.allSubjects.filter((_, i) => i !== engIdx19)
        : [resolvedCombo.sub1, resolvedCombo.sub2];
      const ieltsQuyDoi = ieltsConv.convertedScore10 > 0 ? ieltsConv.convertedScore10 : engN;
      if (otherSubs19.some((s) => !s.entered) || ieltsQuyDoi === null) {
        markMissing('Điểm 2 môn tổ hợp và IELTS/Tiếng Anh');
      }
      rawScore = Math.round((otherSubs19.reduce((a, s) => a + s.score, 0) + (ieltsQuyDoi ?? 0)) * 100) / 100;
      isCcnnBonusLocked = true;
      notes.push(`Đã quy đổi IELTS sang điểm môn Ngoại ngữ (${effectiveComboCode}); khóa điểm cộng chứng chỉ ngoại ngữ.`);
      break;
    }

    // -------------------------------------------------------------------------
    // F20: NEU CCNN + HSA/V-ACT/TSA Thang 30
    // -------------------------------------------------------------------------
    case 'F20_NEU_CCNN_DGNL_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const hsa = numOrNull(input.dgnlHsa150);
      const vact = numOrNull(input.dgnlVact1200);
      const tsa = numOrNull(input.tsaBka100) ?? numOrNull(input.tsaHust100);
      const dgnlQuyDoi30 = hsa !== null
        ? (hsa / 150) * 30
        : vact !== null
          ? (vact / 1200) * 30
          : tsa !== null
            ? (tsa / 100) * 30
            : null;
      if (dgnlQuyDoi30 === null) markMissing('Điểm ĐGNL/ĐGTD (HSA 150, V-ACT 1200 hoặc TSA 100)');
      if (ieltsConv.convertedScore10 <= 0) markMissing('Chứng chỉ IELTS hợp lệ');
      const ieltsQuyDoi = ieltsConv.convertedScore10;
      rawScore = Math.round((((dgnlQuyDoi30 ?? 0) * (2 / 3)) + ieltsQuyDoi) * 100) / 100;
      isCcnnBonusLocked = true;
      notes.push('Kết hợp 2/3 điểm ĐGNL/ĐGTD quy đổi thang 30 + điểm quy đổi IELTS (khóa cộng trùng CCNN).');
      break;
    }

    // -------------------------------------------------------------------------
    // F21 & F22: Sư Phạm SPT + Học Bạ (Sàn Bộ GD&ĐT 2026: 20.0 / 19.0)
    // -------------------------------------------------------------------------
    case 'F21_SPS_SPT_HB_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const sptMap = input.sptScores as Record<string, number | null | undefined> | undefined;
      const hbMap = input.transcriptAvg6HK as Record<string, number | null | undefined>;
      const sptMc = numOrNull(sptMap?.[resolvedCombo.sub1.field]) ?? numOrNull(input.sptScores?.math) ?? numOrNull(input.sptScores?.literature) ?? numOrNull(input.sptScores?.english);
      const hb2 = numOrNull(hbMap?.[resolvedCombo.sub2.field]) ?? numOrNull(input.transcriptAvg6HK?.physics);
      const hb3 = numOrNull(hbMap?.[resolvedCombo.sub3.field]) ?? numOrNull(input.transcriptAvg6HK?.chemistry);
      if (sptMc === null) markMissing('Điểm ĐGNL Sư phạm (SPT môn chính)');
      if (hb2 === null || hb3 === null) markMissing(`Điểm Học bạ 2 môn còn lại (${resolvedCombo.sub2.name}, ${resolvedCombo.sub3.name})`);
      rawScore = Math.round(((0.50 * (sptMc ?? 0) + 0.35 * (hb2 ?? 0) + 0.15 * (hb3 ?? 0)) * 3) * 100) / 100;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 20.0;
      break;
    }
    case 'F22_SPH_SPT_W2_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const sptMap22 = (input.sptScores || {}) as Record<string, number | null | undefined>;
      const sptKeysOrder = [
        resolvedCombo.sub1.field,
        'literature',
        'math',
        'english',
        'physics',
        'chemistry'
      ];
      let mcKey: string | null = null;
      let sptMc: number | null = null;
      for (const k of sptKeysOrder) {
        const v = numOrNull(sptMap22[k]);
        if (v !== null) {
          mcKey = k;
          sptMc = v;
          break;
        }
      }
      const sub2KeysOrder = [
        resolvedCombo.sub2.field,
        resolvedCombo.sub3.field,
        'english',
        'math',
        'literature',
        'physics',
        'chemistry'
      ].filter((k) => k !== mcKey);
      let sptSub2: number | null = null;
      for (const k of sub2KeysOrder) {
        const v = numOrNull(sptMap22[k]);
        if (v !== null) {
          sptSub2 = v;
          break;
        }
      }
      if (sptSub2 === null) {
        const thptFallbackMap: Record<string, number | null> = {
          history: histN,
          physics: physN,
          english: engN,
          chemistry: chemN,
          literature: litN,
          math: mathN
        };
        for (const k of [resolvedCombo.sub2.field, 'history', 'physics', 'english']) {
          if (k !== mcKey && thptFallbackMap[k] !== null && thptFallbackMap[k] !== undefined) {
            sptSub2 = thptFallbackMap[k];
            break;
          }
        }
      }
      if (sptMc === null || sptSub2 === null) markMissing('Điểm SPT môn chính (×2) & môn kết hợp (×1)');
      // ĐHSP Hà Nội SPT: 2 môn (Môn chính × 2 + Môn 2 × 1) có điểm tối đa đúng 30.0 (không nhân 0.75)
      rawScore = Math.round(((sptMc ?? 0) * 2 + (sptSub2 ?? 0)) * 100) / 100;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 20.0;
      notes.push('ĐHSP Hà Nội (SPT): Điểm xét tuyển = Môn SPT chính × 2 + Môn SPT 2 × 1 (thang 30).');
      break;
    }

    // -------------------------------------------------------------------------
    // F23 & F24: Kiến trúc / Nghệ thuật
    // -------------------------------------------------------------------------
    case 'F23_ARCH_DRAW_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const ve = resolvedCombo.sub3.field === 'artDrawing10' ? (resolvedCombo.sub3.entered ? m3 : null) : numOrNull(input.artDrawing10);
      if (!resolvedCombo.sub1.entered || !resolvedCombo.sub2.entered || ve === null) {
        markMissing('Điểm 2 môn văn hóa & Năng khiếu Vẽ');
      }
      rawScore = Math.round(((m1 + m2 + (ve ?? 0) * 2) * 0.75) * 100) / 100;
      if (ve !== null && ve < 5.0) {
        passedParalysisCheck = false;
        failureReasons.push('Điểm môn Năng khiếu Vẽ dưới 5.0 (không đạt)');
      }
      break;
    }
    case 'F24_ART_PERF_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) markMissing('Điểm Ngữ văn & Năng khiếu Nghệ thuật');
      rawScore = comb3Sum;
      break;
    }

    // -------------------------------------------------------------------------
    // F25: BKA TSA Thang 100
    // -------------------------------------------------------------------------
    case 'F11_TSA_100':
    case 'F25_BKA_TSA_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      const tsa = numOrNull(input.tsaBka100) ?? numOrNull(input.tsaHust100);
      if (tsa === null) markMissing('Điểm Đánh giá Tư duy (TSA)');
      rawScore = tsa ?? 0;
      notes.push('Điểm Đánh giá Tư duy (TSA) thang 100.');
      break;
    }

    // -------------------------------------------------------------------------
    // F26: HSA ĐHQGHN Thang 30
    // -------------------------------------------------------------------------
    case 'F26_VNU_HSA_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const hsa = numOrNull(input.dgnlHsa150);
      if (hsa === null) markMissing('Điểm ĐGNL HSA (150)');
      rawScore = ((hsa ?? 0) / 150) * 30;
      break;
    }

    // -------------------------------------------------------------------------
    // F27: BKA XTTN Thang 100 (tuyệt đối không tự điền mặc định 85.0)
    // -------------------------------------------------------------------------
    case 'F27_BKA_XTTN_100': {
      nativeScale = 'THANG_100';
      scaleMax = 100;
      const xttn = numOrNull(input.xttnScore100);
      if (xttn === null) markMissing('Điểm hồ sơ Xét tuyển tài năng (XTTN, thang 100)');
      rawScore = xttn ?? 0;
      break;
    }

    // -------------------------------------------------------------------------
    // F28, F29, F30: Học Bạ THPT — đọc đúng 3 môn của tổ hợp & tách Lớp 12 khỏi 6HK
    // -------------------------------------------------------------------------
    case 'F28_HB_6HK_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const hbMap28 = input.transcriptAvg6HK as Record<string, number | null | undefined>;
      const hbM1 = numOrNull(hbMap28?.[resolvedCombo.sub1.field]);
      const hbM2 = numOrNull(hbMap28?.[resolvedCombo.sub2.field]);
      const hbM3 = numOrNull(hbMap28?.[resolvedCombo.sub3.field]);
      if (hbM1 === null || hbM2 === null || hbM3 === null) {
        markMissing(`Điểm Học bạ 6HK 3 môn (${resolvedCombo.sub1.name}, ${resolvedCombo.sub2.name}, ${resolvedCombo.sub3.name})`);
      }
      rawScore = Math.round(((hbM1 ?? 0) + (hbM2 ?? 0) + (hbM3 ?? 0)) * 100) / 100;
      break;
    }
    case 'F29_HB_6HK_W2_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const hbMap29 = input.transcriptAvg6HK as Record<string, number | null | undefined>;
      const hbMc = numOrNull(hbMap29?.[resolvedCombo.sub1.field]);
      const hbM2 = numOrNull(hbMap29?.[resolvedCombo.sub2.field]);
      const hbM3 = numOrNull(hbMap29?.[resolvedCombo.sub3.field]);
      if (hbMc === null || hbM2 === null || hbM3 === null) {
        markMissing(`Điểm Học bạ 6HK 3 môn (${resolvedCombo.sub1.name}, ${resolvedCombo.sub2.name}, ${resolvedCombo.sub3.name})`);
      }
      rawScore = Math.round((((hbMc ?? 0) * 2 + (hbM2 ?? 0) + (hbM3 ?? 0)) * 0.75) * 100) / 100;
      break;
    }
    case 'F30_HB_3HK_L12_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const g12Map = input.transcriptGrade12 as Record<string, number | null | undefined> | undefined;
      const hbMap30 = input.transcriptAvg6HK as Record<string, number | null | undefined>;
      const usedDedicatedL12 = Boolean(g12Map && (
        numOrNull(g12Map[resolvedCombo.sub1.field]) !== null ||
        numOrNull(g12Map[resolvedCombo.sub2.field]) !== null ||
        numOrNull(g12Map[resolvedCombo.sub3.field]) !== null
      ));
      const hbM1 = usedDedicatedL12 ? numOrNull(g12Map?.[resolvedCombo.sub1.field]) : numOrNull(hbMap30?.[resolvedCombo.sub1.field]);
      const hbM2 = usedDedicatedL12 ? numOrNull(g12Map?.[resolvedCombo.sub2.field]) : numOrNull(hbMap30?.[resolvedCombo.sub2.field]);
      const hbM3 = usedDedicatedL12 ? numOrNull(g12Map?.[resolvedCombo.sub3.field]) : numOrNull(hbMap30?.[resolvedCombo.sub3.field]);
      if (hbM1 === null || hbM2 === null || hbM3 === null) {
        markMissing(`Điểm Học bạ Lớp 12 3 môn (${resolvedCombo.sub1.name}, ${resolvedCombo.sub2.name}, ${resolvedCombo.sub3.name})`);
      }
      rawScore = Math.round(((hbM1 ?? 0) + (hbM2 ?? 0) + (hbM3 ?? 0)) * 100) / 100;
      notes.push(usedDedicatedL12
        ? 'Xét học bạ Lớp 12 riêng biệt theo đúng 3 môn tổ hợp.'
        : 'Đang tạm lấy trung bình học bạ 3 môn tổ hợp (nhập điểm riêng Lớp 12 nếu khác TB 6HK).');
      break;
    }

    // -------------------------------------------------------------------------
    // F31: BCA PT2 CCNN + BTBCA
    // -------------------------------------------------------------------------
    case 'F31_BCA_PT2_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const btbca = numOrNull(input.btbca100);
      if (ieltsConv.convertedScore10 <= 0) markMissing('Chứng chỉ IELTS >= 5.5 (PT2 CAND)');
      if (btbca === null) markMissing('Điểm Bài thi Bộ Công an (thang 100)');
      const ccnn30 = ieltsConv.convertedScore10 * 3; // Thang 30
      rawScore = ccnn30 * 0.40 + (btbca ?? 0) * 0.18;
      isCcnnBonusLocked = true;
      break;
    }

    // -------------------------------------------------------------------------
    // F32: SAT / ACT Thang 30
    // -------------------------------------------------------------------------
    case 'F32_SAT_ACT_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const sat = numOrNull(input.satScore1600);
      const act = numOrNull(input.actScore36);
      if (sat === null && act === null) markMissing('Điểm SAT (1600) hoặc ACT (36)');
      rawScore = sat !== null ? (sat / 1600) * 30 : act !== null ? (act / 36) * 30 : 0;
      break;
    }

    // -------------------------------------------------------------------------
    // F33: Sư phạm Ràng buộc NV1-NV5 (Sàn 2026: 20.0 ĐH chuẩn, 19.0 GDTC/Âm nhạc/Mỹ thuật)
    // -------------------------------------------------------------------------
    case 'F33_TEACHER_111_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const fb = combinationCode ? { sum: comb3Sum, allEntered: resolvedCombo.hasAllSubjects } : fallbackEnteredThpt3Sum();
      if (!fb.allEntered) markMissing('Điểm 3 môn tổ hợp Sư phạm');
      rawScore = fb.sum;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 20.0;
      if (input.aspirationOrder > 5) {
        passedAspirationLimit = false;
        failureReasons.push('Ngành Sư phạm bắt buộc phải xếp trong danh sách NV1 đến NV5 (Thông tư 06/2026/TT-BGDĐT)');
      }
      break;
    }

    // -------------------------------------------------------------------------
    // F34: TDTT Thang 30 (đọc đúng 2 môn văn hóa theo tổ hợp T00/T01/... + NK TDTT × 2)
    // -------------------------------------------------------------------------
    case 'F34_TDTT_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      const spSub = resolvedCombo.allSubjects.find((s) => s.field === 'sports10');
      const sp = spSub ? (spSub.entered ? spSub.score : null) : numOrNull(input.sports10);
      const culturalSubs34 = spSub
        ? resolvedCombo.allSubjects.filter((s) => s !== spSub)
        : [resolvedCombo.sub1, resolvedCombo.sub2];
      if (culturalSubs34.some((s) => !s.entered) || sp === null) {
        markMissing(`Điểm ${culturalSubs34.map((s) => s.name).join(', ')} & Năng khiếu TDTT`);
      }
      rawScore = Math.round(((culturalSubs34.reduce((a, s) => a + s.score, 0) + (sp ?? 0) * 2) * 0.75) * 100) / 100;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 19.0;
      break;
    }

    // -------------------------------------------------------------------------
    // F35: CTU VSAT Thang 30
    // -------------------------------------------------------------------------
    case 'F35_CTU_VSAT_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      const vsat = numOrNull(input.vsatScore30);
      if (vsat === null) markMissing('Điểm V-SAT (thang 30)');
      rawScore = vsat ?? 0;
      break;
    }

    // -------------------------------------------------------------------------
    // F36: YDS Y Dược Kết hợp IELTS (đọc đúng tổ hợp B00/A00/B08 + Sàn 2026: 22.0 / 20.0 / 18.0)
    // -------------------------------------------------------------------------
    case 'F36_YDS_CCNN_30': {
      nativeScale = 'THANG_30';
      scaleMax = 30;
      usedThptComboCheck = true;
      if (!resolvedCombo.hasAllSubjects) {
        markMissing(`Điểm 3 môn tổ hợp ${effectiveComboCode} (${resolvedCombo.allSubjects.map((s) => s.name).join(', ')})`);
      }
      rawScore = comb3Sum;
      moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid) ?? 22.0;
      if (ieltsVal === null || ieltsVal < 6.0) {
        passedAspirationLimit = false;
        failureReasons.push('YDS yêu cầu chứng chỉ IELTS tối thiểu 6.0 cho phương thức xét kết hợp');
      }
      break;
    }

    default: {
      if (recordScaleMax === 100 || recordScale === 'THANG_100' || normId.includes('100')) {
        nativeScale = 'THANG_100';
        scaleMax = 100;
        usedThptComboCheck = true;
        const vact = numOrNull(input.dgnlVact1200);
        const tsa = numOrNull(input.tsaBka100);
        const hsa = numOrNull(input.dgnlHsa150);
        const fb = fallbackEnteredThpt3Sum();
        const hbRaw = numOrNull(input.transcriptAvg6HK?.overall12) ?? numOrNull(input.transcriptAvg6HK?.math);
        const dgnl = vact !== null
          ? (vact / 1200) * 100
          : tsa !== null
            ? tsa
            : hsa !== null
              ? (hsa / 150) * 100
              : null;
        if (dgnl === null) markMissing('Điểm ĐGNL/ĐGTD');
        if (!fb.allEntered) markMissing('Điểm THPT 3 môn');
        if (hbRaw === null) markMissing('Điểm Học bạ');
        const thpt100 = (fb.sum / 30) * 100;
        const hb100 = hbRaw !== null ? Math.min(100, (hbRaw / 10) * 100) : 0;
        rawScore = Math.round((0.70 * (dgnl ?? 0) + 0.20 * thpt100 + 0.10 * hb100) * 100) / 100;
        notes.push('Tính điểm tổng hợp Thang 100 chuẩn: 70% ĐGNL + 20% THPT + 10% Học bạ.');
      } else if (recordScaleMax === 40 || recordScale === 'THANG_40' || normId.includes('40')) {
        nativeScale = 'THANG_40';
        scaleMax = 40;
        usedThptComboCheck = true;
        if (!resolvedCombo.hasAllSubjects) markMissing('Điểm 3 môn tổ hợp');
        rawScore = Math.round((m1 * 2 + m2 + m3) * 100) / 100;
        notes.push('Tính điểm Thang 40 nhân đôi môn chính.');
      } else {
        nativeScale = 'THANG_30';
        scaleMax = 30;
        usedThptComboCheck = true;
        const fb = fallbackEnteredThpt3Sum();
        if (!fb.allEntered) markMissing('Điểm 3 môn THPT của tổ hợp');
        rawScore = fb.sum;
      }
      break;
    }
  }

  // ---------------------------------------------------------------------------
  // TÍNH ĐIỂM CỘNG HIỆU LỰC & CHỐNG NHÂN ĐÔI CCNN
  // ---------------------------------------------------------------------------
  if (isCcnnBonusLocked) {
    // Không cộng điểm thưởng CCNN nếu đã quy đổi môn: đặt bonus_ccnn = 0
    bonusRaw = 0;
  } else if ((ieltsVal ?? 0) >= 5.0 && bonusRaw === 0 && ieltsConv.bonus30 > 0) {
    bonusRaw = scaleMax === 100
      ? Math.round((ieltsConv.bonus30 * 100 / 30) * 100) / 100
      : scaleMax === 40
        ? Math.round((ieltsConv.bonus30 * 40 / 30) * 100) / 100
        : ieltsConv.bonus30;
    notes.push(`Tự động cộng điểm khuyến khích IELTS ${ieltsVal}: +${bonusRaw}đ theo thang ${scaleMax}.`);
  }

  const normalizedInst = normalizeCandInstitutionCode(institutionCode);
  const isCandCase =
    CAND_INSTITUTION_CODES.has(normalizedInst) ||
    fid === 'F13_BCA_PT3_30' ||
    fid === 'F31_BCA_PT2_30';

  const maxTotalAddCap = scaleMax === 30 ? 3.0 :
                         scaleMax === 100 ? 10.0 :
                         scaleMax === 40 ? 4.0 :
                         scaleMax === 1200 ? 120.0 : 1.0;

  let bonusEffective = 0;
  let effectivePriority = 0;
  let isReduced = false;

  if (!hasRequiredInputs) {
    // Khi thí sinh chưa nhập đủ điểm đầu vào cho phương thức này, không tính điểm giả
    rawScore = Number(rawScore.toFixed(2));
    bonusEffective = 0;
    effectivePriority = 0;
    isReduced = false;
  } else if (isCandCase && scaleMax === 30) {
    // Đặc thù Bộ Công an: Khi Tổng gốc >= 22.50, áp dụng giảm dần [(30 - Tổng gốc) / 7.5] × (ĐT + KV + Đth)
    // cho CẢ điểm ưu tiên (ĐT + KV) lẫn điểm thưởng (Đth).
    const bonusCappedRaw = calculateEffectiveBonus(bonusRaw, rawScore, scaleMax);
    if (rawScore >= 30.0) {
      effectivePriority = 0;
      bonusEffective = 0;
      isReduced = (baseP30 + bonusCappedRaw) > 0;
    } else if (rawScore >= 22.50) {
      const factor = Math.max(0, (30.0 - rawScore) / 7.50);
      const rawReducedP = baseP30 * factor;
      const rawReducedB = bonusCappedRaw * factor;
      effectivePriority = Math.min(rawReducedP, maxTotalAddCap);
      bonusEffective = Math.max(0, Math.min(rawReducedB, maxTotalAddCap - effectivePriority));
      isReduced = (baseP30 + bonusCappedRaw) > 0;
      if (isReduced) {
        notes.push('CAND: Tổng điểm gốc >= 22.50 nên áp dụng giảm tuyến tính [(30 - Tổng gốc)/7.5] × (ĐT + KV + Đth) cho cả điểm ưu tiên và điểm thưởng.');
      }
    } else {
      effectivePriority = Math.min(baseP30, maxTotalAddCap);
      bonusEffective = Math.max(0, Math.min(bonusCappedRaw, maxTotalAddCap - effectivePriority));
      isReduced = false;
    }
  } else {
    // Thông tư 06/2026/TT-BGDĐT (hệ dân sự):
    // 1. Giảm trừ điểm ưu tiên (KV + ĐT) tuyến tính theo rawScore từ ngưỡng 75% (22.5/30)
    // 2. Trần điểm cộng (điểm thưởng/khuyến khích/CCNN) giới hạn riêng <= 10% thang điểm (<= 3.0đ/30)
    // 3. Tổng điểm xét tuyển cuối cùng không vượt quá scaleMax (30/40/100/1200/10)
    const pr = calculateEffectivePriority(
      baseP30,
      rawScore,
      scaleMax
    );
    isReduced = pr.isReduced;
    effectivePriority = pr.effectivePriority;
    const bonusCapOnly = Math.min(maxTotalAddCap, Math.max(0, bonusRaw));
    const remainingRoomAfterPriority = Math.max(0, scaleMax - (rawScore + effectivePriority));
    bonusEffective = Math.min(bonusCapOnly, remainingRoomAfterPriority);
    if (bonusRaw > maxTotalAddCap + 0.001) {
      notes.push(`Điểm cộng khuyến khích được giới hạn tối đa ${maxTotalAddCap}đ (10% thang ${scaleMax}) theo Thông tư 06/2026/TT-BGDĐT.`);
    }
    if (rawScore + effectivePriority + bonusCapOnly > scaleMax + 0.001) {
      notes.push(`Tổng điểm xét tuyển được khống chế tối đa ${scaleMax}đ theo quy chế Bộ GD&ĐT.`);
    }
  }

  const officialAdmissionsScore = hasRequiredInputs
    ? Math.min(scaleMax, Number((rawScore + bonusEffective + effectivePriority).toFixed(2)))
    : 0;

  // ---------------------------------------------------------------------------
  // ĐIỂM CHUẨN HÓA 0 - 100 ĐỂ SO SÁNH THAM CHIẾU
  // ---------------------------------------------------------------------------
  const analyticalNormalized100 = hasRequiredInputs
    ? Number(((officialAdmissionsScore / scaleMax) * 100).toFixed(2))
    : 0;

  // ---------------------------------------------------------------------------
  // KIỂM TRA ĐIỀU KIỆN TIÊN QUYẾT & SÀN BỘ GD&ĐT + NGHIỆP VỤ CAND
  // ---------------------------------------------------------------------------
  // 0. Kiểm tra giới hạn tối đa 15 nguyện vọng theo Thông tư 06/2026/TT-BGDĐT
  if (input.aspirationOrder > 15 || input.aspirationOrder < 1) {
    passedAspirationLimit = false;
    failureReasons.push('Thứ tự nguyện vọng vượt quá giới hạn tối đa 15 nguyện vọng theo Thông tư 06/2026/TT-BGDĐT');
  }

  if (isCandCase) {
    if (input.passedCandPreliminary === false) {
      passedAspirationLimit = false;
      failureReasons.push('Chưa đạt Sơ tuyển Công an địa phương (điều kiện bắt buộc dự tuyển CAND)');
    }
    if (input.aspirationOrder > 1) {
      passedAspirationLimit = false;
      failureReasons.push('Ngành Công an Nhân dân bắt buộc phải đặt ở Nguyện vọng 1 (NV1) trên Cổng Bộ GD&ĐT');
    }
    if (input.candRegion === 'BAC' && ['ANS', 'CSS', 'HCN', 'PCS'].includes(normalizedInst)) {
      passedAspirationLimit = false;
      failureReasons.push(`Trường ${normalizedInst} tuyển sinh khu vực Phía Nam (từ Đà Nẵng trở vào); thí sinh Phía Bắc cần xét nhóm ANH/CSH/HCB/PCH/HCA/AIS`);
    } else if (input.candRegion === 'NAM' && ['ANH', 'CSH', 'HCB', 'PCH'].includes(normalizedInst)) {
      passedAspirationLimit = false;
      failureReasons.push(`Trường ${normalizedInst} tuyển sinh khu vực Phía Bắc (từ TP. Huế trở ra); thí sinh Phía Nam cần xét nhóm ANS/CSS/HCN/PCS/HCA/AIS`);
    }
  }

  // 1. Kiểm tra điểm liệt <= 1.0 (chặt chẽ trên 3 môn của tổ hợp đang xét, bao gồm cả 0.0đ)
  if (usedThptComboCheck) {
    const activeComboSubjects = resolvedCombo.allSubjects.filter(s => s.entered && s.field !== 'btbca100');
    const paralysisHit = activeComboSubjects.find(s => s.score >= 0 && s.score <= 1.00);
    if (paralysisHit) {
      passedParalysisCheck = false;
      failureReasons.push(`Môn ${paralysisHit.name} (${paralysisHit.score}đ) <= 1.00 điểm (bị điểm liệt theo Quy chế tuyển sinh)`);
    }
  }

  // 2. Ngưỡng nguồn tuyển chung (tổng 3 môn >= 15.00/30, chỉ áp dụng cho phương thức THPT & Học bạ, KHÔNG áp cho HSA/V-SAT/SAT/PT2 CAND)
  const NON_THPT_SCALE30_FORMULAS = new Set([
    'F26_VNU_HSA_30',
    'F31_BCA_PT2_30',
    'F32_SAT_ACT_30',
    'F35_CTU_VSAT_30'
  ]);
  if (hasRequiredInputs && scaleMax === 30 && !NON_THPT_SCALE30_FORMULAS.has(fid) && rawScore < 15.00) {
    passedGeneralFloorCheck = false;
    failureReasons.push('Tổng điểm dưới ngưỡng nguồn tuyển chung 15.00/30 của Bộ GD&ĐT (TT 06/2026/TT-BGDĐT)');
  }

  // 3. Ngưỡng sàn sức khỏe & sư phạm (đối chiếu trên điểm thô 3 môn KV3 chưa cộng ưu tiên/điểm thưởng theo quy chế Bộ GD&ĐT)
  if (moetSpecialFloorValue === null && usedThptComboCheck && scaleMax === 30 && input.majorNameHint) {
    moetSpecialFloorValue = resolveMoet2026SpecialFloor(input.majorNameHint, fid);
  }
  if (hasRequiredInputs && moetSpecialFloorValue && rawScore < moetSpecialFloorValue) {
    passedMoetSpecialFloor = false;
    failureReasons.push(`Tổng điểm thô 3 môn KV3 (${Number(rawScore.toFixed(2))}) thấp hơn ngưỡng bảo đảm chất lượng đầu vào 2026 của Bộ GD&ĐT (${moetSpecialFloorValue})`);
  }

  return {
    formulaId,
    formulaName: AUDITED_FORMULAS_LIBRARY.find(f => f.formula_id === formulaId)?.formula_name || formulaId,
    nativeScale,
    scaleMax,
    rawScore: Number(rawScore.toFixed(2)),
    bonusRaw,
    bonusEffective: Number(bonusEffective.toFixed(2)),
    isCcnnBonusLocked,
    basePriority: Number(baseP30.toFixed(3)),
    effectivePriority: Number(effectivePriority.toFixed(3)),
    priorityEffective: Number(effectivePriority.toFixed(3)),
    isPriorityReduced: isReduced,
    officialAdmissionsScore,
    finalOfficialScore: officialAdmissionsScore,
    analyticalNormalized100,
    hasRequiredInputs,
    isCalculated: hasRequiredInputs,
    missingInputs,
    eligibilityStatus: {
      passedParalysisCheck,
      passedGeneralFloorCheck,
      passedMoetSpecialFloor,
      moetSpecialFloorValue,
      passedAspirationLimit,
      failureReasons
    },
    notes
  };
}
