/**
 * SMART KNOWLEDGE RETRIEVER CHO AI CAREER COPILOT ("THAM VẤN NGAY")
 * Truy xuất chính xác dữ liệu kiểm toán từ CSDL 300 trường & 4.266 bản ghi ngành × phương thức,
 * tránh khớp nhầm từ khóa ngắn (VD: "tiếng anh" ≠ mã trường "ANH").
 */

import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { POLICE_INSTITUTION_CODES, POLICE_MAJOR_SCREENING_GUIDES } from '../data/admissionsApplicationGuides';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { getSectorTuitionBenchmark } from './careerCatalog';

export interface RetrieverDossierContext {
  major?: string;
  combo?: string;
  score?: string;
  stream?: string;
}

function foldVi(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

const VALID_COMBO_SET = new Set(VERIFIED_COMBINATIONS_219.map((c) => c.code.toUpperCase()));

const STOPWORDS = new Set([
  'nganh', 'truong', 'dai', 'hoc', 'hoc', 'vien', 'cao', 'dang', 'khoi', 'to', 'hop',
  'mon', 'thi', 'xet', 'tuyen', 'diem', 'chuan', 'du', 'kien', 'muc', 'toi', 'em',
  'ban', 'minh', 'muon', 'chon', 'tim', 'hieu', 'hoi', 'tu', 'van', 've', 'va', 'cua',
  'cho', 'nhung', 'cac', 'nay', 'nao', 'bao', 'nhieu', 'cong', 'nghe', 'khoa', 'ky',
  'thuat', 'quan', 'tri', 'kinh', 'doanh', 'anh', 'van', 'toan', 'tai', 'chinh',
  'viet', 'nam', 'quoc', 'te', 'he', 'dao', 'tao', 'moi', 'cu', 'ct', 'chuong', 'trinh',
]);

const SCHOOL_NAME_ALIASES: Array<{ code: string; pattern: RegExp }> = [
  { code: 'BKA', pattern: /\b(bach khoa ha noi|dhbk ha noi|hust)\b/ },
  { code: 'QSB', pattern: /\b(bach khoa tp\.?\s*hcm|bach khoa hcm|hcmut|bach khoa sai gon)\b/ },
  { code: 'KHA', pattern: /\b(kinh te quoc dan|neu)\b/ },
  { code: 'NTH', pattern: /\b(ngoai thuong|ftu)\b/ },
  { code: 'QHI', pattern: /\b(dai hoc cong nghe|uet|dhcn)\b/ },
  { code: 'YHB', pattern: /\b(y ha noi|hmu|dai hoc y ha noi)\b/ },
  { code: 'YDS', pattern: /\b(y duoc tp\.?\s*hcm|ump|y duoc hcm)\b/ },
  { code: 'TCT', pattern: /\b(dai hoc can tho|ctu)\b/ },
  { code: 'SPH', pattern: /\b(su pham ha noi|hnue)\b/ },
  { code: 'ANH', pattern: /\b(hoc vien an ninh|hvannd)\b/ },
  { code: 'CSH', pattern: /\b(hoc vien canh sat|hvcsnd)\b/ },
  { code: 'PCH', pattern: /\b(dai hoc phong chay|dai hoc pccc)\b/ },
  { code: 'LPH', pattern: /\b(luat ha noi|hlu)\b/ },
  { code: 'LPS', pattern: /\b(luat tp\.?\s*hcm|luat hcm|ulaw)\b/ },
];

const MAJOR_KEYWORD_HINTS: Array<{ pattern: RegExp; targetKeywords: string[]; label: string }> = [
  { pattern: /\b(cong nghe thong tin|cntt|khoa hoc may tinh|phan mem|lap trinh|tri tue nhan tao)\b/, targetKeywords: ['cong nghe thong tin', 'khoa hoc may tinh', 'ky thuat phan mem', 'tri tue nhan tao'], label: 'CNTT & AI' },
  { pattern: /\b(vi mach|ban dan)\b/, targetKeywords: ['vi mach', 'ban dan', 'dien tu'], label: 'Vi mạch & Bán dẫn' },
  { pattern: /\b(y khoa|bac si da khoa|rang ham mat)\b/, targetKeywords: ['y khoa', 'rang - ham - mat'], label: 'Y khoa' },
  { pattern: /\b(duoc hoc|nganh duoc)\b/, targetKeywords: ['duoc hoc'], label: 'Dược học' },
  { pattern: /\b(luat kinh te|luat hoc|luat thuong mai|nganh luat)\b/, targetKeywords: ['luat kinh te', 'luat'], label: 'Luật' },
  { pattern: /\b(quan tri kinh doanh|marketing|kinh doanh quoc te|thuong mai dien tu)\b/, targetKeywords: ['quan tri kinh doanh', 'marketing', 'kinh doanh quoc te'], label: 'Kinh doanh & Quản trị' },
  { pattern: /\b(tai chinh|ngan hang|ke toan|kiem toan)\b/, targetKeywords: ['tai chinh - ngan hang', 'ke toan', 'kiem toan'], label: 'Tài chính - Kế toán' },
  { pattern: /\b(bao chi|truyen thong da phuong tien|quan he cong chung)\b/, targetKeywords: ['bao chi', 'truyen thong', 'quan he cong chung'], label: 'Báo chí & Truyền thông' },
  { pattern: /\b(ngon ngu anh)\b/, targetKeywords: ['ngon ngu anh'], label: 'Ngôn ngữ Anh' },
  { pattern: /\b(su pham am nhac|thanh nhac|nhac vien)\b/, targetKeywords: ['su pham am nhac', 'thanh nhac', 'am nhac'], label: 'Âm nhạc & Sư phạm Âm nhạc' },
  { pattern: /\b(su pham toan|su pham ngu van|su pham tieng anh|giao duc tieu hoc|su pham)\b/, targetKeywords: ['su pham', 'giao duc tieu hoc'], label: 'Sư phạm' },
  { pattern: /\b(thiet ke do hoa|my thuat|kien truc)\b/, targetKeywords: ['thiet ke do hoa', 'kien truc'], label: 'Kiến trúc & Thiết kế' },
  { pattern: /\b(tam ly hoc)\b/, targetKeywords: ['tam ly hoc'], label: 'Tâm lý học' },
  { pattern: /\b(an ninh mang|nghiep vu an ninh|nghiep vu canh sat|phong chay chua chay|pccc|cong an)\b/, targetKeywords: ['nghiep vu', 'an ninh mang', 'phong chay'], label: 'Công an nhân dân' },
];

export function retrieveRelevantWebData(
  userQuery: string,
  dossierContext?: RetrieverDossierContext
): string {
  const rawQuery = String(userQuery || '').trim();
  const dossierMajor = String(dossierContext?.major || '').trim();
  const dossierCombo = String(dossierContext?.combo || '').trim();

  if (!rawQuery && !dossierMajor && !dossierCombo) return '';

  const combinedRaw = [rawQuery, dossierMajor !== 'Chưa xác định' ? dossierMajor : '', dossierCombo !== 'Chưa xác định' ? dossierCombo : '']
    .filter(Boolean)
    .join(' ');
  const qFold = foldVi(combinedRaw);

  // 1. Khớp mã trường CHẶT CHẼ (chỉ khớp mã 3 chữ cái IN HOA nguyên từ trong rawQuery để tránh "tiếng anh" dính "ANH")
  const matchedSchools: typeof AUDITED_INSTITUTIONS_300 = [];
  const seenSchoolCodes = new Set<string>();

  for (const school of AUDITED_INSTITUTIONS_300) {
    const code = (school.code || '').toUpperCase().trim();
    if (!code) continue;
    const exactUpperMatch = new RegExp(`\\b${code}\\b`).test(rawQuery);
    const fullNameFold = foldVi(school.official_name);
    const fullNameMatch = fullNameFold.length > 6 && qFold.includes(fullNameFold);
    const aliasHit = SCHOOL_NAME_ALIASES.some((a) => a.code === code && a.pattern.test(qFold));

    if (exactUpperMatch || fullNameMatch || aliasHit) {
      if (!seenSchoolCodes.has(code)) {
        seenSchoolCodes.add(code);
        matchedSchools.push(school);
      }
    }
    if (matchedSchools.length >= 4) break;
  }

  // 2. Xác định tổ hợp mục tiêu hợp lệ (hỗ trợ đầy đủ 350 mã: A-Y, DD0-DD2, DH1-DH5, K00-K02, CA1-CA4, Q00)
  const rawComboTokens = Array.from(
    combinedRaw.matchAll(/\b([ABCDHKMNQRSTVXY][0-9]{2}|CA[1-4]|DD[0-2]|DH[1-5])\b/gi)
  ).map((m) => m[1].toUpperCase());
  const targetCombos = Array.from(new Set(rawComboTokens.filter((c) => VALID_COMBO_SET.has(c))));
  const primaryCombo = targetCombos[0] || null;

  // 3. Trích xuất cụm ngành mục tiêu rõ nghĩa (tránh khớp từ đơn chung chung như "anh", "van", "hoc")
  const majorHint = MAJOR_KEYWORD_HINTS.find((h) => h.pattern.test(qFold));
  const meaningfulTokens = foldVi(
    dossierMajor && dossierMajor !== 'Chưa xác định' ? dossierMajor : rawQuery
  )
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));

  const scoredRecords: Array<{ rec: (typeof AUDITED_MAJOR_METHOD_SCORING_DB)[number]; score: number }> = [];
  for (const rec of AUDITED_MAJOR_METHOD_SCORING_DB) {
    const recMajorFold = foldVi(rec.audited_major_name);
    let score = 0;

    if (seenSchoolCodes.has(rec.institution_code)) score += 6;
    if (primaryCombo && rec.subject_combinations?.includes(primaryCombo)) score += 5;

    if (majorHint && majorHint.targetKeywords.some((kw) => recMajorFold.includes(kw))) {
      score += 8;
    } else if (meaningfulTokens.length >= 2) {
      const hitCount = meaningfulTokens.filter((tok) => recMajorFold.includes(tok)).length;
      if (hitCount >= 2) score += 4 + hitCount;
    }

    // Nếu người dùng hỏi cả tổ hợp lẫn ngành/trường, ưu tiên bản ghi khớp CẢ HAI (chỉ lấy khớp đơn lẻ khi không có khớp kép)
    if (score >= 5) {
      scoredRecords.push({ rec, score });
    }
  }

  scoredRecords.sort((a, b) => b.score - a.score);

  // Nếu có khớp kép (ví dụ >= 10), lọc bỏ các bản ghi lạc đề (< 8)
  const topScore = scoredRecords[0]?.score || 0;
  const minThreshold = topScore >= 10 ? 8 : 5;
  const matchedMajors = scoredRecords
    .filter((x) => x.score >= minThreshold)
    .slice(0, 6)
    .map((x) => x.rec);

  const lines: string[] = [];
  lines.push('=== DỮ LIỆU ĐỐI SOÁT NEXORA 2026 (CHỌN LỌC THEO TRUY VẤN) ===');

  if (dossierContext && (dossierMajor !== 'Chưa xác định' || dossierCombo !== 'Chưa xác định')) {
    lines.push(
      `• Hồ sơ đang chọn: Ngành="${dossierMajor || 'Chưa rõ'}" | Tổ hợp="${dossierCombo || 'Chưa rõ'}" | Điểm dự kiến="${dossierContext.score || 'Chưa nhập'}".`
    );
  }

  if (primaryCombo) {
    const comboObj = VERIFIED_COMBINATIONS_219.find((c) => c.code === primaryCombo);
    if (comboObj) {
      lines.push(
        `• Tổ hợp ${comboObj.code}: [${comboObj.subjects.join(', ')}]${
          comboObj.isLegacy2006
            ? ' (Lưu ý: thuộc CT GDPT 2006 cũ — bài thi tổ hợp KHTN/KHXH đã ngừng thi từ GDPT 2018).'
            : comboObj.gdpt2018Transition
            ? ` (${comboObj.gdpt2018Transition.note})`
            : '.'
        }`
      );
    }
  }

  if (matchedSchools.length > 0) {
    lines.push('\n[TRƯỜNG MỤC TIÊU]:');
    for (const s of matchedSchools) {
      const tuitionBench = getSectorTuitionBenchmark(s.primary_sector);
      lines.push(
        `• [${s.code}] ${s.official_name} (${s.verified_province_city}): ${
          s.cutoff_2026_summary || 'Xem điểm chuẩn theo ngành'
        }${tuitionBench ? ` · Học phí tham chiếu khối ngành ~${tuitionBench.avg2026_2027} tr/năm` : ''}.`
      );
    }
  }

  if (matchedMajors.length > 0) {
    lines.push('\n[BẢN GHI NGÀNH × ĐIỂM CHUẨN LIÊN QUAN]:');
    for (const m of matchedMajors) {
      lines.push(
        `• [${m.institution_code}] ${m.audited_major_name}: Tổ hợp ${m.subject_combinations.join(', ')} | Chuẩn ${m.audited_official_cutoff}/${m.scale_max}`
      );
    }
  }

  // Nếu có yếu tố Công an, đính kèm tóm tắt 5 vòng sơ tuyển
  const touchesPolice =
    Boolean(primaryCombo && /^CA[1-4]$/.test(primaryCombo)) ||
    Array.from(seenSchoolCodes).some((c) => POLICE_INSTITUTION_CODES.has(c)) ||
    /cong an|canh sat|an ninh|phong chay|pccc/.test(qFold);
  if (touchesPolice) {
    lines.push(
      '\n[SƠ TUYỂN CÔNG AN NHÂN DÂN]: 5 vòng bắt buộc (1. Thẩm tra lý lịch 3 đời tại CA xã/phường; 2. Học lực Khá/môn tổ hợp 7.0+; 3. Khám sức khỏe Loại 1–2 TT 62/2023/TT-BCA: Nam 1m64–1m95, Nữ 1m58–1m80; 4. Thể lực chọn 2/4 môn Nam hoặc 2/3 môn Nữ; 5. Thi Bộ CA CA1–CA4, bắt buộc đặt NV1).'
    );
    const guide = POLICE_MAJOR_SCREENING_GUIDES.find((g) =>
      Array.from(seenSchoolCodes).some((c) => g.schoolCodes.includes(c))
    );
    if (guide) {
      lines.push(`• Đặc thù: ${guide.majorGroupTitle} — Mã bài Bộ CA: ${guide.bcaExamCodes}.`);
    }
  }

  if (matchedSchools.length === 0 && matchedMajors.length === 0 && !primaryCombo) {
    lines.push(
      `• CSDL đối soát gồm ${AUDITED_INSTITUTIONS_300.length} trường ĐH/Học viện, ${VERIFIED_COMBINATIONS_219.length} tổ hợp (${VERIFIED_COMBINATIONS_219.length - 5} chuẩn Bộ GD&ĐT + 5 mã bài thi riêng CA1–CA4 & Q00) và ${AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')} bản ghi điểm chuẩn theo Thông tư 06/2026/TT-BGDĐT (tối đa 15 nguyện vọng).`
    );
  }

  lines.push('=== HẾT DỮ LIỆU ĐỐI SOÁT ===');
  return lines.join('\n');
}
