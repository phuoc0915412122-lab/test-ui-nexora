import seedData from '../data/seed_data.json';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { ACTIVE_SEASON_YEAR } from '../config/systemVersion';
import { evaluateMoetEligibility, parseSubjectScoresFromText } from '../utils/moetEligibility.js';
import { STUDENT_DOSSIER_STORAGE_KEY } from '../utils/dossierStorage';

export interface SavedDossierProfile {
  stream: 'Tự nhiên' | 'Xã hội' | 'Khai phóng' | 'Chưa xác định';
  major: string;
  majorCode?: string;
  combo: string;
  combos?: string[];
  score: string;
  subjectScores?: Record<string, number>;
  targetJob: string;
  strengths: string;
  currentStep: 1 | 2 | 3 | 4;
}

export const INITIAL_COPILOT_PROFILE: SavedDossierProfile = {
  stream: 'Chưa xác định',
  major: 'Chưa xác định',
  combo: 'Chưa xác định',
  combos: [],
  score: '',
  subjectScores: {},
  targetJob: 'Chưa xác định',
  strengths: 'Chưa có dữ liệu',
  currentStep: 1,
};

export function normalizeViText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function hydrateDossierSnapshot(base: SavedDossierProfile): SavedDossierProfile {
  try {
    if (typeof localStorage === 'undefined') return base;
    const raw = localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;

    const next: SavedDossierProfile = { ...base };
    if (d.selectedMajorName || d.selectedMajorCode) {
      const catalog = seedData.majorCatalogLevelIV || [];
      const found = d.selectedMajorCode
        ? catalog.find((m) => m.codeTT09 === d.selectedMajorCode)
        : null;
      next.major = found?.name || String(d.selectedMajorName || next.major);
      next.majorCode = found?.codeTT09 || String(d.selectedMajorCode || '');
    }
    if (d.selectedComboCode) {
      next.combo = String(d.selectedComboCode).toUpperCase();
      next.combos = [next.combo];
    }
    if (d.expectedScoreInput) {
      next.score = String(d.expectedScoreInput);
    }
    const hydratedSubjectScores: Record<string, number> = {};
    for (const src of [d.scores, d.thptScores, d.aptitudeScores]) {
      if (src && typeof src === 'object') {
        for (const [k, rawVal] of Object.entries(src)) {
          const n =
            typeof rawVal === 'number'
              ? rawVal
              : parseFloat(String(rawVal ?? '').replace(',', '.'));
          if (Number.isFinite(n) && n >= 0 && n <= 10) {
            hydratedSubjectScores[k] = n;
          }
        }
      }
    }
    if (Object.keys(hydratedSubjectScores).length > 0) {
      next.subjectScores = hydratedSubjectScores;
    }
    const syncedStrength = String(d.careerStrengths || d.careerInterests || '').trim();
    if (syncedStrength && (next.strengths === 'Chưa có dữ liệu' || !next.strengths)) {
      next.strengths = syncedStrength.slice(0, 100);
    }
    if (next.major !== 'Chưa xác định' && next.combo !== 'Chưa xác định') {
      next.currentStep = next.targetJob !== 'Chưa xác định' ? 4 : 3;
    } else if (next.major !== 'Chưa xác định' || next.combo !== 'Chưa xác định') {
      next.currentStep = 2;
    }
    return next;
  } catch {
    return base;
  }
}

