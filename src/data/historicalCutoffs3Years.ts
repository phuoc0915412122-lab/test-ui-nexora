import type { MajorMethodScoringRecord, Institution } from './admissionsAuditedEngine';
import { INITIAL_LIVE_ADMISSION_RECORDS } from './liveAdmissionRecords';
import { VERIFIED_PROGRAMS_DATABASE } from './verifiedAdmissionDatabase';
import { getAuditedInstitution } from './auditedInstitutionsData';

export interface CutoffYearCell {
  display: string;
  kind: 'exact' | 'missing';
  isLatest: boolean;
  note?: string;
}

export interface ThreeYearCutoffResult {
  year2024: CutoffYearCell;
  year2025: CutoffYearCell;
  year2026: CutoffYearCell;
}

export interface SchoolThreeYearSummary {
  summary2024: string;
  summary2025: string;
  summary2026: string;
}

interface IndexedHistoricalRow {
  year: 2024 | 2025;
  normMajor: string;
  baseMajor: string;
  score: number;
  scaleMax: number;
}

const CODE_CANONICAL_MAP: Record<string, string> = {
  HMU: 'YHB',
  UEH: 'KSA',
  HUST: 'BKA',
  NEU: 'KHA',
  FTU: 'NTH',
  CTU: 'TCT',
  DUT: 'DDK',
  HNUE: 'SPH',
};

function foldVi(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[-–—/(),:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .trim();
}

function stripMethodSuffix(majorName: string): string {
  return String(majorName || '')
    .replace(/\s*(?:-|—)\s*(?:xét|xt|đánh giá|đgnl|đgtd|tsa|hsa|v-act|spt|kết hợp|chứng chỉ|học bạ|điểm thi).*$/i, '')
    .replace(/\((?:dự kiến|chỉ tiêu[^)]*|clc|ctclc)\)/gi, '')
    .trim();
}

function stripAllParens(majorName: string): string {
  return stripMethodSuffix(majorName).replace(/\([^)]*\)/g, ' ').trim();
}

function parseScaleMax(scaleStr?: string): number {
  const s = String(scaleStr || '').toUpperCase();
  if (s.includes('100') || s.includes('1200')) return 100;
  if (s.includes('40')) return 40;
  if (s.includes('10')) return 10;
  return 30;
}

function normalizeInstCode(rawCode?: string): string {
  const up = String(rawCode || '').toUpperCase().trim();
  return CODE_CANONICAL_MAP[up] || up;
}

const HISTORICAL_BY_SCHOOL = (() => {
  const map = new Map<string, IndexedHistoricalRow[]>();

  const pushRow = (rawCode: string, year: 2024 | 2025, majorName: string, score: number, scaleMax: number) => {
    if (!Number.isFinite(score) || score <= 0) return;
    const code = normalizeInstCode(rawCode);
    const stripped = stripMethodSuffix(majorName);
    const normMajor = foldVi(stripped);
    const baseMajor = foldVi(stripAllParens(stripped));
    if (!code || !normMajor) return;

    const list = map.get(code) || [];
    const duplicate = list.some(
      (x) => x.year === year && x.normMajor === normMajor && Math.abs(x.score - score) < 0.01 && x.scaleMax === scaleMax
    );
    if (!duplicate) {
      list.push({ year, normMajor, baseMajor, score, scaleMax });
      map.set(code, list);
    }
  };

  for (const live of INITIAL_LIVE_ADMISSION_RECORDS) {
    const mappedLiveCode = live.id === 'live-uit' ? 'QSC' : live.ma_truong;
    for (const d of live.diem_chuan || []) {
      if (d.nam === 2024 || d.nam === 2025) {
        pushRow(mappedLiveCode, d.nam, d.nganh, Number(d.diem), parseScaleMax(d.thang_diem));
      }
    }
  }

  for (const prog of VERIFIED_PROGRAMS_DATABASE) {
    const scaleMax = parseScaleMax(prog.scale);
    if (typeof prog.benchmark2024 === 'number' && prog.benchmark2024 > 0) {
      pushRow(prog.universityCode, 2024, prog.majorName, prog.benchmark2024, scaleMax);
    }
    if (typeof prog.benchmark2025 === 'number' && prog.benchmark2025 > 0) {
      pushRow(prog.universityCode, 2025, prog.majorName, prog.benchmark2025, scaleMax);
    }
  }

  return map;
})();

const SCHOOL_2024_SUMMARY = (() => {
  const map = new Map<string, string>();
  for (const [code, rows] of HISTORICAL_BY_SCHOOL.entries()) {
    const scores2024 = rows
      .filter((r) => r.year === 2024 && r.scaleMax === 30 && r.score > 10 && r.score <= 35)
      .map((r) => r.score)
      .sort((a, b) => a - b);
    if (scores2024.length >= 2) {
      const min = scores2024[0].toFixed(2).replace('.', ',');
      const max = scores2024[scores2024.length - 1].toFixed(2).replace('.', ',');
      map.set(code, min === max ? `${min} (mẫu ngành 2024)` : `${min}–${max} (mẫu ngành 2024)`);
    } else if (scores2024.length === 1) {
      map.set(code, `${scores2024[0].toFixed(2).replace('.', ',')} (mẫu ngành 2024)`);
    } else {
      const scale100 = rows
        .filter((r) => r.year === 2024 && r.scaleMax === 100)
        .map((r) => r.score)
        .sort((a, b) => a - b);
      if (scale100.length > 0) {
        const min = scale100[0].toFixed(2).replace('.', ',');
        const max = scale100[scale100.length - 1].toFixed(2).replace('.', ',');
        map.set(code, min === max ? `${min}/100 (mẫu 2024)` : `${min}–${max}/100 (mẫu 2024)`);
      }
    }
  }
  return map;
})();

