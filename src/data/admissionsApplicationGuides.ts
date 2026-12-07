import type { Institution, MajorMethodScoringRecord } from './admissionsAuditedEngine';
import type { InstitutionEnrichedPolicy } from './institutionPolicies300';
import { classifyAdmissionsLink } from '../utils/admissionsLinkHelper';

export const POLICE_INSTITUTION_CODES = new Set([
  'ANH',
  'ANS',
  'CSH',
  'CSS',
  'HCA',
  'HCB',
  'HCN',
  'PCH',
  'PCS',
  'AIS',
]);

export interface PoliceScreeningRound {
  stepNumber: number;
  title: string;
  timing: string;
  location: string;
  requirements: string[];
}

export interface PoliceMajorScreeningGuide {
  id: string;
  majorGroupTitle: string;
  schoolCodes: string[];
  schoolNames: string[];
  examCombinations: string[];
  bcaExamCodes: string;
  majorSpecificNote: string;
  civilTrackNote?: string;
  rounds: PoliceScreeningRound[];
}

export interface SchoolApplicationStep {
  order: number;
  title: string;
  channel: string;
  details: string;
}

export interface SchoolApplicationGuide {
  schoolCode: string;
  schoolName: string;
  province: string;
  officialPortalUrl: string;
  portalTypeLabel: string;
  specialSectorTag: string;
  methodsSummary: string[];
  steps: SchoolApplicationStep[];
  requiredDocuments: string[];
  importantNotes: string[];
}

