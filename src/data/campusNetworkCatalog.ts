/**
 * Danh mục 13 mạng lưới trường Đại học đa cơ sở / phân hiệu độc lập.
 * Tách biệt rõ tên cơ sở, địa chỉ thực tế, học phí theo phân hiệu (VD: ĐH FPT Hà Nội ~94,8 tr/năm
 * vs ĐH FPT Cần Thơ ~46,4–66,4 tr/năm ưu đãi 30% ĐBSCL) và hỗ trợ lọc chính xác theo tỉnh/vùng.
 */

import { getRegionFromProvinceCity, normalizeProvinceKey } from '../services/unifiedSearchEngine';

export interface CampusProfileEntry {
  campusId: string;
  institutionCode: string;
  branchBadge: string;
  displayName: string;
  shortBranchLabel: string;
  province: string;
  address: string;
  tuitionRangeAnnualMln: [number, number];
  tuitionMidpointMln: number;
  tuitionText: string;
  tuitionNote: string;
  branchCutoffSummary?: string;
  branchProgramCountLabel?: string;
  isPrimary: boolean;
  officialUrl?: string;
  tuitionUrl?: string;
}

export const MULTI_CAMPUS_NETWORK_CATALOG: Record<string, CampusProfileEntry[]> = {
  FPT: [
    {
      campusId: 'FPT_HA_NOI',
      institutionCode: 'FPT',
      branchBadge: 'FPT-HN',
      displayName: 'Trường Đại Học FPT — Cơ sở Hòa Lạc (Hà Nội)',
      shortBranchLabel: 'Cơ sở Hà Nội (Hòa Lạc)',
      province: 'TP. Hà Nội',
      address: 'Khu Giáo dục & Đào tạo, Khu CNC Hòa Lạc, Km29 Đại lộ Thăng Long, Thạch Thất, Hà Nội',
      tuitionRangeAnnualMln: [90, 95],
      tuitionMidpointMln: 94.8,
      tuitionText: '~94,8 tr/năm (31,6 tr/kỳ; dự bị 13,1 tr/mức)',
      tuitionNote: 'Biểu phí chuẩn 2026 cơ sở Hà Nội (K22): tối đa 31,6 tr/kỳ chuyên ngành.',
      isPrimary: true,
      officialUrl: 'https://daihoc.fpt.edu.vn/tuyen-sinh/',
      tuitionUrl: 'https://daihoc.fpt.edu.vn/hoc-phi-tai-campus-ha-noi/'
    },
    {
      campusId: 'FPT_CAN_THO',
      institutionCode: 'FPT',
      branchBadge: 'FPT-CT',
      displayName: 'Trường Đại Học FPT — Phân hiệu Cần Thơ',
      shortBranchLabel: 'Phân hiệu Cần Thơ',
      province: 'TP. Cần Thơ',
      address: 'Số 600 Nguyễn Văn Cừ (nối dài), Phường An Bình, TP. Cần Thơ',
      tuitionRangeAnnualMln: [46.4, 75.2],
      tuitionMidpointMln: 58.0,
      tuitionText: '~46,4–75,2 tr/năm (15,48–25,06 tr/kỳ · Giảm 30% ĐBSCL)',
      tuitionNote: '39 chuyên ngành · Áp dụng ưu đãi giảm 30% học phí ĐBSCL tại Phân hiệu Cần Thơ (15,48–25,06 tr/kỳ); ngưỡng sàn 18,0 / 21,0đ.',
      branchCutoffSummary: '19,00 – 22,00 (THPT / SchoolRank 2026 — Phân hiệu Cần Thơ)',
      branchProgramCountLabel: '39 chuyên ngành tại Cần Thơ',
      isPrimary: false,
      officialUrl: 'https://cantho.fpt.edu.vn/',
      tuitionUrl: 'https://daihoc.fpt.edu.vn/hoc-phi-tai-campus-can-tho/'
    },
    {
      campusId: 'FPT_HCM',
      institutionCode: 'FPT',
      branchBadge: 'FPT-HCM',
      displayName: 'Trường Đại Học FPT — Cơ sở TP. Hồ Chí Minh',
      shortBranchLabel: 'Cơ sở TP.HCM (Thủ Đức)',
      province: 'TP. Hồ Chí Minh',
      address: 'Lô E2a-7, Đường D1, Khu Công nghệ cao, P. Long Thạnh Mỹ, TP. Thủ Đức, TP.HCM',
      tuitionRangeAnnualMln: [90, 95],
      tuitionMidpointMln: 94.8,
      tuitionText: '~94,8 tr/năm (31,6 tr/kỳ; dự bị 13,1 tr/mức)',
      tuitionNote: 'Biểu phí chuẩn 2026 cơ sở TP.HCM tương đương cơ sở Hà Nội.',
      isPrimary: false,
      officialUrl: 'https://daihoc.fpt.edu.vn/tuyen-sinh/',
      tuitionUrl: 'https://daihoc.fpt.edu.vn/hoc-phi-tai-campus-tp-ho-chi-minh/'
    },
    {
      campusId: 'FPT_DA_NANG',
      institutionCode: 'FPT',
      branchBadge: 'FPT-DN',
      displayName: 'Trường Đại Học FPT — Phân hiệu Đà Nẵng',
      shortBranchLabel: 'Phân hiệu Đà Nẵng',
      province: 'TP. Đà Nẵng',
      address: 'Khu đô thị công nghệ FPT Đà Nẵng, P. Hòa Hải, Q. Ngũ Hành Sơn, TP. Đà Nẵng',
      tuitionRangeAnnualMln: [62, 68],
      tuitionMidpointMln: 66.4,
      tuitionText: '~62–66,4 tr/năm (Ưu đãi 30% khu vực Miền Trung)',
      tuitionNote: 'Phân hiệu Đà Nẵng áp dụng ưu đãi học phí 30% so với cơ sở Hà Nội/TP.HCM.',
      branchProgramCountLabel: 'Đào tạo phân hiệu Đà Nẵng',
      isPrimary: false,
      officialUrl: 'https://daihoc.fpt.edu.vn/tuyen-sinh/',
      tuitionUrl: 'https://daihoc.fpt.edu.vn/hoc-phi-tai-campus-da-nang/'
    },
    {
      campusId: 'FPT_QUY_NHON',
      institutionCode: 'FPT',
      branchBadge: 'FPT-QN',
      displayName: 'Trường Đại Học FPT — Phân hiệu Quy Nhơn (Gia Lai)',
      shortBranchLabel: 'Phân hiệu Quy Nhơn',
      province: 'Gia Lai',
      address: 'Khu đô thị mới An Phú Thịnh, Phường Quy Nhơn Đông, Gia Lai',
      tuitionRangeAnnualMln: [46.4, 66.4],
      tuitionMidpointMln: 52.0,
      tuitionText: '~46,4–66,4 tr/năm (Ưu đãi 30%–50% phân hiệu AI Quy Nhơn)',
      tuitionNote: 'Hỗ trợ học bổng AI/Miền Trung 30%–50% tùy chương trình tại Quy Nhơn.',
      branchProgramCountLabel: 'Đào tạo AI & CNTT Quy Nhơn',
      isPrimary: false,
      officialUrl: 'https://daihoc.fpt.edu.vn/tuyen-sinh/',
      tuitionUrl: 'https://daihoc.fpt.edu.vn/hoc-phi-tai-campus-quy-nhon/'
    }
  ],
  RMU: [
    {
      campusId: 'RMU_HCM',
      institutionCode: 'RMU',
      branchBadge: 'RMU-HCM',
      displayName: 'Đại học RMIT Việt Nam — Cơ sở Nam Sài Gòn',
      shortBranchLabel: 'Cơ sở Nam Sài Gòn (Q.7)',
      province: 'TP. Hồ Chí Minh',
      address: '702 Đại lộ Nguyễn Văn Linh, P. Tân Hưng, Quận 7, TP. Hồ Chí Minh',
      tuitionRangeAnnualMln: [330, 380],
      tuitionMidpointMln: 350,
      tuitionText: '~330–380 tr/năm (tính theo tín chỉ RMIT)',
      tuitionNote: 'Học phí chuẩn đại học quốc tế RMIT Việt Nam theo chương trình 3 học kỳ/năm.',
      isPrimary: true
    },
    {
      campusId: 'RMU_HA_NOI',
      institutionCode: 'RMU',
      branchBadge: 'RMU-HN',
      displayName: 'Đại học RMIT Việt Nam — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Hà Nội (Ba Đình)',
      province: 'TP. Hà Nội',
      address: 'Tòa nhà Handi Resco, 521 Kim Mã, Q. Ba Đình, Hà Nội',
      tuitionRangeAnnualMln: [330, 380],
      tuitionMidpointMln: 350,
      tuitionText: '~330–380 tr/năm (cơ sở Hà Nội)',
      tuitionNote: 'Học phí thống nhất theo tín chỉ RMIT Việt Nam.',
      isPrimary: false
    }
  ],
  KTS: [
    {
      campusId: 'KTS_HCM',
      institutionCode: 'KTS',
      branchBadge: 'KTS-HCM',
      displayName: 'Trường Đại học Kiến trúc TP.HCM — Trụ sở chính',
      shortBranchLabel: 'Trụ sở Quận 3 (TP.HCM)',
      province: 'TP. Hồ Chí Minh',
      address: '196 Pasteur, P. Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
      tuitionRangeAnnualMln: [18, 28],
      tuitionMidpointMln: 23,
      tuitionText: '~18–28 tr/năm (Công lập theo NĐ 238/2025)',
      tuitionNote: 'Đào tạo đủ các ngành Kiến trúc, Quy hoạch, Thiết kế & Xây dựng tại TP.HCM.',
      isPrimary: true
    },
    {
      campusId: 'KTS_CAN_THO',
      institutionCode: 'KTS',
      branchBadge: 'KTS-CT',
      displayName: 'Trường Đại học Kiến trúc TP.HCM — Cơ sở Cần Thơ',
      shortBranchLabel: 'Cơ sở Cần Thơ',
      province: 'TP. Cần Thơ',
      address: 'Khu đô thị mới Hưng Phú, Phường Cái Răng, TP. Cần Thơ',
      tuitionRangeAnnualMln: [16, 24],
      tuitionMidpointMln: 20,
      tuitionText: '~16–24 tr/năm (Cơ sở Cần Thơ · Công lập)',
      tuitionNote: 'Điểm chuẩn thường thấp hơn cơ sở TP.HCM 1–2đ, đào tạo Kiến trúc, Quy hoạch, Kỹ thuật xây dựng & Quản lý xây dựng.',
      isPrimary: false
    },
    {
      campusId: 'KTS_DA_LAT',
      institutionCode: 'KTS',
      branchBadge: 'KTS-DL',
      displayName: 'Trường Đại học Kiến trúc TP.HCM — Cơ sở Đà Lạt',
      shortBranchLabel: 'Cơ sở Đà Lạt',
      province: 'Lâm Đồng',
      address: 'Số 20 Hùng Vương, P. 10, TP. Đà Lạt, tỉnh Lâm Đồng',
      tuitionRangeAnnualMln: [16, 24],
      tuitionMidpointMln: 20,
      tuitionText: '~16–24 tr/năm (Cơ sở Đà Lạt · Công lập)',
      tuitionNote: 'Đào tạo Kiến trúc, Kỹ thuật Xây dựng & Quy hoạch đô thị Tây Nguyên.',
      isPrimary: false
    }
  ],
  NTH: [
    {
      campusId: 'NTH_HA_NOI',
      institutionCode: 'NTH',
      branchBadge: 'NTH-HN',
      displayName: 'Trường Đại học Ngoại thương — Trụ sở chính Hà Nội',
      shortBranchLabel: 'Trụ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: '91 Phố Chùa Láng, Láng Thượng, Đống Đa, Hà Nội',
      tuitionRangeAnnualMln: [25, 65],
      tuitionMidpointMln: 32,
      tuitionText: '~25,5 tr/năm (Chuẩn) · ~48–65 tr/năm (CLC / Tiên tiến)',
      tuitionNote: 'Trụ sở chính Hà Nội công bố đủ hệ Chuẩn, CLC và Chương trình Tiên tiến.',
      isPrimary: true
    },
    {
      campusId: 'NTH_HCM',
      institutionCode: 'NTH',
      branchBadge: 'NTH-HCM',
      displayName: 'Trường Đại học Ngoại thương — Cơ sở II (TP.HCM)',
      shortBranchLabel: 'Cơ sở II (TP.HCM)',
      province: 'TP. Hồ Chí Minh',
      address: '15 Đường D5, P. 25, Q. Bình Thạnh, TP. Hồ Chí Minh',
      tuitionRangeAnnualMln: [25, 65],
      tuitionMidpointMln: 32,
      tuitionText: '~25,5 tr/năm (Chuẩn) · ~48–65 tr/năm (CLC)',
      tuitionNote: 'Mã xét tuyển phân hiệu riêng [NTS] tại TP.HCM dùng chung quy chế NTH.',
      isPrimary: false
    },
    {
      campusId: 'NTH_QUANG_NINH',
      institutionCode: 'NTH',
      branchBadge: 'NTH-QN',
      displayName: 'Trường Đại học Ngoại thương — Cơ sở Quảng Ninh',
      shortBranchLabel: 'Cơ sở Quảng Ninh',
      province: 'Quảng Ninh',
      address: '260 Bạch Đằng, P. Nam Khê, TP. Uông Bí, Quảng Ninh',
      tuitionRangeAnnualMln: [22, 26],
      tuitionMidpointMln: 24,
      tuitionText: '~22–26 tr/năm (Cơ sở Quảng Ninh)',
      tuitionNote: 'Điểm chuẩn cơ sở Quảng Ninh năm 2025 & 2026 đều ở mức 23,0 điểm.',
      branchCutoffSummary: '23,00 (THPT 2026 & 2025 — Cơ sở Quảng Ninh)',
      branchProgramCountLabel: '2 chương trình tại Quảng Ninh',
      isPrimary: false
    }
  ],
  YHB: [
    {
      campusId: 'YHB_HA_NOI',
      institutionCode: 'YHB',
      branchBadge: 'YHB-HN',
      displayName: 'Trường Đại học Y Hà Nội — Trụ sở chính',
      shortBranchLabel: 'Trụ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: 'Số 1 Tôn Thất Tùng, Trung Tự, Đống Đa, Hà Nội',
      tuitionRangeAnnualMln: [28, 55.2],
      tuitionMidpointMln: 45,
      tuitionText: '~28–55,2 tr/năm (Y khoa 55,2 tr; Điều dưỡng/KTYH 28–42 tr)',
      tuitionNote: 'Trụ sở chính Hà Nội đào tạo Y khoa, RHM, Dược, Điều dưỡng và Y tế công cộng.',
      isPrimary: true
    },
    {
      campusId: 'YHB_THANH_HOA',
      institutionCode: 'YHB',
      branchBadge: 'YHB-TH',
      displayName: 'Trường Đại học Y Hà Nội — Phân hiệu Thanh Hóa',
      shortBranchLabel: 'Phân hiệu Thanh Hóa',
      province: 'Thanh Hóa',
      address: 'Đường Quang Trung 3, P. Đông Vệ, TP. Thanh Hóa, tỉnh Thanh Hóa',
      tuitionRangeAnnualMln: [27, 55.2],
      tuitionMidpointMln: 42,
      tuitionText: '~27–55,2 tr/năm (Phân hiệu Thanh Hóa)',
      tuitionNote: 'Điểm chuẩn Y khoa Thanh Hóa thường thấp hơn Hà Nội khoảng 1–1,5đ.',
      isPrimary: false
    }
  ],
  SPH: [
    {
      campusId: 'SPH_HA_NOI',
      institutionCode: 'SPH',
      branchBadge: 'SPH-HN',
      displayName: 'Trường Đại học Sư phạm Hà Nội — Trụ sở chính',
      shortBranchLabel: 'Trụ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: '136 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
      tuitionRangeAnnualMln: [0, 22],
      tuitionMidpointMln: 0,
      tuitionText: 'Miễn 100% HP (Sư phạm, +3,63 tr/tháng NĐ 116/60) · ~18–22 tr (ngoài SP)',
      tuitionNote: 'Miễn học phí + hỗ trợ sinh hoạt phí ngành Sư phạm theo NĐ 116/2020 & NĐ 60/2025.',
      isPrimary: true
    },
    {
      campusId: 'SPH_HA_NAM',
      institutionCode: 'SPH',
      branchBadge: 'SPH-HNA',
      displayName: 'Trường Đại học Sư phạm Hà Nội — Phân hiệu Hà Nam (Ninh Bình)',
      shortBranchLabel: 'Phân hiệu Hà Nam',
      province: 'Ninh Bình',
      address: 'Khu Đại học Nam Cao, Phường Phủ Lý, Ninh Bình',
      tuitionRangeAnnualMln: [0, 18],
      tuitionMidpointMln: 0,
      tuitionText: 'Miễn 100% HP (Sư phạm NĐ 116/60) · ~16–18 tr (ngoài SP)',
      tuitionNote: 'Hưởng nguyên chính sách NĐ 116/2020 & NĐ 60/2025 tại phân hiệu Ninh Bình.',
      isPrimary: false
    }
  ],
  LPH: [
    {
      campusId: 'LPH_HA_NOI',
      institutionCode: 'LPH',
      branchBadge: 'LPH-HN',
      displayName: 'Trường Đại học Luật Hà Nội — Trụ sở chính',
      shortBranchLabel: 'Trụ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: '87 Nguyễn Chí Thanh, Thành Công, Đống Đa, Hà Nội',
      tuitionRangeAnnualMln: [24, 52],
      tuitionMidpointMln: 28,
      tuitionText: '~24–28 tr/năm (Chuẩn) · ~50–52 tr/năm (CLC)',
      tuitionNote: 'Đào tạo Luật, Luật Kinh tế, Luật Thương mại Quốc tế tại Hà Nội.',
      isPrimary: true
    },
    {
      campusId: 'LPH_DAK_LAK',
      institutionCode: 'LPH',
      branchBadge: 'LPH-DL',
      displayName: 'Trường Đại học Luật Hà Nội — Phân hiệu Đắk Lắk',
      shortBranchLabel: 'Phân hiệu Đắk Lắk',
      province: 'Đắk Lắk',
      address: 'Tổ dân phố 8, P. Tân An, TP. Buôn Ma Thuột, Đắk Lắk',
      tuitionRangeAnnualMln: [18, 25],
      tuitionMidpointMln: 21,
      tuitionText: '~18–25 tr/năm (Phân hiệu Đắk Lắk)',
      tuitionNote: 'Điểm chuẩn phân hiệu Tây Nguyên mềm hơn trụ sở chính Hà Nội.',
      isPrimary: false
    }
  ],
  IUH: [
    {
      campusId: 'IUH_HCM',
      institutionCode: 'IUH',
      branchBadge: 'IUH-HCM',
      displayName: 'Trường Đại học Công nghiệp TP.HCM — Trụ sở chính',
      shortBranchLabel: 'Trụ sở Gò Vấp (TP.HCM)',
      province: 'TP. Hồ Chí Minh',
      address: '12 Nguyễn Văn Bảo, P. 4, Q. Gò Vấp, TP. Hồ Chí Minh',
      tuitionRangeAnnualMln: [30, 36],
      tuitionMidpointMln: 33,
      tuitionText: '~30–36 tr/năm (Đại học Công lập tự chủ)',
      tuitionNote: 'Cơ sở chính Gò Vấp đào tạo Kỹ thuật, CNTT, Kinh tế & Luật.',
      isPrimary: true
    },
    {
      campusId: 'IUH_QUANG_NGAI',
      institutionCode: 'IUH',
      branchBadge: 'IUH-QN',
      displayName: 'Trường Đại học Công nghiệp TP.HCM — Phân hiệu Quảng Ngãi',
      shortBranchLabel: 'Phân hiệu Quảng Ngãi',
      province: 'Quảng Ngãi',
      address: '938 Quang Trung, P. Chánh Lộ, TP. Quảng Ngãi, Quảng Ngãi',
      tuitionRangeAnnualMln: [16, 22],
      tuitionMidpointMln: 19,
      tuitionText: '~16–22 tr/năm (Phân hiệu Quảng Ngãi)',
      tuitionNote: 'Học phí và điểm chuẩn ưu tiên khu vực Miền Trung.',
      isPrimary: false
    }
  ],
  KMA: [
    {
      campusId: 'KMA_HA_NOI',
      institutionCode: 'KMA',
      branchBadge: 'KMA-HN',
      displayName: 'Học viện Kỹ thuật Mật mã — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Hà Nội (KMA)',
      province: 'TP. Hà Nội',
      address: '141 Chiến Thắng, Tân Triều, Thanh Trì, Hà Nội',
      tuitionRangeAnnualMln: [18, 24],
      tuitionMidpointMln: 21,
      tuitionText: '~18–24 tr/năm (Hệ dân sự · Công lập)',
      tuitionNote: 'Đào tạo An toàn thông tin, CNTT và Kỹ thuật Điện tử Viễn thông.',
      isPrimary: true
    },
    {
      campusId: 'KMA_HCM',
      institutionCode: 'KMA',
      branchBadge: 'KMA-HCM',
      displayName: 'Học viện Kỹ thuật Mật mã — Phân hiệu TP.HCM',
      shortBranchLabel: 'Phân hiệu TP.HCM',
      province: 'TP. Hồ Chí Minh',
      address: '17A Cộng Hòa, P. 4, Q. Tân Bình, TP. Hồ Chí Minh',
      tuitionRangeAnnualMln: [18, 24],
      tuitionMidpointMln: 21,
      tuitionText: '~18–24 tr/năm (Phân hiệu TP.HCM)',
      tuitionNote: 'Tuyển sinh riêng chỉ tiêu & điểm chuẩn khu vực phía Nam.',
      isPrimary: false
    }
  ],
  DKK: [
    {
      campusId: 'DKK_HA_NOI',
      institutionCode: 'DKK',
      branchBadge: 'DKK-HN',
      displayName: 'Đại học Kinh tế Kỹ thuật Công nghiệp — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: '456 Minh Khai, Vĩnh Tuy, Hai Bà Trưng, Hà Nội',
      tuitionRangeAnnualMln: [22, 26],
      tuitionMidpointMln: 24,
      tuitionText: '~22–26 tr/năm (Công lập)',
      tuitionNote: 'Học tại Minh Khai / Lĩnh Nam, Hà Nội.',
      isPrimary: true
    },
    {
      campusId: 'DKK_NAM_DINH',
      institutionCode: 'DKK',
      branchBadge: 'DKK-ND',
      displayName: 'Đại học Kinh tế Kỹ thuật Công nghiệp — Cơ sở Nam Định (Ninh Bình)',
      shortBranchLabel: 'Cơ sở Nam Định',
      province: 'Ninh Bình',
      address: '353 Trần Hưng Đạo, Phường Nam Định, Ninh Bình',
      tuitionRangeAnnualMln: [20, 24],
      tuitionMidpointMln: 22,
      tuitionText: '~20–24 tr/năm (Cơ sở Ninh Bình)',
      tuitionNote: 'Chi phí sinh hoạt thấp hơn Hà Nội.',
      isPrimary: false
    }
  ],
  TCT: [
    {
      campusId: 'TCT_KHU_2',
      institutionCode: 'TCT',
      branchBadge: 'CTU · Khu II',
      displayName: 'Đại học Cần Thơ (CTU) — Khu II (Trụ sở chính)',
      shortBranchLabel: 'Khu II (Đường 3/2)',
      province: 'TP. Cần Thơ',
      address: 'Khu II, Đường 3/2, Phường Ninh Kiều, TP. Cần Thơ',
      tuitionRangeAnnualMln: [27.38, 44.0],
      tuitionMidpointMln: 31.0,
      tuitionText: '27,38–44,00 tr/năm (Sư phạm miễn NĐ 116 · Đại trà 28,63–33,40 tr · CLC 44,00 tr)',
      tuitionNote: 'Trụ sở chính 87 ha đào tạo đa ngành: CNTT, Kỹ thuật, Kinh tế, Luật, Nông nghiệp, Thủy sản & Sư phạm.',
      isPrimary: true
    },
    {
      campusId: 'TCT_KHU_1',
      institutionCode: 'TCT',
      branchBadge: 'CTU · Khu I',
      displayName: 'Đại học Cần Thơ (CTU) — Khu I (Đường 30/4)',
      shortBranchLabel: 'Khu I (Đường 30/4)',
      province: 'TP. Cần Thơ',
      address: 'Đường 30/4, Phường Ninh Kiều, TP. Cần Thơ',
      tuitionRangeAnnualMln: [27.38, 33.4],
      tuitionMidpointMln: 29.0,
      tuitionText: '28,63–33,40 tr/năm (Hệ chuẩn Đại học Cần Thơ)',
      tuitionNote: 'Khu đào tạo truyền thống và đơn vị hỗ trợ học tập tại trung tâm TP. Cần Thơ.',
      isPrimary: false
    },
    {
      campusId: 'TCT_HOA_AN',
      institutionCode: 'TCT',
      branchBadge: 'CTU · Hòa An',
      displayName: 'Đại học Cần Thơ (CTU) — Cơ sở Hòa An',
      shortBranchLabel: 'Cơ sở Hòa An',
      province: 'TP. Cần Thơ',
      address: 'Xã Hòa An, TP. Cần Thơ (khu vực Hậu Giang trước sáp nhập)',
      tuitionRangeAnnualMln: [28.63, 30.07],
      tuitionMidpointMln: 28.63,
      tuitionText: '28,63–30,07 tr/năm (Ngành học tại Cơ sở Hòa An)',
      tuitionNote: 'Tuyển sinh mã ngành riêng hậu tố H (CNTT, Ngôn ngữ Anh, QTKD, Luật, Du lịch, Kinh tế nông nghiệp).',
      branchCutoffSummary: 'Theo mã ngành hậu tố H của Đại học Cần Thơ',
      branchProgramCountLabel: 'Nhóm ngành hậu tố H (Hòa An)',
      isPrimary: false
    },
    {
      campusId: 'TCT_SOC_TRANG',
      institutionCode: 'TCT',
      branchBadge: 'CTU · Sóc Trăng',
      displayName: 'Đại học Cần Thơ (CTU) — Khu Sóc Trăng',
      shortBranchLabel: 'Khu Sóc Trăng',
      province: 'TP. Cần Thơ',
      address: 'Khu vực Sóc Trăng, TP. Cần Thơ',
      tuitionRangeAnnualMln: [28.63, 33.4],
      tuitionMidpointMln: 29.2,
      tuitionText: '28,63–33,40 tr/năm (Ngành học tại Khu Sóc Trăng)',
      tuitionNote: 'Tuyển sinh mã ngành riêng hậu tố S (Kế toán, Luật, Logistics & Quản lý chuỗi cung ứng, Du lịch).',
      branchCutoffSummary: 'Theo mã ngành hậu tố S của Đại học Cần Thơ',
      branchProgramCountLabel: 'Nhóm ngành hậu tố S (Sóc Trăng)',
      isPrimary: false
    }
  ],
  KSA: [
    {
      campusId: 'KSA_HCM',
      institutionCode: 'KSA',
      branchBadge: 'UEH · TP.HCM',
      displayName: 'Đại học Kinh tế TP. Hồ Chí Minh (UEH) — Cơ sở TP.HCM',
      shortBranchLabel: 'Cơ sở TP. Hồ Chí Minh',
      province: 'TP. Hồ Chí Minh',
      address: '59C Nguyễn Đình Chiểu, Q. 3 & Khu Nam Thành phố (Bình Chánh), TP.HCM',
      tuitionRangeAnnualMln: [32, 72],
      tuitionMidpointMln: 37,
      tuitionText: '~32–42 tr/năm (Chuẩn) · ~55–72 tr/năm (ISB / Tiếng Anh toàn phần)',
      tuitionNote: 'Trụ sở chính và hệ thống cơ sở đào tạo UEH tại TP. Hồ Chí Minh.',
      isPrimary: true,
      officialUrl: 'https://tuyensinh.ueh.edu.vn/'
    },
    {
      campusId: 'KSA_VINH_LONG',
      institutionCode: 'KSA',
      branchBadge: 'UEH · Vĩnh Long',
      displayName: 'Đại học Kinh tế TP. Hồ Chí Minh (UEH) — Phân hiệu Vĩnh Long',
      shortBranchLabel: 'Phân hiệu Vĩnh Long (ĐBSCL)',
      province: 'Vĩnh Long',
      address: '1B Nguyễn Trung Trực, Phường 8, TP. Vĩnh Long, Vĩnh Long',
      tuitionRangeAnnualMln: [22, 32],
      tuitionMidpointMln: 26,
      tuitionText: '~22–32 tr/năm (Ưu đãi học phí & học bổng ĐBSCL Phân hiệu Vĩnh Long)',
      tuitionNote: 'Hưởng chính sách ưu đãi học phí và học bổng ĐBSCL riêng của Phân hiệu UEH Vĩnh Long.',
      isPrimary: false,
      officialUrl: 'https://ueh.edu.vn/vinh-long/'
    }
  ],
  LCH: [
    {
      campusId: 'LCH_BAC_NINH',
      institutionCode: 'LCH',
      branchBadge: 'LCH-BN',
      displayName: 'Trường Sĩ quan Chính trị — Trụ sở Bắc Ninh',
      shortBranchLabel: 'Trụ sở Bắc Ninh',
      province: 'Bắc Ninh',
      address: 'Phường Kinh Bắc, TP. Bắc Ninh, Bắc Ninh',
      tuitionRangeAnnualMln: [0, 0],
      tuitionMidpointMln: 0,
      tuitionText: 'Miễn 100% học phí & ăn ở (Hệ Quân đội)',
      tuitionNote: 'Đào tạo sĩ quan chính trị quân đội nhân dân; thí sinh qua sơ tuyển quân sự.',
      isPrimary: true
    },
    {
      campusId: 'LCH_HA_NOI',
      institutionCode: 'LCH',
      branchBadge: 'LCH-HN',
      displayName: 'Trường Sĩ quan Chính trị — Cơ sở Thạch Thất (Hà Nội)',
      shortBranchLabel: 'Cơ sở Thạch Thất (Hà Nội)',
      province: 'TP. Hà Nội',
      address: 'Thạch Thất, TP. Hà Nội',
      tuitionRangeAnnualMln: [0, 0],
      tuitionMidpointMln: 0,
      tuitionText: 'Miễn 100% học phí & ăn ở (Hệ Quân đội)',
      tuitionNote: 'Cơ sở đào tạo tại khu vực Thạch Thất, TP. Hà Nội.',
      isPrimary: false
    }
  ],
  DCA: [
    {
      campusId: 'DCA_HUNG_YEN',
      institutionCode: 'DCA',
      branchBadge: 'DCA-HY',
      displayName: 'Trường Đại học Intracom (tiền thân Chu Văn An) — Trụ sở Hưng Yên',
      shortBranchLabel: 'Trụ sở Hưng Yên',
      province: 'Hưng Yên',
      address: 'Khu Đại học Phố Hiến, Hưng Yên',
      tuitionRangeAnnualMln: [22, 32],
      tuitionMidpointMln: 27,
      tuitionText: '~22–32 tr/năm (Tư thục)',
      tuitionNote: 'Trụ sở chính tại Khu Đại học Phố Hiến, Hưng Yên.',
      isPrimary: true
    },
    {
      campusId: 'DCA_HA_NOI',
      institutionCode: 'DCA',
      branchBadge: 'DCA-HN',
      displayName: 'Trường Đại học Intracom (tiền thân Chu Văn An) — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Hà Nội',
      province: 'TP. Hà Nội',
      address: 'Cầu Diễn, Nam Từ Liêm, TP. Hà Nội',
      tuitionRangeAnnualMln: [24, 34],
      tuitionMidpointMln: 29,
      tuitionText: '~24–34 tr/năm (Cơ sở Hà Nội · Tư thục)',
      tuitionNote: 'Cơ sở đào tạo tại khu vực Hà Nội.',
      isPrimary: false
    }
  ],
  DDA: [
    {
      campusId: 'DDA_BAC_NINH',
      institutionCode: 'DDA',
      branchBadge: 'DDA-BN',
      displayName: 'Đại học Công nghệ Đông Á — Trụ sở Bắc Ninh',
      shortBranchLabel: 'Trụ sở Bắc Ninh',
      province: 'Bắc Ninh',
      address: 'Đường Lý Thái Tổ, P. Võ Cường, TP. Bắc Ninh',
      tuitionRangeAnnualMln: [24, 30],
      tuitionMidpointMln: 27,
      tuitionText: '~24–30 tr/năm (Tư thục)',
      tuitionNote: 'Trụ sở Bắc Ninh.',
      isPrimary: true
    },
    {
      campusId: 'DDA_HA_NOI',
      institutionCode: 'DDA',
      branchBadge: 'DDA-HN',
      displayName: 'Đại học Công nghệ Đông Á — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Nam Từ Liêm (Hà Nội)',
      province: 'TP. Hà Nội',
      address: 'Đường Trịnh Văn Bô, Nam Từ Liêm, Hà Nội',
      tuitionRangeAnnualMln: [26, 32],
      tuitionMidpointMln: 29,
      tuitionText: '~26–32 tr/năm (Cơ sở Hà Nội)',
      tuitionNote: 'Cơ sở đào tạo tại Trịnh Văn Bô, Hà Nội.',
      isPrimary: false
    }
  ],
  CMC: [
    {
      campusId: 'CMC_HA_NOI',
      institutionCode: 'CMC',
      branchBadge: 'CMC-HN',
      displayName: 'Trường Đại Học CMC — Cơ sở Hà Nội',
      shortBranchLabel: 'Cơ sở Hà Nội (Cầu Giấy & Hà Đông)',
      province: 'TP. Hà Nội',
      address: 'Số 84 phố Duy Tân, Cầu Giấy & Khu Vạn Phúc, Hà Đông, TP. Hà Nội',
      tuitionRangeAnnualMln: [56, 70],
      tuitionMidpointMln: 62.0,
      tuitionText: '~56–70 tr/năm (Tư thục · Quỹ học bổng 96 tỷ đồng)',
      tuitionNote: 'Cơ sở chính tại Hà Nội đào tạo CNTT, Vi mạch, AI, Kinh doanh & Thiết kế.',
      isPrimary: true,
      officialUrl: 'https://cmc-u.edu.vn'
    },
    {
      campusId: 'CMC_HCM',
      institutionCode: 'CMC',
      branchBadge: 'CMC-HCM',
      displayName: 'Trường Đại Học CMC — Phân hiệu / Cơ sở TP. Hồ Chí Minh',
      shortBranchLabel: 'Cơ sở TP. Hồ Chí Minh',
      province: 'TP. Hồ Chí Minh',
      address: 'Khu vực TP. Hồ Chí Minh (hệ thống đào tạo & doanh nghiệp Tập đoàn CMC phía Nam)',
      tuitionRangeAnnualMln: [56, 70],
      tuitionMidpointMln: 62.0,
      tuitionText: '~56–70 tr/năm (Cơ sở TP.HCM · Tập đoàn CMC)',
      tuitionNote: 'Tuyển sinh & kết nối thực tập doanh nghiệp công nghệ Tập đoàn CMC tại TP.HCM.',
      isPrimary: false,
      officialUrl: 'https://cmc-u.edu.vn'
    }
  ]
};