function formatScoreNumber(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(2).replace('.', ',');
}

function findMatchingHistoricalScore(
  code: string,
  year: 2024 | 2025,
  majorName: string,
  targetScaleMax: number
): number | null {
  const rows = HISTORICAL_BY_SCHOOL.get(normalizeInstCode(code));
  if (!rows || rows.length === 0) return null;

  const stripped = stripMethodSuffix(majorName);
  const normTarget = foldVi(stripped);
  const baseTarget = foldVi(stripAllParens(stripped));
  if (!normTarget) return null;

  const candidates = rows.filter((r) => r.year === year && r.scaleMax === targetScaleMax);
  if (candidates.length === 0) return null;

  const exact =
    candidates.find((r) => r.normMajor === normTarget) ||
    candidates.find((r) => baseTarget && r.baseMajor && r.baseMajor === baseTarget) ||
    candidates.find(
      (r) =>
        baseTarget.length >= 6 &&
        r.baseMajor.length >= 6 &&
        (r.baseMajor.includes(baseTarget) || baseTarget.includes(r.baseMajor))
    );

  return exact ? exact.score : null;
}

/**
 * Resolve verified 3-year cutoff columns (2024, 2025, 2026) for a major record.
 * Never fabricates unverified scores: returns exact major scores where verified,
 * or "—" with an explanatory tooltip when per-major historical data is absent.
 * Sets `isLatest: true` strictly on the newest year that has a verified score.
 */
export function resolveThreeYearCutoffs(
  record: MajorMethodScoringRecord,
  institution?: Institution | null
): ThreeYearCutoffResult {
  const inst = institution ?? getAuditedInstitution(record.institution_code);
  const scaleMax =
    record.scale_max ||
    (record.audited_official_scale === 'THANG_100'
      ? 100
      : record.audited_official_scale === 'THANG_40'
        ? 40
        : record.audited_official_scale === 'THANG_10'
          ? 10
          : 30);

  const hasExact2026 =
    typeof record.audited_official_cutoff === 'number' && record.audited_official_cutoff > 0;
  const year2026: CutoffYearCell = hasExact2026
    ? {
        display: formatScoreNumber(record.audited_official_cutoff),
        kind: 'exact',
        isLatest: true,
      }
    : {
        display: '—',
        kind: 'missing',
        isLatest: false,
        note: inst?.cutoff_2026_summary
          ? `Mức chung toàn trường 2026: ${inst.cutoff_2026_summary}`
          : 'Chưa có điểm chuẩn riêng ngành năm 2026',
      };

  const score2025 = findMatchingHistoricalScore(
    record.institution_code,
    2025,
    record.audited_major_name,
    scaleMax
  );
  const hasExact2025 = score2025 !== null;
  const hasClean2025Summary = Boolean(
    inst?.cutoff_2025_summary && !/https?:\/\/|đối chiếu đề án/i.test(inst.cutoff_2025_summary)
  );
  const year2025: CutoffYearCell = hasExact2025
    ? {
        display: formatScoreNumber(score2025),
        kind: 'exact',
        isLatest: !hasExact2026,
      }
    : {
        display: '—',
        kind: 'missing',
        isLatest: false,
        note: hasClean2025Summary
          ? `Chưa có điểm riêng ngành 2025 · Khung trường 2025: ${inst?.cutoff_2025_summary}`
          : 'Chưa có điểm riêng ngành 2025',
      };

  const score2024 = findMatchingHistoricalScore(
    record.institution_code,
    2024,
    record.audited_major_name,
    scaleMax
  );
  const school2024Summary = SCHOOL_2024_SUMMARY.get(normalizeInstCode(record.institution_code));
  const year2024: CutoffYearCell =
    score2024 !== null
      ? {
          display: formatScoreNumber(score2024),
          kind: 'exact',
          isLatest: !hasExact2026 && !hasExact2025,
        }
      : {
          display: '—',
          kind: 'missing',
          isLatest: false,
          note: school2024Summary
            ? `Chưa có điểm riêng ngành 2024 · Mẫu trường 2024: ${school2024Summary}`
            : 'Chưa có điểm riêng ngành 2024',
        };

  return { year2024, year2025, year2026 };
}

/**
 * 3-year institution-level cutoff summary strip (2024 · 2025 · 2026) for School Detail Tab 5.
 */
export function resolveSchoolThreeYearSummary(institution?: Institution | null): SchoolThreeYearSummary {
  const code = normalizeInstCode(institution?.institution_code || institution?.code);
  const summary2024 = SCHOOL_2024_SUMMARY.get(code) || 'Chưa có dữ liệu chi tiết 2024';
  const raw2025 = institution?.cutoff_2025_summary || '';
  const summary2025 =
    raw2025 && !/https?:\/\/|đối chiếu đề án/i.test(raw2025)
      ? raw2025
      : 'Theo đề án tuyển sinh chính thức của trường';
  const raw2026 = institution?.cutoff_2026_summary || '';
  const summary2026 =
    raw2026 && !/https?:\/\/|đối chiếu đề án/i.test(raw2026)
      ? raw2026
      : 'Theo đề án tuyển sinh chính thức của trường';
  return { summary2024, summary2025, summary2026 };
}