const STANDARD_POLICE_ROUNDS = (bcaDetail: string, extraHealthNote?: string): PoliceScreeningRound[] => [
  {
    stepNumber: 1,
    title: 'Vòng 1 · Đăng ký sơ tuyển & Thẩm tra tiêu chuẩn chính trị',
    timing: 'Tháng 3 – giữa tháng 4 hàng năm (trước khi mở cổng THPT Bộ GD&ĐT)',
    location: 'Công an cấp xã/phường nơi đăng ký thường trú (tiếp nhận hồ sơ) → Phòng Tổ chức cán bộ Công an cấp tỉnh (thẩm định)',
    requirements: [
      'Nộp đơn tự nguyện dự tuyển vào CAND kèm bản khai lý lịch tự thuật (3 đời: bản thân, cha mẹ đẻ/nuôi, người trực tiếp nuôi dưỡng).',
      'Thẩm định tiêu chuẩn chính trị nội bộ theo quy định Bộ Công an; không có tiền án, tiền sự, không vi phạm pháp luật.',
      'Thí sinh chỉ được đăng ký sơ tuyển tại MỘT trường Công an nhân dân (CAND) duy nhất trong một mùa tuyển sinh.',
    ],
  },
  {
    stepNumber: 2,
    title: 'Vòng 2 · Xét điều kiện học lực, hạnh kiểm & độ tuổi THPT',
    timing: 'Song song trong giai đoạn sơ tuyển (Tháng 3 – tháng 5)',
    location: 'Hội đồng sơ tuyển Công an địa phương đối chiếu học bạ THPT bản gốc',
    requirements: [
      'Học lực 3 năm THPT đạt mức Khá trở lên (riêng từng môn trong tổ hợp đăng ký xét tuyển thường yêu cầu đạt từ 7.0 điểm trở lên tùy thông báo từng năm).',
      'Hạnh kiểm/Rèn luyện tất cả các năm THPT đạt loại Tốt (hoặc Khá trở lên với một số đối tượng theo hướng dẫn Bộ Công an).',
      'Độ tuổi đối với học sinh phổ thông không quá 22 tuổi (chiến sĩ nghĩa vụ công an/diện chính sách áp dụng khung tuổi riêng theo thông tư Bộ CA).',
    ],
  },
  {
    stepNumber: 3,
    title: 'Vòng 3 · Khám sức khỏe sơ tuyển (Thông tư 62/2023/TT-BCA)',
    timing: 'Tháng 4 – đầu tháng 5 (theo giấy triệu tập của Công an tỉnh/thành phố)',
    location: 'Bệnh viện Công an tỉnh/thành phố hoặc Hội đồng y tế do Công an cấp tỉnh chỉ định',
    requirements: [
      'Kết luận sức khỏe đạt Loại 1 hoặc Loại 2 theo tiêu chuẩn sức khỏe đặc thù của Bộ Công an.',
      'Chiều cao: Nam 1m64 – 1m95; Nữ 1m58 – 1m80 (học sinh trường Văn hóa hoặc diện chính sách/dân tộc thiểu số áp dụng ngưỡng ưu tiên theo quy định từng năm); chỉ số BMI cân đối.',
      extraHealthNote
        ? `Thị lực & đặc thù ngành: Không mắc bệnh đáy mắt, loạn sắc/mù màu; trường hợp cận thị chỉ chấp nhận khi đáp ứng ngưỡng quy định hoặc có cam kết/giấy chứng nhận phẫu thuật chỉnh tật khúc xạ đúng hạn. ${extraHealthNote}`
        : 'Thị lực & hình thể: Không loạn sắc/mù màu, không bệnh đáy mắt; trường hợp cận thị chỉ xem xét nếu đủ điều kiện cam kết/chỉnh thị lực theo hướng dẫn tuyển sinh năm đó; không có hình xăm lộ diện, nam không xỏ khuyên tai.',
    ],
  },
  {
    stepNumber: 4,
    title: 'Vòng 4 · Kiểm tra khả năng vận động (Thể lực đầu vào)',
    timing: 'Trong đợt sơ tuyển thể lực tại Công an tỉnh/thành phố (Tháng 4 – tháng 5)',
    location: 'Sân vận động / điểm kiểm tra thể lực của Hội đồng sơ tuyển Công an cấp tỉnh',
    requirements: [
      'Thí sinh Nam chọn 02 trong 04 nội dung: Chạy 100m, Bật xa tại chỗ, Co tay xà đơn (hoặc chống đẩy theo quy định năm), Chạy 1.500m.',
      'Thí sinh Nữ chọn 02 trong 03 nội dung: Chạy 100m, Bật xa tại chỗ, Chạy 800m.',
      'Phải đạt chuẩn cả 2 nội dung tự chọn mới đủ điều kiện nhận giấy báo dự thi Bài thi Đánh giá của Bộ Công an.',
    ],
  },
  {
    stepNumber: 5,
    title: 'Vòng 5 · Thi Đánh giá của Bộ Công an & Đặt Nguyện vọng 1 Bộ GD&ĐT',
    timing: 'Cuối tháng 6 / đầu tháng 7 (sau kỳ thi THPT) · Lọc ảo Bộ GD&ĐT tháng 8',
    location: 'Tại Học viện/Trường CAND đăng ký (hoặc cụm thi phía Bắc/Nam do Bộ Công an phân công) + Cổng Bộ GD&ĐT',
    requirements: [
      `Cấu trúc Bài thi Bộ Công an (180 phút, 100đ): Tự luận Ngữ văn (25đ) + Trắc nghiệm bắt buộc Toán (35đ), Lịch sử (10đ), Tiếng Anh (15đ) + 15 câu Tự chọn (15đ). ${bcaDetail}`,
      'Phương thức xét tuyển chính: PT1 (Tuyển thẳng), PT2 (Chứng chỉ ngoại ngữ quốc tế + Bài thi Bộ CA), PT3 (40% điểm tổ hợp THPT + 60% điểm Bài thi Bộ CA).',
      'BẮT BUỘC đặt mã trường & ngành Công an đã qua sơ tuyển tại Nguyện vọng 1 (NV1) trên Hệ thống xét tuyển chung Bộ GD&ĐT.',
    ],
  },
];

