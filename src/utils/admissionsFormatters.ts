import { getVerifiedSchoolTuitionProfile } from './tuitionProfileResolver';
export { formatAdmissionMethod, formatCutoffScore } from './formulaFormatter';

export type InstitutionCategoryKey =
  | 'PUBLIC'
  | 'PRIVATE'
  | 'MILITARY_POLICE'
  | 'BRANCH_CAMPUS'
  | 'MERGED_HISTORICAL';

export function resolveInstitutionCategoryBadge(uni: any): {
  categoryKey: InstitutionCategoryKey;
  label: string;
} {
  if (uni?.institution_status === 'MERGED_HISTORICAL') {
    return { categoryKey: 'MERGED_HISTORICAL', label: 'Đã sáp nhập' };
  }
  if (uni?.institution_status === 'BRANCH_CAMPUS') {
    return { categoryKey: 'BRANCH_CAMPUS', label: 'Phân hiệu' };
  }
  const code = String(uni?.code || uni?.institution_code || '').toUpperCase();
  if (uni?.primary_sector === 'CONG_AN_QUAN_DOI' || uni?.ownership_type === 'Công an / Quân đội') {
    return { categoryKey: 'MILITARY_POLICE', label: 'Quân đội / Công an' };
  }
  if (
    uni?.institution_status === 'VNU_MEMBER' ||
    /^(QH|QS)/.test(code) ||
    /thành viên đhqg/i.test(String(uni?.official_name || ''))
  ) {
    return { categoryKey: 'PUBLIC', label: 'Thành viên ĐHQG' };
  }
  if (
    uni?.institution_status === 'PRIVATE' ||
    uni?.ownership_type === 'Tư thục' ||
    uni?.ownership_type === 'Quốc tế' ||
    getVerifiedSchoolTuitionProfile(uni).isPrivateOrIntl
  ) {
    return { categoryKey: 'PRIVATE', label: 'Tư thục / Quốc tế' };
  }
  return { categoryKey: 'PUBLIC', label: 'Công lập' };
}

export function formatSectorName(sector?: string): string {
  if (!sector) return 'Đa ngành';
  const s = sector.toUpperCase();
  if (s === 'DA_NGANH') return 'Đa ngành (Công nghệ – Nông nghiệp – Kinh tế – Sư phạm)';
  if (s === 'CNTT_BAN_DAN_AI') return 'Công nghệ thông tin, AI & Bán dẫn';
  if (s === 'CONG_AN_QUAN_DOI') return 'Công an & Quân đội';
  if (s === 'KIEN_TRUC_NGHE_THUAT_TDTT') return 'Kiến trúc, Nghệ thuật & Thể dục Thể thao';
  if (s === 'NGON_NGU_QUOC_TE') return 'Ngôn ngữ & Quan hệ Quốc tế';
  if (s === 'NONG_NGHIEP_MOI_TRUONG' || s.startsWith('NONG_LAM')) return 'Nông nghiệp & Môi trường';
  if (s === 'BAO_CHI_TRUYEN_THONG') return 'Báo chí & Truyền thông';
  if (s.includes('KY_THUAT') || s.includes('CONG_NGHE')) return 'Kỹ thuật & Công nghệ';
  if (s.includes('KINH_TE') || s.includes('QUAN_TRI') || s.includes('TAI_CHINH')) return 'Kinh tế, Quản trị & Tài chính';
  if (s.includes('Y_DUOC') || s.includes('SUC_KHOE')) return 'Y Dược & Khoa học Sức khỏe';
  if (s.includes('SU_PHAM') || s.includes('GIAO_DUC')) return 'Sư phạm & Đào tạo Giáo dục';
  if (s.includes('NGOAI_NGU') || s.includes('XA_HOI') || s.includes('NHAN_VAN')) return 'Ngoại ngữ, Khoa học Xã hội & Nhân văn';
  if (s.includes('NGHE_THUAT') || s.includes('MY_THUAT') || s.includes('THIET_KE')) return 'Nghệ thuật & Thiết kế Sáng tạo';
  if (s.includes('LUAT')) return 'Luật & Pháp chế';
  return sector.replace(/_/g, ' ');
}

export function formatInstitutionStatus(status?: string, ownershipType?: string): string {
  if (ownershipType === 'Công an / Quân đội' && status === 'ACTIVE_INDEPENDENT') {
    return 'Cơ sở Đào tạo Quân đội / Công an';
  }
  switch (status) {
    case 'ACTIVE_INDEPENDENT':
      return 'Cơ sở Đào tạo Đại học Công lập';
    case 'VNU_MEMBER':
      return 'Trường Đại học Thành viên ĐHQG';
    case 'ACTIVE_BRANCH':
    case 'BRANCH_CAMPUS':
      return 'Phân hiệu Đại học Công lập';
    case 'PRIVATE':
      return 'Đại học Tư thục / Quốc tế';
    case 'MERGED_HISTORICAL':
    case 'MERGED_RESTRUCTURED':
      return 'Cơ sở Đã sáp nhập / Tái cấu trúc';
    case 'RENAMED_2025':
    case 'RENAMED_HISTORICAL':
      return 'Cơ sở Đã đổi tên theo QĐ mới';
    case 'DUPLICATE_BRANCH_ROW':
    case 'DUPLICATE_CODE':
      return 'Mã đối chiếu Phân hiệu / Trùng lặp cũ';
    default:
      return 'Cơ sở Đào tạo Đại học Chính quy';
  }
}

export function formatComboBadgeLabel(rawCode?: string): string {
  const clean = String(rawCode || '').trim().toUpperCase();
  switch (clean) {
    case 'DGNL_HN':
      return 'ĐGNL ĐHQG-HN (HSA)';
    case 'DGNL_HCM':
      return 'ĐGNL ĐHQG-HCM (V-ACT)';
    case 'DGTD_HUST':
      return 'ĐGTD Bách khoa (TSA)';
    case 'VSAT':
      return 'V-SAT';
    case 'SPT':
      return 'ĐGNL Sư phạm (SPT)';
    case 'BTBCA':
      return 'Bài thi Bộ Công an';
    default:
      return rawCode || 'THPT';
  }
}
