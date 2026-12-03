/**
 * Shared MOET TT 06/2026/TT-BGDĐT University Admission Eligibility Gate.
 * Zero external dependencies so both Vite TypeScript and Node .mjs tests share exact rules.
 *
 * Rules enforced:
 * 1. Failing score (Điểm liệt): any subject <= 1.00 -> ineligible for THPT graduation & university admission.
 * 2. Quality assurance floor (Ngưỡng sàn): minimum 15.00/30.00 across 3 THPT subjects.
 *    - If 3+ subjects entered and best 3-subject sum < 15.0 -> block university admission recommendations.
 *    - If 2 subjects entered and sum < 15.0 (e.g. Math 4 + Lit 4 = 8.0) -> DO NOT assume a 3rd subject;
 *      block university admission recommendations and state required 3rd subject score (>= 15 - sum2).
 */

export const MOET_UNIVERSITY_FLOOR_SCORE = 15.0;
export const MOET_FAILING_SCORE_THRESHOLD = 1.0;
export const MOET_REGULATION_REF = 'Thông tư 06/2026/TT-BGDĐT';

export const SUBJECT_LABELS_VI = {
  math: 'Toán',
  literature: 'Ngữ văn',
  english: 'Tiếng Anh',
  russian: 'Tiếng Nga',
  french: 'Tiếng Pháp',
  chinese: 'Tiếng Trung',
  german: 'Tiếng Đức',
  japanese: 'Tiếng Nhật',
  korean: 'Tiếng Hàn',
  physics: 'Vật lý',
  chemistry: 'Hóa học',
  biology: 'Sinh học',
  history: 'Lịch sử',
  geography: 'Địa lý',
  informatics: 'Tin học',
  economicLegal: 'GDKT&PL',
  technology: 'Công nghệ',
  apt_hinhHoa: 'Hình họa',
  apt_trangTri: 'Trang trí màu',
  apt_veMyThuat: 'Vẽ mỹ thuật',
  apt_thamAm: 'Thẩm âm tiết tấu',
  apt_thanhNhac: 'Thanh nhạc',
  apt_theThao: 'Năng khiếu TDTT',
  apt_mamNon: 'Năng khiếu Mầm non',
  apt_baoChi: 'Năng khiếu Báo chí',
  apt_dienXuat: 'Năng khiếu Sân khấu 1',
  apt_dienXuat2: 'Năng khiếu Sân khấu 2'
};

export function formatViScore(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0,0';
  const rounded = Math.round(value * 100) / 100;
  const fixed = Number.isInteger(rounded) ? rounded.toFixed(1) : String(rounded);
  return fixed.replace('.', ',');
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

export function normalizeSubjectKey(rawKey) {
  if (!rawKey) return '';
  if (SUBJECT_LABELS_VI[rawKey]) return rawKey;
  const norm = normalizeText(rawKey);
  if (/^(toan|math|toan hoc)$/.test(norm)) return 'math';
  if (/^(van|ngu van|literature)$/.test(norm)) return 'literature';
  if (/^(anh|tieng anh|ngoai ngu|english)$/.test(norm)) return 'english';
  if (/^(ly|vat ly|vat li|physics)$/.test(norm)) return 'physics';
  if (/^(hoa|hoa hoc|chemistry)$/.test(norm)) return 'chemistry';
  if (/^(sinh|sinh hoc|biology)$/.test(norm)) return 'biology';
  if (/^(su|lich su|history)$/.test(norm)) return 'history';
  if (/^(dia|dia ly|dia li|geography)$/.test(norm)) return 'geography';
  if (/^(tin|tin hoc|informatics)$/.test(norm)) return 'informatics';
  if (/^(gdcd|gdktpl|gdkt pl|economiclegal|kinh te phap luat)$/.test(norm)) return 'economicLegal';
  if (/^(cong nghe|technology)$/.test(norm)) return 'technology';
  if (/^(nga|tieng nga|russian)$/.test(norm)) return 'russian';
  if (/^(phap|tieng phap|french)$/.test(norm)) return 'french';
  if (/^(trung|tieng trung|chinese)$/.test(norm)) return 'chinese';
  if (/^(duc|tieng duc|german)$/.test(norm)) return 'german';
  if (/^(nhat|tieng nhat|japanese)$/.test(norm)) return 'japanese';
  if (/^(han|tieng han|korean)$/.test(norm)) return 'korean';
  return String(rawKey);
}

function parseNumericScore(val) {
  if (val === '' || val === null || val === undefined) return null;
  if (typeof val === 'number') {
    return Number.isFinite(val) && val >= 0 && val <= 10 ? Math.round(val * 100) / 100 : null;
  }
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(',', '.');
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) && num >= 0 && num <= 10 ? Math.round(num * 100) / 100 : null;
  }
  return null;
}

