/**
 * Dữ liệu Tọa độ Thực tế (lat, lng) cho 300 Trường Đại học & Phân hiệu Việt Nam.
 * - Các trường trọng điểm và 13 trường đa cơ sở sử dụng tọa độ thực tế (`precision: 'exact'`).
 * - Các cơ sở chưa có tọa độ chi tiết đến số nhà sử dụng tâm hành chính tỉnh/thành (`precision: 'district_fallback'`)
 *   kèm tách điểm xoắn ốc vàng (golden-angle spiral) để không chồng chéo và gắn nhãn minh bạch trên Popup.
 */

import { AUDITED_INSTITUTIONS_300 } from './auditedInstitutionsData';
import {
  getRegionFromProvinceCity,
  normalizeProvinceKey,
  type VietnamRegion
} from '../services/unifiedSearchEngine';

export type CampusCategory = 'PUBLIC' | 'PRIVATE' | 'MILITARY_POLICE' | 'BRANCH';
export type CampusPrecision = 'exact' | 'district_fallback';

export interface CampusCoordinateEntry {
  campusId: string;
  institutionCode: string;
  institutionName: string;
  institutionStatus: string;
  campusName: string;
  province: string;
  region: VietnamRegion;
  address: string;
  lat: number;
  lng: number;
  isPrimaryCampus: boolean;
  category: CampusCategory;
  precision: CampusPrecision;
  primarySector: string;
  officialUrl: string;
}

interface ExactCampusSeed {
  campusId: string;
  campusName: string;
  province: string;
  address: string;
  lat: number;
  lng: number;
  isPrimaryCampus: boolean;
}

/**
 * Tọa độ trung tâm của 51 tỉnh/thành phố xuất hiện trong 02_institutions.json
 */
