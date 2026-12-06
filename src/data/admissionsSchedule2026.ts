export type ExamRegion = 'BAC' | 'TRUNG' | 'NAM' | 'TOAN_QUOC';
export type AdmissionsSeasonYear = 2027 | 2026;
export type MilestonePhase = 'TRUOC_THI' | 'THI_VA_CHO_DIEM' | 'SAU_CO_DIEM' | 'NHAP_HOC';

export interface ScheduleLinkItem {
  label: string;
  url: string;
  kind: 'register' | 'info';
}

export interface MilestoneDetail {
  whatIsIt: string;
  howItWorks: string[];
  whereDetailed: string;
  feeOrNote?: string;
  registerLinks: ScheduleLinkItem[];
  infoLinks: ScheduleLinkItem[];
}

export interface AdmissionsMilestone {
  id: string;
  year: AdmissionsSeasonYear;
  phase: MilestonePhase;
  phaseLabel: string;
  dateRange: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  deadlineNote?: string;
  title: string;
  actionRequired: string;
  whereToSubmit: string;
  isCritical?: boolean;
  detail: MilestoneDetail;
}

export interface ExamRound2026 {
  roundName: string;
  registerWindow: string;
  examDate: string;
  resultDate: string;
  locations: string;
}

export interface SeparateExam {
  id: string;
  examCategory: 'SEPARATE_EXAM' | 'CERTIFICATE';
  code: string;
  name: string;
  organizer: string;
  regions: ExamRegion[];
  regionLabel: string;
  formatAndScale: string;
  officialPortal: string;
  portalLinks?: { label: string; url: string }[];
  rounds: ExamRound2026[];
  keyTips: string;
  whatIsIt: string;
  howToTake: string[];
  feeInfo: string;
  detailedVenues: string[];
  registerLinks: ScheduleLinkItem[];
  infoLinks: ScheduleLinkItem[];
}

export interface DossierItem {
  id: string;
  group: 'XET_TUYEN_THANG' | 'THI_RIENG' | 'NHAP_HOC';
  groupLabel: string;
  titleTemplate: string; // Supports {year}
  requirementType: 'Bản chính' | 'Bản sao công chứng' | 'Bản điện tử / Trực tuyến' | 'Tùy trường / Nếu có';
  genderScope?: 'ALL' | 'MALE_ONLY';
  whoNeedsIt: string;
  note: string;
}

const SEPARATE_EXAMS_REGISTER_LINKS: ScheduleLinkItem[] = [
  { label: 'Đăng ký V-ACT (ĐHQG-HCM)', url: 'https://thinangluc.vnuhcm.edu.vn', kind: 'register' },
  { label: 'Đăng ký HSA (ĐHQG-HN)', url: 'https://hsa.edu.vn', kind: 'register' },
  { label: 'Đăng ký TSA (ĐHBK Hà Nội)', url: 'https://tsa.hust.edu.vn', kind: 'register' },
  { label: 'Đăng ký SPT (ĐHSP Hà Nội)', url: 'https://register.hnue.edu.vn', kind: 'register' },
  { label: 'Đăng ký H-SCA (ĐHSP TP.HCM)', url: 'https://nk.hcmue.edu.vn/', kind: 'register' },
  { label: 'Đăng ký SP2E (ĐHSP Hà Nội 2)', url: 'https://tuyensinh.hpu2.edu.vn/', kind: 'register' },
  { label: 'Đăng ký V-SAT (ĐH Cần Thơ)', url: 'https://tuyensinh.ctu.edu.vn', kind: 'register' },
  { label: 'Đăng ký V-SAT (ĐH Mở TP.HCM)', url: 'https://vsat.ou.edu.vn', kind: 'register' }
];

const SEPARATE_EXAMS_INFO_LINKS: ScheduleLinkItem[] = [
  { label: 'Thông tin V-ACT (ĐHQG-HCM)', url: 'https://cete.vnuhcm.edu.vn', kind: 'info' },
  { label: 'Thông tin HSA (Khảo thí VNU)', url: 'https://khaothi.vnu.edu.vn', kind: 'info' },
  { label: 'Thông tin TSA (Tuyển sinh HUST)', url: 'https://ts.hust.edu.vn', kind: 'info' },
  { label: 'Thông tin Tuyển sinh ĐHSP TP.HCM', url: 'https://tuyensinh.hcmue.edu.vn/', kind: 'info' },
  { label: 'Thông tin H-SCA (hsca.edu.vn)', url: 'https://hsca.edu.vn', kind: 'info' }
];

