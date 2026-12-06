/**
 * Unified Verified School Tuition & City Living Cost Resolver
 * Used across University Directory Cards, School Detail Tab 5, and Comparison Table.
 */

import officialInstitutionTuitionFactsData from '../data/officialInstitutionTuitionFacts.json';

export interface SchoolTuitionProfile {
  shortRange: string;
  standardDesc: string;
  clcDesc: string;
  livingCostDesc: string;
  isSpecial: boolean;
  isPrivateOrIntl: boolean;
  color: string;
}

const OFFICIAL_TUITION_RANGE_BY_CODE = (() => {
  const map = new Map<string, { minMln: number; maxMln: number; count: number }>();
  const facts = ((officialInstitutionTuitionFactsData as any)?.facts || []) as Array<{
    institutionCode?: string;
    annualVnd?: number;
  }>;
  for (const row of facts) {
    const raw = String(row.institutionCode || '').toUpperCase();
    const match = raw.match(/\(([A-Z0-9]{2,5})\)/);
    const code = (match ? match[1] : raw).trim();
    const vnd = Number(row.annualVnd);
    if (!code || !Number.isFinite(vnd) || vnd <= 0) continue;
    const mln = Number((vnd / 1_000_000).toFixed(2));
    const prev = map.get(code);
    if (!prev) {
      map.set(code, { minMln: mln, maxMln: mln, count: 1 });
    } else {
      prev.minMln = Math.min(prev.minMln, mln);
      prev.maxMln = Math.max(prev.maxMln, mln);
      prev.count += 1;
    }
  }
  return map;
})();

const fmtMln = (n: number): string => n.toFixed(2).replace('.', ',');

const PRIVATE_OR_INTL_CODES = new Set([
  'BUV', 'RMU', 'VIN', 'FPT', 'UEF', 'HSU', 'HIU',
  'DVL', 'DKC', 'NTT', 'PKA', 'DNC', 'DDT',
  'DPX', 'DBH', 'DVB', 'DVP', 'DCQ', 'UMT', 'DHV', 'NTU',
  'DTL', 'DPD', 'CMC', 'DNT', 'VTT', 'FBU', 'DPC', 'THU',
  'DCA', 'BMU', 'DLA', 'DHH', 'LCDF', 'CIV', 'DCV', 'DTD',
  'DDN', 'GDU', 'SIU', 'EIU', 'TTU', 'DDU', 'DYD', 'DCL',
  'ETU', 'DAD', 'DDB', 'TDD', 'DBD', 'DQK', 'UKB', 'DLH',
  'BVU', 'DVH', 'DQT', 'DPT', 'TBD', 'DSG', 'VGU', 'MIT',
  'HPU', 'DVX', 'DDA',
]);