export function updateProfileFromText(
  userText: string,
  currentProf: SavedDossierProfile
): SavedDossierProfile {
  const updated: SavedDossierProfile = { ...currentProf };
  const lower = userText.toLowerCase();
  const norm = normalizeViText(userText);
  const validComboSet = new Set(VERIFIED_COMBINATIONS_219.map((c) => c.code.toUpperCase()));

  // 1. Parse validated combinations
  const comboMatches = Array.from(
    userText.matchAll(/\b([ABCDHKMNQRSTVXY][0-9]{2}|CA[1-4]|DD[0-2]|DH[1-5])\b/gi)
  )
    .map((m) => m[1].toUpperCase())
    .filter((code) => validComboSet.has(code));
  if (comboMatches.length > 0) {
    const uniqueCombos = Array.from(new Set(comboMatches));
    updated.combos = uniqueCombos;
    updated.combo = uniqueCombos.join(', ');
  }

  // 2. Parse subject scores & explicit total score (0..30)
  const parsedInputScores = parseSubjectScoresFromText(userText);
  const mergedSubjectScores = {
    ...(currentProf.subjectScores || {}),
    ...parsedInputScores.scores,
  };
  updated.subjectScores = mergedSubjectScores;

  if (parsedInputScores.explicitTotalScore !== null) {
    updated.score = String(parsedInputScores.explicitTotalScore);
  } else {
    const cleanedForScore = userText
      .replace(/\b(?:19|20)\d{2}\b/g, ' ')
      .replace(/\b\d{5,7}\b/g, ' ');
    const scoreRegex =
      /(?:^|\s|[^\d.,])([12][0-9](?:[.,][0-9]{1,2})?|30(?:[.,]0{1,2})?)\s*(?:đ|điểm|diem)?(?=$|\s|[,.;!?)])/i;
    const matchScore = cleanedForScore.match(scoreRegex);
    if (matchScore && Object.keys(parsedInputScores.scores).length === 0) {
      const s = parseFloat(matchScore[1].replace(',', '.'));
      if (s >= 0 && s <= 30) {
        updated.score = s.toString();
      }
    }
  }

  // 3. Parse stream
  if (
    norm.includes('khai phong') ||
    norm.includes('nghe thuat') ||
    norm.includes('am nhac') ||
    norm.includes('thanh nhac') ||
    norm.includes('su pham am nhac') ||
    norm.includes('nhac cu') ||
    norm.includes('thiet ke') ||
    norm.includes('my thuat') ||
    norm.includes('kien truc') ||
    comboMatches.some((c) => c.startsWith('N') || c.startsWith('H') || c.startsWith('V'))
  ) {
    updated.stream = 'Khai phóng';
  } else if (
    norm.includes('xa hoi') ||
    norm.includes('kinh te') ||
    norm.includes('kinh doanh') ||
    /\bluat\b/.test(norm) ||
    norm.includes('bao chi') ||
    norm.includes('truyen thong') ||
    norm.includes('ngon ngu') ||
    comboMatches.some((c) => c.startsWith('C') || c === 'D01' || c === 'D14' || c === 'D15' || c === 'D66')
  ) {
    updated.stream = 'Xã hội';
  } else if (
    norm.includes('tu nhien') ||
    norm.includes('stem') ||
    norm.includes('ky thuat') ||
    norm.includes('cong nghe') ||
    norm.includes('cntt') ||
    norm.includes('y khoa') ||
    norm.includes('y duoc') ||
    comboMatches.some((c) => c.startsWith('A') || c.startsWith('B') || c.startsWith('X') || c.startsWith('CA') || c === 'K01')
  ) {
    updated.stream = 'Tự nhiên';
  }

  // 4. Parse major (guard against GDKT&PL matching Law)
  const cleanedForLaw = norm.replace(/giao duc kinh te\s*(?:va|&)?\s*phap luat|gdkt\s*&?\s*pl|phap luat dai cuong/g, ' ');
  if (
    norm.includes('nghiep vu an ninh') ||
    norm.includes('nghiep vu canh sat') ||
    norm.includes('an ninh mang') ||
    norm.includes('cong an') ||
    comboMatches.some((c) => /^CA[1-4]$/.test(c))
  ) {
    updated.major = norm.includes('canh sat')
      ? 'Nghiệp vụ Cảnh sát (CAND)'
      : norm.includes('phong chay') || norm.includes('pccc')
        ? 'Phòng cháy chữa cháy & CNCH'
        : norm.includes('an ninh mang')
          ? 'An ninh mạng & Phòng chống tội phạm CNC'
          : 'Nghiệp vụ An ninh / Công an nhân dân';
    updated.stream = 'Tự nhiên';
  } else if (norm.includes('su pham am nhac')) {
    updated.major = 'Sư phạm Âm nhạc';
    updated.majorCode = '7140221';
    updated.stream = 'Khai phóng';
  } else if (
    norm.includes('thanh nhac') ||
    (norm.includes('am nhac') && !norm.includes('nghe nhac')) ||
    norm.includes('bieu dien am nhac') ||
    norm.includes('nhac cu')
  ) {
    updated.major = 'Thanh nhạc & Biểu diễn Âm nhạc';
    updated.majorCode = '7210205';
    updated.stream = 'Khai phóng';
  } else if (norm.includes('su pham my thuat') || norm.includes('su pham nghe thuat')) {
    updated.major = 'Sư phạm Mỹ thuật';
    updated.majorCode = '7140222';
    updated.stream = 'Khai phóng';
  } else if (norm.includes('thiet ke do hoa') || norm.includes('do hoa') || norm.includes('my thuat')) {
    updated.major = 'Thiết kế đồ họa & Mỹ thuật số';
    updated.majorCode = '7210403';
    updated.stream = 'Khai phóng';
  } else if (norm.includes('kien truc')) {
    updated.major = 'Kiến trúc công trình';
    updated.majorCode = '7580101';
    updated.stream = 'Khai phóng';
  } else if (/\bluat\s*(kinh te|thuong mai|hoc|quoc te)\b|\bnganh luat\b|\bchon luat\b/.test(cleanedForLaw)) {
    updated.major = 'Luật kinh tế / Luật thương mại';
    updated.majorCode = '7380107';
    updated.stream = 'Xã hội';
  } else if (norm.includes('bao chi') || norm.includes('truyen thong')) {
    updated.major = 'Báo chí & Truyền thông đa phương tiện';
    updated.majorCode = '7320104';
    updated.stream = 'Xã hội';
  } else if (norm.includes('ngon ngu anh') || norm.includes('tieng anh')) {
    updated.major = 'Ngôn ngữ Anh';
    updated.majorCode = '7220201';
    updated.stream = 'Xã hội';
  } else if (
    norm.includes('kinh te') ||
    norm.includes('kinh doanh') ||
    norm.includes('marketing') ||
    /\bquan tri\b/.test(norm)
  ) {
    updated.major = 'Quản trị kinh doanh & Marketing';
    updated.majorCode = '7340115';
    updated.stream = 'Xã hội';
  } else if (
    norm.includes('cntt') ||
    norm.includes('cong nghe thong tin') ||
    norm.includes('may tinh') ||
    norm.includes('phan mem') ||
    norm.includes('lap trinh')
  ) {
    updated.major = 'Công nghệ thông tin & Trí tuệ nhân tạo (AI)';
    updated.majorCode = '7480201';
    updated.stream = 'Tự nhiên';
  } else if (norm.includes('y khoa') || norm.includes('bac si') || norm.includes('y da khoa')) {
    updated.major = 'Y khoa (Đa khoa)';
    updated.majorCode = '7720101';
    updated.stream = 'Tự nhiên';
  } else if (lower.includes('dược') || norm.includes('duoc hoc') || norm.includes('nganh duoc')) {
    updated.major = 'Dược học';
    updated.majorCode = '7720201';
    updated.stream = 'Tự nhiên';
  } else {
    const catalog = seedData.majorCatalogLevelIV || [];
    const matchedMajor = catalog.find(
      (m) =>
        (m.name.length >= 6 &&
          (lower.includes(m.name.toLowerCase()) || norm.includes(normalizeViText(m.name)))) ||
        (m.codeTT09 && lower.includes(m.codeTT09))
    );
    if (matchedMajor) {
      updated.major = matchedMajor.name;
      updated.majorCode = matchedMajor.codeTT09;
    }
  }

  // 5. Parse target job
  const isCommandPrompt = /^(toi (chon|muon chon|dat)|hay xuat|tu van|hoi ai|neu toi doi|de xuat|minh chon)/i.test(
    norm
  );
  const isQuestionPrompt =
    userText.includes('?') ||
    /\b(la gi|bao nhieu|khac nhau|the nao|nhu the nao|o dau|khi nao|bao lau|tu van|so sanh)\b/.test(norm);
  const hasStrengthIntent = /\b(the manh|so truong|gioi ve|yeu thich|dam me|thich lam)\b/.test(norm);

  if (
    norm.includes('giao vien') ||
    norm.includes('giang vien') ||
    norm.includes('day hoc') ||
    norm.includes('su pham')
  ) {
    updated.targetJob = 'Giáo viên / Giảng viên Sư phạm';
  } else if (
    norm.includes('nghe si') ||
    norm.includes('ca si') ||
    norm.includes('nhac cong') ||
    norm.includes('bieu dien')
  ) {
    updated.targetJob = 'Nghệ sĩ biểu diễn chuyên nghiệp';
  } else if (norm.includes('ky su') || norm.includes('lap trinh vien') || norm.includes('developer')) {
    updated.targetJob = 'Kỹ sư phần mềm / Chuyên gia AI';
  } else if (norm.includes('luat su') || norm.includes('phap che')) {
    updated.targetJob = 'Luật sư / Chuyên viên pháp lý';
  } else if (norm.includes('nha thiet ke') || norm.includes('designer')) {
    updated.targetJob = 'Nhà thiết kế sáng tạo / UI-UX';
  }

  // 6. Record strengths
  if (!isCommandPrompt && !isQuestionPrompt && hasStrengthIntent && userText.length > 8) {
    updated.strengths = userText.slice(0, 90);
  }

  // 7. Dynamic step progression
  if (
    updated.major !== 'Chưa xác định' &&
    updated.combo !== 'Chưa xác định' &&
    updated.targetJob !== 'Chưa xác định'
  ) {
    updated.currentStep = 4;
  } else if (updated.major !== 'Chưa xác định' && updated.combo !== 'Chưa xác định') {
    updated.currentStep = 3;
  } else if (updated.major !== 'Chưa xác định' || updated.combo !== 'Chưa xác định') {
    updated.currentStep = 2;
  } else {
    updated.currentStep = 1;
  }

  return updated;
}