export function getCampusesForInstitution(institutionCode: string): CampusProfileEntry[] {
  const upper = String(institutionCode || '').toUpperCase().trim();
  const mappedCode = upper === 'NTS' ? 'NTH' : upper === 'YHT' ? 'YHB' : upper;
  return MULTI_CAMPUS_NETWORK_CATALOG[mappedCode] || [];
}

export function findCampusProfileById(campusId?: string): CampusProfileEntry | undefined {
  if (!campusId) return undefined;
  for (const list of Object.values(MULTI_CAMPUS_NETWORK_CATALOG)) {
    const hit = list.find((c) => c.campusId === campusId);
    if (hit) return hit;
  }
  return undefined;
}

export function doesCampusMatchLocationTokens(campusProvince: string, tokens: string[]): boolean {
  if (!tokens || tokens.length === 0) return true;
  if (tokens.includes('ALL') || tokens.includes('Cả nước') || tokens.includes('Toàn quốc')) return true;

  const pKey = normalizeProvinceKey(campusProvince);
  const pReg = getRegionFromProvinceCity(campusProvince);

  return tokens.some((raw) => {
    const t = raw.trim();
    if (!t || t === 'ALL' || t === 'Cả nước' || t === 'Toàn quốc') return true;
    if (t === 'BAC' || t === 'Miền Bắc') return pReg === 'BAC';
    if (t === 'TRUNG' || t === 'Miền Trung') return pReg === 'TRUNG';
    if (t === 'DBSCL' || t === 'ĐBSCL') return pReg === 'DBSCL';
    if (t === 'NAM' || t === 'Miền Nam') return pReg === 'NAM' || pReg === 'DBSCL';
    const tKey = normalizeProvinceKey(t);
    return Boolean(tKey && pKey && (pKey === tKey || pKey.includes(tKey) || tKey.includes(pKey)));
  });
}

export function resolveCampusesForLocationFilter(
  institutionCode: string,
  locationTokens: string[]
): CampusProfileEntry[] {
  const all = getCampusesForInstitution(institutionCode);
  if (all.length === 0) return [];
  const filtered = all.filter((c) => doesCampusMatchLocationTokens(c.province, locationTokens));
  return filtered;
}