/**
 * Parse individual subject scores and optional total score from natural Vietnamese text.
 * Supports patterns like:
 * - "Toán 4, Văn 4"
 * - "4đ Toán và 4đ Văn"
 * - "Toán = 4, Văn = 4, Anh = 4"
 * - "12 điểm khối D01"
 */
export function parseSubjectScoresFromText(text) {
  const input = String(text || '').trim();
  const scores = {};
  let explicitTotalScore = null;
  if (!input) return { scores, explicitTotalScore };

  const cleaned = input
    .replace(/\b(?:19|20)\d{2}\b/g, ' ')
    .replace(/\b\d{5,7}\b/g, ' ')
    .replace(/\b(?:tt|thông tư|thong tu)\s*\d+\/\d+\b/gi, ' ');

  const subjectAliases = [
    { key: 'math', pattern: 'toán\\s*học|toan\\s*hoc|toán|toan' },
    { key: 'literature', pattern: 'ngữ\\s*văn|ngu\\s*van|văn|van' },
    { key: 'english', pattern: 'tiếng\\s*anh|tieng\\s*anh|anh\\s*văn|anh' },
    { key: 'physics', pattern: 'vật\\s*lý|vật\\s*lí|vat\\s*ly|vat\\s*li|lý|ly' },
    { key: 'chemistry', pattern: 'hóa\\s*học|hoa\\s*hoc|hóa|hoa' },
    { key: 'biology', pattern: 'sinh\\s*học|sinh\\s*hoc|sinh' },
    { key: 'history', pattern: 'lịch\\s*sử|lich\\s*su|sử|su' },
    { key: 'geography', pattern: 'địa\\s*lý|địa\\s*lí|dia\\s*ly|dia\\s*li|địa|dia' },
    { key: 'informatics', pattern: 'tin\\s*học|tin\\s*hoc|tin' },
    { key: 'economicLegal', pattern: 'gdkt\\s*&?\\s*pl|gdcd|kinh\\s*tế\\s*pháp\\s*luật' },
    { key: 'technology', pattern: 'công\\s*nghệ|cong\\s*nghe' },
    { key: 'russian', pattern: 'tiếng\\s*nga|tieng\\s*nga' },
    { key: 'french', pattern: 'tiếng\\s*pháp|tieng\\s*phap' },
    { key: 'chinese', pattern: 'tiếng\\s*trung|tieng\\s*trung' },
    { key: 'german', pattern: 'tiếng\\s*đức|tieng\\s*duc' },
    { key: 'japanese', pattern: 'tiếng\\s*nhật|tieng\\s*nhat' },
    { key: 'korean', pattern: 'tiếng\\s*hàn|tieng\\s*han' }
  ];

  // Token-based pairing prevents cross-subject stealing (e.g. "4đ toán 9đ văn" -> math: 4, literature: 9)
  const subjectTokens = [];
  const occupiedSubjectRanges = [];
  const overlapsSubject = (start, end) =>
    occupiedSubjectRanges.some((r) => !(end <= r.start || start >= r.end));

  for (const { key, pattern } of subjectAliases) {
    const subjRe = new RegExp(
      `(?:^|[\\s,;(\\[=:])((?:môn\\s+)?(?:${pattern}))(?=$|[\\s,;.)\\]=:])`,
      'gi'
    );
    let m;
    while ((m = subjRe.exec(cleaned)) !== null) {
      const full = m[0];
      const core = m[1];
      const offsetInFull = full.indexOf(core);
      const start = m.index + offsetInFull;
      const end = start + core.length;
      if (overlapsSubject(start, end)) continue;

      // Guard against common Vietnamese compound nouns containing single-syllable subject aliases
      const beforeCtx = cleaned.slice(Math.max(0, start - 10), start).toLowerCase();
      const afterCtx = cleaned.slice(end, Math.min(cleaned.length, end + 10)).toLowerCase();
      const coreLower = core.trim().toLowerCase();
      if (
        (coreLower === 'sinh' && /(?:học|thí|tuyển|hoc|thi|tuyen)\s+$/.test(beforeCtx)) ||
        (coreLower === 'sinh' && /^\s+(?:viên|vien)/.test(afterCtx)) ||
        (coreLower === 'tin' && /(?:thông|tự|uy|thong|tu)\s+$/.test(beforeCtx)) ||
        (coreLower === 'địa' && /^\s+(?:chỉ|phương|chi|phuong|bàn|ban)/.test(afterCtx)) ||
        (coreLower === 'sử' && /^\s+(?:dụng|dung)/.test(afterCtx))
      ) {
        continue;
      }

      occupiedSubjectRanges.push({ start, end });
      subjectTokens.push({ type: 'subj', key, start, end, used: false });
    }
  }

  const numTokens = [];
  const numRe = /(?:^|[\s,;(\[=:])(10(?:[.,]0{1,2})?|[0-9](?:[.,][0-9]{1,2})?)(?:\s*(?:đ|d|điểm|diem))?(?=$|[\s,;.)\]])/gi;
  let nm;
  while ((nm = numRe.exec(cleaned)) !== null) {
    const full = nm[0];
    const numStr = nm[1];
    const numOffset = full.indexOf(numStr);
    const numStart = nm.index + numOffset;
    const end = nm.index + full.length;
    const prevCtx = cleaned.slice(Math.max(0, numStart - 16), numStart).toLowerCase();
    const nextCtx = cleaned.slice(end, Math.min(cleaned.length, end + 14)).toLowerCase();
    if (/(?:lớp|lop|năm|nam|thpt|thông tư|thong tu|tt|quyết định|quyet dinh|tổng|tong)\s+$/.test(prevCtx)) {
      continue;
    }
    if (/^\s*(?:tổng|tong)\b/.test(nextCtx)) {
      continue;
    }
    const parsed = parseNumericScore(numStr);
    if (parsed !== null) {
      numTokens.push({ type: 'num', val: parsed, start: numStart, end, used: false });
    }
  }

  const isCleanGap = (gapText, allowConnector) => {
    if (gapText.length > 18) return false;
    if (/[.!?]/.test(gapText)) return false;
    const trimmed = gapText.replace(/[\s,;()\[\]]+/g, ' ').trim().toLowerCase();
    if (!trimmed) return true;
    if (allowConnector) {
      return /^(?:=|:|là|la|được|duoc|đạt|dat|môn|mon|đ|d|điểm|diem|\s)+$/.test(trimmed);
    }
    return /^(?:môn|mon|đ|d|điểm|diem|\s)+$/.test(trimmed);
  };

  // Pass 1: Explicit assignment operators ("Toán = 4", "Văn: 8.5đ", "Lý được 7")
  for (const sTok of subjectTokens) {
    if (sTok.used || scores[sTok.key] !== undefined) continue;
    for (const nTok of numTokens) {
      if (nTok.used || nTok.start < sTok.end) continue;
      const gap = cleaned.slice(sTok.end, nTok.start);
      if (/(?:=|:|\blà\b|\bđược\b|\bduoc\b|\bđạt\b|\bdat\b)/i.test(gap) && isCleanGap(gap, true)) {
        scores[sTok.key] = nTok.val;
        sTok.used = true;
        nTok.used = true;
        break;
      }
    }
  }

  // Pass 2: Left-to-right greedy pairing of adjacent unused subject & score tokens
  const allTokens = [...subjectTokens, ...numTokens]
    .filter((t) => !t.used)
    .sort((a, b) => a.start - b.start);

  for (let i = 0; i < allTokens.length - 1; i++) {
    const a = allTokens[i];
    const b = allTokens[i + 1];
    if (a.used || b.used || a.type === b.type) continue;
    const gap = cleaned.slice(a.end, b.start);
    if (!isCleanGap(gap, a.type === 'subj')) continue;

    const sTok = a.type === 'subj' ? a : b;
    const nTok = a.type === 'num' ? a : b;
    if (scores[sTok.key] === undefined) {
      scores[sTok.key] = nTok.val;
    }
    sTok.used = true;
    nTok.used = true;
  }

  // Extract explicit total score if user gave a total (e.g. "tổng 12 điểm", "12 điểm", "25,5đ")
  const totalMatch =
    cleaned.match(/(?:tổng|tong|đạt|dat|dự kiến|du kien)\s*(?:=|:|khoảng|tầm)?\s*([0-9]{1,2}(?:[.,][0-9]{1,2})?)\s*(?:đ|d|điểm|diem)?(?=$|\s|[,.;!?)])/i) ||
    cleaned.match(/(?:^|\s)([12][0-9](?:[.,][0-9]{1,2})?|30(?:[.,]0{1,2})?)\s*(?:đ|điểm|diem)(?=$|\s|[,.;!?)])/i);
  if (totalMatch && Object.keys(scores).length === 0) {
    const tot = Number(totalMatch[1].replace(',', '.'));
    if (Number.isFinite(tot) && tot >= 0 && tot <= 30) {
      explicitTotalScore = Math.round(tot * 100) / 100;
    }
  }

  return { scores, explicitTotalScore };
}

