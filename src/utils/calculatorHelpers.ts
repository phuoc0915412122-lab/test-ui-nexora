import { ACTIVE_SEASON_YEAR } from '../config/systemVersion';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import {
  executeAdmissionsCalculation,
  type ComprehensiveCandidateInput,
} from '../services/admissionsCalculationEngine';

export const PEDAGOGY_TITLE_REGEX =
  /sư phạm|giáo dục mầm non|giáo dục tiểu học|giáo dục thể chất|giáo dục đặc biệt|giáo dục công dân|giáo dục quốc phòng/i;

export const APTITUDE_SUBJECTS_METADATA = [
  { key: 'apt_hinhHoa', label: 'Hình họa (chì/than)', category: 'Mỹ thuật', combos: ['H00', 'H01'] },
  { key: 'apt_trangTri', label: 'Trang trí / Bố cục màu', category: 'Mỹ thuật', combos: ['H00', 'H02'] },
  { key: 'apt_veMyThuat', label: 'Vẽ mỹ thuật (tượng/KT)', category: 'Kiến trúc', combos: ['V00', 'V01'] },
  { key: 'apt_thamAm', label: 'Thẩm âm và Tiết tấu', category: 'Âm nhạc', combos: ['N00'] },
  { key: 'apt_thanhNhac', label: 'Thanh nhạc / Biểu diễn', category: 'Âm nhạc', combos: ['N00', 'N01'] },
  { key: 'apt_theThao', label: 'Năng khiếu Thể thao (chạy/bật xa)', category: 'Thể chất', combos: ['T00', 'T01'] },
  { key: 'apt_mamNon', label: 'Năng khiếu Mầm non (kể chuyện/hát)', category: 'Sư phạm', combos: ['M00', 'M01'] },
  { key: 'apt_baoChi', label: 'Năng khiếu Báo chí / Tự luận', category: 'Báo chí', combos: ['R00'] },
  { key: 'apt_dienXuat', label: 'Năng khiếu Sân khấu / Diễn xuất 1 (Hình thể & Biểu cảm)', category: 'Sân khấu & Múa', combos: ['S00', 'S01'] },
  { key: 'apt_dienXuat2', label: 'Năng khiếu Sân khấu / Điện ảnh 2 (Ứng xử & Tình huống)', category: 'Sân khấu & Múa', combos: ['S00'] },
] as const;

export function createEmptyCalculatorInput(): ComprehensiveCandidateInput {
  return {
    thptScores: {
      math: null,
      physics: null,
      chemistry: null,
      biology: null,
      literature: null,
      english: null,
      russian: null,
      french: null,
      chinese: null,
      german: null,
      japanese: null,
      korean: null,
      history: null,
      geography: null,
      civics: null,
      informatics: null,
      technology: null,
    },
    transcriptAvg6HK: {
      math: null,
      physics: null,
      chemistry: null,
      biology: null,
      literature: null,
      english: null,
      russian: null,
      french: null,
      chinese: null,
      german: null,
      japanese: null,
      korean: null,
      history: null,
      geography: null,
      civics: null,
      informatics: null,
      technology: null,
      overall10: null,
      overall11: null,
      overall12: null,
    },
    ieltsScore: null,
    dgnlVact1200: null,
    dgnlHsa150: null,
    tsaBka100: null,
    btbca100: null,
    artDrawing10: null,
    performanceArt10: null,
    sports10: null,
    priorityRegionCode: 'KV3',
    priorityObjectCode: 'NONE',
    rawIncentiveBonus: 0,
    aspirationOrder: 1,
    graduationYear: ACTIVE_SEASON_YEAR,
    admissionYear: ACTIVE_SEASON_YEAR,
    gender: 'NAM',
    candRegion: 'BAC',
    passedCandPreliminary: true,
  };
}

