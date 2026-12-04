import type { RiasecCode } from '../services/assessment/recommendationEngine';

/**
 * Thứ tự chuẩn John Holland RIASEC Calculus (theo chiều kim đồng hồ quanh lục giác):
 * R (Đỉnh -90°) -> I (-30°) -> A (+30°) -> S (+90°) -> E (+150°) -> C (-150°)
 * Các cặp đối diện qua tâm: R <-> S, I <-> E, A <-> C.
 */
export const RIASEC_HEXAGON_ORDER: readonly RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export interface RiasecAxisMeta {
  code: RiasecCode;
  shortLabel: string;
  fullLabel: string;
  desc: string;
  accentHex: string;
  badgeClass: string;
  angleDeg: number;
}

export const RIASEC_HEXAGON_META: Record<RiasecCode, RiasecAxisMeta> = {
  R: {
    code: 'R',
    shortLabel: 'Kỹ thuật',
    fullLabel: 'R · Kỹ thuật (Realistic)',
    desc: 'Máy móc, thiết bị, cơ khí, lập trình hệ thống, thực hành ngoài trời',
    accentHex: '#B45309',
    badgeClass: 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]',
    angleDeg: -90,
  },
  I: {
    code: 'I',
    shortLabel: 'Nghiên cứu',
    fullLabel: 'I · Nghiên cứu (Investigative)',
    desc: 'Toán học, công nghệ, phân tích dữ liệu, khoa học tự nhiên, y sinh',
    accentHex: '#004A99',
    badgeClass: 'bg-surface-tint border-brand-tint text-brand-deep',
    angleDeg: -30,
  },
  A: {
    code: 'A',
    shortLabel: 'Nghệ thuật',
    fullLabel: 'A · Nghệ thuật (Artistic)',
    desc: 'Thiết kế, âm nhạc, ngôn ngữ, kiến trúc, sáng tạo nội dung & thẩm mỹ',
    accentHex: '#1D74C0',
    badgeClass: 'bg-[#D8EBFC] border-[#93C5FD] text-[#003B7A]',
    angleDeg: 30,
  },
  S: {
    code: 'S',
    shortLabel: 'Xã hội',
    fullLabel: 'S · Xã hội (Social)',
    desc: 'Giảng dạy, y tế chăm sóc, tâm lý học, công tác cộng đồng & kết nối',
    accentHex: '#15803D',
    badgeClass: 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]',
    angleDeg: 90,
  },
  E: {
    code: 'E',
    shortLabel: 'Quản lý',
    fullLabel: 'E · Quản lý (Enterprising)',
    desc: 'Kinh doanh, lãnh đạo, khởi nghiệp, marketing, đàm phán & thương mại',
    accentHex: '#991B1B',
    badgeClass: 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]',
    angleDeg: 150,
  },
  C: {
    code: 'C',
    shortLabel: 'Nghiệp vụ',
    fullLabel: 'C · Nghiệp vụ (Conventional)',
    desc: 'Tài chính, kế toán, kiểm toán, pháp chế, dữ liệu quy chuẩn & vận hành',
    accentHex: '#334155',
    badgeClass: 'bg-[#F1F5F9] border-[#CBD5E1] text-[#0F172A]',
    angleDeg: -150,
  },
};

export function clampRiasecScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getRankedHollandDimensions(
  scores: Partial<Record<RiasecCode, number>>
): Array<{ code: RiasecCode; score: number; meta: RiasecAxisMeta }> {
  return RIASEC_HEXAGON_ORDER.map((code, orderIdx) => ({
    code,
    score: clampRiasecScore(typeof scores[code] === 'number' ? (scores[code] as number) : 0),
    meta: RIASEC_HEXAGON_META[code],
    orderIdx,
  }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.orderIdx - b.orderIdx;
    })
    .map(({ code, score, meta }) => ({ code, score, meta }));
}

export function formatCanonicalHollandCode(
  scores: Partial<Record<RiasecCode, number>>,
  count = 3
): string {
  const ranked = getRankedHollandDimensions(scores).filter((item) => item.score > 0);
  if (ranked.length === 0) return '';
  return ranked
    .slice(0, count)
    .map((item) => item.code)
    .join('');
}
