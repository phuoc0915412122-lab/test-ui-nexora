/**
 * SMART KNOWLEDGE RETRIEVER CHO AI CAREER COPILOT
 * Tự động tìm kiếm & trích xuất ngữ cảnh liên quan nhất từ CSDL thực tế của Nexora:
 * - 300 trường đại học (Điểm chuẩn, học phí, vị trí địa lý, thế mạnh)
 * - 7.110 bản ghi xét tuyển theo ngành & tổ hợp
 * - Dữ liệu hướng nghiệp & chuẩn năng lực
 */

import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';

export function retrieveRelevantWebData(userQuery: string): string {
  if (!userQuery || userQuery.trim().length === 0) return '';
  const q = userQuery.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const matchedSchools: any[] = [];
  const matchedMajors: any[] = [];

  // 1. Tìm trường liên quan theo mã hoặc tên
  for (const school of AUDITED_INSTITUTIONS_300) {
    const code = (school.code || '').toLowerCase();
    const name = (school.official_name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const shortName = ((school as { short_name?: string }).short_name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (
      (code && q.includes(code)) ||
      (name && q.includes(name)) ||
      (shortName && q.includes(shortName))
    ) {
      matchedSchools.push(school);
      if (matchedSchools.length >= 4) break;
    }
  }

  // 2. Tìm ngành liên quan theo tên ngành hoặc mã tổ hợp
  const comboMatch = userQuery.match(/\b([ABCDHMNTRSV][0-9]{2})\b/i);
  const targetCombo = comboMatch ? comboMatch[1].toUpperCase() : null;

  for (const record of AUDITED_MAJOR_METHOD_SCORING_DB) {
    const majorNorm = (record.audited_major_name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const matchesMajorName = majorNorm.split(' ').some(word => word.length >= 3 && q.includes(word));
    const matchesCombo = targetCombo && record.subject_combinations.includes(targetCombo);

    if (matchesMajorName || (matchesCombo && matchedSchools.some(s => s.code === record.institution_code))) {
      matchedMajors.push(record);
      if (matchedMajors.length >= 8) break;
    }
  }

  // Tạo tóm tắt ngữ cảnh chuẩn xác
  const lines: string[] = [];
  lines.push('=== DỮ LIỆU KIỂM TOÁN CHÍNH THỨC CỦA HỆ THỐNG NEXORA (GROUND TRUTH) ===');

  if (matchedSchools.length > 0) {
    lines.push('\n[DỮ LIỆU CÁC TRƯỜNG LIÊN QUAN]:');
    for (const s of matchedSchools) {
      lines.push(`• Trường [${s.code}] ${s.official_name} (${s.province_city}): Phân nhóm ${s.governance_type || 'Công lập'}, Học phí tham chiếu ~${s.tuition_baseline_annual_million || '20-35'} triệu/năm.`);
    }
  }

  if (matchedMajors.length > 0) {
    lines.push('\n[DỮ LIỆU ĐIỂM CHUẨN & PHƯƠNG THỨC XÉT TUYỂN]:');
    for (const m of matchedMajors) {
      lines.push(`• Ngành "${m.audited_major_name}" tại trường [${m.institution_code}]: Tổ hợp ${m.subject_combinations.join(', ')} | Điểm chuẩn tham chiếu ${m.audited_official_cutoff}/${m.scale_max} (${m.audited_official_scale}) | Quy tắc: ${m.bonus_and_priority_rule || 'Theo quy chế Bộ GD&ĐT'}.`);
    }
  }

  // Nếu không tìm thấy từ khóa cụ thể, cung cấp dữ liệu tổng quan
  if (matchedSchools.length === 0 && matchedMajors.length === 0) {
    lines.push(`• Hệ thống NEXORA sở hữu CSDL 300 trường đại học và 7.110 bản ghi ngành chuẩn hóa toàn quốc năm 2026.`);
    lines.push(`• Điểm ưu tiên tối đa 2.75đ (được giảm dần từ mức 22.5 điểm theo công thức Bộ GD&ĐT).`);
  }

  lines.push('=== HẾT DỮ LIỆU THỰC CHỨNG ===');
  return lines.join('\n');
}
