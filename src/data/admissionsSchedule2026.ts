export type ExamRegion = 'BAC' | 'TRUNG' | 'NAM' | 'TOAN_QUOC';
export type AdmissionsSeasonYear = 2027 | 2026;
export type MilestonePhase = 'TRUOC_THI' | 'THI_VA_CHO_DIEM' | 'SAU_CO_DIEM' | 'NHAP_HOC';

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
    isCritical: true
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
    isCritical: true
  },
  {
    id: 'm27-03',
    year: 2027,
    phase: 'THI_VA_CHO_DIEM',
    phaseLabel: 'Kỳ thi THPT & Chờ điểm',
    dateRange: '10/06 – 12/06/2027',
    startDate: '2027-06-10',
    endDate: '2027-06-12',
    deadlineNote: 'Kỳ thi chính',
    title: 'Kỳ thi Tốt nghiệp THPT 2027 (làm thủ tục 10/06, thi 11–12/06/2027)',
    actionRequired: 'Mang CCCD + Giấy báo dự thi làm thủ tục chiều 10/06 và dự thi chính thức 2 ngày 11–12/06/2027.',
    whereToSubmit: 'Điểm thi THPT theo phân công của Sở GD&ĐT.',
    isCritical: true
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
    isCritical: true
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
    isCritical: true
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
    whereToSubmit: 'Hệ thống Bộ GD&ĐT & cổng trường xét tuyển.'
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
    whereToSubmit: 'Cổng thông tin Bộ GD&ĐT & website từng trường.'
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
    isCritical: true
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
    whereToSubmit: 'Hệ thống lọc ảo chung của Bộ GD&ĐT (thí sinh không cần thao tác).'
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
    whereToSubmit: 'Website tuyển sinh của trường đại học & Hệ thống Bộ GD&ĐT.'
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
    isCritical: true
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
    whereToSubmit: 'Trực tiếp / trực tuyến tại các trường đại học.'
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
    isCritical: true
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
    whereToSubmit: 'Công an xã/phường nơi thường trú.'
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
    whereToSubmit: 'Điểm tiếp nhận hồ sơ do Sở GD&ĐT quy định.'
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
    isCritical: true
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
    isCritical: true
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
    whereToSubmit: 'Hệ thống hỗ trợ tuyển sinh chung của Bộ GD&ĐT.'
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
    isCritical: true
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
    whereToSubmit: 'Các học viện, trường CAND khu vực phía Bắc & phía Nam.'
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
    whereToSubmit: 'Cổng tra cứu Sở GD&ĐT & Hệ thống Bộ GD&ĐT.'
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
    isCritical: true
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
    whereToSubmit: 'Thông báo chính thức từ Bộ GD&ĐT.'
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
    isCritical: true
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
    whereToSubmit: 'Hệ thống lọc ảo chung của Bộ GD&ĐT.'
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
    whereToSubmit: 'Website tuyển sinh của trường đại học & Hệ thống Bộ GD&ĐT.'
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
    isCritical: true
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
    whereToSubmit: 'Trực tiếp tại trường đại học.'
  }
];