export function createEmptyCandidateProfile(): ComprehensiveCandidateInput {
  return {
    ...createEmptyCalculatorInput(),
    sptScores: {
      math: null,
      literature: null,
      english: null,
      physics: null,
      chemistry: null,
    },
    testAs130: {
      coreTest: null,
      subjectModule: null,
    },
    satScore1600: null,
    toeflIbtScore: null,
    hskLevel: null,
    priorityObjectCode: 'DT_0',
  };
}

export type CalculatorResolvedField =
  | keyof ComprehensiveCandidateInput['thptScores']
  | 'artDrawing10'
  | 'performanceArt10'
  | 'sports10'
  | 'btbca100';

export interface ResolvedComboSubjectItem {
  field: CalculatorResolvedField;
  name: string;
  maxScale: number;
  score: number | null;
}

/**
 * Resolve dynamic combination subjects to candidate input keys.
 * Preserves #84 guard: checks Địa lý BEFORE Vật lý and never matches bare "lý".
 */
export function resolvedComboSubjectList(
  subjects: readonly string[],
  candidateInput: ComprehensiveCandidateInput
): ResolvedComboSubjectItem[] {
  const subs = subjects.length > 0 ? subjects : ['Toán', 'Vật lý', 'Hóa học'];
  return subs.map((subName, index) => {
    const lower = subName.toLowerCase();
    let field: CalculatorResolvedField = 'math';
    if (
      lower.includes('bộ công an') ||
      lower.includes('đánh giá bca') ||
      lower.includes('bài thi bca') ||
      lower.includes('bộ ca')
    ) {
      field = 'btbca100';
    } else if (
      lower.includes('vẽ') ||
      lower.includes('hình họa') ||
      lower.includes('trang trí') ||
      lower.includes('mỹ thuật')
    ) {
      field = 'artDrawing10';
    } else if (lower.includes('tdtt') || lower.includes('thể thao')) {
      field = 'sports10';
    } else if (
      lower.includes('năng khiếu') ||
      /\bnk\b/.test(lower) ||
      lower.includes('âm nhạc') ||
      lower.includes('mầm non') ||
      lower.includes('sân khấu') ||
      lower.includes('xướng âm') ||
      lower.includes('hòa thanh') ||
      lower.includes('chỉ huy') ||
      lower.includes('nhạc cụ') ||
      lower.includes('ghi âm') ||
      lower.includes('đọc diễn cảm') ||
      /(^|[\s\-/])hát($|[\s\-/])/.test(lower) ||
      lower.includes('múa') ||
      lower.includes('biểu diễn') ||
      lower.includes('báo chí') ||
      lower.includes('truyền thông') ||
      lower.includes('quay phim') ||
      lower.includes('văn hóa xã hội') ||
      lower.includes('thuyết minh') ||
      lower.includes('phát triển chủ đề')
    ) {
      field = 'performanceArt10';
    } else if (lower.includes('địa lý') || lower.includes('địa lí') || lower.includes('địa')) {
      field = 'geography';
    } else if (lower.includes('vật lý') || lower.includes('vật lí')) {
      field = 'physics';
    } else if (lower.includes('toán')) {
      field = 'math';
    } else if (lower.includes('hóa')) {
      field = 'chemistry';
    } else if (lower.includes('sinh')) {
      field = 'biology';
    } else if (
      !lower.includes('văn hóa') &&
      !lower.includes('vấn đề') &&
      (lower.includes('ngữ văn') || lower === 'văn' || lower.includes('văn'))
    ) {
      field = 'literature';
    } else if (lower.includes('tiếng nga')) {
      field = 'russian';
    } else if (lower.includes('tiếng phap') || lower.includes('tiếng pháp')) {
      field = 'french';
    } else if (lower.includes('tiếng trung')) {
      field = 'chinese';
    } else if (lower.includes('tiếng đức')) {
      field = 'german';
    } else if (lower.includes('tiếng nhật')) {
      field = 'japanese';
    } else if (lower.includes('tiếng hàn')) {
      field = 'korean';
    } else if (lower.includes('tiếng') || lower.includes('ngoại ngữ') || lower.includes('anh')) {
      field = 'english';
    } else if (lower.includes('lịch sử') || lower.includes('sử')) {
      field = 'history';
    } else if (lower.includes('tin học') || lower.includes('tin')) {
      field = 'informatics';
    } else if (lower.includes('công nghệ')) {
      field = 'technology';
    } else if (
      lower.includes('công dân') ||
      lower.includes('gdcd') ||
      lower.includes('gdkt') ||
      lower.includes('kinh tế') ||
      lower.includes('pháp luật')
    ) {
      field = 'civics';
    } else {
      field = index === 0 ? 'math' : index === 1 ? 'literature' : 'english';
    }

    const val: number | null =
      field === 'btbca100'
        ? (candidateInput.btbca100 ?? null)
        : field === 'artDrawing10'
          ? (candidateInput.artDrawing10 ?? null)
          : field === 'performanceArt10'
            ? (candidateInput.performanceArt10 ?? null)
            : field === 'sports10'
              ? (candidateInput.sports10 ?? null)
              : (candidateInput.thptScores[field] ?? null);

    return {
      field,
      name: subName,
      maxScale: field === 'btbca100' ? 100 : 10,
      score: val,
    };
  });
}