const SCHOOL_SPECIFIC_TUITION: Record<string, { shortRange: string; standardDesc: string; clcDesc: string }> = {
  BUV: {
    shortRange: '280 – 480+ triệu/năm',
    standardDesc: '280 – 380 triệu đồng / năm học (Chương trình cử nhân Vương quốc Anh - British University Vietnam tại KĐT Ecopark).',
    clcDesc: '380 – 480+ triệu đồng / năm học (Các chương trình cấp bằng kép / danh dự trực tiếp từ ĐH London, Staffordshire, Stirling).',
  },
  RMU: {
    shortRange: '330 – 450 triệu/năm',
    standardDesc: '330 – 380 triệu đồng / năm học (Chương trình chuẩn Đại học RMIT Việt Nam, tính theo số tín chỉ/môn học).',
    clcDesc: '380 – 450+ triệu đồng / năm học (Nhóm ngành Kỹ thuật, Thiết kế, Truyền thông & Chuyển tiếp Melbourne).',
  },
  VIN: {
    shortRange: '350 – 815 triệu/năm',
    standardDesc: 'Khoảng 815 triệu đồng / năm học (hệ đại học công bố trước học bổng tại VinUni; thực đóng sau học bổng thường ~250–450 triệu/năm).',
    clcDesc: 'Các suất học bổng Tài năng / Hỗ trợ tài chính hỗ trợ từ 35% đến 100% học phí.',
  },
  FPT: {
    shortRange: '55 – 94,8 triệu/năm',
    standardDesc: 'Khoảng 94,8 triệu/năm tại Hà Nội & TP.HCM (31,6 tr/kỳ); phân hiệu Cần Thơ & Đà Nẵng giảm 30% còn ~46,4–75,2 triệu/năm (15,48–25,06 tr/kỳ).',
    clcDesc: 'Các học kỳ chuyên ngành năm cuối hoặc học kỳ thực tập doanh nghiệp quốc tế theo biểu phí từng phân hiệu ĐH FPT.',
  },
  KHA: {
    shortRange: '20 – 28 triệu/năm (CLC / Tiên tiến 41 – 68 tr)',
    standardDesc: '20 – 28 triệu đồng / năm học (Chương trình chuẩn ĐH Kinh tế Quốc dân theo NĐ 238/2025/NĐ-CP).',
    clcDesc: '41 – 68 triệu đồng / năm học (Chương trình Tiên tiến, POHE, Chất lượng cao & Phân tích kinh doanh).',
  },
  NTH: {
    shortRange: '25 – 28 triệu/năm (CLC 45 – 88 tr)',
    standardDesc: '25 – 28 triệu đồng / năm học (Chương trình tiêu chuẩn ĐH Ngoại thương).',
    clcDesc: '45 – 70 triệu đồng / năm (Chất lượng cao); 77 – 88 triệu/năm (Chương trình Tiên tiến).',
  },
  BKA: {
    shortRange: '28 – 40 triệu/năm (ELITECH / Tiếng Anh 35 – 68 tr)',
    standardDesc: '28 – 40 triệu đồng / năm học (Chương trình chuẩn ĐHBK Hà Nội năm học 2026–2027).',
    clcDesc: '35 – 68 triệu đồng / năm học (Chương trình ELITECH, PFIEV, Việt-Nhật & Tài năng ~17–21 tr/kỳ).',
  },
  QSB: {
    shortRange: '28 – 34 triệu/năm (Tiên tiến / Tiếng Anh 80 – 88 tr)',
    standardDesc: '28 – 34 triệu đồng / năm học (Hệ đại trà ĐHBK - ĐHQG TP.HCM, đơn vị thành viên ĐHQG-HCM).',
    clcDesc: '80 – 88 triệu đồng / năm học (Chương trình Giảng dạy bằng tiếng Anh / Tiên tiến quốc tế).',
  },
  QSC: {
    shortRange: '33 – 40 triệu/năm (Tiên tiến 50 – 65 tr)',
    standardDesc: '33 – 40 triệu đồng / năm học (Chương trình chuẩn ĐH CNTT - ĐHQG TP.HCM).',
    clcDesc: '50 – 65 triệu đồng / năm học (Chương trình Tài năng, Tiên tiến & Liên kết).',
  },
  QHI: {
    shortRange: '34 – 40 triệu/năm',
    standardDesc: '34 – 40 triệu đồng / năm học (Nhóm ngành CNTT, AI, Vi mạch ĐH Công nghệ - ĐHQGHN).',
    clcDesc: '42 – 48 triệu đồng / năm học (Chương trình chất lượng cao theo thông tư tự chủ).',
  },
  KSA: {
    shortRange: '32 – 42 triệu/năm (ISB 55 – 72 tr)',
    standardDesc: '32 – 42 triệu đồng / năm học (~1,1 – 1,4 triệu/tín chỉ tại ĐH Kinh tế TP.HCM).',
    clcDesc: '52 – 72 triệu đồng / năm học (Chương trình tiếng Anh toàn phần / ISB).',
  },
  YHB: {
    shortRange: '19,1 – 80 triệu/năm',
    standardDesc: '19,1 triệu/năm (Công tác xã hội, Tâm lý học); 31–42 triệu/năm (Điều dưỡng, Kỹ thuật y học); 55,2–62,2 triệu/năm (Y khoa) và 80 triệu/năm (Răng - Hàm - Mặt).',
    clcDesc: 'Điều dưỡng chương trình tiên tiến & Phân hiệu Thanh Hóa áp dụng theo biểu mức công bố chính thức ĐH Y Hà Nội.',
  },
  YHT: {
    shortRange: '27 – 55,2 triệu/năm (Phân hiệu Thanh Hóa ĐH Y Hà Nội)',
    standardDesc: '27–42 triệu/năm (Điều dưỡng, Kỹ thuật xét nghiệm y học, Phục hồi chức năng); 55,2 triệu/năm (Y khoa tại Phân hiệu Thanh Hóa — ĐH Y Hà Nội).',
    clcDesc: 'Áp dụng biểu phí và quy chế đào tạo chung của Trường Đại học Y Hà Nội (YHB) tại cơ sở Thanh Hóa.',
  },
  YDS: {
    shortRange: '30 – 84,7 triệu/năm',
    standardDesc: '30 – 46 triệu/năm (Điều dưỡng, KTYH); 55 – 84,7 triệu/năm (Dược học, Y khoa, RHM).',
    clcDesc: 'Một số chương trình Y khoa quốc tế tăng cường ngoại ngữ áp dụng theo đề án ĐH Y Dược TP.HCM.',
  },
  TCT: {
    shortRange: '27,38 – 44,00 triệu/năm (SP miễn 100% NĐ 116)',
    standardDesc: '28,63 – 33,40 triệu đồng / năm học (Hệ đại trà theo bảng học phí CTU 2026–2027); riêng nhóm ngành Sư phạm (định mức 27,38 tr/năm) được miễn 100% theo Nghị định 116/2020/NĐ-CP.',
    clcDesc: '44,00 triệu đồng / năm học (Chương trình Chất lượng cao / Tiên tiến tại Đại học Cần Thơ).',
  },
  YCT: {
    shortRange: '50,14 – 71,05 triệu/năm',
    standardDesc: '50,14 – 55,00 triệu/năm (Điều dưỡng, Hộ sinh, KTYH, YTCC); ~62,00 triệu/năm (Dược học); 65,00 – 71,05 triệu/năm (Y khoa & Răng - Hàm - Mặt) theo biểu phí 2026–2027.',
    clcDesc: 'Chương trình Y khoa giảng dạy tăng cường tiếng Anh áp dụng theo biểu phí riêng của Trường ĐH Y Dược Cần Thơ.',
  },
  KCC: {
    shortRange: '16,1 – 17,2 triệu/năm (620–660k/TC)',
    standardDesc: '16,1 – 17,2 triệu đồng / năm học (~8,06 – 8,58 triệu/HK1; đơn giá 620–660 nghìn/tín chỉ, trung bình ~583 nghìn/TC theo biểu phí công lập CTUET).',
    clcDesc: 'Các chương trình tăng cường thực hành kỹ thuật – công nghệ thu theo số tín chỉ đăng ký từng học kỳ.',
  },
  DNC: {
    shortRange: '32 – 98 triệu/năm (Tư thục đa ngành & Y Dược)',
    standardDesc: 'Trường tư thục: khối Kinh tế – Kỹ thuật – Luật khoảng 32 – 42 triệu/năm; Kỹ thuật XNYH/Hình ảnh ~45 triệu/năm; Dược học ~55 – 65 triệu/năm; Y khoa & Răng - Hàm - Mặt ~80 – 98 triệu/năm.',
    clcDesc: 'Chương trình đào tạo bằng tiếng Anh / liên kết quốc tế (mã 411) thu theo biểu phí riêng của ĐH Nam Cần Thơ.',
  },
  DTD: {
    shortRange: '24 – 58 triệu/năm (Tư thục đa ngành)',
    standardDesc: 'Trường tư thục: khối Kinh tế – CNTT – Luật – Du lịch khoảng 24 – 32 triệu/năm; Điều dưỡng/Dinh dưỡng ~36 – 44 triệu/năm; Dược học ~48 – 58 triệu/năm.',
    clcDesc: 'Hỗ trợ học bổng đầu vào 1,3 – 13 triệu đồng và học bổng địa phương tại Trường ĐH Tây Đô.',
  },
  VTT: {
    shortRange: '12,1 – 64,6 triệu/năm (Tư thục)',
    standardDesc: 'Trường tư thục công bố theo học kỳ: Luật/Kinh tế/CNTT từ 6,05 triệu/HK (~12,1 – 22 triệu/năm); Dược học 22,3 triệu/HK (~44,6 triệu/năm); Y khoa & Răng - Hàm - Mặt 32,3 triệu/HK (~64,6 triệu/năm).',
    clcDesc: 'Biểu học phí từng học kỳ theo 8 ngành tuyển sinh chính thức tại Trường ĐH Võ Trường Toản.',
  },
  SPK: {
    shortRange: '29 – 34 triệu/năm (CLC 48 – 56 tr)',
    standardDesc: '29 – 34 triệu đồng / năm học (Hệ đại trà Trường ĐH Công nghệ Kỹ thuật TP.HCM - HCMUTE).',
    clcDesc: '48 – 56 triệu đồng / năm học (Chất lượng cao tiếng Anh/tiếng Nhật tại HCMUTE).',
  },
  DDK: {
    shortRange: '26 – 33 triệu/năm (CLC 38 – 45 tr)',
    standardDesc: '26 – 33 triệu đồng / năm học (Hệ chuẩn ĐHBK - ĐH Đà Nẵng).',
    clcDesc: '38 – 45 triệu đồng / năm học (PFIEV, Tiên tiến Việt - Mỹ, CNTT Nhật).',
  },
  BVH: {
    shortRange: '29 – 36 triệu/năm (CLC 48 – 55 tr)',
    standardDesc: '29 – 36 triệu đồng / năm học (Hệ chuẩn Học viện Bưu chính Viễn thông Hà Nội & TP.HCM).',
    clcDesc: '48 – 55 triệu đồng / năm học (Chương trình CLC CNTT, Fintech).',
  },
  LPH: {
    shortRange: '28 – 35 triệu/năm (CLC 55 – 62 tr)',
    standardDesc: '28 – 35 triệu đồng / năm học (Hệ chuẩn ĐH Luật Hà Nội).',
    clcDesc: '55 – 62 triệu đồng / năm học (Chương trình Chất lượng cao).',
  },
  LPS: {
    shortRange: '34 – 41 triệu/năm (CLC 68 – 78 tr)',
    standardDesc: '34 – 41 triệu đồng / năm học (Hệ chuẩn ĐH Luật TP.HCM).',
    clcDesc: '68 – 78 triệu đồng / năm học (Lớp Chất lượng cao tăng cường ngoại ngữ).',
  },
  HQT: {
    shortRange: '34 – 45 triệu/năm',
    standardDesc: '34 – 45 triệu đồng / năm học (Quan hệ quốc tế, Truyền thông, Luật quốc tế Học viện Ngoại giao).',
    clcDesc: 'Chương trình liên kết quốc tế tính riêng theo biểu phí hợp tác.',
  },
  DDP: {
    shortRange: '18 – 26 triệu/năm (Riêng Sư phạm NĐ 116)',
    standardDesc: '18 – 26 triệu đồng / năm học (Kinh tế, CNTT, Kỹ thuật, Luật tại Phân hiệu ĐH Đà Nẵng - Quảng Ngãi).',
    clcDesc: 'Riêng sinh viên các ngành Sư phạm (Giáo dục Tiểu học...) được miễn 100% học phí + hỗ trợ 3,63 tr/tháng theo NĐ 116.',
  },
};