export const PROVINCE_CENTROIDS_51: Record<string, { label: string; lat: number; lng: number }> = {
  'an giang': { label: 'An Giang', lat: 10.3759, lng: 105.4185 },
  'ba ria vung tau': { label: 'Bà Rịa – Vũng Tàu', lat: 10.4114, lng: 107.1362 },
  'binh duong': { label: 'Bình Dương', lat: 10.9804, lng: 106.6519 },
  'binh thuan': { label: 'Bình Thuận', lat: 10.9277, lng: 108.1017 },
  'binh dinh': { label: 'Bình Định', lat: 13.7829, lng: 109.2196 },
  'bac lieu': { label: 'Bạc Liêu', lat: 9.2940, lng: 105.7216 },
  'bac giang': { label: 'Bắc Giang', lat: 21.2731, lng: 106.1946 },
  'bac ninh': { label: 'Bắc Ninh', lat: 21.1861, lng: 106.0763 },
  'ben tre': { label: 'Bến Tre', lat: 10.2434, lng: 106.3756 },
  'can tho': { label: 'Cần Thơ', lat: 10.0371, lng: 105.7883 },
  'gia lai': { label: 'Gia Lai', lat: 13.9833, lng: 108.0000 },
  'ha giang': { label: 'Hà Giang', lat: 22.8233, lng: 104.9836 },
  'ha nam': { label: 'Hà Nam', lat: 20.5435, lng: 105.9228 },
  'ha noi': { label: 'Hà Nội', lat: 21.0285, lng: 105.8342 },
  'ha tinh': { label: 'Hà Tĩnh', lat: 18.3428, lng: 105.9057 },
  'hung yen': { label: 'Hưng Yên', lat: 20.6464, lng: 106.0511 },
  'hai duong': { label: 'Hải Dương', lat: 20.9373, lng: 106.3146 },
  'hai phong': { label: 'Hải Phòng', lat: 20.8449, lng: 106.6881 },
  'hau giang': { label: 'Hậu Giang', lat: 9.7845, lng: 105.4701 },
  'khanh hoa': { label: 'Khánh Hòa', lat: 12.2388, lng: 109.1967 },
  'kien giang': { label: 'Kiên Giang', lat: 10.0125, lng: 105.0809 },
  'kon tum': { label: 'Kon Tum', lat: 14.3497, lng: 108.0005 },
  'long an': { label: 'Long An', lat: 10.5359, lng: 106.4137 },
  'lao cai': { label: 'Lào Cai', lat: 22.4809, lng: 103.9755 },
  'lam dong': { label: 'Lâm Đồng', lat: 11.9404, lng: 108.4583 },
  'nam dinh': { label: 'Nam Định', lat: 20.4388, lng: 106.1621 },
  'nghe an': { label: 'Nghệ An', lat: 18.6796, lng: 105.6813 },
  'ninh binh': { label: 'Ninh Bình', lat: 20.2506, lng: 105.9745 },
  'ninh thuan': { label: 'Ninh Thuận', lat: 11.5675, lng: 108.9882 },
  'phu tho': { label: 'Phú Thọ', lat: 21.3227, lng: 105.4019 },
  'phu yen': { label: 'Phú Yên', lat: 13.0955, lng: 109.3209 },
  'quang binh': { label: 'Quảng Bình', lat: 17.4676, lng: 106.6223 },
  'quang nam': { label: 'Quảng Nam', lat: 15.5736, lng: 108.4740 },
  'quang ngai': { label: 'Quảng Ngãi', lat: 15.1214, lng: 108.8044 },
  'quang ninh': { label: 'Quảng Ninh', lat: 20.9599, lng: 107.0425 },
  'quang tri': { label: 'Quảng Trị', lat: 16.8163, lng: 107.1003 },
  'son la': { label: 'Sơn La', lat: 21.3256, lng: 103.9188 },
  'ho chi minh': { label: 'TP. Hồ Chí Minh', lat: 10.7769, lng: 106.7009 },
  'thanh hoa': { label: 'Thanh Hóa', lat: 19.8067, lng: 105.7852 },
  'thai binh': { label: 'Thái Bình', lat: 20.4463, lng: 106.3366 },
  'thai nguyen': { label: 'Thái Nguyên', lat: 21.5928, lng: 105.8442 },
  'hue': { label: 'Thừa Thiên Huế', lat: 16.4637, lng: 107.5909 },
  'tien giang': { label: 'Tiền Giang', lat: 10.3600, lng: 106.3600 },
  'tra vinh': { label: 'Trà Vinh', lat: 9.9347, lng: 106.3453 },
  'tuyen quang': { label: 'Tuyên Quang', lat: 21.8233, lng: 105.2140 },
  'vinh long': { label: 'Vĩnh Long', lat: 10.2537, lng: 105.9722 },
  'vinh phuc': { label: 'Vĩnh Phúc', lat: 21.3089, lng: 105.6049 },
  'da nang': { label: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  'dak lak': { label: 'Đắk Lắk', lat: 12.6667, lng: 108.0378 },
  'dong nai': { label: 'Đồng Nai', lat: 10.9574, lng: 106.8427 },
  'dong thap': { label: 'Đồng Tháp', lat: 10.4560, lng: 105.6331 }
};

/**
 * Tọa độ thực tế xác minh cho 13 trường đa cơ sở + nhóm trường trọng điểm toàn quốc
 */
export const EXACT_CAMPUS_COORDINATES: Record<string, ExactCampusSeed[]> = {
  // === 13 TRƯỜNG ĐA CƠ SỞ / PHÂN HIỆU ===
  FPT: [
    {
      campusId: 'FPT_HA_NOI',
      campusName: 'Đại học FPT — Cơ sở Hòa Lạc (Hà Nội)',
      province: 'Hà Nội',
      address: 'Khu Giáo dục và Đào tạo, Khu Công nghệ cao Hòa Lạc, Km29 Đại lộ Thăng Long, Thạch Thất, Hà Nội',
      lat: 21.0133,
      lng: 105.5270,
      isPrimaryCampus: true
    },
    {
      campusId: 'FPT_HCM',
      campusName: 'Đại học FPT — Cơ sở TP.HCM',
      province: 'TP. Hồ Chí Minh',
      address: 'Lô E2a-7, Đường D1, Khu Công nghệ cao, P. Long Thạnh Mỹ, TP. Thủ Đức, TP. Hồ Chí Minh',
      lat: 10.8411,
      lng: 106.8099,
      isPrimaryCampus: false
    },
    {
      campusId: 'FPT_DA_NANG',
      campusName: 'Đại học FPT — Phân hiệu Đà Nẵng',
      province: 'Đà Nẵng',
      address: 'Khu đô thị công nghệ FPT Đà Nẵng, P. Hòa Hải, Q. Ngũ Hành Sơn, TP. Đà Nẵng',
      lat: 15.9689,
      lng: 108.2609,
      isPrimaryCampus: false
    },
    {
      campusId: 'FPT_CAN_THO',
      campusName: 'Đại học FPT — Phân hiệu Cần Thơ',
      province: 'Cần Thơ',
      address: 'Số 600 Nguyễn Văn Cừ nối dài, P. An Bình, Q. Ninh Kiều, TP. Cần Thơ',
      lat: 10.0124,
      lng: 105.7324,
      isPrimaryCampus: false
    },
    {
      campusId: 'FPT_QUY_NHON',
      campusName: 'Đại học FPT — Phân hiệu Quy Nhơn (Bình Định)',
      province: 'Bình Định',
      address: 'Khu đô thị mới An Phú Thịnh, P. Nhơn Bình & P. Đống Đa, TP. Quy Nhơn, Bình Định',
      lat: 13.8041,
      lng: 109.2192,
      isPrimaryCampus: false
    }
  ],
  RMU: [
    {
      campusId: 'RMU_HCM',
      campusName: 'Đại học RMIT Việt Nam — Cơ sở Nam Sài Gòn',
      province: 'TP. Hồ Chí Minh',
      address: '702 Đại lộ Nguyễn Văn Linh, P. Tân Hưng, Quận 7, TP. Hồ Chí Minh',
      lat: 10.7290,
      lng: 106.6958,
      isPrimaryCampus: true
    },
    {
      campusId: 'RMU_HA_NOI',
      campusName: 'Đại học RMIT Việt Nam — Cơ sở Hà Nội',
      province: 'Hà Nội',
      address: 'Tòa nhà Handi Resco, 521 Kim Mã, Q. Ba Đình, Hà Nội',
      lat: 21.0309,
      lng: 105.8141,
      isPrimaryCampus: false
    }
  ],
  KTS: [
    {
      campusId: 'KTS_HCM',
      campusName: 'ĐH Kiến trúc TP.HCM — Trụ sở chính',
      province: 'TP. Hồ Chí Minh',
      address: '196 Pasteur, P. Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh',
      lat: 10.7829,
      lng: 106.6950,
      isPrimaryCampus: true
    },
    {
      campusId: 'KTS_CAN_THO',
      campusName: 'ĐH Kiến trúc TP.HCM — Cơ sở Cần Thơ',
      province: 'Cần Thơ',
      address: 'Khu đô thị mới Hưng Phú, Q. Cái Răng, TP. Cần Thơ',
      lat: 10.0177,
      lng: 105.7812,
      isPrimaryCampus: false
    },
    {
      campusId: 'KTS_DA_LAT',
      campusName: 'ĐH Kiến trúc TP.HCM — Cơ sở Đà Lạt',
      province: 'Lâm Đồng',
      address: 'Số 20 Hùng Vương, P. 10, TP. Đà Lạt, tỉnh Lâm Đồng',
      lat: 11.9465,
      lng: 108.4589,
      isPrimaryCampus: false
    }
  ],
  NTH: [
    {
      campusId: 'NTH_HA_NOI',
      campusName: 'Trường ĐH Ngoại thương — Trụ sở Hà Nội',
      province: 'Hà Nội',
      address: '91 Phố Chùa Láng, Láng Thượng, Đống Đa, Hà Nội',
      lat: 21.0232,
      lng: 105.8054,
      isPrimaryCampus: true
    },
    {
      campusId: 'NTH_HCM',
      campusName: 'Trường ĐH Ngoại thương — Cơ sở II (TP.HCM)',
      province: 'TP. Hồ Chí Minh',
      address: '15 Đường D5, P. 25, Q. Bình Thạnh, TP. Hồ Chí Minh',
      lat: 10.8069,
      lng: 106.7131,
      isPrimaryCampus: false
    },
    {
      campusId: 'NTH_QUANG_NINH',
      campusName: 'Trường ĐH Ngoại thương — Cơ sở Quảng Ninh',
      province: 'Quảng Ninh',
      address: '260 Bạch Đằng, P. Nam Khê, TP. Uông Bí, Quảng Ninh',
      lat: 21.0358,
      lng: 106.7736,
      isPrimaryCampus: false
    }
  ],
  YHB: [
    {
      campusId: 'YHB_HA_NOI',
      campusName: 'Trường ĐH Y Hà Nội — Trụ sở chính',
      province: 'Hà Nội',
      address: 'Số 1 Tôn Thất Tùng, Trung Tự, Đống Đa, Hà Nội',
      lat: 21.0031,
      lng: 105.8304,
      isPrimaryCampus: true
    },
    {
      campusId: 'YHB_THANH_HOA',
      campusName: 'Trường ĐH Y Hà Nội — Phân hiệu Thanh Hóa',
      province: 'Thanh Hóa',
      address: 'Đường Quang Trung 3, P. Đông Vệ, TP. Thanh Hóa, Thanh Hóa',
      lat: 19.7963,
      lng: 105.7765,
      isPrimaryCampus: false
    }
  ],
  SPH: [
    {
      campusId: 'SPH_HA_NOI',
      campusName: 'Trường ĐH Sư phạm Hà Nội — Trụ sở chính',
      province: 'Hà Nội',
      address: '136 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội',
      lat: 21.0369,
      lng: 105.7834,
      isPrimaryCampus: true
    },
    {
      campusId: 'SPH_HA_NAM',
      campusName: 'Trường ĐH Sư phạm Hà Nội — Phân hiệu Hà Nam',
      province: 'Hà Nam',
      address: 'Khu Đại học Nam Cao, TP. Phủ Lý, Hà Nam',
      lat: 20.5698,
      lng: 105.9154,
      isPrimaryCampus: false
    }
  ],
  LPH: [
    {
      campusId: 'LPH_HA_NOI',
      campusName: 'Trường ĐH Luật Hà Nội — Trụ sở chính',
      province: 'Hà Nội',
      address: '87 Nguyễn Chí Thanh, Thành Công, Đống Đa, Hà Nội',
      lat: 21.0239,
      lng: 105.8093,
      isPrimaryCampus: true
    },
    {
      campusId: 'LPH_DAK_LAK',
      campusName: 'Trường ĐH Luật Hà Nội — Phân hiệu Đắk Lắk',
      province: 'Đắk Lắk',
      address: 'Tổ dân phố 8, P. Tân An, TP. Buôn Ma Thuột, Đắk Lắk',
      lat: 12.6952,
      lng: 108.0672,
      isPrimaryCampus: false
    }
  ],
  IUH: [
    {
      campusId: 'IUH_HCM',
      campusName: 'Trường ĐH Công nghiệp TP.HCM — Trụ sở chính',
      province: 'TP. Hồ Chí Minh',
      address: '12 Nguyễn Văn Bảo, P. 4, Q. Gò Vấp, TP. Hồ Chí Minh',
      lat: 10.8222,
      lng: 106.6874,
      isPrimaryCampus: true
    },
    {
      campusId: 'IUH_QUANG_NGAI',
      campusName: 'Trường ĐH Công nghiệp TP.HCM — Phân hiệu Quảng Ngãi',
      province: 'Quảng Ngãi',
      address: '938 Quang Trung, P. Chánh Lộ, TP. Quảng Ngãi, Quảng Ngãi',
      lat: 15.1180,
      lng: 108.8035,
      isPrimaryCampus: false
    }
  ],
  KMA: [
    {
      campusId: 'KMA_HA_NOI',
      campusName: 'Học viện Kỹ thuật Mật mã — Trụ sở Hà Nội',
      province: 'Hà Nội',
      address: '141 Chiến Thắng, Tân Triều, Thanh Trì, Hà Nội',
      lat: 20.9808,
      lng: 105.7962,
      isPrimaryCampus: true
    },
    {
      campusId: 'KMA_HCM',
      campusName: 'Học viện Kỹ thuật Mật mã — Phân hiệu TP.HCM',
      province: 'TP. Hồ Chí Minh',
      address: '17A Cộng Hòa, P. 4, Q. Tân Bình, TP. Hồ Chí Minh',
      lat: 10.8007,
      lng: 106.6528,
      isPrimaryCampus: false
    }
  ],
  DKK: [
    {
      campusId: 'DKK_NAM_DINH',
      campusName: 'ĐH Kinh tế Kỹ thuật Công nghiệp — Cơ sở Nam Định',
      province: 'Nam Định',
      address: '353 Trần Hưng Đạo, TP. Nam Định, tỉnh Nam Định',
      lat: 20.4227,
      lng: 106.1678,
      isPrimaryCampus: false
    },
    {
      campusId: 'DKK_HA_NOI',
      campusName: 'ĐH Kinh tế Kỹ thuật Công nghiệp — Cơ sở Hà Nội',
      province: 'Hà Nội',
      address: '456 Minh Khai, Vĩnh Tuy, Hai Bà Trưng, Hà Nội',
      lat: 20.9961,
      lng: 105.8620,
      isPrimaryCampus: true
    }
  ],
  LCH: [
    {
      campusId: 'LCH_HA_NOI',
      campusName: 'Học viện Chính sách & Phát triển / Cơ sở Hà Nội',
      province: 'Hà Nội',
      address: 'Khu đô thị Nam An Khánh, Hoài Đức, Hà Nội',
      lat: 21.0038,
      lng: 105.7165,
      isPrimaryCampus: true
    },
    {
      campusId: 'LCH_BAC_NINH',
      campusName: 'Cơ sở đào tạo Bắc Ninh',
      province: 'Bắc Ninh',
      address: 'P. Kinh Bắc, TP. Bắc Ninh, Bắc Ninh',
      lat: 21.1861,
      lng: 106.0763,
      isPrimaryCampus: false
    }
  ],
  DCA: [
    {
      campusId: 'DCA_HUNG_YEN',
      campusName: 'ĐH Tài chính - Quản trị Kinh doanh — Trụ sở Hưng Yên',
      province: 'Hưng Yên',
      address: 'Trưng Trắc, Văn Lâm, Hưng Yên',
      lat: 20.9781,
      lng: 106.0172,
      isPrimaryCampus: true
    },
    {
      campusId: 'DCA_HA_NOI',
      campusName: 'ĐH Tài chính - Quản trị Kinh doanh — Cơ sở Hà Nội',
      province: 'Hà Nội',
      address: 'Khu vực Long Biên / Gia Lâm, Hà Nội',
      lat: 21.0285,
      lng: 105.8842,
      isPrimaryCampus: false
    }
  ],
  DDA: [
    {
      campusId: 'DDA_BAC_NINH',
      campusName: 'ĐH Công nghệ Đông Á — Trụ sở Bắc Ninh',
      province: 'Bắc Ninh',
      address: 'Đường Lý Thái Tổ, P. Võ Cường, TP. Bắc Ninh',
      lat: 21.1680,
      lng: 106.0595,
      isPrimaryCampus: true
    },
    {
      campusId: 'DDA_HA_NOI',
      campusName: 'ĐH Công nghệ Đông Á — Cơ sở Hà Nội',
      province: 'Hà Nội',
      address: 'Tòa nhà Polyco, Đường Trịnh Văn Bô, Nam Từ Liêm, Hà Nội',
      lat: 21.0398,
      lng: 105.7470,
      isPrimaryCampus: false
    }
  ],

  // === NHÓM TRƯỜNG TRỌNG ĐIỂM QUỐC GIA ===
  BKA: [{ campusId: 'BKA_MAIN', campusName: 'Đại học Bách khoa Hà Nội', province: 'Hà Nội', address: 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội', lat: 21.0073, lng: 105.8431, isPrimaryCampus: true }],
  KHA: [{ campusId: 'KHA_MAIN', campusName: 'Đại học Kinh tế Quốc dân', province: 'Hà Nội', address: '207 Giải Phóng, Hai Bà Trưng, Hà Nội', lat: 21.0001, lng: 105.8425, isPrimaryCampus: true }],
  QHI: [{ campusId: 'QHI_MAIN', campusName: 'ĐH Công nghệ — ĐHQGHN (UET)', province: 'Hà Nội', address: '144 Xuân Thủy, Cầu Giấy, Hà Nội', lat: 21.0381, lng: 105.7827, isPrimaryCampus: true }],
  QHT: [{ campusId: 'QHT_MAIN', campusName: 'ĐH Khoa học Tự nhiên — ĐHQGHN (HUS)', province: 'Hà Nội', address: '334 Nguyễn Trãi, Thanh Xuân, Hà Nội', lat: 20.9963, lng: 105.8080, isPrimaryCampus: true }],
  QHX: [{ campusId: 'QHX_MAIN', campusName: 'ĐH KHXH&NV — ĐHQGHN (USSH)', province: 'Hà Nội', address: '336 Nguyễn Trãi, Thanh Xuân, Hà Nội', lat: 20.9958, lng: 105.8065, isPrimaryCampus: true }],
  QHF: [{ campusId: 'QHF_MAIN', campusName: 'ĐH Ngoại ngữ — ĐHQGHN (ULIS)', province: 'Hà Nội', address: 'Số 2 Phạm Văn Đồng, Cầu Giấy, Hà Nội', lat: 21.0397, lng: 105.7812, isPrimaryCampus: true }],
  QHL: [{ campusId: 'QHL_MAIN', campusName: 'Trường ĐH Luật — ĐHQGHN', province: 'Hà Nội', address: '144 Xuân Thủy, Cầu Giấy, Hà Nội', lat: 21.0372, lng: 105.7819, isPrimaryCampus: true }],
  QHE: [{ campusId: 'QHE_MAIN', campusName: 'Trường ĐH Kinh tế — ĐHQGHN (UEB)', province: 'Hà Nội', address: '144 Xuân Thủy, Cầu Giấy, Hà Nội', lat: 21.0376, lng: 105.7845, isPrimaryCampus: true }],
  BVH: [{ campusId: 'BVH_MAIN', campusName: 'Học viện Công nghệ Bưu chính Viễn thông', province: 'Hà Nội', address: 'Km10 Nguyễn Trãi, Hà Đông, Hà Nội', lat: 20.9806, lng: 105.7874, isPrimaryCampus: true }],
  HTC: [{ campusId: 'HTC_MAIN', campusName: 'Học viện Tài chính', province: 'Hà Nội', address: '58 Lê Văn Hiến, Bắc Từ Liêm, Hà Nội', lat: 21.0764, lng: 105.7747, isPrimaryCampus: true }],
  NHH: [{ campusId: 'NHH_MAIN', campusName: 'Học viện Ngân hàng', province: 'Hà Nội', address: '12 Chùa Bộc, Đống Đa, Hà Nội', lat: 21.0087, lng: 105.8286, isPrimaryCampus: true }],
  TMU: [{ campusId: 'TMU_MAIN', campusName: 'Trường ĐH Thương mại', province: 'Hà Nội', address: '79 Hồ Tùng Mậu, Cầu Giấy, Hà Nội', lat: 21.0365, lng: 105.7746, isPrimaryCampus: true }],
  HQT: [{ campusId: 'HQT_MAIN', campusName: 'Học viện Ngoại giao', province: 'Hà Nội', address: '69 Chùa Láng, Đống Đa, Hà Nội', lat: 21.0226, lng: 105.8045, isPrimaryCampus: true }],
  HBT: [{ campusId: 'HBT_MAIN', campusName: 'Học viện Báo chí và Tuyên truyền', province: 'Hà Nội', address: '36 Xuân Thủy, Cầu Giấy, Hà Nội', lat: 21.0362, lng: 105.7897, isPrimaryCampus: true }],
  GHA: [{ campusId: 'GHA_MAIN', campusName: 'Trường ĐH Giao thông Vận tải (Hà Nội)', province: 'Hà Nội', address: 'Số 3 Cầu Giấy, Đống Đa, Hà Nội', lat: 21.0281, lng: 105.8034, isPrimaryCampus: true }],
  KTA: [{ campusId: 'KTA_MAIN', campusName: 'Trường ĐH Kiến trúc Hà Nội', province: 'Hà Nội', address: 'Km10 Nguyễn Trãi, Hà Đông, Hà Nội', lat: 20.9803, lng: 105.7894, isPrimaryCampus: true }],
  DCN: [{ campusId: 'DCN_MAIN', campusName: 'Trường ĐH Công nghiệp Hà Nội', province: 'Hà Nội', address: '298 Cầu Diễn, Bắc Từ Liêm, Hà Nội', lat: 21.0537, lng: 105.7351, isPrimaryCampus: true }],
  PKA: [{ campusId: 'PKA_MAIN', campusName: 'Trường ĐH Phenikaa', province: 'Hà Nội', address: 'Yên Nghĩa, Hà Đông, Hà Nội', lat: 20.9626, lng: 105.7486, isPrimaryCampus: true }],
  DTL: [{ campusId: 'DTL_MAIN', campusName: 'Trường ĐH Thăng Long', province: 'Hà Nội', address: 'Nghiêm Xuân Yêm, Hoàng Mai, Hà Nội', lat: 20.9756, lng: 105.8154, isPrimaryCampus: true }],
  VIN: [{ campusId: 'VIN_MAIN', campusName: 'Trường ĐH VinUni', province: 'Hà Nội', address: 'KĐT Vinhomes Ocean Park, Gia Lâm, Hà Nội', lat: 20.9885, lng: 105.9457, isPrimaryCampus: true }],
  BUV: [{ campusId: 'BUV_MAIN', campusName: 'Trường ĐH Anh Quốc Việt Nam (BUV)', province: 'Hưng Yên', address: 'KĐT Ecopark, Văn Giang, Hưng Yên', lat: 20.9602, lng: 105.9325, isPrimaryCampus: true }],

  // TP.HCM & Phía Nam
  QSB: [{ campusId: 'QSB_MAIN', campusName: 'Trường ĐH Bách khoa — ĐHQG-HCM', province: 'TP. Hồ Chí Minh', address: '268 Lý Thường Kiệt, P. 14, Quận 10, TP. Hồ Chí Minh', lat: 10.7721, lng: 106.6579, isPrimaryCampus: true }],
  QSC: [{ campusId: 'QSC_MAIN', campusName: 'Trường ĐH Công nghệ Thông tin — ĐHQG-HCM (UIT)', province: 'TP. Hồ Chí Minh', address: 'Khu phố 6, P. Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh', lat: 10.8700, lng: 106.8031, isPrimaryCampus: true }],
  QST: [{ campusId: 'QST_MAIN', campusName: 'Trường ĐH Khoa học Tự nhiên — ĐHQG-HCM', province: 'TP. Hồ Chí Minh', address: '227 Nguyễn Văn Cừ, P. 4, Quận 5, TP. Hồ Chí Minh', lat: 10.7629, lng: 106.6822, isPrimaryCampus: true }],
  QSX: [{ campusId: 'QSX_MAIN', campusName: 'Trường ĐH KHXH&NV — ĐHQG-HCM', province: 'TP. Hồ Chí Minh', address: '10-12 Đinh Tiên Hoàng, Quận 1, TP. Hồ Chí Minh', lat: 10.7859, lng: 106.7024, isPrimaryCampus: true }],
  QSK: [{ campusId: 'QSK_MAIN', campusName: 'Trường ĐH Kinh tế - Luật — ĐHQG-HCM (UEL)', province: 'TP. Hồ Chí Minh', address: '669 Quốc lộ 1A, P. Linh Xuân, TP. Thủ Đức, TP. Hồ Chí Minh', lat: 10.8705, lng: 106.7782, isPrimaryCampus: true }],
  QSQ: [{ campusId: 'QSQ_MAIN', campusName: 'Trường ĐH Quốc tế — ĐHQG-HCM (IU)', province: 'TP. Hồ Chí Minh', address: 'Khu phố 6, P. Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh', lat: 10.8778, lng: 106.8016, isPrimaryCampus: true }],
  KSA: [{ campusId: 'KSA_MAIN', campusName: 'Đại học Kinh tế TP.HCM (UEH)', province: 'TP. Hồ Chí Minh', address: '59C Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh', lat: 10.7824, lng: 106.6939, isPrimaryCampus: true }],
  SPK: [{ campusId: 'SPK_MAIN', campusName: 'Trường ĐH Sư phạm Kỹ thuật TP.HCM', province: 'TP. Hồ Chí Minh', address: '01 Võ Văn Ngân, TP. Thủ Đức, TP. Hồ Chí Minh', lat: 10.8507, lng: 106.7719, isPrimaryCampus: true }],
  SPS: [{ campusId: 'SPS_MAIN', campusName: 'Trường ĐH Sư phạm TP.HCM', province: 'TP. Hồ Chí Minh', address: '280 An Dương Vương, Quận 5, TP. Hồ Chí Minh', lat: 10.7611, lng: 106.6820, isPrimaryCampus: true }],
  YDS: [{ campusId: 'YDS_MAIN', campusName: 'Đại học Y Dược TP.HCM', province: 'TP. Hồ Chí Minh', address: '217 Hồng Bàng, P. 11, Quận 5, TP. Hồ Chí Minh', lat: 10.7549, lng: 106.6632, isPrimaryCampus: true }],
  LPS: [{ campusId: 'LPS_MAIN', campusName: 'Trường ĐH Luật TP.HCM', province: 'TP. Hồ Chí Minh', address: '02 Nguyễn Tất Thành, Quận 4, TP. Hồ Chí Minh', lat: 10.7676, lng: 106.7066, isPrimaryCampus: true }],
  NHS: [{ campusId: 'NHS_MAIN', campusName: 'Trường ĐH Ngân hàng TP.HCM (HUB)', province: 'TP. Hồ Chí Minh', address: '36 Tôn Thất Đạm, Quận 1, TP. Hồ Chí Minh', lat: 10.7702, lng: 106.7037, isPrimaryCampus: true }],
  GTS: [{ campusId: 'GTS_MAIN', campusName: 'Trường ĐH Giao thông Vận tải TP.HCM (UTH)', province: 'TP. Hồ Chí Minh', address: '02 Võ Oanh, P. 25, Q. Bình Thạnh, TP. Hồ Chí Minh', lat: 10.8048, lng: 106.7166, isPrimaryCampus: true }],
  UEF: [{ campusId: 'UEF_MAIN', campusName: 'Trường ĐH Kinh tế - Tài chính TP.HCM (UEF)', province: 'TP. Hồ Chí Minh', address: '141 Điện Biên Phủ, P. 15, Q. Bình Thạnh, TP. Hồ Chí Minh', lat: 10.7985, lng: 106.7042, isPrimaryCampus: true }],
  NTT: [{ campusId: 'NTT_MAIN', campusName: 'Trường ĐH Nguyễn Tất Thành', province: 'TP. Hồ Chí Minh', address: '300A Nguyễn Tất Thành, Quận 4, TP. Hồ Chí Minh', lat: 10.7611, lng: 106.7103, isPrimaryCampus: true }],

  // Cần Thơ, Đà Nẵng, Huế, Hải Phòng & Vùng
  TCT: [{ campusId: 'TCT_MAIN', campusName: 'Đại học Cần Thơ', province: 'Cần Thơ', address: 'Khu II, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, TP. Cần Thơ', lat: 10.0299, lng: 105.7706, isPrimaryCampus: true }],
  YCT: [{ campusId: 'YCT_MAIN', campusName: 'Trường ĐH Y Dược Cần Thơ', province: 'Cần Thơ', address: '179 Nguyễn Văn Cừ, P. An Khánh, Q. Ninh Kiều, TP. Cần Thơ', lat: 10.0338, lng: 105.7555, isPrimaryCampus: true }],
  QSA: [{ campusId: 'QSA_MAIN', campusName: 'Trường ĐH An Giang — ĐHQG-HCM', province: 'An Giang', address: '18 Ung Văn Khiêm, P. Đông Xuyên, TP. Long Xuyên, An Giang', lat: 10.3712, lng: 105.4328, isPrimaryCampus: true }],
  DDK: [{ campusId: 'DDK_MAIN', campusName: 'Trường ĐH Bách khoa — ĐH Đà Nẵng', province: 'Đà Nẵng', address: '54 Nguyễn Lương Bằng, Liên Chiểu, Đà Nẵng', lat: 16.0738, lng: 108.1499, isPrimaryCampus: true }],
  DDQ: [{ campusId: 'DDQ_MAIN', campusName: 'Trường ĐH Kinh tế — ĐH Đà Nẵng', province: 'Đà Nẵng', address: '71 Ngũ Hành Sơn, Ngũ Hành Sơn, Đà Nẵng', lat: 16.0468, lng: 108.2392, isPrimaryCampus: true }],
  DDS: [{ campusId: 'DDS_MAIN', campusName: 'Trường ĐH Sư phạm — ĐH Đà Nẵng', province: 'Đà Nẵng', address: '459 Tôn Đức Thắng, Liên Chiểu, Đà Nẵng', lat: 16.0617, lng: 108.1592, isPrimaryCampus: true }],
  DTU: [{ campusId: 'DTU_MAIN', campusName: 'Đại học Duy Tân', province: 'Đà Nẵng', address: '254 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', lat: 16.0602, lng: 108.2096, isPrimaryCampus: true }],
  DHS: [{ campusId: 'DHS_MAIN', campusName: 'Trường ĐH Sư phạm — ĐH Huế', province: 'Thừa Thiên Huế', address: '34 Lê Lợi, Phú Hội, TP. Huế', lat: 16.4673, lng: 107.5892, isPrimaryCampus: true }],
  DHY: [{ campusId: 'DHY_MAIN', campusName: 'Trường ĐH Y - Dược — ĐH Huế', province: 'Thừa Thiên Huế', address: '06 Ngô Quyền, Vĩnh Ninh, TP. Huế', lat: 16.4586, lng: 107.5877, isPrimaryCampus: true }],
  HHP: [{ campusId: 'HHP_MAIN', campusName: 'Trường ĐH Hàng hải Việt Nam', province: 'Hải Phòng', address: '484 Lạch Tray, Lê Chân, Hải Phòng', lat: 20.8364, lng: 106.6945, isPrimaryCampus: true }],
  YHP: [{ campusId: 'YHP_MAIN', campusName: 'Trường ĐH Y Dược Hải Phòng', province: 'Hải Phòng', address: '72A Nguyễn Bỉnh Khiêm, Ngô Quyền, Hải Phòng', lat: 20.8482, lng: 106.7061, isPrimaryCampus: true }],

  // Công an & Quân đội (CAND & BQP)
  ANH: [{ campusId: 'ANH_MAIN', campusName: 'Học viện An ninh Nhân dân', province: 'Hà Nội', address: '125 Trần Phú, Văn Quán, Hà Đông, Hà Nội', lat: 20.9794, lng: 105.7885, isPrimaryCampus: true }],
  CSH: [{ campusId: 'CSH_MAIN', campusName: 'Học viện Cảnh sát Nhân dân', province: 'Hà Nội', address: 'P. Cổ Nhuế 2, Bắc Từ Liêm, Hà Nội', lat: 21.0706, lng: 105.7689, isPrimaryCampus: true }],
  HCA: [{ campusId: 'HCA_MAIN', campusName: 'Học viện Chính trị Công an Nhân dân', province: 'Hà Nội', address: 'Tiên Dược, Sóc Sơn, Hà Nội', lat: 21.2481, lng: 105.8470, isPrimaryCampus: true }],
  PCH: [{ campusId: 'PCH_MAIN', campusName: 'Trường ĐH Phòng cháy Chữa cháy (Hà Nội)', province: 'Hà Nội', address: '243 Khuất Duy Tiến, Thanh Xuân, Hà Nội', lat: 20.9969, lng: 105.7982, isPrimaryCampus: true }],
  HCB: [{ campusId: 'HCB_MAIN', campusName: 'Trường ĐH Kỹ thuật - Hậu cần CAND', province: 'Bắc Ninh', address: 'Thị trấn Hồ, TX. Thuận Thành, Bắc Ninh', lat: 21.0518, lng: 106.0853, isPrimaryCampus: true }],
  ANS: [{ campusId: 'ANS_MAIN', campusName: 'Trường ĐH An ninh Nhân dân (Phía Nam)', province: 'TP. Hồ Chí Minh', address: 'Km18 Xa lộ Hà Nội, P. Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh', lat: 10.8655, lng: 106.7924, isPrimaryCampus: true }],
  CSS: [{ campusId: 'CSS_MAIN', campusName: 'Trường ĐH Cảnh sát Nhân dân (Phía Nam)', province: 'TP. Hồ Chí Minh', address: '36 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP. Hồ Chí Minh', lat: 10.7336, lng: 106.7019, isPrimaryCampus: true }],
  PCS: [{ campusId: 'PCS_MAIN', campusName: 'Trường ĐH PCCC — Cơ sở phía Nam (Đồng Nai)', province: 'Đồng Nai', address: 'Xã An Phước, Long Thành, Đồng Nai', lat: 10.8065, lng: 106.9422, isPrimaryCampus: true }],
  KQH: [{ campusId: 'KQH_MAIN', campusName: 'Học viện Kỹ thuật Quân sự', province: 'Hà Nội', address: '236 Hoàng Quốc Việt, Bắc Từ Liêm, Hà Nội', lat: 21.0468, lng: 105.7862, isPrimaryCampus: true }],
  YQH: [{ campusId: 'YQH_MAIN', campusName: 'Học viện Quân y', province: 'Hà Nội', address: '160 Phùng Hưng, Phúc La, Hà Đông, Hà Nội', lat: 20.9675, lng: 105.7867, isPrimaryCampus: true }],
  SKD: [{ campusId: 'SKD_MAIN', campusName: 'Trường ĐH Sân khấu - Điện ảnh Hà Nội', province: 'Hà Nội', address: 'Khu Văn hóa Nghệ thuật, Mai Dịch, Cầu Giấy, Hà Nội', lat: 21.0389, lng: 105.7712, isPrimaryCampus: true }],
  DSD: [{ campusId: 'DSD_MAIN', campusName: 'Trường ĐH Sân khấu - Điện ảnh TP.HCM', province: 'TP. Hồ Chí Minh', address: '125 Cống Quỳnh, Quận 1, TP. Hồ Chí Minh', lat: 10.7681, lng: 106.6889, isPrimaryCampus: true }],
  NVS: [{ campusId: 'NVS_MAIN', campusName: 'Nhạc viện TP.HCM', province: 'TP. Hồ Chí Minh', address: '112 Nguyễn Du, Bến Thành, Quận 1, TP. Hồ Chí Minh', lat: 10.7747, lng: 106.6952, isPrimaryCampus: true }],
  NVH: [{ campusId: 'NVH_MAIN', campusName: 'Học viện Âm nhạc Quốc gia Việt Nam', province: 'Hà Nội', address: '77 Hào Nam, Đống Đa, Hà Nội', lat: 21.0252, lng: 105.8257, isPrimaryCampus: true }]
};

function resolveCategory(inst: (typeof AUDITED_INSTITUTIONS_300)[number], isPrimaryCampus: boolean): CampusCategory {
  if (!isPrimaryCampus || inst.institution_status === 'BRANCH_CAMPUS') return 'BRANCH';
  if (inst.primary_sector === 'CONG_AN_QUAN_DOI') return 'MILITARY_POLICE';
  if (inst.institution_status === 'PRIVATE') return 'PRIVATE';
  return 'PUBLIC';
}

function resolveCentroid(provinceName: string): { label: string; lat: number; lng: number } {
  const key = normalizeProvinceKey(provinceName);
  if (key && PROVINCE_CENTROIDS_51[key]) {
    return PROVINCE_CENTROIDS_51[key];
  }
  return PROVINCE_CENTROIDS_51['ha noi'];
}

function applyGoldenAngleJitter(lat: number, lng: number, slotIndex: number): { lat: number; lng: number } {
  const angle = slotIndex * 2.399963229728653; // Golden angle in radians
  const radius = Math.min(0.042, 0.0065 + 0.0042 * Math.sqrt(slotIndex + 1));
  const nextLat = Math.max(8.4, Math.min(23.3, lat + radius * Math.sin(angle)));
  const nextLng = Math.max(102.3, Math.min(117.4, lng + radius * Math.cos(angle) * 1.08));
  return {
    lat: Number(nextLat.toFixed(5)),
    lng: Number(nextLng.toFixed(5))
  };
}

let cachedAllCampuses: CampusCoordinateEntry[] | null = null;
let cachedActiveCampuses: CampusCoordinateEntry[] | null = null;

/**
 * Xây dựng đầy đủ danh sách tọa độ cho cả 300 cơ sở giáo dục đại học + phân hiệu.
 */
export function getAllInstitutionCampuses(): CampusCoordinateEntry[] {
  if (cachedAllCampuses) return cachedAllCampuses;

  const result: CampusCoordinateEntry[] = [];
  const fallbackCounterByProvince = new Map<string, number>();

  for (const inst of AUDITED_INSTITUTIONS_300) {
    const code = inst.institution_code;
    const exactList = EXACT_CAMPUS_COORDINATES[code];
    const coveredProvinceKeys = new Set<string>();

    if (exactList && exactList.length > 0) {
      for (const seed of exactList) {
        const pKey = normalizeProvinceKey(seed.province);
        if (pKey) coveredProvinceKeys.add(pKey);
        const region = getRegionFromProvinceCity(seed.province);
        result.push({
          campusId: seed.campusId,
          institutionCode: code,
          institutionName: inst.official_name,
          institutionStatus: inst.institution_status,
          campusName: seed.campusName,
          province: seed.province,
          region: region === 'UNKNOWN' ? 'BAC' : region,
          address: seed.address,
          lat: seed.lat,
          lng: seed.lng,
          isPrimaryCampus: seed.isPrimaryCampus,
          category: resolveCategory(inst, seed.isPrimaryCampus),
          precision: 'exact',
          primarySector: inst.primary_sector,
          officialUrl: inst.official_scheme_or_cutoff_url
        });
      }
    }

    // Bảo đảm trụ sở chính luôn có tọa độ
    const primaryProv = inst.verified_province_city || 'Hà Nội';
    const primaryProvKey = normalizeProvinceKey(primaryProv);
    if (!exactList || exactList.length === 0) {
      const centroid = resolveCentroid(primaryProv);
      const slot = fallbackCounterByProvince.get(primaryProvKey || 'ha noi') ?? 0;
      fallbackCounterByProvince.set(primaryProvKey || 'ha noi', slot + 1);
      const jittered = applyGoldenAngleJitter(centroid.lat, centroid.lng, slot);
      const region = getRegionFromProvinceCity(centroid.label);
      coveredProvinceKeys.add(primaryProvKey);
      result.push({
        campusId: `${code}_MAIN`,
        institutionCode: code,
        institutionName: inst.official_name,
        institutionStatus: inst.institution_status,
        campusName: inst.official_name,
        province: centroid.label,
        region: region === 'UNKNOWN' ? 'BAC' : region,
        address: inst.detailed_address_and_history || centroid.label,
        lat: jittered.lat,
        lng: jittered.lng,
        isPrimaryCampus: true,
        category: resolveCategory(inst, true),
        precision: 'district_fallback',
        primarySector: inst.primary_sector,
        officialUrl: inst.official_scheme_or_cutoff_url
      });
    }

    // Bảo đảm các extraProvinces chưa nằm trong EXACT_CAMPUS_COORDINATES cũng có tọa độ
    if (Array.isArray(inst.extraProvinces)) {
      for (const extraProv of inst.extraProvinces) {
        const eKey = normalizeProvinceKey(extraProv);
        if (!eKey || coveredProvinceKeys.has(eKey)) continue;
        coveredProvinceKeys.add(eKey);
        const centroid = resolveCentroid(extraProv);
        const slot = fallbackCounterByProvince.get(eKey) ?? 0;
        fallbackCounterByProvince.set(eKey, slot + 1);
        const jittered = applyGoldenAngleJitter(centroid.lat, centroid.lng, slot);
        const region = getRegionFromProvinceCity(centroid.label);
        result.push({
          campusId: `${code}_BRANCH_${eKey.replace(/\s+/g, '_').toUpperCase()}`,
          institutionCode: code,
          institutionName: inst.official_name,
          institutionStatus: inst.institution_status,
          campusName: `${inst.official_name} — Cơ sở ${centroid.label}`,
          province: centroid.label,
          region: region === 'UNKNOWN' ? 'BAC' : region,
          address: `Cơ sở đào tạo tại ${centroid.label}`,
          lat: jittered.lat,
          lng: jittered.lng,
          isPrimaryCampus: false,
          category: 'BRANCH',
          precision: 'district_fallback',
          primarySector: inst.primary_sector,
          officialUrl: inst.official_scheme_or_cutoff_url
        });
      }
    }
  }

  cachedAllCampuses = result;
  return result;
}

/**
 * Các mã bản ghi phân hiệu phụ đã được gộp tọa độ trực tiếp dưới trường mẹ (NTH_HCM, YHB_THANH_HOA)
 * để tránh hiển thị 2 pin trùng nhau trên cùng 1 địa điểm.
 */
const DEDUPED_DUPLICATE_BRANCH_CODES = new Set(['NTS', 'YHT']);

/**
 * Danh sách cơ sở đang hoạt động chính thức dùng để hiển thị mặc định trên bản đồ
 * (ẩn các bản ghi đã sáp nhập lịch sử hoặc trùng mã cơ sở phụ).
 */
export function getActiveMapCampuses(): CampusCoordinateEntry[] {
  if (cachedActiveCampuses) return cachedActiveCampuses;
  cachedActiveCampuses = getAllInstitutionCampuses().filter(
    (c) =>
      c.institutionStatus !== 'MERGED_HISTORICAL' &&
      c.institutionStatus !== 'DUPLICATE_BRANCH_ROW' &&
      !DEDUPED_DUPLICATE_BRANCH_CODES.has(c.institutionCode)
  );
  return cachedActiveCampuses;
}
