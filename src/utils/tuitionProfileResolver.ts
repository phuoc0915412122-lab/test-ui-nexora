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
  YPB: {
    shortRange: '35 – 58 triệu/năm',
    standardDesc: '45 triệu/năm (Điều dưỡng, Kỹ thuật xét nghiệm y học; khóa cũ từ 35 triệu); 50 triệu/năm (Y học cổ truyền, Y học dự phòng); 58 triệu/năm (Y khoa, Răng - Hàm - Mặt, Dược học tại ĐH Y Dược Hải Phòng).',
    clcDesc: 'Học bổng khuyến khích học tập & hỗ trợ sinh viên vùng khó khăn theo quy định Trường ĐH Y Dược Hải Phòng.',
  },
  YTB: {
    shortRange: '42 – 55,5 triệu/năm',
    standardDesc: '42 triệu/năm (Điều dưỡng, Kỹ thuật xét nghiệm y học, Y học dự phòng); 55,5 triệu/năm (Y khoa, Dược học, Y học cổ truyền tại ĐH Y Dược Thái Bình).',
    clcDesc: 'Mức thu áp dụng thống nhất hệ đại học chính quy năm học 2026–2027 tại Trường ĐH Y Dược Thái Bình.',
  },
  HYD: {
    shortRange: '27,6 – 55,2 triệu/năm',
    standardDesc: '27,6 – 41,8 triệu/năm (Điều dưỡng); ~55,2 triệu/năm (Y khoa, Dược học, Y học cổ truyền tại Học viện Y - Dược học cổ truyền Việt Nam).',
    clcDesc: 'Theo lộ trình học phí tự chủ và khung trần Nghị định 238/2025/NĐ-CP.',
  },
  QHY: {
    shortRange: '27,6 – 62 triệu/năm',
    standardDesc: '27,6 triệu/năm (Điều dưỡng); ~55 – 62 triệu/năm (Y khoa, Răng - Hàm - Mặt, Dược học, Kỹ thuật hình ảnh/XNYH tại Trường ĐH Y Dược - ĐHQGHN).',
    clcDesc: 'Áp dụng học bổng ĐHQGHN và chính sách hỗ trợ học tập khối Sức khỏe.',
  },
  YDN: {
    shortRange: '31,1 – 42 triệu/năm',
    standardDesc: '31,1 – 36 triệu/năm (Điều dưỡng, Phục hồi chức năng, KTYH); ~41 – 42 triệu/năm (Y khoa, Dược học tại ĐH Kỹ thuật Y - Dược Đà Nẵng).',
    clcDesc: 'Trường công lập tự chủ nhóm 2 khu vực Miền Trung.',
  },
  DTY: {
    shortRange: '27,6 – 55,2 triệu/năm',
    standardDesc: '27,6 – 38 triệu/năm (Điều dưỡng, KTYH, YHDP); ~48 – 55,2 triệu/năm (Y khoa, Răng - Hàm - Mặt, Dược học tại ĐH Y Dược - ĐH Thái Nguyên).',
    clcDesc: 'Hỗ trợ học bổng vùng Trung du & Miền núi phía Bắc.',
  },
  DHY: {
    shortRange: '30,4 – 55,2 triệu/năm',
    standardDesc: '30,4 – 41 triệu/năm (Điều dưỡng, Hộ sinh, KTYH, YTCC); ~48 – 55,2 triệu/năm (Y khoa, RHM, Dược học, YHCT tại ĐH Y Dược - ĐH Huế).',
    clcDesc: 'Áp dụng chính sách miễn/giảm và học bổng sinh viên Y khoa Huế.',
  },
  DDY: {
    shortRange: '27,6 – 55,2 triệu/năm',
    standardDesc: '27,6 – 38 triệu/năm (Điều dưỡng, KTYH); ~48 – 55,2 triệu/năm (Y khoa, Dược học, RHM tại Trường Y Dược - ĐH Đà Nẵng).',
    clcDesc: 'Đơn vị thành viên của Đại học Đà Nẵng.',
  },
  TMU: {
    shortRange: '24 – 27,9 triệu/năm (IPOP / Song bằng 38,5 – 49,5 tr)',
    standardDesc: '24 – 27,9 triệu đồng / năm học (Chương trình chuẩn ĐH Thương mại theo Đề án tuyển sinh chính thức).',
    clcDesc: '38,5 – 49,5 triệu đồng / năm học (Chương trình Định hướng nghề nghiệp quốc tế IPOP & Song bằng quốc tế).',
  },
  HTC: {
    shortRange: '25 – 28 triệu/năm (CLC / Định hướng CCQT 50 – 55 tr)',
    standardDesc: '25 – 28 triệu đồng / năm học (Chương trình chuẩn Học viện Tài chính).',
    clcDesc: '50 – 55 triệu đồng / năm học (Chương trình chất lượng cao định hướng chứng chỉ quốc tế ACCA/ICAEW/CFA).',
  },
  NHH: {
    shortRange: '25 – 28 triệu/năm (CLC / Liên kết 40 – 60 tr)',
    standardDesc: '25 – 28 triệu đồng / năm học (Chương trình chuẩn Học viện Ngân hàng).',
    clcDesc: '40 – 60 triệu đồng / năm học (Chương trình Chất lượng cao & Cử nhân quốc tế liên kết).',
  },
  MHN: {
    shortRange: '21 – 26 triệu/năm',
    standardDesc: '21 – 26 triệu đồng / năm học tính theo số tín chỉ đăng ký (Trường ĐH Mở Hà Nội).',
    clcDesc: 'Các ngành Ngôn ngữ, CNTT, Luật, Thiết kế công nghiệp thu theo đơn giá tín chỉ từng khối.',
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
  SPH: {
    shortRange: 'Sư phạm miễn 100% (NĐ 116) · Ngoài SP 18 – 24 tr',
    standardDesc: 'Ngành Sư phạm miễn 100% học phí + hỗ trợ 3,63 tr/tháng (Nghị định 116/2020/NĐ-CP). Các ngành ngoài Sư phạm (CNTT, Tâm lý học, Công tác XH...) áp dụng 18 – 24 triệu/năm.',
    clcDesc: 'Chương trình dạy học bằng tiếng Anh / liên kết: ~24 – 32 triệu/năm (đối với khối ngoài sư phạm).',
  },
  SPS: {
    shortRange: 'Sư phạm miễn 100% (NĐ 116) · Ngoài SP 17 – 23 tr',
    standardDesc: 'Ngành Sư phạm miễn 100% học phí + hỗ trợ 3,63 tr/tháng (NĐ 116). Ngành ngoài Sư phạm (Ngôn ngữ, CNTT, Du lịch, Tâm lý...) thu ~17 – 23 triệu/năm.',
    clcDesc: 'Các học phần tự chọn hoặc giáo dục quốc phòng thu riêng theo quy định niên khóa.',
  },
  TDM: {
    shortRange: '18 – 28 triệu/năm (Sư phạm miễn NĐ 116)',
    standardDesc: 'Ngành Kinh tế, CNTT, Kỹ thuật, Ngoại ngữ thu theo tín chỉ ~18 – 28 triệu/năm. Chỉ tiêu Sư phạm được ngân sách cấp bù theo NĐ 116.',
    clcDesc: 'Thu theo thực tế số tín chỉ đăng ký từng học kỳ (Trường ĐH Thủ Dầu Một).',
  },
  HNM: {
    shortRange: '16 – 24 triệu/năm (Sư phạm miễn NĐ 116)',
    standardDesc: 'Ngành ngoài Sư phạm (CNTT, Logistics, Du lịch, Luật) ~16 – 24 triệu/năm. Các ngành đào tạo giáo viên áp dụng miễn học phí NĐ 116.',
    clcDesc: 'Hỗ trợ học bổng khuyến khích học tập theo từng học kỳ tại Trường ĐH Thủ đô Hà Nội.',
  },
  TBD: {
    shortRange: '24 – 32 triệu/năm (Tư thục)',
    standardDesc: 'Khoảng 24 – 32 triệu đồng / năm học theo tín chỉ ngành Kinh tế, CNTT, Du lịch, Luật tại Trường ĐH Thái Bình Dương.',
    clcDesc: 'Chương trình tăng cường tiếng Anh thực hành & doanh nghiệp tính theo số tín chỉ đăng ký.',
  },
  DHV: {
    shortRange: '22 – 30 triệu/năm (Tư thục)',
    standardDesc: 'Khoảng 22 – 30 triệu đồng / năm học (Kinh tế, CNTT, Ngôn ngữ, Luật) tại Trường ĐH Hùng Vương TP.HCM.',
    clcDesc: 'Chính sách học bổng đầu vào & miễn giảm theo quy định tuyển sinh 2026–2027.',
  },
  HPU: {
    shortRange: '26 – 35 triệu/năm (Tư thục)',
    standardDesc: 'Khoảng 26 – 35 triệu đồng / năm học tại Trường ĐH Quản lý và Công nghệ Hải Phòng.',
    clcDesc: 'Các học phần chuẩn bị nghề nghiệp và tiếng Anh tăng cường thu theo tín chỉ.',
  },
  DSG: {
    shortRange: '36 – 48 triệu/năm (Tư thục)',
    standardDesc: 'Khoảng 36 – 48 triệu đồng / năm học (Kỹ thuật, Kiến trúc, CNTT, Kinh tế) tại Trường ĐH Công nghệ Sài Gòn.',
    clcDesc: 'Thu theo biểu phí tín chỉ công bố đầu năm học và định hướng kỹ năng thực hành.',
  },
  SIU: {
    shortRange: '58 – 138 triệu/năm (Tư thục / Quốc tế)',
    standardDesc: 'Chương trình giảng dạy bằng tiếng Việt: ~58 – 68 triệu/năm tại Trường ĐH Quốc tế Sài Gòn (SIU).',
    clcDesc: 'Chương trình giảng dạy 100% bằng tiếng Anh: ~122 – 138 triệu/năm (kèm học bổng 25–100%).',
  },
  DLH: {
    shortRange: '23 – 42 triệu/năm (Tư thục)',
    standardDesc: 'Khối Kinh tế, CNTT, Ngôn ngữ ~23 – 28 triệu/năm; riêng ngành Dược học ~36 – 42 triệu/năm tại Trường ĐH Lạc Hồng.',
    clcDesc: 'Hỗ trợ học bổng khuyến học và giảm học phí theo mức điểm thi THPT.',
  },
  KQH: {
    shortRange: 'Quân sự: Miễn 100% · Dân sự: 24 – 36 tr/năm',
    standardDesc: 'Hệ Quân sự được Bộ Quốc phòng bao cấp 100% học phí & ăn ở. Hệ Dân sự (nếu mở chỉ tiêu) thu 24 – 36 triệu/năm theo khung tự chủ.',
    clcDesc: 'Hệ quân sự sinh hoạt nội trú theo điều lệnh quân đội.',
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
      shortRange: 'Miễn 100% · Ngân sách Bộ Quốc phòng / Bộ Công an',
      standardDesc: 'Ngân sách Nhà nước / Bộ Công an / Bộ Quốc phòng bao cấp 100% học phí và quân trang, sinh hoạt phí (không thuộc diện NĐ 116).',
      clcDesc: 'Hệ dân sự (tại các học viện có chỉ tiêu dân sự) thu theo biểu phí riêng từng ngành (24 – 36 triệu/năm).',
      livingCostDesc: 'Sinh hoạt nội trú tập trung tại đơn vị đào tạo theo điều lệnh.',
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-brand-navy bg-surface-subhead border-brand-tint',
    };
  }
  if (sector === 'SU_PHAM_GIAO_DUC' || (name.includes('sư phạm') && !name.includes('kỹ thuật'))) {
    return {
      shortRange: 'Sư phạm miễn 100% (NĐ 116) · Ngoài SP 16 – 24 tr',
      standardDesc: 'Ngành Sư phạm được miễn 100% học phí và hỗ trợ 3,63 triệu/tháng (Nghị định 116/2020/NĐ-CP).',
      clcDesc: 'Ngành ngoài sư phạm tại cùng trường áp dụng mức 16 – 24 triệu/năm theo khung trần Nghị định 238/2025/NĐ-CP.',
      livingCostDesc,
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-[#166534] bg-[#DCFCE7] border-[#86EFAC]',
    };
  }
  if (isPrivateOrIntl) {
    const isIntlFlagship = ownership === 'Quốc tế' || /quốc tế|rmit|vinuni|fulbright|anh quốc/.test(name);
    return isIntlFlagship
      ? {
          shortRange: '110 – 350+ triệu/năm (Quốc tế)',
          standardDesc: '110 – 180 triệu đồng / năm học (Chương trình song ngữ / chuẩn quốc tế).',
          clcDesc: '220 – 450 triệu đồng / năm học (Chương trình 100% tiếng Anh / Bằng quốc tế trực tiếp).',
          livingCostDesc,
          isSpecial: false,
          isPrivateOrIntl: true,
          color: 'text-[#0F172A] bg-[#F1F5F9] border-[#B8C4D0]',
        }
      : {
          shortRange: '28 – 58 triệu/năm (Ngoài công lập)',
          standardDesc: '28 – 48 triệu đồng / năm học tùy nhóm ngành Kinh tế, Kỹ thuật, CNTT hoặc Sức khỏe.',
          clcDesc: '55 – 95 triệu đồng / năm học đối với chương trình Y khoa, Răng - Hàm - Mặt hoặc song ngữ.',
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