export const POLICE_MAJOR_SCREENING_GUIDES: PoliceMajorScreeningGuide[] = [
  {
    id: 'NGHIEP_VU_AN_NINH',
    majorGroupTitle: 'Nhóm ngành Nghiệp vụ An ninh',
    schoolCodes: ['ANH', 'ANS'],
    schoolNames: ['Học viện An ninh nhân dân (Phía Bắc)', 'Trường Đại học An ninh nhân dân (Phía Nam)'],
    examCombinations: ['A00', 'A01', 'C03', 'D01'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học), CA4 (Địa lý)',
    majorSpecificNote:
      'Xét tuyển phân vùng tuyển sinh nghiêm ngặt theo hộ khẩu thường trú (ANH từ Thừa Thiên Huế trở ra Bắc; ANS từ Đà Nẵng trở vào Nam) và tách chỉ tiêu Nam/Nữ riêng.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Thí sinh chọn mã bài CA1 (Lý), CA2 (Hóa), CA3 (Sinh) hoặc CA4 (Địa) tương thích với tổ hợp A00/A01/C03/D01 đăng ký.'
    ),
  },
  {
    id: 'NGHIEP_VU_CANH_SAT',
    majorGroupTitle: 'Nhóm ngành Nghiệp vụ Cảnh sát',
    schoolCodes: ['CSH', 'CSS'],
    schoolNames: ['Học viện Cảnh sát nhân dân (Phía Bắc)', 'Trường Đại học Cảnh sát nhân dân (Phía Nam)'],
    examCombinations: ['A01', 'C03', 'D01'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học), CA4 (Địa lý)',
    majorSpecificNote:
      'Chỉ tiêu nữ thường giới hạn (~10% tổng chỉ tiêu từng tổ hợp). Thí sinh đạt IELTS quốc tế (thường 7.5+ tùy chỉ tiêu PT2) có thể xét PT2 kết hợp bài thi Bộ CA.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Áp dụng mã bài CA1, CA2, CA3 hoặc CA4; trong đó CA1 (Lý) hợp khối A01 và CA4 (Địa) hợp khối C03/D01.'
    ),
  },
  {
    id: 'AN_NINH_MANG_CNTT',
    majorGroupTitle: 'An ninh mạng & Phòng chống tội phạm công nghệ cao / CNTT (CAND)',
    schoolCodes: ['ANH', 'HCB', 'HCN'],
    schoolNames: [
      'Học viện An ninh nhân dân (gửi/hợp tác ĐHBK Hà Nội)',
      'Học viện Kỹ thuật & Công nghệ An ninh (Bắc / Nam)',
    ],
    examCombinations: ['A00', 'A01', 'X26'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học)',
    majorSpecificNote:
      'Ưu tiên thí sinh mạnh Toán – Lý/Tin; chương trình hợp tác ĐHBK Hà Nội yêu cầu đáp ứng chuẩn sức khỏe CAND lẫn chuẩn đào tạo kỹ sư CNTT cường độ cao.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Ngành kỹ thuật/CNTT thường sử dụng chủ yếu mã bài CA1 (Tự chọn Vật lý) hoặc CA2 (Hóa học).',
      'Đặc biệt lưu ý không mắc tật mù màu/loạn sắc ảnh hưởng đọc màn hình kỹ thuật và sơ đồ mạch.'
    ),
  },
  {
    id: 'PCCC_CNCH',
    majorGroupTitle: 'Phòng cháy chữa cháy & Cứu nạn, cứu hộ (PCCC & CNCH)',
    schoolCodes: ['PCH', 'PCS'],
    schoolNames: ['Trường Đại học PCCC — Cơ sở Phía Bắc (Hà Nội)', 'Trường Đại học PCCC — Cơ sở Phía Nam (Đồng Nai)'],
    examCombinations: ['A00', 'A01', 'D01', 'D07'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học)',
    majorSpecificNote:
      'Sau khi trúng tuyển hệ Công an, sinh viên phải đáp ứng cường độ huấn luyện chữa cháy, bơi lội, leo dây và tác chiến chống sợ độ cao nghiêm ngặt hơn mặt bằng chung.',
    civilTrackNote:
      'LƯU Ý QUAN TRỌNG: Nếu thí sinh chọn hệ DÂN SỰ của Trường ĐH PCCC (PCH/PCS), KHÔNG cần qua sơ tuyển Công an địa phương và KHÔNG thi bài thi Bộ Công an — nộp xét tuyển bằng điểm thi THPT / học bạ trực tiếp qua cổng Bộ GD&ĐT & cổng trường.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Hệ Công an xét mã bài CA1 (Vật lý) hoặc CA2 (Hóa học) gắn với A00/A01/D07.',
      'Đòi hỏi thể lực bền bỉ, tim mạch – hô hấp tốt (phù hợp môi trường khói bụi, nhiệt cao).'
    ),
  },
  {
    id: 'KY_THUAT_HAU_CAN',
    majorGroupTitle: 'Kỹ thuật – Hậu cần CAND / Điện tử – Viễn thông / Máy tính',
    schoolCodes: ['HCB', 'HCN'],
    schoolNames: [
      'Học viện Kỹ thuật và Công nghệ An ninh — Phía Bắc (HCB)',
      'Học viện Kỹ thuật và Công nghệ An ninh — Phía Nam (HCN)',
    ],
    examCombinations: ['A00', 'A01', 'D01', 'C01'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học)',
    majorSpecificNote:
      'Một số chỉ tiêu gửi đào tạo tại Học viện Kỹ thuật Mật mã hoặc trường kỹ thuật ngoài ngành vẫn bắt buộc vượt qua toàn bộ quy trình sơ tuyển CAND đầu vào.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Xét mã bài CA1 (Vật lý) hoặc CA2 (Hóa học) kết hợp tổ hợp A00/A01/D01/C01.',
      'Kiểm tra kỹ thị lực và khả năng phân biệt màu sắc phục vụ khí tài, thông tin liên lạc.'
    ),
  },
  {
    id: 'CHINH_TRI_CAND',
    majorGroupTitle: 'Xây dựng Đảng và Chính quyền Nhà nước (Chính trị CAND)',
    schoolCodes: ['HCA'],
    schoolNames: ['Học viện Chính trị Công an nhân dân (HCA)'],
    examCombinations: ['A01', 'C00', 'C03', 'D01'],
    bcaExamCodes: 'CA1 (Vật lý), CA4 (Địa lý)',
    majorSpecificNote:
      'Yêu cầu cao về điểm Văn – Sử – Địa/Lý luận chính trị; thí sinh khối C00/C03 thường chọn mã bài thi CA4 (Tự chọn Địa lý) của Bộ Công an.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Tổ hợp xã hội (C00/C03/D01) thường chọn mã bài CA4 (Địa lý); tổ hợp A01 chọn mã CA1 (Vật lý).'
    ),
  },
  {
    id: 'NGON_NGU_CAND',
    majorGroupTitle: 'Ngôn ngữ Anh / Ngôn ngữ Trung Quốc (CAND)',
    schoolCodes: ['ANH', 'AIS'],
    schoolNames: ['Học viện An ninh nhân dân', 'Học viện Quốc tế (Bộ Công an · Mã B06 / AIS)'],
    examCombinations: ['A01', 'D01', 'D04'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học), CA4 (Địa lý)',
    majorSpecificNote:
      'Thí sinh có chứng chỉ IELTS / HSK quốc tế còn hạn có lợi thế lớn ở Phương thức 2 (xét kết hợp chứng chỉ ngoại ngữ quốc tế với điểm bài thi Bộ CA).',
    rounds: STANDARD_POLICE_ROUNDS(
      'Linh hoạt chọn CA1, CA2, CA3 hoặc CA4; phần Tiếng Anh bắt buộc trong bài thi Bộ CA (15đ) là lợi thế lớn.'
    ),
  },
  {
    id: 'Y_KHOA_CAND',
    majorGroupTitle: 'Y khoa gửi đào tạo (Y tế Công an nhân dân)',
    schoolCodes: ['HCB', 'HCN'],
    schoolNames: ['Chỉ tiêu Bộ Công an gửi đào tạo tại ĐH Y / Học viện Quân y (qua HCB/HCN)'],
    examCombinations: ['A00', 'A01', 'B00', 'B08', 'D07'],
    bcaExamCodes: 'CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học)',
    majorSpecificNote:
      'Số lượng chỉ tiêu rất ít, cạnh tranh điểm chuẩn top đầu khối Y Dược + tiêu chuẩn chính trị, sức khỏe CAND kép.',
    rounds: STANDARD_POLICE_ROUNDS(
      'Thí sinh khối B00/B08 thường chọn mã bài CA3 (Sinh học) hoặc CA2 (Hóa học) để đồng bộ ôn tập.',
      'Yêu cầu vững tay, thị lực tốt, không dị tật bàn tay phục vụ thực hành lâm sàng.'
    ),
  },
];

