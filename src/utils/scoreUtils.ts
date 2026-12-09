/**
 * Shared score parsing, Vietnamese decimal normalization, clamping, and validation helpers.
 * Prevents "8,75" -> 10 browser locale/type="number" corruption and blocks negative/over-limit values.
 */

export function normalizeVietnameseDecimal(raw: string): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/,/g, '.')
    .replace(/\s+/g, '');
}

export function roundScore2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function isIntermediateDecimalDraft(raw: string): boolean {
  const normalized = normalizeVietnameseDecimal(raw);
  return normalized === '.' || normalized === '-' || normalized === '+';
}

export function formatScore2(val: number | null | undefined, fixedDecimals = false): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '';
  const rounded = roundScore2(val);
  return fixedDecimals ? rounded.toFixed(2) : String(rounded);
}

export function clampScore(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return roundScore2(Math.min(max, Math.max(min, val)));
}

/**
 * Parses a Vietnamese/international decimal string (e.g. "8,75" or "8.75")
 * without clamping, returning null if empty or non-numeric.
 */
export function parseVietnameseScore(raw: string | number | null | undefined): number | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? roundScore2(raw) : null;
  }
  const normalized = normalizeVietnameseDecimal(raw);
  if (!normalized) return null;
  // Reject partial/trailing non-numeric junk like "8.7.5" or "abc" or "-"
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(normalized)) {
    return null;
  }
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  return roundScore2(parsed);
}

export interface ScoreValidationResult {
  isEmpty: boolean;
  isValid: boolean;
  value: number | null;
  clampedValue: number | null;
  error: string | null;
}

/**
 * Validates a raw input string against [min, max].
 * Allows typing intermediate states like "8," or "8." only if allowIntermediate is true;
 * otherwise validates strictly for calculation/submission.
 */
export function validateScoreInput(
  raw: string | number | null | undefined,
  min: number,
  max: number,
  label = 'Điểm'
): ScoreValidationResult {
  if (raw === null || raw === undefined || String(raw).trim() === '') {
    return {
      isEmpty: true,
      isValid: true,
      value: null,
      clampedValue: null,
      error: null
    };
  }

  const normalized = typeof raw === 'number' ? String(raw) : normalizeVietnameseDecimal(raw);
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(normalized)) {
    return {
      isEmpty: false,
      isValid: false,
      value: null,
      clampedValue: null,
      error: `${label} không hợp lệ (chỉ nhập số từ ${min} đến ${max}).`
    };
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return {
      isEmpty: false,
      isValid: false,
      value: null,
      clampedValue: null,
      error: `${label} không hợp lệ.`
    };
  }

  const rounded = roundScore2(parsed);
  if (rounded < min) {
    return {
      isEmpty: false,
      isValid: false,
      value: rounded,
      clampedValue: clampScore(rounded, min, max),
      error: `${label} không được nhỏ hơn ${min} (đang nhập ${rounded}).`
    };
  }
  if (rounded > max) {
    return {
      isEmpty: false,
      isValid: false,
      value: rounded,
      clampedValue: clampScore(rounded, min, max),
      error: `${label} vượt trần tối đa ${max} (đang nhập ${rounded}).`
    };
  }

  return {
    isEmpty: false,
    isValid: true,
    value: rounded,
    clampedValue: rounded,
    error: null
  };
}

/**
 * Deep-merges two nested score objects (such as thptScores or transcriptAvg6HK)
 * without clobbering sibling fields.
 */
export function deepMergeScoreMap<T extends Record<string, any>>(
  base: T,
  incoming: Partial<T> | null | undefined
): T {
  if (!incoming || typeof incoming !== 'object') return { ...base };
  const result: Record<string, any> = { ...base };
  for (const key of Object.keys(incoming)) {
    const val = (incoming as Record<string, any>)[key];
    if (val === undefined) continue;
    if (
      val !== null &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      result[key] !== null &&
      typeof result[key] === 'object' &&
      !Array.isArray(result[key])
    ) {
      result[key] = deepMergeScoreMap(result[key], val);
    } else {
      result[key] = val;
    }
  }
  return result as T;
}