export function generateDeterministicReply(
  userText: string,
  currentProf: SavedDossierProfile
): string {
  const prof = updateProfileFromText(userText, currentProf);
  const parsedScoreVal = prof.score ? parseFloat(prof.score.replace(',', '.')) : null;
  const moetCheck = evaluateMoetEligibility({
    scores: prof.subjectScores || {},
    explicitComboScore: Number.isFinite(parsedScoreVal as number) ? parsedScoreVal : null,
  });
  if (!moetCheck.eligibleForUniversity) {
    return `⚠️ **${moetCheck.warningTitle}**
• ${moetCheck.warningMessage}
• **Lộ trình thay thế phù hợp:** ${moetCheck.alternativePathHint}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn xem danh sách **Cao đẳng thực hành / Trung cấp nghề** phù hợp hoặc lộ trình ôn thi nâng điểm lên từ **15,0/30,0** không?`;
  }

  const matchedSchoolsByProfile = AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => {
    const mOk =
      prof.major === 'Chưa xác định' ||
      normalizeViText(r.audited_major_name).includes(
        normalizeViText(prof.major.split(/[(&/]/)[0].trim())
      );
    const primaryC =
      prof.combos?.[0] || (prof.combo !== 'Chưa xác định' ? prof.combo.split(',')[0].trim() : '');
    const cOk = !primaryC || (r.subject_combinations || []).includes(primaryC);
    return mOk && cOk;
  }).slice(0, 4);

  if (prof.currentStep === 1) {
    if (prof.major !== 'Chưa xác định') {
      const catalog = seedData.majorCatalogLevelIV || [];
      const majorInfo = catalog.find(
        (m) => m.name === prof.major || m.codeTT09 === prof.majorCode
      );
      let combos = majorInfo?.admissionsCombos?.join(', ');
      if (!combos) {
        combos =
          prof.stream === 'Khai phóng' || prof.major.includes('Âm nhạc')
            ? 'N00, N01, N02, H00, V00'
            : prof.stream === 'Xã hội'
              ? 'C00, D01, D14, C14, D66'
              : 'A00, A01, B00, D01, X06';
      }

      return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Đã ghi nhận ngành **${prof.major}** (${prof.stream}).
• Tổ hợp xét tuyển tiêu biểu: **${combos}**.
${matchedSchoolsByProfile.length > 0 ? `• Trường tiêu biểu đang mở tuyển: ${matchedSchoolsByProfile.map((r) => `${r.institution_code} (${r.audited_official_cutoff}đ)`).join(', ')}.` : ''}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn định xét **tổ hợp nào** (VD: ${combos.split(', ').slice(0, 3).join(', ')}) và mức điểm dự kiến khoảng bao nhiêu?`;
    }

    const norm = normalizeViText(userText);
    let rec1 = 'Công nghệ thông tin & AI (A00, A01, X26)';
    let rec2 = 'Kỹ thuật Điều khiển & Vi mạch (A00, A01, X06)';
    let reason = 'Tư duy logic, phân tích hệ thống và nền tảng Toán – Khoa học';

    if (
      prof.stream === 'Khai phóng' ||
      norm.includes('nghe thuat') ||
      norm.includes('am nhac') ||
      norm.includes('thiet ke')
    ) {
      rec1 = 'Thiết kế đồ họa & Mỹ thuật số (H00, V00, D01)';
      rec2 = 'Thanh nhạc / Sư phạm Âm nhạc (N00 – N05)';
      reason = 'Thiên hướng thẩm mỹ, sáng tạo hình ảnh và biểu diễn';
    } else if (
      prof.stream === 'Xã hội' ||
      norm.includes('kinh te') ||
      norm.includes('luat') ||
      norm.includes('bao chi')
    ) {
      rec1 = 'Quản trị kinh doanh / Kinh doanh quốc tế (D01, A01, C00)';
      rec2 = 'Luật kinh tế / Truyền thông đa phương tiện (C00, D01, C14, D66)';
      reason = 'Khả năng ngôn ngữ, kết nối xã hội và phân tích thị trường';
    } else if (norm.includes('y khoa') || norm.includes('sinh hoc') || norm.includes('duoc')) {
      rec1 = 'Y khoa / Răng Hàm Mặt (B00)';
      rec2 = 'Dược học / Công nghệ Sinh học (B00, A00, D07)';
      reason = 'Nền tảng Hóa – Sinh và định hướng chăm sóc sức khỏe';
    }

    return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Thiên hướng nhận diện: **${reason}**.
• Gợi ý 2 hướng phù hợp nhất: **${rec1}** và **${rec2}**.

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn chốt tìm hiểu ngành nào trong 2 hướng trên để chuyển sang Bước 2 chọn tổ hợp?`;
  }

  if (prof.currentStep === 2) {
    const parsedScoreNum = prof.score ? parseFloat(prof.score.replace(',', '.')) : null;
    const hasValidScoreNum = typeof parsedScoreNum === 'number' && Number.isFinite(parsedScoreNum);
    const schoolHitsText =
      matchedSchoolsByProfile.length > 0
        ? matchedSchoolsByProfile
            .map(
              (r) =>
                `**[${r.institution_code}] ${r.audited_major_name}** (${r.audited_official_cutoff}/${r.scale_max})`
            )
            .join(' · ')
        : !hasValidScoreNum
          ? 'vui lòng nhập điểm dự kiến (≥ 15,0/30,0) để phân tầng trường phù hợp'
          : parsedScoreNum >= 26
            ? 'nhóm trường Top đầu đúng khối ngành'
            : parsedScoreNum >= 22
              ? 'nhóm trường vừa sức uy tín toàn quốc'
              : 'nhóm trường có ngưỡng điểm chuẩn an toàn cao';

    return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Đã lưu **${prof.combo}**${prof.score ? ` · **${prof.score}đ**` : ''} cho ngành **${prof.major}**.
• Đối chiếu CSDL ${ACTIVE_SEASON_YEAR}: ${schoolHitsText}.

👉 **[CÂU HỎI TIẾP THEO]**
Sau khi tốt nghiệp ngành ${prof.major}, bạn nhắm tới vị trí việc làm cụ thể nào?`;
  }

  if (prof.currentStep === 3) {
    return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Mục tiêu việc làm: **${prof.targetJob}** — khớp trực tiếp chuẩn đầu ra ngành **${prof.major}** (${prof.combo}${prof.score ? ` · ${prof.score}đ` : ''}).
${matchedSchoolsByProfile.length > 0 ? `• Trường phù hợp đã xác thực: ${matchedSchoolsByProfile.map((r) => `${r.institution_code} (${r.audited_official_cutoff}đ)`).join(', ')}.` : ''}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn xuất phân tích 3 tầng trường (Thử sức – Vừa sức – An toàn) hay thử so sánh sang một tổ hợp khác?`;
  }

  return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• **Độ khớp Ngành ⟷ Tổ hợp ⟷ Việc làm:** ${prof.major} · ${prof.combo}${prof.score ? ` (${prof.score}đ)` : ''} → **${prof.targetJob}**.
${matchedSchoolsByProfile.length > 0 ? `• **Trường đề xuất thực tế ${ACTIVE_SEASON_YEAR}:** ${matchedSchoolsByProfile.map((r) => `[${r.institution_code}] ${r.audited_major_name}: ${r.audited_official_cutoff}/${r.scale_max}`).join(' · ')}.` : '• Đã hoàn tất 4 bước đối chiếu hồ sơ; bạn có thể chuyển sang tab Hồ sơ 4 bước để xuất lộ trình chi tiết 1 trang.'}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn thử đổi sang tổ hợp khác để so sánh cơ hội đỗ, hay kiểm tra học phí và hồ sơ nộp của các trường này?`;
}