/**
 * Map combo subject display label -> Portal gradebook/aptitude key.
 * Preserves #84 word-boundary guard: `/\bhoa hoc\b|^hoa$/`.
 */
export function mapComboSubjectToPortalKey(
  label: string,
  idxInCombo: number,
  comboCode: string
): string | null {
  const norm = String(label || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();

  if (/^toan\b/.test(norm)) return 'math';
  if (/\bngu van\b|^van$/.test(norm)) return 'literature';
  if (/\b(vat ly|vat li)\b/.test(norm)) return 'physics';
  if (/\bhoa hoc\b|^hoa$/.test(norm)) return 'chemistry';
  if (/\bsinh hoc\b|^sinh$/.test(norm)) return 'biology';
  if (/\blich su\b|^su$/.test(norm)) return 'history';
  if (/\b(dia ly|dia li)\b/.test(norm)) return 'geography';
  if (/\btin hoc\b/.test(norm)) return 'informatics';
  if (/gdkt|gdcd|giao duc kinh te|giao duc cong dan|kinh te.*phap luat/.test(norm)) return 'economicLegal';
  if (/cong nghe/.test(norm)) return 'technology';
  if (/hinh hoa/.test(norm)) return 'apt_hinhHoa';
  if (/trang tri|bo cuc|\bmau\b/.test(norm)) return 'apt_trangTri';
  if (/ve my thuat|ve dau tuong|ve tinh vat|nang khieu kien truc|nang khieu my thuat/.test(norm)) return 'apt_veMyThuat';
  if (/bao chi|tu luan|quay phim|truyen thong|van hoa xa hoi|thuyet minh/.test(norm)) return 'apt_baoChi';
  if (/tham am|tiet tau|ky xuong am|xuong am|hoa thanh|ghi am/.test(norm)) return 'apt_thamAm';
  if (/thanh nhac|am nhac|nhac cu|chi huy|phat trien chu de/.test(norm)) return 'apt_thanhNhac';
  if (/the thao|the chat|tdtt/.test(norm)) return 'apt_theThao';
  if (/mam non|ke chuyen|doc dien cam|hat\s*-?\s*mua|\bmn\b/.test(norm)) return 'apt_mamNon';
  if (/san khau|dien anh|dien xuat|bieu dien|\bmua\b|hinh the/.test(norm)) {
    if (/2|hai/.test(norm) || (comboCode === 'S00' && idxInCombo === 2)) return 'apt_dienXuat2';
    return 'apt_dienXuat';
  }
  if (/tieng nga/.test(norm)) return 'russian';
  if (/tieng phap/.test(norm)) return 'french';
  if (/tieng trung/.test(norm)) return 'chinese';
  if (/tieng duc/.test(norm)) return 'german';
  if (/tieng nhat/.test(norm)) return 'japanese';
  if (/tieng han/.test(norm)) return 'korean';
  if (/tieng anh|ngoai ngu/.test(norm)) return 'english';
  if (/nang khieu|\bnk\b/.test(norm)) {
    if (comboCode.startsWith('H')) return idxInCombo === 2 ? 'apt_trangTri' : 'apt_hinhHoa';
    if (comboCode.startsWith('V')) return 'apt_veMyThuat';
    if (comboCode.startsWith('N')) return idxInCombo === 2 ? 'apt_thanhNhac' : 'apt_thamAm';
    if (comboCode.startsWith('T')) return 'apt_theThao';
    if (comboCode.startsWith('M')) return 'apt_mamNon';
    if (comboCode.startsWith('R')) return 'apt_baoChi';
    if (comboCode.startsWith('S')) return idxInCombo === 2 ? 'apt_dienXuat2' : 'apt_dienXuat';
  }
  return null;
}

export function mapThptLabelToInputKey(
  s: string
): keyof ComprehensiveCandidateInput['thptScores'] | null {
  const l = s.toLowerCase();
  if (
    l.includes('vẽ') ||
    l.includes('hình họa') ||
    l.includes('hòa thanh') ||
    l.includes('năng khiếu') ||
    /\bnk\b/.test(l) ||
    l.includes('văn hóa') ||
    l.includes('chứng chỉ') ||
    l.includes('hsa') ||
    l.includes('tư duy') ||
    l.includes('bộ ca') ||
    l.includes('x2') ||
    l.includes('/') ||
    l.includes('+')
  ) {
    return null;
  }
  if (l.includes('địa')) return 'geography';
  if (l.includes('toán')) return 'math';
  if (l.includes('vật lý') || l.includes('vật lí')) return 'physics';
  if (l.includes('hóa')) return 'chemistry';
  if (l.includes('sinh')) return 'biology';
  if (l.includes('ngữ văn') || l === 'văn') return 'literature';
  if (l.includes('tiếng nga')) return 'russian';
  if (l.includes('tiếng pháp')) return 'french';
  if (l.includes('tiếng trung')) return 'chinese';
  if (l.includes('tiếng đức')) return 'german';
  if (l.includes('tiếng nhật')) return 'japanese';
  if (l.includes('tiếng hàn')) return 'korean';
  if (l.includes('tiếng anh')) return 'english';
  if (l.includes('lịch sử') || l === 'sử') return 'history';
  if (l.includes('gdkt') || l.includes('gdcd') || l.includes('công dân') || l.includes('kinh tế')) return 'civics';
  if (l.includes('tin học')) return 'informatics';
  if (l.includes('công nghệ')) return 'technology';
  return null;
}

export interface RankedThptComboRecommendation {
  code: string;
  codes: string[];
  subjects: string[];
  total: number;
  bestRank: number;
  formulaApplied?: string;
}

/**
 * Recommends Top 3 highest-scoring 3-subject combinations from entered THPT + Aptitude scores.
 * Applies active formula weighting (`selectedRecord.formula_id`) when provided and calculable.
 */
export function findTop3CombinationsForCandidate(
  candidateInput: ComprehensiveCandidateInput,
  selectedRecord?: {
    formula_id: string;
    institution_code: string;
    audited_official_scale: Parameters<typeof executeAdmissionsCalculation>[3];
    scale_max: number;
  } | null
): RankedThptComboRecommendation[] {
  const groupedByTuple = new Map<string, RankedThptComboRecommendation>();
  const cleanInput: ComprehensiveCandidateInput = {
    ...candidateInput,
    comboSubjectScores: undefined,
  };

  for (const c of VERIFIED_COMBINATIONS_219) {
    if (c.isLegacy2006 || c.subjects.length !== 3 || /^([KQ]|CA)/i.test(c.code)) continue;
    const resolved = resolvedComboSubjectList(c.subjects, cleanInput);
    if (resolved.some((item) => item.field === 'btbca100' || item.score === null)) continue;

    let total =
      Math.round(resolved.reduce((acc, item) => acc + (item.score ?? 0), 0) * 100) / 100;
    let formulaApplied: string | undefined;

    if (selectedRecord) {
      const calc = executeAdmissionsCalculation(
        selectedRecord.formula_id,
        selectedRecord.institution_code,
        cleanInput,
        selectedRecord.audited_official_scale,
        selectedRecord.scale_max,
        c.code
      );
      if (calc.isCalculated && calc.hasRequiredInputs && calc.officialAdmissionsScore !== null) {
        total = Math.round(calc.officialAdmissionsScore * 100) / 100;
        formulaApplied = selectedRecord.formula_id;
      }
    }

    const sig = resolved.map((item) => item.field).sort().join('|');
    const rank = c.popularRank ?? 999;
    const existing = groupedByTuple.get(sig);
    if (!existing) {
      groupedByTuple.set(sig, {
        code: c.code,
        codes: [c.code],
        subjects: [...c.subjects],
        total,
        bestRank: rank,
        formulaApplied,
      });
    } else if (!existing.codes.includes(c.code)) {
      if (total > existing.total || (total === existing.total && rank < existing.bestRank)) {
        existing.code = c.code;
        existing.total = total;
        existing.bestRank = rank;
        existing.formulaApplied = formulaApplied;
        existing.codes.unshift(c.code);
      } else {
        existing.codes.push(c.code);
      }
    }
  }

  return Array.from(groupedByTuple.values())
    .sort((a, b) => (b.total !== a.total ? b.total - a.total : a.bestRank - b.bestRank))
    .slice(0, 3);
}

/**
 * Recommends Top 3 highest-scoring 3-subject THPT combinations from entered scores.
 * Excludes special exam codes K00-K02, Q00, CA1-CA4 via `/^([KQ]|CA)/i`.
 */
export function findTop3CombinationsFromThptScores(
  thptScores: ComprehensiveCandidateInput['thptScores']
): RankedThptComboRecommendation[] {
  const groupedByTuple = new Map<string, RankedThptComboRecommendation>();

  for (const c of VERIFIED_COMBINATIONS_219) {
    if (c.isLegacy2006 || c.subjects.length !== 3 || /^([KQ]|CA)/i.test(c.code)) continue;
    const keys = c.subjects.map(mapThptLabelToInputKey);
    if (keys.some((k) => k === null)) continue;
    const typedKeys = keys as Array<keyof ComprehensiveCandidateInput['thptScores']>;
    if (typedKeys.some((k) => typeof thptScores[k] !== 'number')) continue;

    const total =
      Math.round(typedKeys.reduce((acc, k) => acc + (thptScores[k] ?? 0), 0) * 100) / 100;
    const sig = [...typedKeys].sort().join('|');
    const rank = c.popularRank ?? 999;
    const existing = groupedByTuple.get(sig);
    if (!existing) {
      groupedByTuple.set(sig, {
        code: c.code,
        codes: [c.code],
        subjects: [...c.subjects],
        total,
        bestRank: rank,
      });
    } else if (!existing.codes.includes(c.code)) {
      if (rank < existing.bestRank) {
        existing.code = c.code;
        existing.bestRank = rank;
        existing.codes.unshift(c.code);
      } else {
        existing.codes.push(c.code);
      }
    }
  }

  return Array.from(groupedByTuple.values())
    .sort((a, b) => (b.total !== a.total ? b.total - a.total : a.bestRank - b.bestRank))
    .slice(0, 3);
}