export const SEPARATE_EXAMS_LIST: SeparateExam[] = [
  {
    id: 'exam-vact',
    code: 'V-ACT (ĐHQG-HCM)',
    name: 'Kỳ thi Đánh giá năng lực ĐHQG TP.HCM',
    organizer: 'Đại học Quốc gia TP.HCM',
    regions: ['NAM', 'TRUNG'],
    regionLabel: 'Miền Nam & Miền Trung – Tây Nguyên',
    formatAndScale: '120 câu trắc nghiệm (150 phút) · Thang 1.200 điểm',
    officialPortal: 'https://thinangluc.vnuhcm.edu.vn',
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
    code: 'HSA (ĐHQG-HN)',
    name: 'Kỳ thi Đánh giá năng lực ĐHQG Hà Nội',
    organizer: 'Trung tâm Khảo thí ĐHQG Hà Nội',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Bắc Trung Bộ',
    formatAndScale: 'Thi trên máy tính (195 phút) · Thang 150 điểm',
    officialPortal: 'https://khaothi.vnu.edu.vn',
    rounds: [
      {
        roundName: '6 đợt liên tiếp',
        registerWindow: 'Mở tài khoản & chọn ca từ 01–02',
        examDate: 'Tháng 03 – 05 (2026: 07/03–24/05)',
        resultDate: 'Có điểm ngay sau thi (giấy ~14 ngày)',
        locations: 'Các cụm thi tại Hà Nội, Thái Nguyên, Hải Phòng, Hưng Yên, Ninh Bình, Thanh Hóa, Nghệ An, Hà Tĩnh…'
      }
    ],
    keyTips: 'Mỗi thí sinh được dự thi tối đa 2 lần/năm, 2 lần thi cách nhau ít nhất 28 ngày.'
  },
  {
    id: 'exam-tsa',
    code: 'TSA (ĐHBK Hà Nội)',
    name: 'Kỳ thi Đánh giá tư duy ĐH Bách khoa Hà Nội',
    organizer: 'Đại học Bách khoa Hà Nội (HUST)',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Miền Trung',
    formatAndScale: '3 phần Tư duy Toán – Đọc hiểu – Khoa học (150 phút) · Thang 100 điểm',
    officialPortal: 'https://tsa.hust.edu.vn',
    rounds: [
      {
        roundName: 'Đợt 1',
        registerWindow: '05/12 – 15/12 năm trước',
        examDate: 'Cuối tháng 01 (2026: 24–25/01)',
        resultDate: 'Sau thi ~10 ngày',
        locations: 'Khoảng 30 điểm thi: Hà Nội, Hải Phòng, Thái Nguyên, Hưng Yên, Quảng Ninh, Ninh Bình, Lào Cai, Thanh Hóa, Nghệ An, Hà Tĩnh, Đà Nẵng…'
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
    code: 'V-SAT',
    name: 'Kỳ thi Đánh giá đầu vào Đại học trên máy tính (V-SAT)',
    organizer: 'Trung tâm Khảo thí Quốc gia & Liên minh các trường ĐH',
    regions: ['TOAN_QUOC', 'NAM', 'BAC', 'TRUNG'],
    regionLabel: 'Toàn quốc (thi tại trường thành viên)',
    formatAndScale: 'Thi từng môn độc lập trên máy tính (8 môn) · Thang 150đ/môn',
    officialPortal: 'https://tuyensinh.ctu.edu.vn',
    portalLinks: [
      { label: 'ĐH Cần Thơ', url: 'https://tuyensinh.ctu.edu.vn' },
      { label: 'HV Ngân hàng', url: 'https://hvnh.edu.vn' },
      { label: 'ĐH Tài chính – Marketing', url: 'https://tuyensinh.ufm.edu.vn' },
      { label: 'ĐH Sài Gòn', url: 'https://tuyensinh.sgu.edu.vn' },
      { label: 'ĐH Mở TP.HCM', url: 'https://tuyensinh.ou.edu.vn' }
    ],
    rounds: [
      {
        roundName: 'Nhiều đợt linh hoạt',
        registerWindow: 'Mở trước mỗi đợt 2–4 tuần',
        examDate: 'Tháng 01 – 07 hằng năm (1–2 đợt/tháng)',
        resultDate: 'Sau thi 5–10 ngày theo từng trường',
        locations: 'Phòng máy các trường thành viên: ĐH Cần Thơ, HV Ngân hàng, UFM, ĐH Mở TP.HCM, ĐH Sài Gòn, ĐH Đồng Tháp, UEF, ĐH Ngân hàng TP.HCM…'
      }
    ],
    keyTips: 'Thi được nhiều đợt, chọn đúng môn trong tổ hợp và lấy điểm cao nhất của từng môn.'
  },
  {
    id: 'exam-spt',
    code: 'SPT (ĐHSP Hà Nội)',
    name: 'Kỳ thi Đánh giá năng lực ĐH Sư phạm Hà Nội',
    organizer: 'Trường ĐH Sư phạm Hà Nội (HNUE)',
    regions: ['BAC', 'TRUNG'],
    regionLabel: 'Miền Bắc & Miền Trung',
    formatAndScale: 'Thi từng môn (11 môn, gồm Tin học, Công nghệ, GDKT&PL) · Thang 10đ/môn',
    officialPortal: 'https://ts.hnue.edu.vn',
    rounds: [
      {
        roundName: 'Đợt 1',
        registerWindow: '15/03 – 15/04',
        examDate: 'Cuối tháng 05 (2026: 23–24/05)',
        resultDate: 'Trước 15/06',
        locations: 'Hà Nội (ĐHSP Hà Nội), Sơn La (ĐH Tây Bắc), Cao Bằng (THPT Chuyên Cao Bằng), Quảng Ninh (ĐH Hạ Long), Thanh Hóa (ĐH Hồng Đức).'
      },
      {
        roundName: 'Đợt 2',
        registerWindow: '15/03 – 15/04',
        examDate: 'Cuối tháng 05 (2026: 30–31/05)',
        resultDate: 'Trước 15/06',
        locations: 'Hà Nội (ĐHSP Hà Nội), Nghệ An (ĐH Vinh), Đà Nẵng (ĐHSP – ĐH Đà Nẵng), Bình Định/Gia Lai (ĐH Quy Nhơn).'
      }
    ],
    keyTips: 'Rất quan trọng nếu nhắm các ngành Sư phạm phía Bắc & miền Trung.'
  },
  {
    id: 'exam-hsca',
    code: 'H-SCA (ĐHSP TP.HCM)',
    name: 'Kỳ thi Đánh giá năng lực chuyên biệt ĐH Sư phạm TP.HCM',
    organizer: 'Trường ĐH Sư phạm TP.HCM (HCMUE)',
    regions: ['NAM', 'TRUNG'],
    regionLabel: 'Miền Nam & Miền Trung – Tây Nguyên',
    formatAndScale: 'Thi trên máy tính 6 môn độc lập (Toán, Lý, Hóa, Sinh, Văn, Anh) · Thang 10đ/môn',
    officialPortal: 'https://hsca.edu.vn',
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
    code: 'Đánh giá Bộ Công An',
    name: 'Kỳ thi Đánh giá tuyển sinh Công an nhân dân (CA1–CA4)',
    organizer: 'Bộ Công An & các Học viện/Trường CAND',
    regions: ['TOAN_QUOC', 'BAC', 'NAM'],
    regionLabel: 'Toàn quốc (chia cụm Bắc & Nam)',
    formatAndScale: '180 phút (Tự luận Văn + Trắc nghiệm Toán, Sử, Ngoại ngữ & môn chọn) · Thang 100 điểm',
    officialPortal: 'https://hvctcand.bocongan.gov.vn',
    rounds: [
      {
        roundName: 'Kỳ thi chính thức',
        registerWindow: 'Sơ tuyển tại Công an xã/phường (15/03 – 15/04)',
        examDate: '20/06 thủ tục · 21/06 thi (07h30)',
        resultDate: 'Trước lọc ảo theo lịch trường CAND',
        locations: 'Phía Bắc (từ Huế trở ra): Hà Nội & Sóc Sơn (HV ANND, HV CSND, HV Chính trị CAND…). Phía Nam (từ Đà Nẵng trở vào): ĐH ANND (TP. Thủ Đức, TP.HCM) & CĐ CSND II.'
      }
    ],
    keyTips: 'Bắt buộc qua vòng sơ tuyển lý lịch & sức khỏe tại Công an địa phương trước ngày 15/04.'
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