export function getVerifiedSchoolTuitionProfile(uni: any): SchoolTuitionProfile {
  const code = String(uni?.code || uni?.institution_code || '').toUpperCase();
  const sector = String(uni?.primary_sector || '');
  const name = String(uni?.official_name || '').toLowerCase();
  const city = String(uni?.verified_province_city || '').toLowerCase();
  const ownership = String(uni?.ownership_type || '');

  const isVnuOrPublicForeignAffairs =
    uni?.institution_status === 'VNU_MEMBER' ||
    /^(QH|QS)/.test(code) ||
    ['DHI', 'DTQ', 'YHB', 'KHA', 'NTH', 'HQT'].includes(code);

  const isPrivateOrIntl =
    uni?.institution_status === 'PRIVATE' ||
    ownership === 'Tư thục' ||
    (!isVnuOrPublicForeignAffairs && ownership === 'Quốc tế') ||
    PRIVATE_OR_INTL_CODES.has(code) ||
    (!isVnuOrPublicForeignAffairs && /quốc tế|tư thục|rmit|vinuni|fpt|fulbright|anh quốc/.test(name));

  const livingCostDesc =
    city.includes('hà nội') || city.includes('hồ chí minh') || city.includes('tp.hcm')
      ? '4,5 – 6,5 triệu đồng / tháng tại Hà Nội & TP.HCM (tùy ký túc xá hoặc trọ tự túc).'
      : city.includes('đà nẵng') || city.includes('cần thơ') || city.includes('hải phòng') || city.includes('huế')
        ? '3,2 – 4,8 triệu đồng / tháng tại Đà Nẵng, Cần Thơ, Hải Phòng hoặc Huế.'
        : `2,8 – 4,0 triệu đồng / tháng tại ${uni?.verified_province_city || 'địa phương đào tạo'}.`;

  if (SCHOOL_SPECIFIC_TUITION[code]) {
    const s = SCHOOL_SPECIFIC_TUITION[code];
    return {
      shortRange: s.shortRange,
      standardDesc: s.standardDesc,
      clcDesc: s.clcDesc,
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl,
      color: isPrivateOrIntl
        ? 'text-[#0F172A] bg-[#F1F5F9] border-[#B8C4D0]'
        : 'text-brand-deep bg-surface-tint border-brand-tint',
    };
  }

  // Strictly resolve from officialInstitutionTuitionFacts.json when present (e.g. QST, TCT)
  const officialFactRange = OFFICIAL_TUITION_RANGE_BY_CODE.get(code);
  if (officialFactRange) {
    const rangeLabel = `${fmtMln(officialFactRange.minMln)} – ${fmtMln(officialFactRange.maxMln)} triệu/năm`;
    return {
      shortRange: rangeLabel,
      standardDesc: `${rangeLabel} (tổng hợp trực tiếp từ ${officialFactRange.count} mã ngành chính thức 2026–2027 của trường).`,
      clcDesc: 'Các chương trình tăng cường ngoại ngữ / Chất lượng cao / Tiên tiến theo mức công bố từng mã ngành.',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl,
      color: 'text-brand-deep bg-surface-tint border-brand-tint',
    };
  }

  if (sector === 'SU_PHAM_GIAO_DUC' || name.includes('sư phạm')) {
    return {
      shortRange: 'Miễn 100% học phí (NĐ 116 + 3,63tr/th)',
      standardDesc: 'Miễn 100% học phí và cấp bù 3,63 triệu/tháng cho ngành Sư phạm (Nghị định 116/2020/NĐ-CP).',
      clcDesc: 'Ngành ngoài sư phạm áp dụng mức 16 – 24 triệu/năm theo khung trần Nghị định 238/2025/NĐ-CP.',
      livingCostDesc,
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
    };
  }
  if (
    sector === 'CONG_AN_QUAN_DOI' ||
    ownership === 'Công an / Quân đội' ||
    name.includes('an ninh') ||
    name.includes('cảnh sát') ||
    name.includes('quân sự') ||
    name.includes('quân y') ||
    name.includes('hậu cần')
  ) {
    return {
      shortRange: 'Bao cấp 100% ăn ở & học phí',
      standardDesc: 'Ngân sách Nhà nước / Bộ Công an / Bộ Quốc phòng bao cấp 100% học phí và sinh hoạt phí.',
      clcDesc: 'Hệ dân sự (nếu mở tuyển) thu theo biểu phí riêng của cơ sở đào tạo.',
      livingCostDesc: 'Sinh hoạt nội trú tập trung tại đơn vị đào tạo theo điều lệnh.',
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-brand-navy bg-surface-subhead border-brand-tint',
    };
  }
  if (isPrivateOrIntl) {
    return {
      shortRange: '55 – 140+ triệu/năm',
      standardDesc: '55 – 85 triệu đồng / năm học (ĐH ngoài công lập hoặc chương trình song ngữ).',
      clcDesc: '120 – 320 triệu đồng / năm học (Chương trình 100% tiếng Anh / Bằng quốc tế trực tiếp).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: true,
      color: 'text-[#0F172A] bg-[#F1F5F9] border-[#B8C4D0]',
    };
  }
  if (sector === 'Y_DUOC_SUC_KHOE' || name.includes('y dược') || name.includes('y khoa')) {
    return {
      shortRange: '30 – 85 triệu/năm',
      standardDesc: '30 – 55 triệu đồng / năm học (Nhóm Điều dưỡng, KTYH, Y khoa chuẩn công lập).',
      clcDesc: '55 – 85 triệu đồng / năm học (Y khoa/RHM tự chủ hoặc chương trình hợp tác quốc tế).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: false,
      color: 'text-[#92400E] bg-[#FEF3C7] border-[#FCD34D]',
    };
  }
  if (sector === 'CNTT_BAN_DAN_AI' || sector === 'KY_THUAT_CONG_NGHE') {
    return {
      shortRange: '25 – 42 triệu/năm',
      standardDesc: '25 – 36 triệu đồng / năm học (Chương trình chuẩn khối Kỹ thuật - Công nghệ).',
      clcDesc: '42 – 65 triệu đồng / năm học (Chương trình Chất lượng cao & Kỹ sư tiên tiến).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: false,
      color: 'text-brand-deep bg-surface-tint border-brand-tint',
    };
  }
  if (sector === 'KINH_TE_QUAN_TRI') {
    return {
      shortRange: '24 – 38 triệu/năm',
      standardDesc: '24 – 35 triệu đồng / năm học (Chương trình chuẩn khối Kinh tế - Tài chính - Quản trị).',
      clcDesc: '45 – 65 triệu đồng / năm học (Chương trình Chất lượng cao & Giảng dạy bằng tiếng Anh).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: false,
      color: 'text-brand-deep bg-surface-tint border-brand-tint',
    };
  }

  return {
    shortRange: '20 – 36 triệu/năm',
    standardDesc: '20 – 34 triệu đồng / năm học (Chương trình chuẩn công lập theo Nghị định 238/2025/NĐ-CP).',
    clcDesc: '36 – 55 triệu đồng / năm học (Chương trình Chất lượng cao hoặc tăng cường ngoại ngữ).',
    livingCostDesc,
    isSpecial: false,
    isPrivateOrIntl: false,
    color: 'text-[#0F172A] bg-[#F8FAFC] border-[#CBD5E1]',
  };
}

export function getSchoolTuitionEstimate(uni: any): { text: string; isSpecial: boolean; color: string } {
  const profile = getVerifiedSchoolTuitionProfile(uni);
  return { text: profile.shortRange, isSpecial: profile.isSpecial, color: profile.color };
}