export const ADMISSIONS_TIMELINE_2027: AdmissionsMilestone[] = [
  {
    id: 'm27-01',
    year: 2027,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: '01/2027 – 07/2027',
    startDate: '2027-01-01',
    endDate: '2027-07-15',
    title: 'Đăng ký & dự thi các kỳ thi riêng (V-ACT, HSA, TSA, V-SAT, SPT, H-SCA)',
    actionRequired: 'Theo dõi cổng thi riêng của ĐHQG-HCM, ĐHQG-HN, ĐHBK Hà Nội, ĐHSP HN/TP.HCM và các trường thành viên V-SAT để chọn ca thi sớm.',
    whereToSubmit: 'Cổng đăng ký thi riêng của từng đơn vị tổ chức.',
    isCritical: true,
    detail: {
      whatIsIt: 'Chuỗi các kỳ thi đánh giá năng lực, đánh giá tư duy và đánh giá đầu vào đại học độc lập do các đại học lớn tổ chức trước và song song kỳ thi THPT, dùng để xét tuyển độc lập hoặc kết hợp vào hơn 100 trường ĐH.',
      howItWorks: [
        'Tạo tài khoản bằng số CCCD, ảnh chân dung chuẩn và email chính chủ trên cổng của từng đơn vị tổ chức.',
        'Chọn đợt thi, ca thi (đối với bài thi máy tính HSA, TSA, V-SAT, H-SCA) hoặc cụm tỉnh/thành dự thi (đối với V-ACT thi giấy, SPT).',
        'Thanh toán lệ phí trực tuyến đúng thời hạn (thường 24–96 giờ sau khi giữ ca) và in Phiếu báo dự thi trước ngày thi 1–2 tuần.',
        'Có thể dự thi nhiều đợt (tùy quy định từng kỳ thi) và sử dụng điểm đợt cao nhất để xét tuyển.'
      ],
      whereDetailed: 'Tại hệ thống điểm thi do từng đại học tổ chức trên toàn quốc (Hà Nội, TP.HCM, Đà Nẵng, Huế, Cần Thơ, Hải Phòng, Thái Nguyên, Hưng Yên, Thanh Hóa, Nghệ An, Đồng Nai, Khánh Hòa, Đắk Lắk...).',
      feeOrNote: 'Lệ phí tham chiếu: V-ACT 360.000đ/lượt · TSA 500.000đ/lượt · HSA 600.000đ/lượt · SPT ~250.000đ/môn · H-SCA 300.000–700.000đ/môn · V-SAT 200.000–250.000đ/môn.',
      registerLinks: SEPARATE_EXAMS_REGISTER_LINKS,
      infoLinks: SEPARATE_EXAMS_INFO_LINKS
    }
  },
  {
    id: 'm27-02',
    year: 2027,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: 'Trước 17h00 ngày 06/06/2027',
    startDate: '2027-06-06',
    endDate: '2027-06-06',
    deadlineNote: 'Bắt buộc',
    title: 'Rà soát kết quả học tập (học bạ) cấp THPT trên Hệ thống',
    actionRequired: 'Kiểm tra điểm học bạ 3 năm trên Hệ thống tuyển sinh chung; báo ngay trường THPT nếu có sai sót điểm số.',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Bước đối soát dữ liệu điểm trung bình các môn học lớp 10, 11, 12 và thông tin ưu tiên khu vực/đối tượng đã được đồng bộ lên Hệ thống Quản lý thi của Bộ GD&ĐT trước khi xét tốt nghiệp và xét tuyển học bạ ĐH.',
      howItWorks: [
        'Đăng nhập Hệ thống bằng số CCCD, mật khẩu do trường THPT cấp và mã xác thực (Captcha).',
        'Kiểm tra từng cột điểm môn học cả 3 năm lớp 10–12, diện ưu tiên khu vực (KV1, KV2-NT, KV2, KV3) và đối tượng ưu tiên.',
        'Nếu phát hiện lệch điểm so với học bạ gốc, báo ngay giáo vụ trường THPT để cập nhật trước giờ khóa sổ.'
      ],
      whereDetailed: 'Thực hiện trực tuyến 100% tại Cổng Thí sinh của Bộ GD&ĐT hoặc đối chiếu trực tiếp tại Văn phòng trường THPT đang theo học.',
      registerLinks: [
        { label: 'Đăng nhập Cổng Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' },
        { label: 'Cổng Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-03',
    year: 2027,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: 'Dự kiến 10/06 – 12/06/2027',
    startDate: '2027-06-10',
    endDate: '2027-06-12',
    deadlineNote: 'Kỳ thi chính (Dự kiến)',
    title: 'Kỳ thi Tốt nghiệp THPT 2027 (Dự kiến: làm thủ tục 10/06, thi 11–12/06/2027)',
    actionRequired: 'Lịch dự kiến tham chiếu theo khung kế hoạch năm học Bộ GD&ĐT (sẽ cập nhật khi Bộ công bố văn bản chính thức). Mang CCCD + Giấy báo dự thi dự thi chính thức.',
    whereToSubmit: 'Điểm thi THPT theo phân công của Sở GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Kỳ thi quốc gia do Bộ GD&ĐT chỉ đạo tổ chức theo Chương trình GDPT 2018 nhằm xét công nhận tốt nghiệp THPT và làm căn cứ điểm thi xét tuyển đại học, cao đẳng toàn quốc.',
      howItWorks: [
        'Thí sinh dự thi 4 môn gồm 2 môn bắt buộc (Ngữ văn, Toán) và 2 môn tự chọn trong số: Ngoại ngữ, Lịch sử, Vật lý, Hóa học, Sinh học, Địa lý, GDKT&PL, Tin học, Công nghệ.',
        'Môn Ngữ văn: thi tự luận 120 phút (Phần Đọc hiểu ngữ liệu ngoài SGK + Phần Viết nghị luận xã hội/văn học).',
        'Môn Toán (90 phút) & các môn tự chọn (50 phút/môn): thi trắc nghiệm gồm 3 dạng thức — Phần I Nhiều lựa chọn (A/B/C/D), Phần II Đúng/Sai 4 ý, Phần III Trả lời ngắn.',
        'Ngày 10/06 làm thủ tục phòng thi và đính chính sai sót; ngày 11–12/06 dự thi chính thức.'
      ],
      whereDetailed: 'Tại Điểm thi THPT do Sở GD&ĐT tỉnh/thành phố phân công (ghi rõ địa chỉ trường THPT và số phòng thi trên Giấy báo dự thi).',
      registerLinks: [
        { label: 'Cổng Thí sinh Bộ GD&ĐT (Giấy báo & Điểm thi)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Thông tin & Quy chế Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' },
        { label: 'Trang Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-04',
    year: 2027,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: 'Trước 17h00 ngày 20/06/2027',
    startDate: '2027-06-20',
    endDate: '2027-06-20',
    deadlineNote: 'Hạn chót',
    title: 'Nộp hồ sơ Xét tuyển thẳng, Ưu tiên xét tuyển',
    actionRequired: 'Nộp hồ sơ minh chứng giải HSG quốc gia/quốc tế hoặc diện ưu tiên tuyển thẳng; các trường hoàn thành xét tuyển thẳng trước 30/06/2027.',
    whereToSubmit: 'Cổng tuyển sinh hoặc phòng đào tạo trường đại học xét tuyển.',
    isCritical: true,
    detail: {
      whatIsIt: 'Đợt nộp hồ sơ dành cho thí sinh thuộc diện xét tuyển thẳng hoặc ưu tiên xét tuyển (đoạt giải HSG Quốc gia/Quốc tế, KHKT, Anh hùng lao động, người khuyết tật nặng hoặc quy định đề án riêng từng trường).',
      howItWorks: [
        'Chuẩn bị Phiếu đăng ký xét tuyển thẳng theo mẫu, bản sao công chứng bằng khen/giấy chứng nhận giải HSG, học bạ và CCCD.',
        'Nộp hồ sơ trực tuyến lên cổng tuyển sinh riêng của trường ĐH hoặc nộp trực tiếp/bưu điện về Phòng Đào tạo trường trước hạn 20/06.',
        'Tra cứu kết quả công bố xét tuyển thẳng của trường trước 30/06; nếu trúng tuyển vẫn cần xác nhận nhập học trên Hệ thống chung.'
      ],
      whereDetailed: 'Tại Cổng tuyển sinh trực tuyến / Phòng Đào tạo của từng trường đại học bạn nộp xét tuyển thẳng (tra link chính thức tại Tab 03 — Tra cứu 300 trường hoặc Tab 4.4 bên cạnh).',
      registerLinks: [
        { label: 'Tra cứu cổng từng trường Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'register' },
        { label: 'Hệ thống Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Quy chế Tuyển thẳng Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-05',
    year: 2027,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '01/07 – 16h30 ngày 13/07/2027',
    startDate: '2027-07-01',
    endDate: '2027-07-13',
    deadlineNote: 'Quan trọng nhất',
    title: 'Đăng ký & điều chỉnh nguyện vọng xét tuyển chính thức 2027',
    actionRequired: 'Sắp xếp nguyện vọng theo thứ tự ưu tiên trên hệ thống chung (lưu ý quy định tối đa 15 nguyện vọng; khối Sư phạm chỉ xét NV 1–5).',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Mốc đăng ký nguyện vọng xét tuyển đại học duy nhất và chính thức trên toàn quốc. Mọi phương thức (THPT, học bạ, V-ACT, HSA, TSA, V-SAT, xét tuyển sớm đủ điều kiện) đều phải đưa lên Hệ thống để lọc ảo.',
      howItWorks: [
        'Đăng nhập Hệ thống thisinh.thitotnghiepthpt.edu.vn bằng CCCD + mật khẩu + mã xác thực.',
        'Vào mục "Đăng ký thông tin xét tuyển", thêm Mã trường, Mã ngành, Phương thức/Tổ hợp và xếp thứ tự từ NV1 (yêu thích nhất) trở xuống.',
        'Lưu ý giới hạn theo Thông tư 06/2026: tối đa 15 nguyện vọng, riêng nhóm ngành Sư phạm chỉ xét từ NV1 đến NV5.',
        'Thí sinh được điều chỉnh, thêm/xóa không giới hạn số lần trong thời gian mở cổng đến trước 16h30 ngày 13/07/2027.'
      ],
      whereDetailed: 'Thực hiện trực tuyến hoàn toàn tại Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT (học sinh có thể nhờ điểm tiếp nhận trường THPT hỗ trợ thao tác nếu cần).',
      registerLinks: [
        { label: 'Đăng ký Nguyện vọng (Bộ GD&ĐT)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Tra mã ngành & Đề án trường', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'info' },
        { label: 'Văn bản chỉ đạo Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-07',
    year: 2027,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '06/07 – 17h00 ngày 20/07/2027',
    startDate: '2027-07-06',
    endDate: '2027-07-20',
    title: 'Tải & cập nhật minh chứng chứng chỉ ngoại ngữ / quốc tế (IELTS, SAT…)',
    actionRequired: 'Kiểm tra và cập nhật minh chứng quy đổi điểm ngoại ngữ hoặc chứng chỉ quốc tế lên hệ thống theo hướng dẫn của trường.',
    whereToSubmit: 'Hệ thống Bộ GD&ĐT & cổng trường xét tuyển.',
    detail: {
      whatIsIt: 'Thời hạn bổ sung/đối chiếu bản chụp chứng chỉ ngoại ngữ quốc tế (IELTS, TOEFL iBT, HSK, JLPT...) hoặc SAT/ACT để hưởng quyền miễn thi/quy đổi điểm tiếng Anh hoặc cộng điểm khuyến khích.',
      howItWorks: [
        'Chuẩn bị bản scan/ảnh rõ nét chứng chỉ còn thời hạn 2 năm và bảng điểm điện tử để tra cứu xác thực.',
        'Tải lên mục minh chứng trên cổng xét tuyển riêng của từng trường ĐH (nếu trường yêu cầu) đồng thời kiểm tra ghi nhận trên Hệ thống Bộ GD&ĐT.',
        'Kiểm tra quy tắc chống cộng kép: nếu đã quy đổi IELTS thành điểm môn Tiếng Anh thì không cộng thêm điểm thưởng IELTS.'
      ],
      whereDetailed: 'Thực hiện trực tuyến trên Hệ thống Bộ GD&ĐT và cổng minh chứng riêng của các trường có xét quy đổi/cộng điểm chứng chỉ.',
      registerLinks: [
        { label: 'Cập nhật minh chứng (Bộ GD&ĐT)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-06',
    year: 2027,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: 'Trước ngày 09/07/2027',
    startDate: '2027-07-09',
    endDate: '2027-07-09',
    title: 'Bộ GD&ĐT công bố điểm sàn khối Sư phạm, Sức khỏe & Pháp luật',
    actionRequired: 'Đối chiếu ngưỡng đảm bảo chất lượng đầu vào trước khi khóa nguyện vọng ngày 13/07; các trường công bố điểm sàn trường trước 17h00 ngày 10/07/2027.',
    whereToSubmit: 'Cổng thông tin Bộ GD&ĐT & website từng trường.',
    detail: {
      whatIsIt: 'Ngưỡng đảm bảo chất lượng đầu vào (điểm sàn tối thiểu) do Bộ GD&ĐT quy định bắt buộc cho khối ngành Đào tạo giáo viên (Sư phạm), Sức khỏe (có chứng chỉ hành nghề) và Luật, cùng điểm sàn chung từng trường ĐH.',
      howItWorks: [
        'Theo dõi thông báo điểm sàn Bộ GD&ĐT trước ngày 09/07 và điểm nhận hồ sơ của từng trường trước 17h00 ngày 10/07.',
        'So sánh tổng điểm (gồm điểm thi/học bạ + điểm ưu tiên) của bản thân với mức sàn.',
        'Nếu nguyện vọng nào thấp hơn điểm sàn, hãy điều chỉnh thay thế trước 16h30 ngày 13/07 để tránh trượt oan.'
      ],
      whereDetailed: 'Theo dõi thông báo công khai trực tuyến trên Cổng thông tin Bộ GD&ĐT và mục Tuyển sinh của các trường đại học.',
      registerLinks: [
        { label: 'Điều chỉnh NV trên Cổng Thí sinh', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Thông báo Điểm sàn (moet.gov.vn)', url: 'https://moet.gov.vn', kind: 'info' },
        { label: 'Trang Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-08',
    year: 2027,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '14/07 – 17h00 ngày 20/07/2027',
    startDate: '2027-07-14',
    endDate: '2027-07-20',
    deadlineNote: 'Bắt buộc',
    title: 'Nộp lệ phí xét tuyển trực tuyến theo số lượng nguyện vọng',
    actionRequired: 'Thanh toán lệ phí xét tuyển trực tuyến đúng hạn để toàn bộ nguyện vọng được đưa vào xét tuyển.',
    whereToSubmit: 'Cổng thanh toán trực tuyến trên Hệ thống Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Nghĩa vụ thanh toán lệ phí xét tuyển đại học theo số lượng nguyện vọng đã đăng ký; các nguyện vọng chỉ hợp lệ khi hệ thống ghi nhận trạng thái đã thanh toán.',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> menu bên trái chọn "Đăng ký thông tin xét tuyển" -> bấm nút "Thanh toán".',
        'Kiểm tra tổng số nguyện vọng và số tiền hệ thống tính tự động rồi bấm "Xác nhận thanh toán".',
        'Chọn kênh thanh toán trực tuyến (thẻ ngân hàng nội địa/quốc tế, VNPT Money, MoMo hoặc cổng thanh toán tích hợp của Bộ GD&ĐT).',
        'Kiểm tra lại trạng thái chuyển thành "Đã ghi nhận NV - NV đã được thanh toán" trước 17h00 ngày 20/07/2027.'
      ],
      whereDetailed: 'Thanh toán trực tuyến ngay trên Hệ thống Quản lý thi của Bộ GD&ĐT (theo phân lịch từng cụm tỉnh/thành phố để tránh nghẽn mạng).',
      feeOrNote: 'Thông thường khoảng 20.000đ / 1 nguyện vọng (theo thông báo lệ phí từng năm của Bộ GD&ĐT & Bộ Tài chính).',
      registerLinks: [
        { label: 'Thanh toán Lệ phí (Bộ GD&ĐT)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Hướng dẫn Thanh toán Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-09',
    year: 2027,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: '06/08 – 17h00 ngày 10/08/2027',
    startDate: '2027-08-06',
    endDate: '2027-08-10',
    title: 'Xử lý nguyện vọng & Lọc ảo toàn quốc đợt 1',
    actionRequired: 'Bộ GD&ĐT và các trường chạy lọc ảo xác định nguyện vọng cao nhất thí sinh trúng tuyển.',
    whereToSubmit: 'Hệ thống lọc ảo chung của Bộ GD&ĐT (thí sinh không cần thao tác).',
    detail: {
      whatIsIt: 'Quy trình kỹ thuật chạy song song nhiều vòng lọc ảo giữa Bộ GD&ĐT và 2 nhóm trường miền Bắc/miền Nam để mỗi thí sinh chỉ trúng tuyển duy nhất 1 nguyện vọng có thứ tự ưu tiên cao nhất đủ điểm.',
      howItWorks: [
        'Hệ thống xét lần lượt từ NV1 trở xuống; khi đã đỗ ở NV cao hơn thì các NV xếp sau tự động dừng xét để nhường chỉ tiêu cho thí sinh khác.',
        'Trong khoảng thời gian này thí sinh không cần thao tác gì thêm, chỉ giữ liên lạc và chờ ngày công bố điểm chuẩn.'
      ],
      whereDetailed: 'Hệ thống xử lý tập trung của Bộ GD&ĐT phối hợp với toàn bộ các trường ĐH/CĐ trên cả nước.',
      registerLinks: [
        { label: 'Cổng Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Thông tin Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-10',
    year: 2027,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: '12/08/2027',
    startDate: '2027-08-12',
    endDate: '2027-08-12',
    title: 'Công bố điểm chuẩn & danh sách trúng tuyển đợt 1 năm 2027',
    actionRequired: 'Tra cứu kết quả trúng tuyển chính thức trên website trường và Hệ thống Bộ GD&ĐT.',
    whereToSubmit: 'Website tuyển sinh của trường đại học & Hệ thống Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Ngày toàn bộ các trường đại học công bố điểm chuẩn trúng tuyển chính thức đợt 1 theo mọi phương thức xét tuyển và danh sách thí sinh đỗ.',
      howItWorks: [
        'Đăng nhập Hệ thống Bộ GD&ĐT -> chọn "Tra cứu kết quả xét tuyển" để xem trạng thái Trúng tuyển tại nguyện vọng nào.',
        'Truy cập website trường trúng tuyển để xem tiêu chí phụ (nếu đồng điểm) và tải Giấy báo trúng tuyển / hướng dẫn nhập học.'
      ],
      whereDetailed: 'Tra cứu trực tuyến tại Hệ thống Bộ GD&ĐT và trang tuyển sinh của các trường đại học bạn đã đặt nguyện vọng.',
      registerLinks: [
        { label: 'Tra cứu Kết quả trên Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Danh bạ Cổng 300 trường Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-11',
    year: 2027,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: 'Trước 16h30 ngày 19/08/2027',
    startDate: '2027-08-19',
    endDate: '2027-08-19',
    deadlineNote: 'Bắt buộc',
    title: 'Xác nhận nhập học trực tuyến đợt 1',
    actionRequired: 'Bấm xác nhận nhập học trực tuyến trên Hệ thống Bộ GD&ĐT trước 16h30 ngày 19/08/2027; quá hạn coi như từ chối trúng tuyển.',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Thủ tục pháp lý bắt buộc trên Hệ thống Bộ GD&ĐT để chính thức giữ chỗ trúng tuyển đợt 1. Nếu không bấm xác nhận trước giờ chốt, kết quả trúng tuyển sẽ bị hủy tự động.',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> vào mục "Tra cứu kết quả xét tuyển".',
        'Nhấn nút "Xác nhận nhập học" tại nguyện vọng trúng tuyển và bấm Đồng ý xác nhận.',
        'Lưu ý: Một khi đã xác nhận nhập học đợt 1, hệ thống sẽ khóa quyền tham gia xét tuyển các đợt bổ sung.'
      ],
      whereDetailed: 'Thực hiện trực tuyến duy nhất trên Hệ thống Quản lý thi & Tuyển sinh của Bộ GD&ĐT.',
      registerLinks: [
        { label: 'Xác nhận Nhập học Trực tuyến', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Quy định Nhập học Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm27-12',
    year: 2027,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: 'Từ 08h00 ngày 20/08/2027',
    startDate: '2027-08-20',
    endDate: '2027-12-31',
    title: 'Xét tuyển bổ sung & làm thủ tục nhập học trực tiếp',
    actionRequired: 'Thí sinh trúng tuyển đợt 1 nộp hồ sơ giấy nhập học theo lịch trường; thí sinh chưa trúng tuyển theo dõi thông báo xét bổ sung.',
    whereToSubmit: 'Trực tiếp / trực tuyến tại các trường đại học.',
    detail: {
      whatIsIt: 'Giai đoạn hoàn tất thủ tục trở thành tân sinh viên (đóng học phí kỳ 1, nộp hồ sơ giấy, đăng ký KTX) và cơ hội xét tuyển bổ sung cho thí sinh chưa trúng tuyển hoặc chưa xác nhận nhập học đợt 1.',
      howItWorks: [
        'Tân sinh viên chuẩn bị bộ hồ sơ nhập học ở Tab 4.3 (Học bạ, Giấy CN tốt nghiệp tạm thời, Giấy báo trúng tuyển, CCCD, Giấy khai sinh, Sơ yếu lý lịch, NVQS nếu là nam).',
        'Thí sinh xét tuyển bổ sung theo dõi danh sách các trường còn chỉ tiêu và nộp hồ sơ trực tiếp theo thông báo từng trường.'
      ],
      whereDetailed: 'Tại Phòng Công tác sinh viên / Ban Tuyển sinh của từng trường đại học trúng tuyển (tra chi tiết từng trường ở Tab 4.4 bên cạnh).',
      registerLinks: [
        { label: 'Danh sách Trường xét bổ sung Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  }
];

export const ADMISSIONS_TIMELINE_2026: AdmissionsMilestone[] = [
  {
    id: 'm26-01',
    year: 2026,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: '01/2026 – 07/2026',
    startDate: '2026-01-01',
    endDate: '2026-07-15',
    title: 'Đăng ký & dự thi các kỳ thi riêng (V-ACT, HSA, TSA, V-SAT, SPT, H-SCA)',
    actionRequired: 'Tạo tài khoản, chọn đợt thi/ca thi và nộp lệ phí trên cổng riêng của từng đơn vị tổ chức thi (V-SAT kéo dài đến tháng 07/2026).',
    whereToSubmit: 'Cổng thi của ĐHQG-HCM, ĐHQG-HN, ĐHBK Hà Nội, ĐHSP HN/TP.HCM hoặc trường thành viên V-SAT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Hệ thống 6 kỳ thi đánh giá năng lực/tư duy dân sự lớn năm 2026 giúp thí sinh có thêm tổ hợp và cơ hội trúng tuyển sớm hoặc kết hợp bên cạnh điểm thi tốt nghiệp THPT.',
      howItWorks: [
        'Đăng ký tài khoản online bằng CCCD trên cổng từng kỳ thi (V-ACT, HSA, TSA, V-SAT, SPT, H-SCA).',
        'Chọn ca thi / cụm thi gần tỉnh thành sinh sống và thanh toán lệ phí trực tuyến đúng hạn.',
        'Dự thi trên máy tính (HSA, TSA, V-SAT, H-SCA) hoặc trên giấy (V-ACT, SPT), dùng phiếu điểm cao nhất xét tuyển.'
      ],
      whereDetailed: 'Các điểm thi liên kết tại Hà Nội, TP.HCM, Đà Nẵng, Huế, Cần Thơ, Hải Phòng, Thái Nguyên, Thanh Hóa, Nghệ An, Đắk Lắk và các trường thành viên.',
      feeOrNote: 'V-ACT 360.000đ · TSA 500.000đ · HSA 600.000đ · SPT ~250.000đ/môn · H-SCA 300.000–700.000đ/môn · V-SAT 200.000–250.000đ/môn.',
      registerLinks: SEPARATE_EXAMS_REGISTER_LINKS,
      infoLinks: SEPARATE_EXAMS_INFO_LINKS
    }
  },
  {
    id: 'm26-02',
    year: 2026,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: '15/03 – 15/04/2026',
    startDate: '2026-03-15',
    endDate: '2026-04-15',
    title: 'Sơ tuyển vào các trường Công an nhân dân (khối CAND)',
    actionRequired: 'Mang CCCD, học bạ, giấy khám sức khỏe đến Công an xã/phường nơi thường trú để làm hồ sơ sơ tuyển.',
    whereToSubmit: 'Công an xã/phường nơi thường trú.',
    detail: {
      whatIsIt: 'Vòng thẩm tra bắt buộc về tiêu chuẩn chính trị, đạo đức, học lực và sức khỏe đối với mọi thí sinh dự tuyển các Học viện, Trường Đại học Công an nhân dân.',
      howItWorks: [
        'Thí sinh KHÔNG đăng ký tự do trên mạng mà phải trực tiếp đến Công an xã/phường/thị trấn nơi thường trú đăng ký nguyện vọng và kê khai lý lịch.',
        'Điều kiện cơ bản: Công dân VN không quá 22 tuổi (<=25 với dân tộc thiểu số), học lực từ Khá trở lên, các môn thuộc tổ hợp đạt >= 7.0 điểm.',
        'Thực hiện khám sức khỏe (chiều cao, cân nặng, thị lực, hình xăm...) và thẩm tra lý lịch 3 đời theo lịch của Công an địa phương.'
      ],
      whereDetailed: 'Tại trụ sở Công an xã, phường, thị trấn nơi thí sinh đăng ký hộ khẩu thường trú (trước ngày 15/04/2026).',
      registerLinks: [
        { label: 'HV An ninh nhân dân', url: 'https://hvannd.edu.vn', kind: 'register' },
        { label: 'HV Cảnh sát nhân dân', url: 'https://hvcsnd.edu.vn', kind: 'register' },
        { label: 'ĐH An ninh nhân dân', url: 'https://dhannd.bocongan.gov.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'HV Chính trị CAND', url: 'https://hvctcand.bocongan.gov.vn', kind: 'info' },
        { label: 'ĐH Cảnh sát nhân dân', url: 'https://pup.edu.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-03',
    year: 2026,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: '01/05 – 20/05/2026',
    startDate: '2026-05-01',
    endDate: '2026-05-20',
    title: 'Cấp tài khoản Hệ thống tuyển sinh cho thí sinh tự do',
    actionRequired: 'Thí sinh đã tốt nghiệp THPT các năm trước đến điểm tiếp nhận của Sở GD&ĐT để nhận tài khoản.',
    whereToSubmit: 'Điểm tiếp nhận hồ sơ do Sở GD&ĐT quy định.',
    detail: {
      whatIsIt: 'Cấp tài khoản đăng nhập hệ thống thisinh.thitotnghiepthpt.edu.vn cho thí sinh tự do (đã tốt nghiệp THPT các năm trước) để dự thi lại hoặc đăng ký xét tuyển đại học.',
      howItWorks: [
        'Chuẩn bị Phiếu đăng ký (Mẫu số 1), bản sao công chứng Bằng tốt nghiệp THPT, học bạ và 2 ảnh thẻ 4x6.',
        'Nộp tại điểm tiếp nhận hồ sơ của Sở GD&ĐT nơi cư trú để được nhập dữ liệu và cấp tài khoản + mật khẩu đăng nhập hệ thống.'
      ],
      whereDetailed: 'Tại Điểm tiếp nhận hồ sơ tuyển sinh (thường là trường THPT hoặc Trung tâm GDTX) do Sở GD&ĐT tỉnh/thành phố công bố.',
      registerLinks: [
        { label: 'Hệ thống Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-04',
    year: 2026,
    phase: 'TRUOC_THI',
    phaseLabel: 'Trước kỳ thi THPT',
    dateRange: 'Trước 17h00 ngày 06/06/2026',
    startDate: '2026-06-06',
    endDate: '2026-06-06',
    deadlineNote: 'Bắt buộc',
    title: 'Rà soát kết quả học tập (học bạ) cấp THPT trên Hệ thống',
    actionRequired: 'Kiểm tra điểm học bạ 3 năm trên Hệ thống tuyển sinh chung để kịp thời điều chỉnh sai sót.',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Kiểm tra tính chính xác của dữ liệu học bạ lớp 10–12 và thông tin ưu tiên khu vực/đối tượng đã cập nhật trên Hệ thống Bộ GD&ĐT.',
      howItWorks: [
        'Đăng nhập Cổng Thí sinh bằng số CCCD + mật khẩu do trường cấp.',
        'Đối chiếu từng cột điểm tổng kết từng môn lớp 10, 11, 12; báo ngay trường THPT nếu thấy chênh lệch để sửa trước 17h00 ngày 06/06.'
      ],
      whereDetailed: 'Trực tuyến trên Hệ thống Bộ GD&ĐT hoặc đối soát tại Văn phòng trường THPT.',
      registerLinks: [
        { label: 'Đăng nhập Rà soát Học bạ', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-05',
    year: 2026,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: '10/06 – 12/06/2026',
    startDate: '2026-06-10',
    endDate: '2026-06-12',
    deadlineNote: 'Kỳ thi chính',
    title: 'Kỳ thi Tốt nghiệp THPT 2026 (làm thủ tục 10/06, thi chính thức 11–12/06)',
    actionRequired: 'Thí sinh làm thủ tục dự thi ngày 10/06 và thi các môn tốt nghiệp trong 2 ngày 11–12/06/2026.',
    whereToSubmit: 'Điểm thi THPT theo phân công của Sở GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Kỳ thi Tốt nghiệp THPT chính thức năm 2026 theo Chương trình GDPT 2018 với 4 môn thi (Văn, Toán và 2 môn tự chọn).',
      howItWorks: [
        'Ngữ văn: Tự luận 120 phút (Đọc hiểu ngữ liệu ngoài SGK + Viết).',
        'Toán (90 phút) & 2 môn tự chọn (mỗi môn 50 phút): Thi trắc nghiệm gồm 3 dạng câu hỏi (Nhiều lựa chọn, Đúng/Sai 4 ý, Trả lời ngắn).',
        'Chiều 10/06 làm thủ tục phòng thi; ngày 11–12/06 dự thi chính thức.'
      ],
      whereDetailed: 'Tại Điểm thi THPT ghi trên Giấy báo dự thi do Sở GD&ĐT từng tỉnh/thành phố sắp xếp.',
      registerLinks: [
        { label: 'Cổng Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Thông tin Kỳ thi Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-06',
    year: 2026,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: '17/06 – 21/06/2026',
    startDate: '2026-06-17',
    endDate: '2026-06-21',
    title: 'Thực hành đăng ký & điều chỉnh nguyện vọng (chạy thử nghiệm)',
    actionRequired: 'Đăng nhập Cổng thông tin tuyển sinh Bộ GD&ĐT để tập đặt thứ tự nguyện vọng trước khi mở cổng chính thức.',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Đợt chạy thử nghiệm giao diện đăng ký nguyện vọng của Bộ GD&ĐT giúp thí sinh làm quen thao tác trước kỳ xét tuyển chính thức (dữ liệu thử sẽ được xóa sau khi kết thúc).',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> thử chọn mã trường, mã ngành, thứ tự nguyện vọng.',
        'Kiểm tra xem tài khoản đăng nhập có hoạt động ổn định trước khi bước vào giai đoạn chính thức đầu tháng 07.'
      ],
      whereDetailed: 'Thực hiện trực tuyến tại Cổng Thí sinh của Bộ GD&ĐT.',
      registerLinks: [
        { label: 'Thực hành trên Cổng Thí sinh', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Hướng dẫn Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-07',
    year: 2026,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: 'Trước 17h00 ngày 20/06/2026',
    startDate: '2026-06-20',
    endDate: '2026-06-20',
    deadlineNote: 'Hạn chót',
    title: 'Nộp hồ sơ Xét tuyển thẳng, Ưu tiên xét tuyển & minh chứng quy đổi (IELTS/SAT)',
    actionRequired: 'Nộp hồ sơ minh chứng giải HSG quốc gia/tỉnh, chứng chỉ ngoại ngữ quốc tế hoặc SAT/ACT theo thông báo từng trường.',
    whereToSubmit: 'Nộp trực tuyến hoặc trực tiếp tại trường đại học xét tuyển.',
    isCritical: true,
    detail: {
      whatIsIt: 'Mốc chốt nộp hồ sơ xét tuyển thẳng/ưu tiên xét tuyển và tải minh chứng quy đổi điểm chứng chỉ ngoại ngữ quốc tế (IELTS, SAT...) theo thông báo của từng đại học.',
      howItWorks: [
        'Nộp hồ sơ trực tuyến trên cổng tuyển sinh riêng của trường ĐH hoặc qua bưu điện/trực tiếp tại Phòng Đào tạo.',
        'Các trường công bố kết quả xét tuyển thẳng trước 30/06 để thí sinh biết trước khi xếp nguyện vọng tháng 07.'
      ],
      whereDetailed: 'Tại cổng tuyển sinh trực tuyến / Phòng Đào tạo của trường đại học mục tiêu.',
      registerLinks: [
        { label: 'Tra cổng trường Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'register' },
        { label: 'Cổng Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Quy chế Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-08',
    year: 2026,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: '20/06 – 21/06/2026',
    startDate: '2026-06-20',
    endDate: '2026-06-21',
    title: 'Kỳ thi Đánh giá tuyển sinh Bộ Công An (CA1–CA4)',
    actionRequired: 'Làm thủ tục ngày 20/06 và làm bài thi chính thức sáng 21/06/2026 (180 phút).',
    whereToSubmit: 'Các học viện, trường CAND khu vực phía Bắc & phía Nam.',
    detail: {
      whatIsIt: 'Kỳ thi đánh giá năng lực riêng do Bộ Công An tổ chức cho thí sinh đã đạt vòng sơ tuyển, chiếm tỷ trọng quyết định trong công thức điểm xét tuyển các trường Công an nhân dân.',
      howItWorks: [
        'Thi viết trên giấy tổng 180 phút (thang 100 điểm) gồm 3 phần:',
        'Phần 1 Tự luận bắt buộc (25đ · 90 phút): Ngữ văn (Nghị luận xã hội).',
        'Phần 2 Trắc nghiệm bắt buộc (60đ · 90 phút chung với Phần 3): Toán (35 câu/35đ), Lịch sử (10 câu/10đ), Tiếng Anh (20 câu/15đ).',
        'Phần 3 Trắc nghiệm tự chọn (15đ · 15 câu): Thí sinh chọn 1 mã đề CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học) hoặc CA4 (Địa lý).'
      ],
      whereDetailed: 'Phía Bắc (từ Huế trở ra): Các điểm thi tại Hà Nội (HV ANND 125 Trần Phú Hà Đông, HV CSND Đông Ngạc, HV CT CAND). Phía Nam (từ Đà Nẵng trở vào): ĐH ANND (Km18 Xa lộ Hà Nội, TP. Thủ Đức, TP.HCM), ĐH CSND & CĐ CSND II.',
      registerLinks: [
        { label: 'HV An ninh nhân dân', url: 'https://hvannd.edu.vn', kind: 'register' },
        { label: 'HV Cảnh sát nhân dân', url: 'https://hvcsnd.edu.vn', kind: 'register' },
        { label: 'ĐH An ninh nhân dân', url: 'https://dhannd.bocongan.gov.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'HV Chính trị CAND', url: 'https://hvctcand.bocongan.gov.vn', kind: 'info' },
        { label: 'ĐH Cảnh sát nhân dân', url: 'https://pup.edu.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-09',
    year: 2026,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '01/07/2026',
    startDate: '2026-07-01',
    endDate: '2026-07-05',
    title: 'Công bố điểm thi tốt nghiệp THPT 2026 (phúc khảo 01–05/07)',
    actionRequired: 'Tra cứu điểm thi chính thức; nộp đơn phúc khảo từ 01/07 đến 05/07/2026 nếu có nhu cầu.',
    whereToSubmit: 'Cổng tra cứu Sở GD&ĐT & Hệ thống Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Thời điểm Bộ GD&ĐT và các Sở GD&ĐT công bố điểm từng bài thi Tốt nghiệp THPT 2026 để thí sinh tính tổng điểm xét tuyển và nộp đơn phúc khảo (nếu chênh lệch kỳ vọng).',
      howItWorks: [
        'Tra cứu điểm bằng số CCCD/Số báo danh trên Hệ thống Bộ GD&ĐT hoặc website Sở GD&ĐT.',
        'Nếu muốn phúc khảo, nộp đơn xin phúc khảo tại trường THPT nơi nộp hồ sơ ĐKDT từ 01/07 đến 05/07.'
      ],
      whereDetailed: 'Tra cứu online tại thisinh.thitotnghiepthpt.edu.vn; nộp đơn phúc khảo trực tiếp tại trường THPT/Sở GD&ĐT.',
      registerLinks: [
        { label: 'Tra điểm trên Cổng Thí sinh', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-10',
    year: 2026,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '02/07 – 17h00 ngày 14/07/2026',
    startDate: '2026-07-02',
    endDate: '2026-07-14',
    deadlineNote: 'Quan trọng nhất',
    title: 'Đăng ký, điều chỉnh & bổ sung nguyện vọng xét tuyển chính thức',
    actionRequired: 'Đặt tất cả nguyện vọng (THPT, ĐGNL, V-SAT, Học bạ) lên hệ thống chung — lưu ý Thông tư 06/2026/TT-BGDĐT giới hạn tối đa 15 nguyện vọng, ngành Sư phạm xét NV 1–5.',
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Cổng đăng ký & sắp xếp toàn bộ nguyện vọng xét tuyển đại học/cao đẳng năm 2026 trên Hệ thống chung của Bộ GD&ĐT.',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> vào mục "Đăng ký thông tin xét tuyển".',
        'Xếp tối đa 15 nguyện vọng từ cao xuống thấp theo mức độ ưu tiên; lưu ý nhóm ngành Sư phạm chỉ xét từ NV1 đến NV5.',
        'Có thể sửa không giới hạn số lần đến 17h00 ngày 14/07/2026.'
      ],
      whereDetailed: 'Trực tuyến hoàn toàn tại Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.',
      registerLinks: [
        { label: 'Đăng ký Nguyện vọng (Bộ GD&ĐT)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Tra mã ngành & Đề án trường', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-11',
    year: 2026,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '08/07/2026',
    startDate: '2026-07-08',
    endDate: '2026-07-08',
    title: 'Bộ GD&ĐT công bố điểm sàn khối Sức khỏe, Sư phạm & Luật',
    actionRequired: 'Kiểm tra ngưỡng đảm bảo chất lượng đầu vào trước khi chốt nguyện vọng ngày 14/07.',
    whereToSubmit: 'Thông báo chính thức từ Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Ngưỡng điểm sàn tối thiểu của Bộ GD&ĐT áp dụng cho các ngành Sư phạm, Y Dược (khối Sức khỏe có chứng chỉ hành nghề) và Luật năm 2026.',
      howItWorks: [
        'Đối chiếu điểm thi THPT + ưu tiên của mình với ngưỡng sàn từng ngành.',
        'Điều chỉnh hoặc bổ sung nguyện vọng an toàn trước 17h00 ngày 14/07 nếu điểm thấp hơn sàn.'
      ],
      whereDetailed: 'Theo dõi thông báo trên cổng Bộ GD&ĐT và website các trường đại học.',
      registerLinks: [
        { label: 'Điều chỉnh NV trên Cổng Thí sinh', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Văn bản Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-12',
    year: 2026,
    phase: 'SAU_CO_DIEM',
    phaseLabel: 'Sau có điểm thi',
    dateRange: '15/07 – 17h00 ngày 21/07/2026',
    startDate: '2026-07-15',
    endDate: '2026-07-21',
    deadlineNote: 'Bắt buộc',
    title: 'Nộp lệ phí xét tuyển trực tuyến theo số lượng nguyện vọng',
    actionRequired: 'Thanh toán lệ phí trực tuyến đúng hạn; nếu chưa nộp lệ phí thì các nguyện vọng sẽ không hợp lệ.',
    whereToSubmit: 'Cổng thanh toán trực tuyến trên Hệ thống Bộ GD&ĐT.',
    isCritical: true,
    detail: {
      whatIsIt: 'Nộp lệ phí xét tuyển trực tuyến để hợp lệ hóa toàn bộ danh sách nguyện vọng đã đăng ký trên Hệ thống Bộ GD&ĐT.',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> chọn "Đăng ký thông tin xét tuyển" -> nhấn nút "Thanh toán".',
        'Xác nhận số tiền và thanh toán qua ngân hàng/VNPT Money/MoMo/ví điện tử liên kết.',
        'Đảm bảo trạng thái chuyển thành "Đã ghi nhận NV - NV đã được thanh toán".'
      ],
      whereDetailed: 'Thanh toán online trực tiếp trên Hệ thống Quản lý thi Bộ GD&ĐT.',
      feeOrNote: 'Tính theo số lượng nguyện vọng đã đặt; bắt buộc hoàn tất trước 17h00 ngày 21/07/2026.',
      registerLinks: [
        { label: 'Thanh toán Lệ phí (Bộ GD&ĐT)', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-13',
    year: 2026,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: '04/08 – 09/08/2026',
    startDate: '2026-08-04',
    endDate: '2026-08-09',
    title: 'Xử lý nguyện vọng & Lọc ảo toàn quốc đợt 1',
    actionRequired: 'Hệ thống Bộ GD&ĐT và các trường chạy lọc ảo xác định nguyện vọng trúng tuyển cao nhất.',
    whereToSubmit: 'Hệ thống lọc ảo chung của Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Các vòng xử lý nguyện vọng & lọc ảo toàn quốc nhằm xác định chính xác 1 nguyện vọng trúng tuyển cao nhất cho mỗi thí sinh.',
      howItWorks: [
        'Hệ thống tự động rà soát từ NV1 đến NV15; thí sinh không phải thao tác gì thêm trong khung thời gian này.'
      ],
      whereDetailed: 'Hệ thống lọc ảo chung của Bộ GD&ĐT và các cụm trường ĐH.',
      registerLinks: [
        { label: 'Cổng Thí sinh Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Trang Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-14',
    year: 2026,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: 'Trước 17h00 ngày 13/08/2026',
    startDate: '2026-08-13',
    endDate: '2026-08-13',
    title: 'Các trường đại học công bố điểm chuẩn & danh sách trúng tuyển đợt 1',
    actionRequired: 'Tra cứu kết quả trúng tuyển trên website từng trường và trên hệ thống Bộ GD&ĐT.',
    whereToSubmit: 'Website tuyển sinh của trường đại học & Hệ thống Bộ GD&ĐT.',
    detail: {
      whatIsIt: 'Công bố điểm trúng tuyển đợt 1 chính thức của toàn bộ các trường đại học trên cả nước.',
      howItWorks: [
        'Đăng nhập Hệ thống Bộ GD&ĐT xem kết quả Trúng tuyển chính thức.',
        'Mở website trường đỗ để tải Giấy báo trúng tuyển và xem lịch nộp hồ sơ nhập học.'
      ],
      whereDetailed: 'Hệ thống Bộ GD&ĐT và website tuyển sinh từng trường đại học.',
      registerLinks: [
        { label: 'Tra cứu Kết quả trên Bộ GD&ĐT', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Danh bạ Trường Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-15',
    year: 2026,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: 'Trước 17h00 ngày 21/08/2026',
    startDate: '2026-08-21',
    endDate: '2026-08-21',
    deadlineNote: 'Bắt buộc',
    title: 'Xác nhận nhập học trực tuyến đợt 1',
    actionRequired: 'Bấm xác nhận nhập học trên Hệ thống Bộ GD&ĐT trước 17h00 ngày 21/08/2026; quá hạn coi như từ chối trúng tuyển.',
    whereToSubmit: 'Hệ thống Bộ GD&ĐT (trực tuyến).',
    isCritical: true,
    detail: {
      whatIsIt: 'Xác nhận trực tuyến trên Hệ thống Bộ GD&ĐT để giữ suất trúng tuyển đợt 1 trước khi nộp hồ sơ nhập học giấy tại trường.',
      howItWorks: [
        'Đăng nhập thisinh.thitotnghiepthpt.edu.vn -> "Tra cứu kết quả xét tuyển" -> bấm "Xác nhận nhập học".',
        'Khi đã xác nhận sẽ không tham gia xét tuyển bổ sung ở trường khác.'
      ],
      whereDetailed: 'Thực hiện trực tuyến tại Cổng Thí sinh của Bộ GD&ĐT.',
      registerLinks: [
        { label: 'Xác nhận Nhập học Trực tuyến', url: 'https://thisinh.thitotnghiepthpt.edu.vn', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  },
  {
    id: 'm26-16',
    year: 2026,
    phase: 'NHAP_HOC',
    phaseLabel: 'Lọc ảo & Nhập học',
    dateRange: 'Từ 22/08/2026',
    startDate: '2026-08-22',
    endDate: '2026-12-31',
    title: 'Nộp hồ sơ nhập học trực tiếp & Xét tuyển bổ sung',
    actionRequired: 'Tân sinh viên nộp hồ sơ giấy tại trường trúng tuyển; các trường xét tuyển bổ sung nếu còn chỉ tiêu.',
    whereToSubmit: 'Trực tiếp tại trường đại học.',
    detail: {
      whatIsIt: 'Làm thủ tục nhập học trực tiếp tại trường đại học đã xác nhận (hoặc nộp hồ sơ xét tuyển bổ sung cho thí sinh chưa trúng tuyển đợt 1).',
      howItWorks: [
        'Nộp đầy đủ hồ sơ giấy theo danh mục Checklist ở Tab 4.3.',
        'Theo dõi cổng tuyển sinh các trường còn thiếu chỉ tiêu để đăng ký xét bổ sung.'
      ],
      whereDetailed: 'Tại Phòng Công tác sinh viên / Ban Tuyển sinh của trường đại học trúng tuyển.',
      registerLinks: [
        { label: 'Danh sách Trường Bộ GD&ĐT', url: 'https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc', kind: 'register' }
      ],
      infoLinks: [
        { label: 'Cổng Thông tin Bộ GD&ĐT', url: 'https://moet.gov.vn', kind: 'info' }
      ]
    }
  }
];

export const SEPARATE_EXAMS_LIST: SeparateExam[] = [
  {
    id: 'exam-vact',
    examCategory: 'SEPARATE_EXAM',
    code: 'V-ACT (ĐHQG-HCM)',
    name: 'Kỳ thi Đánh giá năng lực ĐHQG TP.HCM',
    organizer: 'Đại học Quốc gia TP.HCM',
    regions: ['NAM', 'TRUNG'],
    regionLabel: 'Miền Nam & Miền Trung – Tây Nguyên',
    formatAndScale: '120 câu trắc nghiệm giấy (150 phút) · Thang 1.200 điểm',
    officialPortal: 'https://thinangluc.vnuhcm.edu.vn',
    whatIsIt: 'Kỳ thi Đánh giá năng lực (V-ACT) lớn nhất khu vực phía Nam & miền Trung do ĐHQG-HCM chủ trì, đánh giá tư duy logic, năng lực ngôn ngữ và khả năng giải quyết vấn đề để học đại học — hơn 100 trường ĐH/CĐ sử dụng kết quả xét tuyển.',
    howToTake: [
      'Thi viết trắc nghiệm khách quan trên giấy trong 150 phút với 120 câu hỏi (trọng số điểm từng câu phân hóa theo độ khó).',
      'Phần 1 — Sử dụng ngôn ngữ (60 câu): Tiếng Việt (30 câu đọc hiểu, phân tích ngữ pháp/văn bản) & Tiếng Anh (30 câu đọc hiểu, từ vựng, cấu trúc).',
      'Phần 2 — Toán học, Tư duy logic & Phân tích số liệu (30 câu): Toán ứng dụng, suy luận logic và xử lý biểu đồ/bảng số liệu.',
      'Phần 3 — Giải quyết vấn đề (30 câu): Vận dụng kiến thức thực tiễn Lý, Hóa, Sinh, Sử, Địa, GDKT&PL.'
    ],
    feeInfo: '360.000 đồng / lượt thi (thanh toán online trên cổng thinangluc.vnuhcm.edu.vn).',
    detailedVenues: [
      'Đợt 1 (15 tỉnh/thành): TP.HCM, Huế, Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng, Đồng Nai, Tây Ninh, Đồng Tháp, Vĩnh Long, An Giang, Cần Thơ, Cà Mau.',
      'Đợt 2 (9 tỉnh/thành trọng điểm): TP.HCM, Huế, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng, Đồng Nai, Đồng Tháp, An Giang.',
      'Thí sinh tự chọn tỉnh/thành thuận tiện khi đăng ký; địa chỉ trường & phòng thi cụ thể in trên Phiếu báo dự thi trước kỳ thi 1–2 tuần.'
    ],
    registerLinks: [
      { label: 'Cổng đăng ký V-ACT chính thức', url: 'https://thinangluc.vnuhcm.edu.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trung tâm Khảo thí ĐHQG-HCM (CETE)', url: 'https://cete.vnuhcm.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt 1 (lịch 2026 tham chiếu cho 2027)',
        registerWindow: '24/01 – 23/02',
        examDate: 'Đầu tháng 04 (2026: 05/04)',
        resultDate: 'Giữa tháng 04 (2026: 17/04)',
        locations: '15 tỉnh/thành: TP.HCM, Huế, Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng, Đồng Nai, Tây Ninh, Đồng Tháp, Vĩnh Long, An Giang, Cần Thơ, Cà Mau.'
      },
      {
        roundName: 'Đợt 2',
        registerWindow: 'Giữa tháng 04 (2026: 18–25/04)',
        examDate: 'Cuối tháng 05 (2026: 24/05)',
        resultDate: 'Đầu tháng 06 (2026: 06/06)',
        locations: '9 tỉnh/thành: TP.HCM, Huế, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng, Đồng Nai, Đồng Tháp, An Giang.'
      }
    ],
    keyTips: 'Hơn 100 trường ĐH/CĐ sử dụng kết quả; thi được cả 2 đợt và lấy điểm đợt cao hơn.'
  },
  {
    id: 'exam-hsa',
    examCategory: 'SEPARATE_EXAM',
    code: 'HSA (ĐHQG-HN)',
    name: 'Kỳ thi Đánh giá năng lực ĐHQG Hà Nội',
    organizer: 'Viện Đào tạo số và Khảo thí – ĐHQG Hà Nội',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Bắc Trung Bộ',
    formatAndScale: '150 câu trên máy tính (195 phút) · Thang 150 điểm',
    officialPortal: 'https://hsa.edu.vn',
    whatIsIt: 'Bài thi Đánh giá năng lực học sinh THPT (HSA) do ĐHQG Hà Nội tổ chức trên máy tính, đo lường 3 nhóm năng lực cốt lõi phục vụ tuyển sinh các trường thành viên ĐHQGHN và gần 100 đại học đối tác phía Bắc/Trung.',
    howToTake: [
      'Thi trực tiếp trên máy tính trong 195 phút, tổng 150 câu hỏi (thang 150 điểm); biết điểm ngay khi kết thúc ca thi.',
      'Phần 1 — Tư duy định lượng (Toán học & Xử lý số liệu · 50 câu / 75 phút): gồm 35 câu trắc nghiệm 4 lựa chọn + 15 câu điền đáp án.',
      'Phần 2 — Tư duy định tính (Văn học – Ngôn ngữ · 50 câu / 60 phút): trắc nghiệm khách quan 4 lựa chọn.',
      'Phần 3 — Khoa học hoặc Tiếng Anh (tự chọn · 50 câu / 60 phút): chọn 3 trong 5 chủ đề (Lý, Hóa, Sinh, Sử, Địa) hoặc chọn phần thi Tiếng Anh.',
      'Phân bổ kiến thức: ~60% lớp 12, ~30% lớp 11, ~10% lớp 10.'
    ],
    feeInfo: '600.000 đồng / lượt thi (thanh toán online thường trong vòng 96 giờ sau khi giữ ca; tối đa 2 lượt/năm cách nhau tối thiểu 28 ngày).',
    detailedVenues: [
      'Hà Nội: Viện Đào tạo số & Khảo thí (Cầu Giấy), Trung tâm Khảo thí ĐHQGHN (Khu đô thị Hòa Lạc, Thạch Thất), ĐH Khoa học Tự nhiên (Thanh Xuân) và một số điểm trường phối hợp.',
      'Các tỉnh thành: Thái Nguyên (ĐH Thái Nguyên), Hải Phòng (ĐH Sao Đỏ/đối tác), Hưng Yên (ĐH SPKT Hưng Yên, ĐH Thái Bình), Ninh Bình (ĐH Hoa Lư, ĐH SPKT Nam Định), Thanh Hóa (ĐH Hồng Đức), Nghệ An (ĐH Vinh), Hà Tĩnh (ĐH Hà Tĩnh).'
    ],
    registerLinks: [
      { label: 'Cổng đăng ký HSA (hsa.edu.vn)', url: 'https://hsa.edu.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trung tâm Khảo thí ĐHQG-HN', url: 'https://khaothi.vnu.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: '6 đợt liên tiếp',
        registerWindow: 'Mở tài khoản & chọn ca từ 01–02',
        examDate: 'Tháng 03 – 05 (2026: 07/03–24/05)',
        resultDate: 'Có điểm ngay sau thi (giấy ~14 ngày)',
        locations: 'Hà Nội (Cầu Giấy, Hòa Lạc, Thanh Xuân), Thái Nguyên, Hải Phòng, Hưng Yên, Ninh Bình, Thanh Hóa, Nghệ An, Hà Tĩnh…'
      }
    ],
    keyTips: 'Mỗi thí sinh được dự thi tối đa 2 lần/năm, 2 lần thi cách nhau ít nhất 28 ngày; chuẩn bị SĐT, email, ảnh chân dung & CCCD trước khi chọn ca.'
  },
  {
    id: 'exam-tsa',
    examCategory: 'SEPARATE_EXAM',
    code: 'TSA (ĐHBK Hà Nội)',
    name: 'Kỳ thi Đánh giá tư duy ĐH Bách khoa Hà Nội',
    organizer: 'Đại học Bách khoa Hà Nội (HUST)',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Miền Trung',
    formatAndScale: '3 phần trên máy tính (150 phút) · Thang 100 điểm',
    officialPortal: 'https://tsa.hust.edu.vn',
    whatIsIt: 'Kỳ thi Đánh giá tư duy (Thinking Skills Assessment – TSA) do ĐH Bách khoa Hà Nội tổ chức, tập trung kiểm tra năng lực tư duy bậc cao thay vì học thuộc lòng, được hơn 40 trường Kỹ thuật, CNTT, Bán dẫn & Kinh tế sử dụng.',
    howToTake: [
      'Thi trắc nghiệm khách quan trên máy tính tổng thời gian 150 phút (thang 100 điểm, chứng nhận kết quả có giá trị trong 2 năm).',
      'Phần 1 — Tư duy Toán học (60 phút): Trắc nghiệm và điền đáp án đánh giá tư duy toán, logic và xử lý số liệu.',
      'Phần 2 — Tư duy Đọc hiểu (30 phút): Trắc nghiệm đọc nhanh, phân tích & suy luận văn bản khoa học, kỹ thuật, xã hội.',
      'Phần 3 — Tư duy Khoa học / Giải quyết vấn đề (60 phút): Trắc nghiệm vận dụng khoa học tự nhiên & kỹ thuật vào tình huống thực tế.'
    ],
    feeInfo: '500.000 đồng / lượt thi (thanh toán trực tuyến khi đăng ký kíp thi trên tsa.hust.edu.vn).',
    detailedVenues: [
      'Cụm Hà Nội — Khu vực 1 (Bách khoa – Bạch Mai): ĐH Bách khoa Hà Nội, ĐH Kinh tế Quốc dân, ĐH Xây dựng Hà Nội, ĐH Thủy lợi, ĐH Kinh tế Kỹ thuật Công nghiệp.',
      'Cụm Hà Nội — Khu vực 2 (Cầu Giấy – Mỹ Đình): ĐH Công nghiệp Hà Nội, ĐH Giao thông vận tải.',
      'Cụm Hà Nội — Khu vực 3 (Thanh Xuân – Hà Đông): ĐH Phenikaa, ĐH Công nghệ GTVT, ĐH Công nghệ Đông Á, ĐH Đại Nam.',
      'Các tỉnh phối hợp: Hưng Yên, Hải Phòng, Quảng Ninh, Thái Nguyên, Lào Cai, Ninh Bình, Thanh Hóa, Nghệ An, Hà Tĩnh, Đà Nẵng…'
    ],
    registerLinks: [
      { label: 'Cổng đăng ký TSA (tsa.hust.edu.vn)', url: 'https://tsa.hust.edu.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Thông tin Tuyển sinh HUST', url: 'https://ts.hust.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt 1',
        registerWindow: '05/12 – 15/12 năm trước',
        examDate: 'Cuối tháng 01 (2026: 24–25/01)',
        resultDate: 'Sau thi ~10 ngày',
        locations: 'Khoảng 30 điểm thi: Hà Nội (3 khu vực), Hải Phòng, Thái Nguyên, Hưng Yên, Quảng Ninh, Ninh Bình, Lào Cai, Thanh Hóa, Nghệ An, Hà Tĩnh, Đà Nẵng…'
      },
      {
        roundName: 'Đợt 2',
        registerWindow: '05/02 – 15/02',
        examDate: 'Giữa tháng 03 (2026: 14–15/03)',
        resultDate: 'Sau thi ~10 ngày',
        locations: 'Các cụm điểm thi trên hệ thống đối tác HUST miền Bắc & miền Trung.'
      },
      {
        roundName: 'Đợt 3',
        registerWindow: '05/04 – 15/04',
        examDate: 'Giữa tháng 05 (2026: 16–17/05)',
        resultDate: 'Sau thi ~10 ngày',
        locations: 'Hà Nội, các tỉnh miền Bắc, Bắc Trung Bộ và Đà Nẵng.'
      }
    ],
    keyTips: 'Phù hợp khối Kỹ thuật, CNTT, Bán dẫn, Kinh tế kỹ thuật; chứng nhận có giá trị 2 năm.'
  },
  {
    id: 'exam-vsat',
    examCategory: 'SEPARATE_EXAM',
    code: 'V-SAT',
    name: 'Kỳ thi Đánh giá đầu vào Đại học trên máy tính (V-SAT)',
    organizer: 'Trung tâm Khảo thí Quốc gia (Bộ GD&ĐT) & Liên minh các trường ĐH',
    regions: ['TOAN_QUOC', 'NAM', 'BAC', 'TRUNG'],
    regionLabel: 'Toàn quốc (thi tại trường thành viên)',
    formatAndScale: 'Thi từng môn độc lập trên máy tính (8 môn) · Thang 150đ/môn',
    officialPortal: 'https://tuyensinh.ctu.edu.vn',
    portalLinks: [
      { label: 'ĐH Cần Thơ', url: 'https://tuyensinh.ctu.edu.vn' },
      { label: 'ĐH Thái Nguyên', url: 'https://vsat.tnu.edu.vn' },
      { label: 'HV Ngân hàng', url: 'https://vsat.hvnh.edu.vn' },
      { label: 'ĐH Mở TP.HCM', url: 'https://vsat.ou.edu.vn' },
      { label: 'ĐH Tài chính – Marketing', url: 'https://tuyensinh.ufm.edu.vn' },
      { label: 'ĐH Sài Gòn', url: 'https://tuyensinh.sgu.edu.vn' }
    ],
    whatIsIt: 'V-SAT (Vietnam Standardized Admission Test) là kỳ thi đánh giá đầu vào đại học trên máy tính do các trường ĐH phối hợp với Trung tâm Khảo thí Quốc gia (Bộ GD&ĐT) tổ chức, mang mã phương thức xét tuyển 416/417 được hơn 20 trường đại học công nhận lẫn nhau.',
    howToTake: [
      'Gồm 8 môn thi độc lập trên máy tính: Toán, Ngữ văn, Tiếng Anh, Vật lý, Hóa học, Sinh học, Lịch sử, Địa lý (thang điểm thô 150 điểm/môn, quy chuẩn công bằng giữa các đợt).',
      'Thí sinh chỉ cần đăng ký đúng 3 môn (hoặc những môn cần thiết) thuộc tổ hợp xét tuyển đại học mục tiêu.',
      'Định dạng câu hỏi kết hợp nhiều lựa chọn, đúng/sai, trả lời ngắn, ghép hợp; riêng Ngữ văn có phần viết luận trực tiếp trên máy tính.',
      'Tổ chức nhiều đợt từ tháng 01 đến tháng 07; được thi lại để lấy điểm cao nhất của từng môn.'
    ],
    feeInfo: 'Dao động 200.000 – 250.000 đồng / môn thi (tùy mức thu cụ thể của trường tổ chức thi trong cụm).',
    detailedVenues: [
      'Miền Bắc: Phòng máy tính ĐH Thái Nguyên (vsat.tnu.edu.vn), Học viện Ngân hàng Hà Nội (vsat.hvnh.edu.vn).',
      'TP.HCM & Miền Nam: ĐH Ngân hàng TP.HCM, ĐH Mở TP.HCM (vsat.ou.edu.vn), ĐH Sài Gòn, ĐH Tài chính – Marketing (UFM), ĐH Kinh tế – Tài chính (UEF).',
      'Đồng bằng sông Cửu Long: Cụm phòng máy tính Đại học Cần Thơ (tuyensinh.ctu.edu.vn), ĐH Đồng Tháp…'
    ],
    registerLinks: [
      { label: 'Cổng V-SAT ĐH Cần Thơ', url: 'https://tuyensinh.ctu.edu.vn', kind: 'register' },
      { label: 'Cổng V-SAT ĐH Thái Nguyên', url: 'https://vsat.tnu.edu.vn', kind: 'register' },
      { label: 'Cổng V-SAT HV Ngân hàng', url: 'https://vsat.hvnh.edu.vn', kind: 'register' },
      { label: 'Cổng V-SAT ĐH Mở TP.HCM', url: 'https://vsat.ou.edu.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Thông tin Tuyển sinh Bộ GD&ĐT', url: 'https://tuyensinh.moet.gov.vn', kind: 'info' },
      { label: 'Cổng V-SAT ĐH Tài chính – Marketing', url: 'https://tuyensinh.ufm.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Nhiều đợt linh hoạt',
        registerWindow: 'Mở trước mỗi đợt 2–4 tuần',
        examDate: 'Tháng 01 – 07 hằng năm (1–2 đợt/tháng)',
        resultDate: 'Sau thi 5–10 ngày theo từng trường',
        locations: 'Phòng máy các trường thành viên: ĐH Cần Thơ, ĐH Thái Nguyên, HV Ngân hàng, UFM, ĐH Mở TP.HCM, ĐH Sài Gòn, ĐH Đồng Tháp, UEF, ĐH Ngân hàng TP.HCM…'
      }
    ],
    keyTips: 'Thi được nhiều đợt, chọn đúng môn trong tổ hợp và lấy điểm cao nhất của từng môn.'
  },
  {
    id: 'exam-spt',
    examCategory: 'SEPARATE_EXAM',
    code: 'SPT (ĐHSP Hà Nội)',
    name: 'Kỳ thi Đánh giá năng lực ĐH Sư phạm Hà Nội',
    organizer: 'Trường ĐH Sư phạm Hà Nội (HNUE)',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Miền Trung',
    formatAndScale: 'Thi từng môn độc lập theo GDPT 2018 · Thang 10đ/môn',
    officialPortal: 'https://register.hnue.edu.vn',
    whatIsIt: 'Kỳ thi Đánh giá năng lực độc lập (SPT) do Trường ĐH Sư phạm Hà Nội tổ chức theo từng môn học để xét tuyển vào các ngành Sư phạm và ngoài Sư phạm của HNUE cùng nhiều trường ĐH Sư phạm/tổng hợp khác.',
    howToTake: [
      'Gồm các bài thi độc lập theo từng môn bám sát Chương trình GDPT 2018: Toán, Ngữ văn, Tiếng Anh, Vật lý, Hóa học, Sinh học, Lịch sử, Địa lý và các môn mới (Tin học, Công nghệ, GDKT&PL).',
      'Thí sinh chỉ chọn thi đúng các môn trong tổ hợp xét tuyển của ngành mình đăng ký.',
      'Kết hợp câu hỏi trắc nghiệm khách quan và tự luận (tùy môn), chú trọng tư duy vận dụng kiến thức phổ thông, chấm trên thang 10 điểm/môn.'
    ],
    feeInfo: 'Khoảng 250.000 đồng / môn thi (lệ phí đã nộp không hoàn lại; thí sinh thường đăng ký 3 môn theo tổ hợp).',
    detailedVenues: [
      'Đợt 1: Hà Nội (ĐH Sư phạm Hà Nội), Sơn La (ĐH Tây Bắc), Cao Bằng (THPT Chuyên Cao Bằng), Quảng Ninh (ĐH Hạ Long), Thanh Hóa (ĐH Hồng Đức).',
      'Đợt 2: Hà Nội (ĐH Sư phạm Hà Nội), Nghệ An (ĐH Vinh), Đà Nẵng (ĐHSP – ĐH Đà Nẵng), Bình Định/Gia Lai (ĐH Quy Nhơn).'
    ],
    registerLinks: [
      { label: 'Cổng đăng ký SPT (register.hnue.edu.vn)', url: 'https://register.hnue.edu.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trang Tuyển sinh ĐHSP Hà Nội', url: 'https://tuyensinh.hnue.edu.vn/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt 1',
        registerWindow: '15/03 – 15/04',
        examDate: 'Cuối tháng 05 (2026: 23–24/05)',
        resultDate: 'Trước 15/06',
        locations: 'Hà Nội (ĐHSP Hà Nội), Sơn La (ĐH Tây Bắc), Cao Bằng, Quảng Ninh (ĐH Hạ Long), Thanh Hóa (ĐH Hồng Đức).'
      },
      {
        roundName: 'Đợt 2',
        registerWindow: '15/03 – 15/04',
        examDate: 'Cuối tháng 05 (2026: 30–31/05)',
        resultDate: 'Trước 15/06',
        locations: 'Hà Nội (ĐHSP Hà Nội), Nghệ An (ĐH Vinh), Đà Nẵng (ĐHSP – ĐH Đà Nẵng), ĐH Quy Nhơn.'
      }
    ],
    keyTips: 'Rất quan trọng nếu nhắm các ngành Sư phạm phía Bắc & miền Trung; thi từng môn theo tổ hợp ngành.'
  },
  {
    id: 'exam-hsca',
    examCategory: 'SEPARATE_EXAM',
    code: 'H-SCA (ĐHSP TP.HCM)',
    name: 'Kỳ thi Đánh giá năng lực chuyên biệt ĐH Sư phạm TP.HCM',
    organizer: 'Trường ĐH Sư phạm TP.HCM (HCMUE)',
    regions: ['NAM', 'TRUNG'],
    regionLabel: 'Miền Nam & Miền Trung – Tây Nguyên',
    formatAndScale: 'Thi trên máy tính 6 môn chuyên biệt · Thang 10đ/môn',
    officialPortal: 'https://nk.hcmue.edu.vn/',
    whatIsIt: 'Kỳ thi Đánh giá năng lực chuyên biệt (H-SCA) của Trường ĐH Sư phạm TP.HCM, chia thành các bài thi riêng chuyên sâu theo từng môn để tuyển sinh chuẩn xác năng lực đặc thù cho ngành Sư phạm, Ngôn ngữ và KHTN phía Nam.',
    howToTake: [
      'Thi trực tiếp trên máy tính với 6 bài thi độc lập theo môn: Toán học, Vật lý, Hóa học, Sinh học, Ngữ văn và Tiếng Anh (thang điểm 10/môn).',
      'Thí sinh được phép đăng ký 1 hoặc nhiều môn phù hợp với tổ hợp xét tuyển của ngành mục tiêu và dự thi nhiều đợt trong tháng 03–05.',
      'Đề thi chuyên biệt theo môn, có tính phân hóa cao so với đề tổng hợp đại trà.'
    ],
    feeInfo: '300.000đ / môn (Toán, Vật lý, Hóa học, Sinh học) · 400.000đ / lượt (Ngữ văn) · 700.000đ / lượt (Tiếng Anh).',
    detailedVenues: [
      'TP.HCM: Cơ sở Trường ĐH Sư phạm TP.HCM (Quận 5) & Trường ĐH Công Thương TP.HCM (Tân Phú).',
      'Miền Trung – Tây Nguyên & ĐBSCL: Trường ĐH Sư phạm (ĐH Đà Nẵng), Trường ĐH Tây Nguyên (Đắk Lắk) và điểm phối hợp tại Tây Ninh / Long An.'
    ],
    registerLinks: [
      { label: 'Cổng ĐGNL Chuyên biệt (nk.hcmue.edu.vn)', url: 'https://nk.hcmue.edu.vn/', kind: 'register' },
      { label: 'Tuyển sinh ĐHSP TP.HCM (tuyensinh.hcmue.edu.vn)', url: 'https://tuyensinh.hcmue.edu.vn/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trang thông tin H-SCA (hsca.edu.vn)', url: 'https://hsca.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt 1',
        registerWindow: '25/02 – 12/03',
        examDate: 'Cuối tháng 03 (2026: 26–29/03)',
        resultDate: 'Sau thi ~10–14 ngày',
        locations: 'TP.HCM (ĐHSP TP.HCM, ĐH Công Thương TP.HCM), Đà Nẵng (ĐHSP Đà Nẵng), Đắk Lắk (ĐH Tây Nguyên).'
      },
      {
        roundName: 'Đợt 2',
        registerWindow: '06/04 – 13/04',
        examDate: 'Đầu tháng 05 (2026: 07–10/05)',
        resultDate: 'Sau thi ~10–14 ngày',
        locations: 'TP.HCM, Đà Nẵng, Đắk Lắk và cụm phối hợp khu vực phía Nam.'
      },
      {
        roundName: 'Đợt 3',
        registerWindow: '20/04 – 29/04',
        examDate: 'Cuối tháng 05 (2026: 29–31/05)',
        resultDate: 'Trước 15/06',
        locations: 'TP.HCM và cụm phối hợp Tây Ninh / Long An.'
      }
    ],
    keyTips: 'Có thể chọn thi đúng các môn cần cho tổ hợp ngành Sư phạm/Ngôn ngữ/KHTN.'
  },
  {
    id: 'exam-bca',
    examCategory: 'SEPARATE_EXAM',
    code: 'Đánh giá Bộ Công An',
    name: 'Kỳ thi Đánh giá tuyển sinh Công an nhân dân (CA1–CA4)',
    organizer: 'Bộ Công An & các Học viện/Trường CAND',
    regions: ['TOAN_QUOC', 'BAC', 'NAM'],
    regionLabel: 'Toàn quốc (chia cụm Bắc & Nam)',
    formatAndScale: 'Thi viết trên giấy 180 phút (CA1–CA4) · Thang 100 điểm',
    officialPortal: 'https://hvannd.edu.vn',
    portalLinks: [
      { label: 'HV An ninh nhân dân', url: 'https://hvannd.edu.vn' },
      { label: 'HV Cảnh sát nhân dân', url: 'https://hvcsnd.edu.vn' },
      { label: 'ĐH An ninh nhân dân', url: 'https://dhannd.bocongan.gov.vn' },
      { label: 'HV Chính trị CAND', url: 'https://hvctcand.bocongan.gov.vn' }
    ],
    whatIsIt: 'Kỳ thi đánh giá tuyển sinh riêng do Bộ Công An tổ chức cho thí sinh đã vượt qua vòng sơ tuyển chính trị – sức khỏe tại địa phương, kết hợp cùng điểm THPT để xét tuyển các trường Học viện/Đại học CAND.',
    howToTake: [
      'Không đăng ký tự do trực tuyến — thí sinh phải đến sơ tuyển trực tiếp tại Công an xã/phường/thị trấn nơi thường trú (15/03 – 15/04).',
      'Làm bài thi viết trên giấy trong 180 phút, tổng thang 100 điểm (kiến thức ~70% lớp 12, ~30% lớp 10–11):',
      'Phần 1 Tự luận bắt buộc (25đ · 90 phút): Môn Ngữ văn (dạng Nghị luận xã hội).',
      'Phần 2 Trắc nghiệm bắt buộc (60đ): Toán (35 câu/35đ), Lịch sử (10 câu/10đ), Tiếng Anh (20 câu/15đ).',
      'Phần 3 Trắc nghiệm tự chọn (15đ · 15 câu): chọn 1 trong 4 mã CA1 (Vật lý), CA2 (Hóa học), CA3 (Sinh học), CA4 (Địa lý).'
    ],
    feeInfo: 'Không thu lệ phí thi tự do trên cổng ngoài; thực hiện kê khai & nộp lệ phí sơ tuyển tại Công an xã/phường nơi thường trú theo quy định Bộ Công An.',
    detailedVenues: [
      'Khu vực phía Bắc (thí sinh từ TP. Huế trở ra): Thi tại các Học viện/Trường CAND phía Bắc tại Hà Nội (HV ANND — 125 Trần Phú, Hà Đông; HV CSND — Đông Ngạc; HV Chính trị CAND…).',
      'Khu vực phía Nam (thí sinh từ Đà Nẵng trở vào, kể cả khi đăng ký trường phía Bắc): Bộ Công An bố trí thi ngay tại phía Nam gồm ĐH An ninh nhân dân (Km18 Xa lộ Hà Nội, TP. Thủ Đức, TP.HCM), ĐH Cảnh sát nhân dân & Cao đẳng CSND II.'
    ],
    registerLinks: [
      { label: 'Tuyển sinh HV An ninh nhân dân', url: 'https://hvannd.edu.vn', kind: 'register' },
      { label: 'Tuyển sinh HV Cảnh sát nhân dân', url: 'https://hvcsnd.edu.vn', kind: 'register' },
      { label: 'Tuyển sinh ĐH An ninh nhân dân', url: 'https://dhannd.bocongan.gov.vn', kind: 'register' }
    ],
    infoLinks: [
      { label: 'HV Chính trị CAND', url: 'https://hvctcand.bocongan.gov.vn', kind: 'info' },
      { label: 'ĐH Cảnh sát nhân dân', url: 'https://pup.edu.vn', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Kỳ thi chính thức',
        registerWindow: 'Sơ tuyển tại Công an xã/phường (15/03 – 15/04)',
        examDate: '20/06 thủ tục · 21/06 thi (07h30)',
        resultDate: 'Trước lọc ảo theo lịch trường CAND',
        locations: 'Phía Bắc (từ Huế trở ra): Hà Nội (HV ANND, HV CSND, HV Chính trị CAND…). Phía Nam (từ Đà Nẵng trở vào): ĐH ANND (TP. Thủ Đức, TP.HCM), ĐH CSND & CĐ CSND II.'
      }
    ],
    keyTips: 'Bắt buộc qua vòng sơ tuyển lý lịch, học lực (Khá trở lên, môn tổ hợp >= 7.0) & sức khỏe tại Công an địa phương trước ngày 15/04.'
  },
  {
    id: 'exam-sp2e',
    examCategory: 'SEPARATE_EXAM',
    code: 'SP2E (ĐHSP Hà Nội 2)',
    name: 'Kỳ thi Độc lập ĐH Sư phạm Hà Nội 2 (SP2E)',
    organizer: 'Trường ĐH Sư phạm Hà Nội 2 (HPU2)',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Bắc Trung Bộ',
    formatAndScale: '9 môn độc lập (máy tính & giấy) theo GDPT 2018 · Thang 10đ/môn',
    officialPortal: 'https://tuyensinh.hpu2.edu.vn/',
    whatIsIt: 'Kỳ thi Độc lập SP2E do Trường ĐH Sư phạm Hà Nội 2 chủ trì tổ chức nhằm đánh giá năng lực học tập đại học theo 9 môn GDPT 2018, xét tuyển vào HPU2 cùng nhiều trường Sư phạm & Đại học liên kết.',
    howToTake: [
      'Gồm 9 bài thi độc lập: Toán, Ngữ văn, Tiếng Anh, Lịch sử, Địa lý, Vật lý, Hóa học, Sinh học và Giáo dục Kinh tế & Pháp luật.',
      'Thí sinh chỉ chọn thi đúng các môn trong tổ hợp ngành xét tuyển (thi trắc nghiệm trên máy hoặc kết hợp tự luận đối với Ngữ văn).',
      'Trọng tâm kiến thức Chương trình GDPT 2018 (lớp 12 chiếm đa số), đánh giá năng lực giải quyết vấn đề và tư duy sư phạm.'
    ],
    feeInfo: '250.000 đồng / môn thi (nộp lệ phí trực tuyến qua cổng tuyển sinh HPU2 theo thông báo từng đợt).',
    detailedVenues: [
      'Điểm thi chính: Trường ĐH Sư phạm Hà Nội 2 (Số 32 Nguyễn Văn Linh, phường Xuân Hòa, TP. Phúc Yên, Phú Thọ / cụm Vĩnh Phúc cũ).',
      'Một số điểm thi phối hợp tại các trường THPT/ĐH khu vực Trung du – miền núi phía Bắc khi mở cụm.'
    ],
    registerLinks: [
      { label: 'Cổng Tuyển sinh HPU2 (tuyensinh.hpu2.edu.vn)', url: 'https://tuyensinh.hpu2.edu.vn/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trang chủ ĐHSP Hà Nội 2 (hpu2.edu.vn)', url: 'https://hpu2.edu.vn/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt thi chính thức',
        registerWindow: 'Tháng 03 – 04 hằng năm',
        examDate: 'Tháng 05 (trước kỳ thi THPT)',
        resultDate: 'Trước 15/06',
        locations: 'Trường ĐH Sư phạm Hà Nội 2 (Xuân Hòa, Phúc Yên) và các điểm phối hợp.'
      }
    ],
    keyTips: 'Lựa chọn chiến lược cho thí sinh Sư phạm phía Bắc nếu muốn thi thêm kỳ thi độc lập ngoài SPT của HNUE.'
  },
  {
    id: 'exam-nangkhieu',
    examCategory: 'SEPARATE_EXAM',
    code: 'Năng khiếu (V/H/M/N/T)',
    name: 'Kỳ thi Năng khiếu (Kiến trúc, Mỹ thuật, Âm nhạc, Sư phạm Mầm non, TDTT)',
    organizer: 'ĐH Kiến trúc, ĐH Mỹ thuật, Học viện Âm nhạc, ĐHSP & ĐH TDTT',
    regions: ['TOAN_QUOC', 'BAC', 'TRUNG', 'NAM'],
    regionLabel: 'Toàn quốc (tại từng trường có ngành Năng khiếu)',
    formatAndScale: 'Thực hành vẽ tĩnh vật/trang trí màu/nhạc/đọc diễn cảm/thể lực · Thang 10đ',
    officialPortal: 'https://tuyensinh.uah.edu.vn/',
    portalLinks: [
      { label: 'ĐH Kiến trúc TP.HCM', url: 'https://tuyensinh.uah.edu.vn/' },
      { label: 'ĐH Kiến trúc Hà Nội', url: 'https://hau.edu.vn/' },
      { label: 'HV Âm nhạc QGVN', url: 'https://vnam.edu.vn/' },
      { label: 'ĐH Sư phạm TDTT TP.HCM', url: 'https://upes.edu.vn/' }
    ],
    whatIsIt: 'Nhóm kỳ thi đánh giá năng khiếu bắt buộc đối với các tổ hợp V00–V02, H00–H02 (Vẽ mỹ thuật/Bố cục màu), M00–M09 (Hát, Kể chuyện, Đọc diễn cảm cho Sư phạm Mầm non), N00–N02 (Thanh nhạc/Nhạc cụ), S00 (Sân khấu Điện ảnh) và T00–T07 (Thể dục Thể thao).',
    howToTake: [
      'Đăng ký dự thi năng khiếu RIÊNG trên cổng của từng trường đại học mục tiêu (song song với việc đăng ký nguyện vọng trên cổng Bộ GD&ĐT).',
      'Khối V / H: Thi thực hành vẽ đầu tượng thạch cao, tĩnh vật chì hoặc trang trí màu trong 180–240 phút; chuẩn bị bảng vẽ, màu bột/gouache, bút chì.',
      'Khối M (Mầm non): Thi hát một bài tự chọn + đọc diễn cảm / kể chuyện; Khối T (TDTT): Thi bật xa, chạy cự ly ngắn, dẻo/gập thân tùy trường.',
      'Lưu ý quy tắc công nhận điểm năng khiếu chéo: chỉ một số cụm trường liên kết công nhận điểm năng khiếu của nhau.'
    ],
    feeInfo: '300.000 – 600.000 đồng / hồ sơ hoặc đợt thi tùy trường tổ chức.',
    detailedVenues: [
      'Hà Nội & miền Bắc: ĐH Kiến trúc Hà Nội (Hà Đông), ĐH Mỹ thuật Công nghiệp, ĐH Mỹ thuật Việt Nam, ĐH Sư phạm Hà Nội, ĐH TDTT Bắc Ninh, ĐH Sân khấu – Điện ảnh Hà Nội.',
      'Miền Trung: ĐH Nghệ thuật / ĐHSP (ĐH Huế), ĐH Kiến trúc Đà Nẵng.',
      'TP.HCM & miền Nam: ĐH Kiến trúc TP.HCM (Q.3 & Cần Thơ/Đà Lạt), ĐH Mỹ thuật TP.HCM (Bình Thạnh), Nhạc viện TP.HCM, ĐH Sư phạm TP.HCM, ĐH Sư phạm TDTT TP.HCM.'
    ],
    registerLinks: [
      { label: 'Năng khiếu ĐH Kiến trúc TP.HCM (UAH)', url: 'https://tuyensinh.uah.edu.vn/', kind: 'register' },
      { label: 'Tuyển sinh ĐH Kiến trúc Hà Nội (HAU)', url: 'https://hau.edu.vn/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Học viện Âm nhạc QGVN', url: 'https://vnam.edu.vn/', kind: 'info' },
      { label: 'ĐH Sư phạm TDTT TP.HCM', url: 'https://upes.edu.vn/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt thi chính thức',
        registerWindow: 'Tháng 04 – 06 (theo lịch riêng từng trường)',
        examDate: 'Tháng 06 – đầu tháng 07 (sau hoặc xen kẽ thi THPT)',
        resultDate: 'Trước hạn điều chỉnh nguyện vọng Bộ GD&ĐT',
        locations: 'Trực tiếp tại cơ sở trường tổ chức thi năng khiếu (hoặc quay video đối với 1 số phần theo thông báo trường).'
      }
    ],
    keyTips: 'Phải kiểm tra kỹ xem trường mục tiêu có công nhận kết quả năng khiếu từ trường khác hay bắt buộc thi trực tiếp tại trường đó.'
  },
  {
    id: 'exam-quandoi',
    examCategory: 'SEPARATE_EXAM',
    code: 'Tuyển sinh Quân đội',
    name: 'Kỳ thi Sơ tuyển & Đánh giá năng lực Tuyển sinh Quân sự',
    organizer: 'Ban Tuyển sinh Quân sự Bộ Quốc phòng (17–20 Học viện/Trường Sĩ quan)',
    regions: ['TOAN_QUOC', 'BAC', 'TRUNG', 'NAM'],
    regionLabel: 'Toàn quốc (sơ tuyển Ban CHQS địa phương)',
    formatAndScale: 'Sơ tuyển sức khỏe/chính trị + ĐGNL riêng Quân đội / Điểm THPT / ĐGNL ĐHQG',
    officialPortal: 'https://tuyensinhquocphong.edu.vn/',
    portalLinks: [
      { label: 'Ban TSQS Bộ Quốc phòng', url: 'https://tuyensinhquocphong.edu.vn/' },
      { label: 'HV Kỹ thuật Quân sự', url: 'https://hvktqs.edu.vn/' },
      { label: 'Học viện Quân y', url: 'https://hocvienquany.vn/' }
    ],
    whatIsIt: 'Hệ thống tuyển sinh đào tạo sĩ quan đại học, cao đẳng quân sự do Ban Tuyển sinh Quân sự (Bộ Quốc phòng) điều hành. Thí sinh được miễn 100% học phí, hưởng phụ cấp quân hàm và bố trí công tác sau tốt nghiệp.',
    howToTake: [
      'Bước 1 (Bắt buộc): Trực tiếp làm hồ sơ sơ tuyển & khám sức khỏe quân sự tại Ban Chỉ huy Quân sự (CHQS) cấp huyện/quận nơi thường trú (15/03 – 20/05).',
      'Bước 2 (Nguyện vọng 1): Nếu dự tuyển vào hệ đào tạo sĩ quan quân sự, thí sinh bắt buộc đặt nguyện vọng vào trường Quân đội ở Nguyện vọng 1 (nguyện vọng cao nhất) trên cổng Bộ GD&ĐT.',
      'Bước 3 (Thi lấy điểm xét tuyển): Thi tốt nghiệp THPT, ĐGNL VNU-HN/VNU-HCM, hoặc bài thi đánh giá năng lực tuyển sinh quân sự trên máy tính theo đề án từng năm của Bộ Quốc phòng.'
    ],
    feeInfo: 'Không thu học phí trong thời gian đào tạo tại trường Quân đội; lệ phí sơ tuyển nộp theo quy định tại Ban CHQS địa phương.',
    detailedVenues: [
      'Sơ tuyển & Khám sức khỏe: Ban CHQS quận/huyện/thị xã nơi thí sinh đăng ký thường trú.',
      'Các Học viện/Trường tiêu biểu phía Bắc: HV Kỹ thuật Quân sự, HV Quân y, HV Hậu cần, HV Khoa học Quân sự, HV Biên phòng, HV Phòng không – Không quân, Trường Sĩ quan Chính trị, Sĩ quan Lục quân 1.',
      'Các trường phía Nam: Trường Sĩ quan Lục quân 2 (Đồng Nai), HV Hải quân (Khánh Hòa), Trường Sĩ quan Không quân, Trường Sĩ quan Thông tin.'
    ],
    registerLinks: [
      { label: 'Cổng Ban TSQS Bộ Quốc phòng', url: 'https://tuyensinhquocphong.edu.vn/', kind: 'register' },
      { label: 'Tuyển sinh HV Kỹ thuật Quân sự', url: 'https://hvktqs.edu.vn/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Cổng Thông tin Bộ Quốc phòng', url: 'https://bqp.vn/', kind: 'info' },
      { label: 'Tuyển sinh Học viện Quân y', url: 'https://hocvienquany.vn/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Vòng Sơ tuyển & Xét tuyển chính thức',
        registerWindow: 'Sơ tuyển Ban CHQS địa phương: 15/03 – 20/05',
        examDate: 'Khám sức khỏe đợt 1 (04) & đợt 2 (05) · Thi THPT / ĐGNL theo lịch chung',
        resultDate: 'Theo lịch lọc ảo chung Bộ GD&ĐT (tháng 08)',
        locations: 'Ban CHQS quận/huyện trên 34 tỉnh/thành; nhập học tại 17+ Học viện & Trường Sĩ quan.'
      }
    ],
    keyTips: 'Lưu ý tiêu chuẩn thị lực, chiều cao, cân nặng (từng nhóm kỹ thuật/hậu cần được cận nhẹ <= 3 đi-ốp; sĩ quan chỉ huy thường không tuyển cận).'
  },
  {
    id: 'cert-ielts',
    examCategory: 'CERTIFICATE',
    code: 'IELTS Academic',
    name: 'Chứng chỉ Tiếng Anh Quốc tế IELTS Academic (IDP & British Council)',
    organizer: 'IDP Education Vietnam & Hội đồng Anh (British Council)',
    regions: ['TOAN_QUOC', 'BAC', 'TRUNG', 'NAM'],
    regionLabel: 'Toàn quốc (IDP & British Council)',
    formatAndScale: '4 kỹ năng (Listening, Reading, Writing, Speaking) · Thang 1.0 – 9.0',
    officialPortal: 'https://ielts.idp.com/vietnam',
    whatIsIt: 'Chứng chỉ tiếng Anh học thuật phổ biến nhất tại Việt Nam để cộng điểm ưu tiên hoặc quy đổi điểm môn Tiếng Anh (thường nhận từ IELTS 5.0 – 6.5+, có hiệu lực 2 năm kể từ ngày cấp). Theo Thông tư 06/2026/TT-BGDĐT, điểm quy đổi chứng chỉ được kiểm soát theo quy chế từng trường.',
    howToTake: [
      'Đăng ký dự thi trực tuyến với CCCD/Hộ chiếu còn hạn qua IDP Vietnam hoặc British Council Vietnam.',
      'Chọn hình thức thi trên máy tính (IELTS on Computer — có kết quả sau 1–5 ngày, mở lịch gần như hằng ngày) hoặc thi trên giấy (có kết quả sau 13 ngày).',
      'Sau khi nhận TRF điện tử/bản cứng, tải minh chứng lên cổng xác thực riêng của các trường đại học trước hạn quy định (thường cuối tháng 06).'
    ],
    feeInfo: '4.664.000 đồng / lượt thi (IDP & British Council áp dụng đồng mức thuế GTGT 8% theo thông báo hiện hành; thi lại 1 kỹ năng OSR khoảng 2.940.000đ).',
    detailedVenues: [
      'Hà Nội: Văn phòng IDP (15–17 Ngọc Khánh, 28 Phan Bội Châu…) & Hội đồng Anh (20 Thụy Khuê…).',
      'TP.HCM: IDP Hai Bà Trưng / Nguyễn Thị Thập / Cộng Hòa & British Council (285 Cách Mạng Tháng Tám, 195 Điện Biên Phủ…).',
      'Đà Nẵng, Hải Phòng, Nghệ An, Huế, Cần Thơ, Nha Trang, Bình Dương, Đồng Nai, Thái Nguyên… tại các điểm thi liên kết được Bộ GD&ĐT cấp phép.'
    ],
    registerLinks: [
      { label: 'Đăng ký thi IELTS tại IDP Vietnam', url: 'https://ielts.idp.com/vietnam', kind: 'register' },
      { label: 'Đăng ký IELTS tại British Council', url: 'https://www.britishcouncil.vn/thi/ielts', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trang chủ IELTS chính thức', url: 'https://ielts.org/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Thi trên máy tính (hằng tuần)',
        registerWindow: 'Mở quanh năm (nên hoàn thành trước 15/06)',
        examDate: 'Liên tục nhiều ngày/tuần · Kết quả 1–5 ngày',
        resultDate: '1–5 ngày (Computer) · 13 ngày (Paper)',
        locations: 'Hệ thống phòng thi chuẩn IDP & British Council trên toàn quốc.'
      }
    ],
    keyTips: 'Để kịp hạn nộp minh chứng đại học tháng 06, nên thi IELTS muộn nhất vào tuần 1–2 tháng 05 để phòng trường hợp cần thi lại One Skill Retake.'
  },
  {
    id: 'cert-sat-act',
    examCategory: 'CERTIFICATE',
    code: 'SAT / ACT',
    name: 'Chứng chỉ Chuẩn hóa Quốc tế SAT & ACT (College Board / ACT)',
    organizer: 'College Board (SAT) & ACT, Inc. / IIG Việt Nam',
    regions: ['TOAN_QUOC', 'BAC', 'NAM'],
    regionLabel: 'Toàn quốc (Digital SAT qua app Bluebook)',
    formatAndScale: 'Digital SAT 1.600đ (2h14m) · ACT 36đ (Reading/Math/Science)',
    officialPortal: 'https://satsuite.collegeboard.org/sat',
    whatIsIt: 'Hai bài thi chuẩn hóa đánh giá năng lực tư duy Toán và Đọc – Viết học thuật chuẩn Hoa Kỳ. Nhiều trường top đầu Việt Nam (FTU, NEU, HUST, Bách khoa HCM, Kinh tế QG…) xét tuyển kết hợp từ mức SAT >= 1130–1400+ hoặc ACT >= 25–30+.',
    howToTake: [
      'Tạo tài khoản College Board (mySAT) hoặc MyACT và đăng ký chỗ thi sớm 2–3 tháng vì suất thi ở Hà Nội & TP.HCM hết rất nhanh.',
      'Digital SAT thi hoàn toàn trên máy tính cá nhân (cài ứng dụng Bluebook trước ngày thi) gồm 2 phần Reading & Writing (64 phút) và Math (70 phút), cấu trúc thích ứng theo năng lực.',
      'Khi gửi điểm chính thức (Score Send) về trường đại học tại Việt Nam, lưu giữ bản PDF Score Report có mã xác thực.'
    ],
    feeInfo: 'SAT quốc tế: ~$111 USD (~2,8–2,9 triệu đồng/lượt) · ACT quốc tế: ~$181,5 USD.',
    detailedVenues: [
      'Hà Nội: Các điểm thi trường quốc tế & đối tác College Board được cấp phép (IIG, UNIS, Concordia, Wellspring, TH School…).',
      'TP.HCM & Đà Nẵng: Điểm thi đối tác IIG / trường quốc tế Q.2, Q.7, Bình Thạnh, Hải Châu (địa chỉ cụ thể trên Admission Ticket).'
    ],
    registerLinks: [
      { label: 'Đăng ký Digital SAT (College Board)', url: 'https://satsuite.collegeboard.org/sat', kind: 'register' },
      { label: 'Đăng ký ACT (act.org)', url: 'https://www.act.org/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Thông tin SAT tại Việt Nam (IIG)', url: 'https://iigvietnam.com/vi', kind: 'info' }
    ],
    rounds: [
      {
        roundName: '7–8 kỳ thi cố định trong năm',
        registerWindow: 'Đóng cổng đăng ký ~2–3 tuần trước ngày thi',
        examDate: 'Tháng 03, 05, 06, 08, 10, 11, 12',
        resultDate: 'Sau thi ~10–14 ngày',
        locations: 'Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM theo danh sách Test Center của College Board / ACT.'
      }
    ],
    keyTips: 'Với mùa tuyển sinh tháng 06, kỳ thi tháng 03 hoặc tháng 05 là hai đợt chốt điểm an toàn nhất để kịp thời hạn xác thực hồ sơ trường ĐH.'
  },
  {
    id: 'cert-toefl-toeic-pte',
    examCategory: 'CERTIFICATE',
    code: 'TOEFL iBT / TOEIC / PTE',
    name: 'Chứng chỉ Quốc tế TOEFL iBT, TOEIC (ETS) & PTE Academic (Pearson)',
    organizer: 'ETS / IIG Việt Nam & Pearson PTE',
    regions: ['TOAN_QUOC', 'BAC', 'TRUNG', 'NAM'],
    regionLabel: 'Toàn quốc',
    formatAndScale: 'TOEFL iBT 120đ · TOEIC 990đ · PTE Academic 90đ',
    officialPortal: 'https://iigvietnam.com/vi',
    whatIsIt: 'Nhóm chứng chỉ năng lực tiếng Anh quốc tế thay thế hợp pháp cho IELTS trong quy chế nhiều trường đại học Việt Nam (đặc biệt HUST, ĐHQGHN, FTU, NEU, UEH chấp nhận TOEFL iBT 65–80+ hoặc PTE Academic 46–58+ quy đổi tương đương).',
    howToTake: [
      'TOEFL iBT / TOEIC (2 hoặc 4 kỹ năng): Đăng ký qua tài khoản IIG Việt Nam (iigvietnam.com) hoặc ETS, thi trên máy tính tại Test Center.',
      'PTE Academic: Đăng ký qua tài khoản myPTE (pearsonpte.com), thi 100% trên máy tính (~2 giờ, chấm bằng AI khách quan, trả kết quả rất nhanh trong 48 giờ).',
      'Kiểm tra bảng quy đổi của từng trường mục tiêu trước khi thi (nhiều trường công lập chỉ nhận TOEFL iBT hoặc IELTS, chưa nhận TOEIC cho đầu vào).'
    ],
    feeInfo: 'TOEFL iBT (~4.750.000đ) · PTE Academic (~$185 USD) · TOEIC 2 kỹ năng (~1.500.000đ) / 4 kỹ năng (~2.800.000đ).',
    detailedVenues: [
      'Hà Nội: Văn phòng IIG Việt Nam (75 Giang Văn Minh / Trung Yên Plaza) & điểm thi Pearson VUE.',
      'Đà Nẵng: IIG Đà Nẵng (19 Hoàng Văn Thụ) · TP.HCM: IIG TP.HCM (Tầng 1, Tháp 1 The Sun Avenue, Thủ Đức) & các trung tâm Pearson PTE đối tác.'
    ],
    registerLinks: [
      { label: 'Đăng ký TOEFL / TOEIC tại IIG Việt Nam', url: 'https://iigvietnam.com/vi', kind: 'register' },
      { label: 'Đăng ký PTE Academic (Pearson)', url: 'https://www.pearsonpte.com/', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Cổng chính thức ETS TOEFL', url: 'https://www.ets.org/toefl', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Thi định kỳ quanh năm',
        registerWindow: 'Mở quanh năm (nên thi trước tháng 06)',
        examDate: 'Nhiều ngày trong tuần/tháng',
        resultDate: 'PTE: 2 ngày · TOEFL iBT: 4–8 ngày · TOEIC: 5–7 ngày',
        locations: 'Các điểm thi ủy quyền IIG Việt Nam & Pearson VUE tại Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ.'
      }
    ],
    keyTips: 'PTE Academic phù hợp thí sinh cần lấy điểm gấp (48h có kết quả), nhưng nhớ rà kỹ trường mục tiêu có chấp nhận PTE trong danh mục quy đổi hay không.'
  },
  {
    id: 'cert-vstep-lang2',
    examCategory: 'CERTIFICATE',
    code: 'VSTEP & Ngoại ngữ 2 (HSK/JLPT/TOPIK)',
    name: 'Chứng chỉ VSTEP B1–C1 (KNLNN 6 bậc) & Ngoại ngữ 2 (HSK, JLPT, TOPIK, DELF, Goethe)',
    organizer: 'Các trường ĐH được Bộ GD&ĐT cấp phép VSTEP & Viện Khảo thí Ngoại ngữ',
    regions: ['TOAN_QUOC', 'BAC', 'TRUNG', 'NAM'],
    regionLabel: 'Toàn quốc',
    formatAndScale: 'VSTEP Bậc 3–5 (B1–C1) · HSK 3–6 · JLPT N3–N1 · TOPIK II · DELF B1–B2',
    officialPortal: 'https://vstep.vnu.edu.vn/',
    whatIsIt: 'VSTEP là chứng chỉ Tiếng Anh theo Khung năng lực ngoại ngữ 6 bậc dùng cho Việt Nam (lệ phí dễ tiếp cận ~1,8 triệu/lượt), còn HSK (Trung), JLPT (Nhật), TOPIK (Hàn), DELF/TCF (Pháp), Goethe-Zertifikat (Đức) dùng xét tuyển thẳng/quy đổi tổ hợp D02–D06 và khối ngành Ngôn ngữ.',
    howToTake: [
      'VSTEP: Đăng ký trực tiếp tại 30+ trường ĐH được Bộ GD&ĐT cho phép tổ chức (ĐH Ngoại ngữ ĐHQGHN, ĐHSP Hà Nội, ĐH Bách khoa Hà Nội, ĐHSP TP.HCM, ĐH Văn Lang, ĐH Cần Thơ…), thi 4 kỹ năng trên máy.',
      'JLPT (N1–N5): Tổ chức cố định 2 đợt/năm (Chủ nhật đầu tháng 07 & tháng 12) -> đợt tháng 07 thường công bố điểm cuối tháng 08 (muộn cho xét ĐH cùng năm, nên thi từ tháng 12 năm lớp 11/12).',
      'HSK (hệ thống HSKK kèm theo), TOPIK: Đăng ký tại các điểm thi Viện Khổng Tử ĐH Hà Nội / ĐHSP TP.HCM / ĐH Thành Đông / IIG (TOPIK).'
    ],
    feeInfo: 'VSTEP: 1.500.000 – 1.800.000đ/lượt · HSK+HSKK: ~1.100.000–1.500.000đ · JLPT: ~620.000đ · TOPIK: ~550.000–770.000đ.',
    detailedVenues: [
      'VSTEP Hà Nội & Bắc: ĐH Ngoại ngữ ĐHQGHN (vstep.vnu.edu.vn), ĐH Hà Nội, ĐHSP Hà Nội, ĐHBK Hà Nội, ĐH Thái Nguyên.',
      'VSTEP Trung & Nam: ĐH Ngoại ngữ Huế, ĐH Ngoại ngữ Đà Nẵng, ĐHSP TP.HCM, ĐH Sài Gòn, ĐH Ngân hàng TP.HCM, ĐH Cần Thơ, ĐH Trà Vinh.',
      'Ngoại ngữ 2 (HSK/JLPT/TOPIK): ĐH Hà Nội, ĐH Ngoại ngữ ĐHQGHN, ĐH KHXH&NV TP.HCM, Trường Việt Hàn / Trung tâm Ngoại ngữ – Tin học Sở GD&ĐT.'
    ],
    registerLinks: [
      { label: 'Đăng ký VSTEP (ĐH Ngoại ngữ ĐHQGHN)', url: 'https://vstep.vnu.edu.vn/', kind: 'register' },
      { label: 'Đăng ký HSK (chinesetest.cn)', url: 'https://www.chinesetest.cn/', kind: 'register' },
      { label: 'Đăng ký HSK tại Việt Nam (ĐH Hà Nội)', url: 'https://www.hanu.edu.vn/', kind: 'register' },
      { label: 'Đăng ký JLPT tại Việt Nam (ULIS ĐHQGHN)', url: 'https://ulis.vnu.edu.vn/', kind: 'register' },
      { label: 'Đăng ký TOPIK tại Việt Nam (IIG Việt Nam)', url: 'https://iigvietnam.com/vi', kind: 'register' }
    ],
    infoLinks: [
      { label: 'Trang thông tin JLPT chính thức (jlpt.jp)', url: 'https://www.jlpt.jp/', kind: 'info' },
      { label: 'Trang thông tin TOPIK chính thức (topik.go.kr)', url: 'https://www.topik.go.kr/', kind: 'info' }
    ],
    rounds: [
      {
        roundName: 'Đợt thi định kỳ theo ngôn ngữ',
        registerWindow: 'VSTEP mở hàng tháng · JLPT/HSK/TOPIK đóng trước 2–3 tháng',
        examDate: 'VSTEP: Hàng tháng · HSK/TOPIK: Nhiều đợt/năm · JLPT: Tháng 12 & 07',
        resultDate: 'VSTEP: 5–10 ngày · HSK/TOPIK: 3–5 tuần · JLPT: ~7–8 tuần',
        locations: 'Trường đại học chủ trì khảo thí được Bộ GD&ĐT hoặc tổ chức khảo thí quốc tế ủy quyền.'
      }
    ],
    keyTips: 'Nhắc thí sinh JLPT: Nếu dùng JLPT xét tuyển đại học tháng 06–07, bắt buộc thi đợt tháng 12 năm trước vì đợt tháng 07 năm xét tuyển không kịp trả bằng.'
  }
];

/**
 * Trả về danh sách các kỳ thi riêng tương thích với mùa tuyển sinh đang chọn (2026 hoặc 2027).
 */
export function getSeparateExamsByYear(year: AdmissionsSeasonYear): SeparateExam[] {
  if (year === 2026) {
    return SEPARATE_EXAMS_LIST.map((exam) => ({
      ...exam,
      rounds: exam.rounds.map((r) => ({
        ...r,
        roundName: r.roundName.replace(/\s*\(lịch 2026 tham chiếu cho 2027\)/g, '')
      }))
    }));
  }

  return SEPARATE_EXAMS_LIST.map((exam) => ({
    ...exam,
    rounds: exam.rounds.map((r) => ({
      ...r,
      roundName: r.roundName.replace(/\s*\(lịch 2026 tham chiếu cho 2027\)/g, ' (dự kiến 2027)'),
      registerWindow: r.registerWindow
        .replace(/\(2026:\s*([^)]+)\)/g, '(dự kiến 2027 · tham chiếu 2026: $1)'),
      examDate: exam.id === 'exam-bca'
        ? 'Dự kiến ~19–20/06/2027 (theo thông báo Bộ Công An)'
        : r.examDate.replace(/\(2026:\s*([^)]+)\)/g, '(dự kiến 2027 · tham chiếu 2026: $1)'),
      resultDate: r.resultDate
        .replace(/\(2026:\s*([^)]+)\)/g, '(dự kiến 2027 · tham chiếu 2026: $1)')
    }))
  }));
}

export const DOSSIER_CHECKLIST_ITEMS: DossierItem[] = [
  {
    id: 'dos-1',
    group: 'XET_TUYEN_THANG',
    groupLabel: '1. Hồ sơ Xét tuyển thẳng & Minh chứng quy đổi (trước 20/06)',
    titleTemplate: 'Phiếu đăng ký xét tuyển thẳng / ưu tiên xét tuyển (theo mẫu Bộ hoặc trường)',
    requirementType: 'Bản chính',
    whoNeedsIt: 'Thí sinh đạt giải HSG Quốc gia/Quốc tế/KHKT hoặc thuộc diện ưu tiên tuyển thẳng',
    note: 'Tải đúng mẫu trên website tuyển sinh của trường nộp hồ sơ.'
  },
  {
    id: 'dos-2',
    group: 'XET_TUYEN_THANG',
    groupLabel: '1. Hồ sơ Xét tuyển thẳng & Minh chứng quy đổi (trước 20/06)',
    titleTemplate: 'Chứng chỉ Ngoại ngữ quốc tế (IELTS / TOEFL / HSK / JLPT) hoặc SAT / ACT',
    requirementType: 'Bản sao công chứng',
    whoNeedsIt: 'Thí sinh dùng chứng chỉ để cộng điểm khuyến khích hoặc quy đổi điểm môn ngoại ngữ',
    note: 'Kiểm tra thời hạn còn hiệu lực 2 năm tính đến ngày xét tuyển.'
  },
  {
    id: 'dos-3',
    group: 'XET_TUYEN_THANG',
    groupLabel: '1. Hồ sơ Xét tuyển thẳng & Minh chứng quy đổi (trước 20/06)',
    titleTemplate: 'Minh chứng giải Học sinh giỏi cấp Tỉnh/Thành phố hoặc giấy tờ ưu tiên khu vực/đối tượng',
    requirementType: 'Bản sao công chứng',
    whoNeedsIt: 'Thí sinh có giải HSG, con thương binh/liệt sĩ, hộ nghèo, dân tộc thiểu số…',
    note: 'Cần đồng bộ đúng đối tượng trên hệ thống Bộ GD&ĐT.'
  },
  {
    id: 'dos-4',
    group: 'THI_RIENG',
    groupLabel: '2. Hồ sơ dự thi ĐGNL / ĐGTD / V-SAT / SPT',
    titleTemplate: 'CCCD / Thẻ căn cước gắn chip còn hạn',
    requirementType: 'Bản chính',
    whoNeedsIt: 'Tất cả thí sinh dự thi các kỳ thi riêng & THPT',
    note: 'Bắt buộc mang bản gốc vào phòng thi để đối chiếu sinh trắc học.'
  },
  {
    id: 'dos-5',
    group: 'THI_RIENG',
    groupLabel: '2. Hồ sơ dự thi ĐGNL / ĐGTD / V-SAT / SPT',
    titleTemplate: 'Giấy báo dự thi (tải & in từ tài khoản cá nhân) + Phiếu điểm kỳ thi riêng',
    requirementType: 'Bản điện tử / Trực tuyến',
    whoNeedsIt: 'Thí sinh thi V-ACT, HSA, TSA, V-SAT, SPT, H-SCA',
    note: 'Giữ kỹ mã tra cứu / phiếu điểm điện tử để tải lên khi đăng ký xét tuyển.'
  },
  {
    id: 'dos-6',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Xác nhận nhập học trực tuyến trên Hệ thống Bộ GD&ĐT',
    requirementType: 'Bản điện tử / Trực tuyến',
    whoNeedsIt: 'Bắt buộc với 100% thí sinh trúng tuyển đợt 1',
    note: 'Làm bước này trước khi nộp hồ sơ giấy; quá hạn coi như từ chối trúng tuyển.'
  },
  {
    id: 'dos-7',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Giấy báo trúng tuyển đại học',
    requirementType: 'Bản chính',
    whoNeedsIt: '100% tân sinh viên',
    note: 'Nhận bản giấy qua bưu điện hoặc in bản điện tử có mã xác thực từ cổng trường.'
  },
  {
    id: 'dos-8',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Học bạ THPT đầy đủ cả 3 năm (Lớp 10, 11, 12)',
    requirementType: 'Bản sao công chứng',
    whoNeedsIt: '100% tân sinh viên',
    note: 'Mang kèm bản chính để trường đối chiếu nếu được yêu cầu.'
  },
  {
    id: 'dos-9',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Giấy chứng nhận tốt nghiệp THPT tạm thời (năm {year}) hoặc Bằng tốt nghiệp THPT (năm cũ)',
    requirementType: 'Bản chính',
    whoNeedsIt: '100% tân sinh viên',
    note: 'Thí sinh tốt nghiệp năm trước nộp bản sao công chứng Bằng TN THPT.'
  },
  {
    id: 'dos-10',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Giấy chứng nhận kết quả thi tốt nghiệp THPT {year}',
    requirementType: 'Bản chính',
    whoNeedsIt: 'Thí sinh trúng tuyển bằng điểm thi THPT (hoặc theo yêu cầu của trường)',
    note: 'Nhận tại trường THPT nơi dự thi ngay sau khi có kết quả.'
  },
  {
    id: 'dos-11',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'CCCD/Thẻ căn cước & Giấy khai sinh',
    requirementType: 'Bản sao công chứng',
    whoNeedsIt: '100% tân sinh viên',
    note: 'Nên chuẩn bị sẵn 2–3 bản công chứng mỗi loại để dự phòng làm thẻ ngân hàng/KTX.'
  },
  {
    id: 'dos-12',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Sơ yếu lý lịch học sinh – sinh viên (có dán ảnh, đóng dấu giáp lai xã/phường)',
    requirementType: 'Bản chính',
    whoNeedsIt: '100% tân sinh viên',
    note: 'Kiểm tra xem trường trúng tuyển có dùng mẫu Sơ yếu lý lịch riêng hay mẫu chung.'
  },
  {
    id: 'dos-13',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Giấy khám sức khỏe (bệnh viện/TTYT cấp huyện trở lên) & 5–10 ảnh thẻ 3x4, 4x6',
    requirementType: 'Tùy trường / Nếu có',
    whoNeedsIt: 'Tân sinh viên theo thông báo nhập học của từng trường',
    note: 'Nhiều trường tổ chức khám sức khỏe tập trung đầu khóa tại trường; ghi rõ họ tên, ngày sinh sau ảnh thẻ.'
  },
  {
    id: 'dos-14',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Giấy chứng nhận đăng ký Nghĩa vụ quân sự & Giấy giới thiệu di chuyển NVQS',
    requirementType: 'Bản chính',
    genderScope: 'MALE_ONLY',
    whoNeedsIt: 'Chỉ áp dụng thí sinh nam trúng tuyển đại học chính quy',
    note: 'Xin tại Ban Chỉ huy Quân sự xã/phường nơi cư trú để làm thủ tục tạm hoãn NVQS.'
  },
  {
    id: 'dos-15',
    group: 'NHAP_HOC',
    groupLabel: '3. Hồ sơ Nhập học Đại học chính thức (sau khi trúng tuyển)',
    titleTemplate: 'Sổ Đoàn viên / Giấy chuyển sinh hoạt Đoàn hoặc Đảng',
    requirementType: 'Tùy trường / Nếu có',
    whoNeedsIt: 'Đoàn viên / Đảng viên đang sinh hoạt tại trường THPT',
    note: 'Nộp về Đoàn Thanh niên / Đảng ủy trường đại học sau khi nhập học.'
  }
];