/**
 * Evaluate MOET University Admission Eligibility under Thông tư 06/2026/TT-BGDĐT.
 */
export function evaluateMoetEligibility(params = {}) {
  const {
    scores = {},
    aptitudeScores = {},
    comboSubjects = [],
    explicitComboScore = null
  } = params || {};

  const normalizedMap = {};
  const enteredEntries = [];
  const seenKeys = new Set();

  const ingestMap = (rawObj, isAptitude = false) => {
    if (!rawObj || typeof rawObj !== 'object') return;
    for (const [rawKey, rawVal] of Object.entries(rawObj)) {
      const key = normalizeSubjectKey(rawKey);
      const val = parseNumericScore(rawVal);
      if (val === null) continue;
      normalizedMap[key] = val;
      if (!seenKeys.has(key)) {
        seenKeys.add(key);
        enteredEntries.push({
          key,
          label: SUBJECT_LABELS_VI[key] || rawKey,
          score: val,
          isAptitude: isAptitude || key.startsWith('apt_')
        });
      }
    }
  };

  ingestMap(scores, false);
  ingestMap(aptitudeScores, true);

  const failingSubjects = enteredEntries.filter((e) => e.score <= MOET_FAILING_SCORE_THRESHOLD);
  const hasFailingScore = failingSubjects.length > 0;
  const enteredCount = enteredEntries.length;

  const explicitTotal =
    typeof explicitComboScore === 'number' && Number.isFinite(explicitComboScore) && explicitComboScore >= 0 && explicitComboScore <= 30
      ? Math.round(explicitComboScore * 100) / 100
      : null;

  const sortedDesc = [...enteredEntries].sort((a, b) => b.score - a.score);
  const currentTotal = Math.round(enteredEntries.reduce((sum, item) => sum + item.score, 0) * 100) / 100;
  const best3Sum =
    enteredCount >= 3
      ? Math.round(sortedDesc.slice(0, 3).reduce((sum, item) => sum + item.score, 0) * 100) / 100
      : null;

  const normalizedComboKeys = Array.isArray(comboSubjects)
    ? comboSubjects.map(normalizeSubjectKey).filter(Boolean).slice(0, 3)
    : [];
  const comboEntered =
    normalizedComboKeys.length === 3
      ? normalizedComboKeys
          .map((k) => ({ key: k, label: SUBJECT_LABELS_VI[k] || k, score: normalizedMap[k] ?? null }))
          .filter((item) => item.score !== null)
      : [];
  const comboSum =
    comboEntered.length > 0
      ? Math.round(comboEntered.reduce((sum, item) => sum + item.score, 0) * 100) / 100
      : null;

  const alternativePathHint =
    'Gợi ý lộ trình thay thế: Cao đẳng chính quy (70% thực hành), Trung cấp nghề, Học nghề tại doanh nghiệp hoặc kế hoạch ôn thi cải thiện điểm.';

  // 1. Failing score check (<= 1.00)
  if (hasFailingScore) {
    const failingSummary = failingSubjects
      .map((s) => `${s.label} ${formatViScore(s.score)}`)
      .join(', ');
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: true,
      failingSubjects,
      enteredCount,
      currentTotal,
      best3Sum,
      neededThirdSubjectScore: null,
      reasonCode: 'FAILING_SCORE',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Không đủ điều kiện tốt nghiệp THPT & Xét tuyển Đại học (Điểm liệt)',
      warningMessage: `Không đủ điều kiện tốt nghiệp THPT / Không đủ điều kiện xét tuyển đại học theo ${MOET_REGULATION_REF} do có môn bị điểm liệt ≤ 1,0 (${failingSummary}). Hệ thống đã chặn gợi ý đỗ đại học và chuyển sang lộ trình thay thế phù hợp.`,
      alternativePathHint
    };
  }

  // 2. Specific 3-subject combo provided and all 3 entered
  if (normalizedComboKeys.length === 3 && comboEntered.length === 3 && comboSum !== null && comboSum < MOET_UNIVERSITY_FLOOR_SCORE) {
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: false,
      failingSubjects: [],
      enteredCount,
      currentTotal,
      best3Sum: comboSum,
      neededThirdSubjectScore: null,
      reasonCode: 'BELOW_MOET_FLOOR_3_SUBJECTS',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học (15,0/30,0 điểm)',
      warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Tổng điểm 3 môn tổ hợp đang xét là ${formatViScore(comboSum)}/30,0 (< 15,0), không đủ điều kiện xét tuyển đại học.`,
      alternativePathHint
    };
  }

  // 3. Explicit total score < 15.0 provided (when <= 2 individual subjects entered or explicitly overriding)
  if (explicitTotal !== null && explicitTotal < MOET_UNIVERSITY_FLOOR_SCORE && enteredCount !== 2) {
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: false,
      failingSubjects: [],
      enteredCount,
      currentTotal: explicitTotal,
      best3Sum: enteredCount >= 3 ? best3Sum : explicitTotal,
      neededThirdSubjectScore: null,
      reasonCode: 'BELOW_MOET_FLOOR_EXPLICIT_TOTAL',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học (15,0/30,0 điểm)',
      warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Tổng điểm ${formatViScore(explicitTotal)}/30,0 chưa đạt mức sàn 15,0 điểm.`,
      alternativePathHint
    };
  }

  // 4. Entered 2 subjects only (e.g. Toán 4 + Văn 4 = 8.0) -> DO NOT auto-assume 3rd subject!
  if (enteredCount === 2) {
    const [first, second] = enteredEntries;
    const sum2 = Math.round((first.score + second.score) * 100) / 100;
    if (sum2 < MOET_UNIVERSITY_FLOOR_SCORE) {
      const neededThird = Math.round((MOET_UNIVERSITY_FLOOR_SCORE - sum2) * 100) / 100;
      if (sum2 < 5.0) {
        return {
          eligibleForUniversity: false,
          hasScoreData: true,
          hasFailingScore: false,
          failingSubjects: [],
          enteredCount,
          currentTotal: sum2,
          best3Sum: null,
          neededThirdSubjectScore: neededThird,
          reasonCode: 'IMPOSSIBLE_TO_REACH_15',
          regulationRef: MOET_REGULATION_REF,
          warningTitle: 'Không thể đạt ngưỡng sàn 15,0/30,0 đại học',
          warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Với ${first.label} ${formatViScore(first.score)} và ${second.label} ${formatViScore(second.score)} (tổng ${formatViScore(sum2)}), kể cả môn thứ 3 đạt tối đa 10,0 điểm cũng không thể đạt ngưỡng 15,0/30,0.`,
          alternativePathHint
        };
      }
      return {
        eligibleForUniversity: false,
        hasScoreData: true,
        hasFailingScore: false,
        failingSubjects: [],
        enteredCount,
        currentTotal: sum2,
        best3Sum: null,
        neededThirdSubjectScore: neededThird,
        reasonCode: 'INSUFFICIENT_2_SUBJECTS_MISSING_3RD',
        regulationRef: MOET_REGULATION_REF,
        warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học (thiếu môn thứ 3 đạt chuẩn)',
        warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Với ${first.label} ${formatViScore(first.score)} và ${second.label} ${formatViScore(second.score)} (tổng ${formatViScore(sum2)}), bạn không đủ điều kiện đỗ đại học nếu không có môn thứ 3 đạt từ ${formatViScore(neededThird)} điểm trở lên.`,
        alternativePathHint
      };
    }
  }

  // 5. Specific 3-subject combo has 2 entered subjects < 15.0 while another unrelated subject is < needed
  if (normalizedComboKeys.length === 3 && comboEntered.length === 2 && comboSum !== null && comboSum < MOET_UNIVERSITY_FLOOR_SCORE) {
    const missingKey = normalizedComboKeys.find((k) => normalizedMap[k] === undefined);
    const missingLabel = SUBJECT_LABELS_VI[missingKey] || missingKey || 'môn thứ 3';
    const neededThird = Math.round((MOET_UNIVERSITY_FLOOR_SCORE - comboSum) * 100) / 100;
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: false,
      failingSubjects: [],
      enteredCount,
      currentTotal,
      best3Sum,
      neededThirdSubjectScore: neededThird,
      reasonCode: comboSum < 5.0 ? 'IMPOSSIBLE_TO_REACH_15' : 'INSUFFICIENT_2_SUBJECTS_MISSING_3RD',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học cho tổ hợp đang chọn',
      warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Với ${comboEntered[0].label} ${formatViScore(comboEntered[0].score)} và ${comboEntered[1].label} ${formatViScore(comboEntered[1].score)} (tổng ${formatViScore(comboSum)}), bạn không đủ điều kiện đỗ đại học nếu ${missingLabel} không đạt từ ${formatViScore(neededThird)} điểm trở lên.`,
      alternativePathHint
    };
  }

  // 6. Entered >= 3 subjects and best 3-subject sum < 15.0
  if (enteredCount >= 3 && best3Sum !== null && best3Sum < MOET_UNIVERSITY_FLOOR_SCORE) {
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: false,
      failingSubjects: [],
      enteredCount,
      currentTotal,
      best3Sum,
      neededThirdSubjectScore: null,
      reasonCode: 'BELOW_MOET_FLOOR_3_SUBJECTS',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học (15,0/30,0 điểm)',
      warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Tổng 3 môn cao nhất hiện tại là ${formatViScore(best3Sum)}/30,0 (< 15,0), không đủ điều kiện xét tuyển đại học.`,
      alternativePathHint
    };
  }

  // 7. Entered 1 subject + explicit total < 15.0
  if (explicitTotal !== null && explicitTotal < MOET_UNIVERSITY_FLOOR_SCORE) {
    return {
      eligibleForUniversity: false,
      hasScoreData: true,
      hasFailingScore: false,
      failingSubjects: [],
      enteredCount,
      currentTotal: explicitTotal,
      best3Sum: explicitTotal,
      neededThirdSubjectScore: null,
      reasonCode: 'BELOW_MOET_FLOOR_EXPLICIT_TOTAL',
      regulationRef: MOET_REGULATION_REF,
      warningTitle: 'Chưa đủ ngưỡng sàn xét tuyển đại học (15,0/30,0 điểm)',
      warningMessage: `Chưa đủ ngưỡng sàn xét tuyển đại học (tối thiểu 15,0/30,0 điểm 3 môn thi THPT theo ${MOET_REGULATION_REF}). Mức điểm ${formatViScore(explicitTotal)}/30,0 chưa đạt sàn tối thiểu.`,
      alternativePathHint
    };
  }

  return {
    eligibleForUniversity: true,
    hasScoreData: enteredCount > 0 || explicitTotal !== null,
    hasFailingScore: false,
    failingSubjects: [],
    enteredCount,
    currentTotal: explicitTotal !== null && enteredCount === 0 ? explicitTotal : currentTotal,
    best3Sum,
    neededThirdSubjectScore: null,
    reasonCode: 'ELIGIBLE',
    regulationRef: MOET_REGULATION_REF,
    warningTitle: '',
    warningMessage: '',
    alternativePathHint: ''
  };
}