function foldText(v: string): string {
  return String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();
}

export function isPoliceSchoolOrMajor(
  schoolCode?: string,
  majorName?: string,
  schoolName?: string
): boolean {
  const code = String(schoolCode || '').toUpperCase().trim();
  const majorF = foldText(majorName || '');
  const schoolF = foldText(schoolName || '');

  // Explicit PCCC civil track does not go through Police screening
  if (majorF.includes('he dan su')) {
    return false;
  }

  if (code && POLICE_INSTITUTION_CODES.has(code)) {
    return true;
  }

  const combined = `${majorF} ${schoolF}`;
  if (
    /nghiep vu an ninh|nghiep vu canh sat|an ninh mang|phong chay chua chay|hau can cand|chinh tri cong an|hoc vien an ninh|hoc vien canh sat|dai hoc an ninh|dai hoc canh sat|cong an nhan dan|ky thuat va cong nghe an ninh/.test(
      combined
    )
  ) {
    return true;
  }
  return false;
}

export function getPoliceScreeningGuidesFor(
  schoolCode?: string,
  majorName?: string
): PoliceMajorScreeningGuide[] {
  const code = String(schoolCode || '').toUpperCase().trim();
  const majorF = foldText(majorName || '');

  const scored = POLICE_MAJOR_SCREENING_GUIDES.map((guide) => {
    let score = 0;
    if (code && guide.schoolCodes.includes(code)) score += 3;

    if (majorF) {
      if (guide.id === 'NGHIEP_VU_AN_NINH' && majorF.includes('nghiep vu an ninh')) score += 10;
      if (guide.id === 'NGHIEP_VU_CANH_SAT' && majorF.includes('nghiep vu canh sat')) score += 10;
      if (
        guide.id === 'AN_NINH_MANG_CNTT' &&
        (majorF.includes('an ninh mang') || majorF.includes('cong nghe thong tin') || majorF.includes('toi pham'))
      )
        score += 10;
      if (guide.id === 'PCCC_CNCH' && (majorF.includes('phong chay') || majorF.includes('pccc'))) score += 10;
      if (
        guide.id === 'KY_THUAT_HAU_CAN' &&
        (majorF.includes('hau can') || majorF.includes('dien tu') || majorF.includes('may tinh'))
      )
        score += 9;
      if (guide.id === 'CHINH_TRI_CAND' && (majorF.includes('xay dung dang') || majorF.includes('chinh tri')))
        score += 10;
      if (guide.id === 'NGON_NGU_CAND' && (majorF.includes('ngon ngu') || majorF.includes('tieng ')))
        score += 10;
      if (guide.id === 'Y_KHOA_CAND' && (majorF.includes('y khoa') || majorF.includes('bac si')))
        score += 10;
    }

    return { guide, score };
  });

  const matched = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  if (matched.length > 0) {
    // If specific major matched strongly (>= 9), prioritize the exact major guide(s)
    const strong = matched.filter((x) => x.score >= 9).map((x) => x.guide);
    if (strong.length > 0) return strong;
    return matched.map((x) => x.guide);
  }
  return POLICE_MAJOR_SCREENING_GUIDES;
}

export const ACTIVE_ADMISSIONS_YEAR =
  new Date().getMonth() >= 7 ? new Date().getFullYear() + 1 : new Date().getFullYear();

const MILITARY_BRANCH_HINTS =
  /\b(quan su|luc quan|bien phong|phong khong|khong quan|hai quan|tang thiet giap|phao binh|cong binh|thong tin si quan|si quan|dac cong|phong hoa|hau can quan|quan y|ky thuat quan su|khoa hoc quan su|chinh tri si quan|tinh bao quoc phong)\b/;

function detectSectorTag(school: Institution): string {
  const nameF = foldText(school.official_name);
  if (POLICE_INSTITUTION_CODES.has(school.code)) return 'Công an nhân dân';
  const isVnuCivilianCampus = /^Q[A-Z]{2}$/.test(school.code) && school.primary_sector !== 'CONG_AN_QUAN_DOI';
  if (
    school.primary_sector === 'CONG_AN_QUAN_DOI' ||
    school.ownership_type === 'Công an / Quân đội' ||
    (!isVnuCivilianCampus && MILITARY_BRANCH_HINTS.test(nameF))
  ) {
    return 'Trường Quân đội (Sơ tuyển)';
  }
  if (school.primary_sector === 'KIEN_TRUC_NGHE_THUAT_TDTT') return 'Kiến trúc / Nghệ thuật / TDTT (Năng khiếu)';
  if (school.primary_sector === 'Y_DUOC_SUC_KHOE') return 'Y Dược & Sức khỏe';
  if (school.primary_sector === 'SU_PHAM_GIAO_DUC') return 'Sư phạm & Giáo dục';
  if (/fpt|rmit|fulbright|vinuni|buv|greenwich|swinburne|quoc te|tu thuc/.test(nameF)) {
    return 'Quốc tế / Tư thục';
  }
  return 'Đại học / Học viện Chính quy';
}

export function buildSchoolApplicationGuide(
  school: Institution,
  schoolRecords: MajorMethodScoringRecord[] = [],
  enrichedPolicy: InstitutionEnrichedPolicy | null = null
): SchoolApplicationGuide {
  const methodsRaw = [
    ...(Array.isArray(school.latest_admission_methods) ? school.latest_admission_methods : []),
    ...((enrichedPolicy?.supplementary_methods || []).map((m) => m.name) || []),
  ];
  const methodsJoined = foldText(methodsRaw.join(' | '));
  const sectorTag = detectSectorTag(school);
  const isMilitary = sectorTag.includes('Quân đội');
  const isAptitude =
    school.primary_sector === 'KIEN_TRUC_NGHE_THUAT_TDTT' ||
    /nang khieu|ve my thuat|am nhac|san khau|dien anh|the chat/.test(methodsJoined);
  const isPedagogy = school.primary_sector === 'SU_PHAM_GIAO_DUC';
  const isMedical = school.primary_sector === 'Y_DUOC_SUC_KHOE';

  const usesSeparateExam = /dgnl|dgtd|hsa|tsa|v-act|spt|vsat|v-sat|h-sca|danh gia nang luc|danh gia tu duy/.test(
    methodsJoined
  );
  const usesHocBa = /hoc ba|hoc luc thpt/.test(methodsJoined);
  const usesLangCert =
    Boolean(enrichedPolicy?.language_cert_policy?.accepts_ielts) ||
    /ielts|sat|act|chung chi quoc te|ngoai ngu/.test(methodsJoined);
  const usesDirectAdmission = /tuyen thang|xet tuyen thang|giai quoc gia|hoc sinh gioi/.test(methodsJoined);

  const linkMeta = classifyAdmissionsLink(school.official_scheme_or_cutoff_url, school.url_type);
  const portalTypeLabel = linkMeta.isDirectScheme
    ? `Đề án tuyển sinh ${ACTIVE_ADMISSIONS_YEAR} chính thức`
    : `${linkMeta.label} chính thức của trường`;

  const steps: SchoolApplicationStep[] = [];

  // Step 1: Early / Preliminary / Aptitude / Separate Exam registration
  if (isMilitary) {
    steps.push({
      order: 1,
      title: 'Bước 1 · Sơ tuyển Quân sự tại địa phương (Bắt buộc trước 20/05)',
      channel: 'Ban Chỉ huy Quân sự (CHQS) cấp huyện/xã nơi đăng ký thường trú',
      details: `Trực tiếp làm hồ sơ sơ tuyển, khám sức khỏe (Đạt Loại 1–2 theo quy định Bộ Quốc phòng) và thẩm tra lý lịch quân sự cho ${school.official_name}. Không qua sơ tuyển sẽ không đủ điều kiện xét trúng tuyển.`,
    });
  } else if (isAptitude) {
    steps.push({
      order: 1,
      title: 'Bước 1 · Đăng ký & dự thi môn Năng khiếu trực tiếp tại trường',
      channel: school.official_scheme_or_cutoff_url,
      details: `Nộp hồ sơ thi năng khiếu (Vẽ mỹ thuật, Bố cục màu, Năng khiếu âm nhạc/mầm non/TDTT tùy ngành của ${school.code}) theo lịch riêng của ${school.official_name} (thường mở từ tháng 4 – tháng 6) trước khi ghép điểm vào tổ hợp xét tuyển.`,
    });
  } else if (usesSeparateExam || usesHocBa || usesLangCert || usesDirectAdmission) {
    const channels: string[] = [];
    if (usesDirectAdmission) channels.push('Xét tuyển thẳng / Ưu tiên xét tuyển HSG');
    if (usesSeparateExam) channels.push('Điểm ĐGNL / ĐGTD (HSA, V-ACT, TSA, V-SAT, SPT...)');
    if (usesLangCert) {
      const minBand = enrichedPolicy?.language_cert_policy?.min_ielts;
      channels.push(
        minBand ? `Chứng chỉ ngoại ngữ quốc tế (IELTS từ ${minBand}+ / SAT)` : 'Chứng chỉ quốc tế (IELTS/SAT) & Xét kết hợp'
      );
    }
    if (usesHocBa) channels.push('Học bạ THPT 6 học kỳ');

    steps.push({
      order: 1,
      title: 'Bước 1 · Nộp minh chứng xét tuyển sớm / kết hợp lên cổng trường',
      channel: school.official_scheme_or_cutoff_url,
      details: `Truy cập cổng tuyển sinh ${school.code} để khai báo và tải minh chứng cho các phương thức: ${channels.join('; ')}. (Theo Thông tư 06/2026/TT-BGDĐT, vẫn phải đăng ký lại nguyện vọng lên cổng chung Bộ GD&ĐT mới được tính trúng tuyển).`,
    });
  } else {
    steps.push({
      order: 1,
      title: `Bước 1 · Kiểm tra đề án, mã ngành & tổ hợp môn ${ACTIVE_ADMISSIONS_YEAR} tại cổng trường`,
      channel: school.official_scheme_or_cutoff_url,
      details: `Đối chiếu chính xác mã ngành, tổ hợp xét tuyển và ngưỡng đảm bảo chất lượng đầu vào ${ACTIVE_ADMISSIONS_YEAR} của ${school.official_name} (${schoolRecords.length} phương thức xét tuyển đã xác thực).`,
    });
  }

  // Step 2: MOET common portal registration
  steps.push({
    order: 2,
    title: 'Bước 2 · Đăng ký & sắp xếp nguyện vọng trên Cổng Bộ GD&ĐT',
    channel: 'https://thisinh.thitotnghiepthpt.edu.vn (thường cuối tháng 7)',
    details: isMilitary
      ? `Hệ thống lọc ảo Bộ GD&ĐT áp dụng tối đa 15 nguyện vọng (Thông tư 06/2026). Riêng các trường Quân đội BẮT BUỘC đặt ${school.official_name} [${school.code}] ở Nguyện vọng 1 (NV1).`
      : isPedagogy
      ? `Thí sinh chỉ được đăng ký tối đa 15 nguyện vọng trên toàn quốc (Thông tư 06/2026/TT-BGDĐT); riêng nhóm ngành đào tạo giáo viên (Sư phạm) chỉ xét trong 5 nguyện vọng đầu tiên (NV1–NV5).`
      : `Đăng nhập tài khoản Kỳ thi THPT, nhập mã trường ${school.code} cùng mã ngành/chương trình mong muốn và sắp xếp thứ tự từ cao xuống thấp (giới hạn tối đa 15 nguyện vọng theo Thông tư 06/2026/TT-BGDĐT).`,
  });

  // Step 3: Fee + Virtual filtering + Confirmation
  steps.push({
    order: 3,
    title: 'Bước 3 · Nộp lệ phí trực tuyến, theo dõi lọc ảo & xác nhận nhập học',
    channel: 'Cổng Bộ GD&ĐT + Trang nhập học chính thức của trường (tháng 8)',
    details: `Thanh toán lệ phí xét tuyển theo số lượng nguyện vọng đã đăng ký; sau khi ${school.code} công bố điểm chuẩn đợt 1, bắt buộc bấm "Xác nhận nhập học trực tuyến" trên hệ thống Bộ GD&ĐT trước khi hoàn tất thủ tục nhập học tại trường.`,
  });

  // Step 4: Physical enrollment documents
  steps.push({
    order: 4,
    title: 'Bước 4 · Nộp hồ sơ nhập học bản chính trực tiếp / trực tuyến cho trường',
    channel: `${school.official_name} (${school.verified_province_city})`,
    details: `Chuẩn bị Giấy báo trúng tuyển, Bản chính Giấy chứng nhận kết quả thi THPT, Học bạ THPT bản sao chứng thực, Giấy chứng nhận tốt nghiệp tạm thời/Bằng tốt nghiệp, CCCD và hồ sơ chuyển sinh hoạt Đoàn/Đảng (nếu có).`,
  });

  const requiredDocuments: string[] = [
    'CCCD gắn chip & Tài khoản đăng ký xét tuyển Bộ GD&ĐT',
    'Học bạ THPT đủ 6 học kỳ (bản gốc đối chiếu + bản sao chứng thực)',
    `Giấy chứng nhận kết quả thi THPT ${ACTIVE_ADMISSIONS_YEAR} & Giấy chứng nhận tốt nghiệp tạm thời`,
  ];
  if (usesSeparateExam) {
    requiredDocuments.push('Phiếu báo điểm / Chứng nhận kết quả thi ĐGNL / ĐGTD (HSA, V-ACT, TSA, V-SAT, SPT...)');
  }
  if (usesLangCert) {
    requiredDocuments.push('Bản sao chứng thực chứng chỉ IELTS / TOEFL / HSK / SAT (còn thời hạn đến ngày xét tuyển)');
  }
  if (isMilitary) {
    requiredDocuments.push('Bộ hồ sơ sơ tuyển Quân sự do Ban CHQS địa phương cấp + Phiếu khám sức khỏe quân sự');
  }
  if (isAptitude) {
    requiredDocuments.push(`Giấy báo dự thi & Phiếu điểm thi môn Năng khiếu ${ACTIVE_ADMISSIONS_YEAR}`);
  }
  requiredDocuments.push('Giấy xác nhận đối tượng ưu tiên (Hộ nghèo, Con thương binh, DTTS...) nếu có');

  const importantNotes: string[] = [
    'Thông tư 06/2026/TT-BGDĐT: tối đa 15 nguyện vọng xét tuyển ĐH; đã quy đổi chứng chỉ ngoại ngữ thành điểm môn ngoại ngữ thì KHÔNG được cộng thêm điểm thưởng chứng chỉ.',
  ];
  if (isMedical) {
    importantNotes.push(
      'Ngành nhóm Sức khỏe bắt buộc đáp ứng Ngưỡng đảm bảo chất lượng đầu vào (điểm sàn) do Bộ GD&ĐT công bố riêng đối với xét học bạ hoặc ĐGNL.'
    );
  }
  if (isPedagogy) {
    importantNotes.push(
      'Sinh viên Sư phạm trúng tuyển được hưởng chính sách miễn 100% học phí + hỗ trợ sinh hoạt phí 3,63 triệu đồng/tháng theo Nghị định 116 (kèm cam kết công tác).'
    );
  }
  if (school.cutoff_2026_summary) {
    importantNotes.push(`Điểm chuẩn tham chiếu 2026: ${school.cutoff_2026_summary}`);
  }

  return {
    schoolCode: school.code,
    schoolName: school.official_name,
    province: school.verified_province_city,
    officialPortalUrl: school.official_scheme_or_cutoff_url,
    portalTypeLabel,
    specialSectorTag: sectorTag,
    methodsSummary: Array.isArray(school.latest_admission_methods)
      ? school.latest_admission_methods.slice(0, 4)
      : [],
    steps,
    requiredDocuments,
    importantNotes,
  };
}
