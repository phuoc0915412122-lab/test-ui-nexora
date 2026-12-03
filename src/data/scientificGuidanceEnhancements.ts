/**
 * Hệ thống dữ liệu & logic chuẩn hóa từ 10+ công trình nghiên cứu khoa học hướng nghiệp THPT:
 * - Lộ trình phân tầng theo khối lớp (Lớp 10 - Lớp 11 - Lớp 12) theo CT GDPT 2018 & TT 16/2026
 * - Quy trình 5 bước chọn nghề khoa học
 * - Giá trị nghề nghiệp cốt lõi (Rễ thứ 4 của Cây nghề nghiệp)
 * - Cầu nối 11 môn học THPT -> Ngành nghề thực tế
 * - Nhu cầu nhân lực 6 vùng kinh tế (hỗ trợ xu hướng lập nghiệp địa phương 48.5%)
 * - Đối tượng lao động, môi trường làm việc, yêu cầu thể chất - tâm sinh lý theo nhóm ngành
 * - Bộ chẩn đoán & hóa giải mâu thuẫn (Sở thích vs Học lực vs Kinh tế gia đình vs Thị hiếu)
 */

export type StudentGradeLevel = 'GRADE_10' | 'GRADE_11' | 'GRADE_12';

export interface GradeLevelGuidanceMeta {
  id: StudentGradeLevel;
  shortLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  focusPillars: string[];
  recommendedElectivesNote: string;
  actionChecklist: string[];
}

export const GRADE_LEVEL_GUIDANCE: Record<StudentGradeLevel, GradeLevelGuidanceMeta> = {
  GRADE_10: {
    id: 'GRADE_10',
    shortLabel: 'Lớp 10',
    badge: 'GIAI ĐOẠN KHÁM PHÁ & CHỌN MÔN TỰ CHỌN',
    title: 'Lớp 10: Khám phá Bản thân & Định hình Tổ hợp Môn GDPT 2018',
    subtitle:
      'Ưu tiên nhận diện sở thích, tính cách, giá trị nghề nghiệp và kiểm tra lại 4 môn lựa chọn để không bị lệch tổ hợp xét tuyển đại học sau này.',
    focusPillars: [
      'Khám phá 6 nhóm sở thích Holland & 4 rễ Cây nghề nghiệp (Sở thích, Khả năng, Cá tính, Giá trị)',
      'Đối chiếu môn học yêu thích trên lớp với các nhóm ngành nghề ứng dụng thực tế',
      'Tham gia CLB học thuật, hoạt động trải nghiệm nghề nghiệp & lưu mốc E-Portfolio đầu tiên'
    ],
    recommendedElectivesNote:
      'Lưu ý CT GDPT 2018: Nếu định hướng Kỹ thuật/CNTT/Y Dược cần giữ Lý–Hóa–Sinh–Tin; nếu hướng Kinh tế/Luật/Báo chí cần giữ GDKT&PL–Lịch sử–Địa lý kết hợp Toán–Văn–Anh.',
    actionChecklist: [
      'Hoàn thành trắc nghiệm Holland + Tính cách + Giá trị nghề nghiệp và lưu mốc Học kỳ lớp 10',
      'Thử tra cứu 2–3 tổ hợp môn xét tuyển mục tiêu để kiểm tra độ khớp với môn lựa chọn hiện tại',
      'Đọc mô tả công việc cụ thể, yêu cầu thể chất & sức khỏe của ít nhất 3 nghề quan tâm',
      'Trao đổi cởi mở với cha mẹ về định hướng học tập & khả năng tài chính gia đình'
    ]
  },
  GRADE_11: {
    id: 'GRADE_11',
    shortLabel: 'Lớp 11',
    badge: 'GIAI ĐOẠN TRẢI NGHIỆM & VƯỢT VÙNG TRŨNG',
    title: 'Lớp 11: Thử nghiệm Nghề Thực Tế & Chuẩn Bị Kỳ Thi Đánh Giá Riêng',
    subtitle:
      'Lớp 11 thường là "vùng trũng" giảm nhiệt tư vấn. Đây là thời điểm vàng để thu hẹp 2–3 nhóm ngành, ôn chứng chỉ Ngoại ngữ và làm quen đề HSA / TSA / V-ACT / SPT.',
    focusPillars: [
      'Thu hẹp lựa chọn xuống 2 nhóm ngành trọng tâm & xem video trải nghiệm đời sống sinh viên',
      'Bắt đầu lộ trình IELTS/TOEIC (nhiều trường quy đổi điểm hoặc cộng điểm ưu tiên) & kỳ thi ĐGNL/ĐGTD',
      'Tích lũy điểm học bạ 4 học kỳ đầu và tìm hiểu sớm điều kiện sơ tuyển (nếu thi Công an / Quân đội)'
    ],
    recommendedElectivesNote:
      'Kinh nghiệm ôn tập: Dành học kỳ 2 lớp 11 để thi thử 1 đợt HSA / V-ACT / IELTS nhằm biết khoảng cách năng lực thật trước khi bước vào lớp 12.',
    actionChecklist: [
      'Rà soát học bạ 3–4 học kỳ để nhận diện mâu thuẫn giữa điểm số thật và ngành mơ ước',
      'Xem thông tin tuyển dụng thực tế, mức lương 1–3 năm đầu & cơ hội tại tỉnh nhà / thành phố lớn',
      'Xây dựng kế hoạch dự phòng (Cao đẳng thực hành / học nghề doanh nghiệp / ngành tương cận điểm vừa sức)',
      'Cập nhật mốc E-Portfolio lớp 11 để đo mức độ giảm phân vân so với lớp 10'
    ]
  },
  GRADE_12: {
    id: 'GRADE_12',
    shortLabel: 'Lớp 12',
    badge: 'GIAI ĐOẠN QUYẾT ĐỊNH & PHÂN TẦNG NGUYỆN VỌNG',
    title: 'Lớp 12: Chốt Nguyện Vọng Khoa Học, Tối Ưu Tổ Hợp & Ngân Sách',
    subtitle:
      'Đối chiếu đồng thời 3 trụ cột: Năng lực điểm thật – Mức học phí từng học kỳ phù hợp kinh tế gia đình – Nhu cầu nhân lực xã hội 4–5 năm tới.',
    focusPillars: [
      'Tính điểm quy đổi chính xác theo 36 họ công thức Bộ GD&ĐT (Thông tư 06/2026) và điểm cộng ưu tiên',
      'Xếp danh sách nguyện vọng theo 3 tầng: Mơ ước (vừa tầm trên) – Vừa sức – An toàn (chắc đỗ)',
      'Hoàn thiện sơ tuyển / hồ sơ xét tuyển riêng đúng hạn và thống nhất kế hoạch tài chính với phụ huynh'
    ],
    recommendedElectivesNote:
      'Nguyên tắc vàng chọn nguyện vọng: Luôn đặt ít nhất 2 nguyện vọng ở tầng An toàn (điểm thật cao hơn điểm chuẩn 2025/2026 từ 1.0 điểm trở lên) và 1 phương án phân luồng dự phòng.',
    actionChecklist: [
      'Chốt tổ hợp môn có điểm cao nhất và kiểm tra chéo mã ngành TT 74/2026 tại các trường mục tiêu',
      'Kiểm tra học phí từng học kỳ, KTX, chính sách miễn giảm (NĐ 116 Sư phạm / CA-QĐ) với cha mẹ',
      'Xuất "Bản tóm tắt đồng hành cùng Phụ huynh" & "Hồ sơ E-Portfolio" trước ngày đăng ký hệ thống Bộ GD&ĐT',
      'Theo dõi sát checklist mốc nộp hồ sơ ở mục 04. Lịch Thi & Hồ Sơ'
    ]
  }
};

export interface FiveStepCareerItem {
  step: number;
  title: string;
  desc: string;
}

export const FIVE_STEP_CAREER_PROCESS: FiveStepCareerItem[] = [
  { step: 1, title: 'Hiểu mình (4 rễ)', desc: 'Xác định Sở thích Holland, Cá tính MBTI, Năng lực/Học lực thật & Giá trị nghề nghiệp.' },
  { step: 2, title: 'Môn học → Nghề', desc: 'Liên hệ môn học mạnh ở THPT với vị trí việc làm cụ thể và yêu cầu thể chất, sức khỏe.' },
  { step: 3, title: 'Gia đình & Xã hội', desc: 'Đối chiếu học phí theo kỳ, điều kiện kinh tế gia đình và nhu cầu thị trường lao động.' },
  { step: 4, title: 'Lộ trình & Dự phòng', desc: 'Chia tầng nguyện vọng An toàn – Vừa sức và chuẩn bị hướng Cao đẳng / Liên thông.' },
  { step: 5, title: 'Lưu E-Portfolio', desc: 'Tự chấm mức độ sẵn sàng (1–5) qua từng học kỳ để theo dõi tiến bộ và giảm phân vân.' }
];

export type WorkValueId = 'STABILITY' | 'INCOME' | 'CREATIVITY' | 'SERVICE' | 'HOMETOWN' | 'PRACTICAL';

export interface WorkValueItem {
  id: WorkValueId;
  label: string;
  shortDesc: string;
  matchingKeywords: string[];
}

export const WORK_VALUES_6: WorkValueItem[] = [
  {
    id: 'STABILITY',
    label: 'Ổn định & Biên chế nhà nước',
    shortDesc: 'Môi trường quy củ, lộ trình công chức / viên chức, công an – quân đội hoặc giáo viên.',
    matchingKeywords: ['Sư phạm', 'Công an', 'Quân đội', 'Quản lý nhà nước', 'Luật', 'Y tế công lập']
  },
  {
    id: 'INCOME',
    label: 'Thu nhập & Thăng tiến bứt phá',
    shortDesc: 'Chấp nhận cạnh tranh cao ở khu vực tư nhân / tập đoàn để đạt mức đãi ngộ tốt.',
    matchingKeywords: ['CNTT', 'Trí tuệ nhân tạo', 'Vi mạch', 'Tài chính', 'Logistics', 'Kinh tế đối ngoại']
  },
  {
    id: 'CREATIVITY',
    label: 'Sáng tạo & Tự chủ linh hoạt',
    shortDesc: 'Không gò bó khuôn mẫu, ưu tiên thiết kế, truyền thông số, nghệ thuật, khởi nghiệp.',
    matchingKeywords: ['Thiết kế', 'Kiến trúc', 'Truyền thông', 'Marketing', 'Nghệ thuật']
  },
  {
    id: 'SERVICE',
    label: 'Phụng sự con người & Cộng đồng',
    shortDesc: 'Trực tiếp chăm sóc sức khỏe, giảng dạy, tham vấn tâm lý, công tác xã hội.',
    matchingKeywords: ['Y khoa', 'Điều dưỡng', 'Tâm lý học', 'Sư phạm', 'Công tác xã hội']
  },
  {
    id: 'HOMETOWN',
    label: 'Lập nghiệp gần gia đình / Quê hương',
    shortDesc: 'Ưu tiên nghề dễ xin việc tại tỉnh/địa phương, tiết kiệm chi phí sinh hoạt xa nhà.',
    matchingKeywords: ['Sư phạm', 'Y tế', 'Kế toán', 'Nông nghiệp công nghệ cao', 'Kỹ thuật', 'Du lịch']
  },
  {
    id: 'PRACTICAL',
    label: 'Thực hành kỹ thuật & Ra nghề sớm',
    shortDesc: 'Ưa làm việc trực tiếp với máy móc/sản phẩm, sẵn sàng hướng Đại học ứng dụng hoặc Cao đẳng nghề.',
    matchingKeywords: ['Cơ khí', 'Điện - Điện tử', 'Ô tô', 'Tự động hóa', 'Xây dựng', 'Thực hành']
  }
];

export interface SubjectCareerBridge {
  subject: string;
  icon: string;
  classroomTopics: string;
  realWorldJobs: string[];
  emerging40Trends: string;
  suggestedMajorQueries: string[];
  gdpt2018Combos: string[];
}

export const SUBJECT_TO_CAREER_BRIDGES: SubjectCareerBridge[] = [
  {
    subject: 'Toán học',
    icon: '📐',
    classroomTopics: 'Giải tích, Xác suất thống kê, Tổ hợp, Hình học không gian, Mô hình hóa toán học.',
    realWorldJobs: ['Kỹ sư Khoa học Dữ liệu (Data Scientist)', 'Chuyên viên Định phí Bảo hiểm (Actuary)', 'Phân tích Tài chính định lượng', 'Kỹ sư Thuật toán AI'],
    emerging40Trends: 'Tối ưu hóa chuỗi cung ứng bằng thuật toán, tài chính số (FinTech), mật mã học & an toàn dữ liệu.',
    suggestedMajorQueries: ['Khoa học dữ liệu', 'Trí tuệ nhân tạo', 'Tài chính', 'Toán ứng dụng'],
    gdpt2018Combos: ['A00', 'A01', 'D01', 'X06']
  },
  {
    subject: 'Tin học',
    icon: '💻',
    classroomTopics: 'Lập trình Python/C++, Cấu trúc dữ liệu, Cơ sở dữ liệu, Mạng máy tính, An toàn thông tin.',
    realWorldJobs: ['Kỹ sư Phát triển Phần mềm (Backend/Frontend)', 'Chuyên gia An ninh mạng (SOC/Pentest)', 'Kỹ sư Trí tuệ nhân tạo & Cloud', 'Phân tích Nghiệp vụ IT (BA)'],
    emerging40Trends: 'AI tạo sinh, điện toán đám mây, thiết kế phần mềm nhúng & chuyển đổi số doanh nghiệp.',
    suggestedMajorQueries: ['Công nghệ thông tin', 'Khoa học máy tính', 'An toàn thông tin', 'Kỹ thuật phần mềm'],
    gdpt2018Combos: ['A00', 'A01', 'X06', 'X26']
  },
  {
    subject: 'Vật lý',
    icon: '⚡',
    classroomTopics: 'Cơ học, Điện – Từ trường, Quang học, Mạch điện xoay chiều, Vật lý hạt nhân & bán dẫn.',
    realWorldJobs: ['Kỹ sư Thiết kế Vi mạch Bán dẫn', 'Kỹ sư Tự động hóa & Robot công nghiệp', 'Kỹ sư Điện – Năng lượng tái tạo', 'Kỹ sư Kỹ thuật Hàng không / Cơ khí'],
    emerging40Trends: 'Công nghiệp bán dẫn chip, năng lượng mặt trời/gió ngoài khơi, xe điện & hệ thống IoT thông minh.',
    suggestedMajorQueries: ['Kỹ thuật điện', 'Tự động hóa', 'Vi mạch', 'Cơ điện tử'],
    gdpt2018Combos: ['A00', 'A01', 'C01', 'V00']
  },
  {
    subject: 'Hóa học',
    icon: '🧪',
    classroomTopics: 'Hóa hữu cơ, Hóa phân tích, Nhiệt động hóa học, Vật liệu polymer, Hóa dược.',
    realWorldJobs: ['Dược sĩ lâm sàng & Kiểm nghiệm thuốc', 'Kỹ sư Công nghệ Hóa dầu / Vật liệu mới', 'Chuyên viên QA/QC Thực phẩm & Mỹ phẩm', 'Kỹ sư Môi trường'],
    emerging40Trends: 'Vật liệu pin xe điện, vật liệu sinh học phân hủy xanh, tổng hợp dược phẩm thế hệ mới.',
    suggestedMajorQueries: ['Dược học', 'Kỹ thuật hóa học', 'Công nghệ thực phẩm', 'Hóa học'],
    gdpt2018Combos: ['A00', 'B00', 'D07', 'C02']
  },
  {
    subject: 'Sinh học',
    icon: '🧬',
    classroomTopics: 'Sinh học tế bào, Vi sinh vật, Di truyền học phân tử, Sinh lý người & Hệ sinh thái.',
    realWorldJobs: ['Bác sĩ Đa khoa / Điều dưỡng / Xét nghiệm y học', 'Kỹ sư Công nghệ Sinh học & Y sinh', 'Kỹ sư Nông nghiệp công nghệ cao / Thú y', 'Chuyên viên Nghiên cứu Gen & Tế bào gốc'],
    emerging40Trends: 'Y học chính xác dựa trên giải trình tự gen, vaccine/sinh phẩm y tế, nông nghiệp hữu cơ & thủy sản công nghệ cao.',
    suggestedMajorQueries: ['Y khoa', 'Công nghệ sinh học', 'Điều dưỡng', 'Thú y'],
    gdpt2018Combos: ['B00', 'B08', 'D08', 'A02']
  },
  {
    subject: 'Công nghệ',
    icon: '⚙️',
    classroomTopics: 'Vẽ kỹ thuật CAD, Công nghệ chế tạo máy, Hệ thống điện – điện tử, Nông lâm công nghệ.',
    realWorldJobs: ['Kỹ sư Cơ khí – Chế tạo & Khuôn mẫu CNC', 'Kỹ sư Công nghệ Kỹ thuật Ô tô', 'Kỹ sư Xây dựng & Quản lý thi công BIM', 'Chuyên viên Thiết kế sản phẩm công nghiệp'],
    emerging40Trends: 'Sản xuất thông minh (Industry 4.0), công nghệ xe điện/hybrid, mô hình BIM trong xây dựng xanh.',
    suggestedMajorQueries: ['Kỹ thuật cơ khí', 'Kỹ thuật ô tô', 'Xây dựng', 'Kỹ thuật điện tử'],
    gdpt2018Combos: ['A00', 'A01', 'X10', 'X25']
  },
  {
    subject: 'Ngữ văn',
    icon: '✍️',
    classroomTopics: 'Nghị luận xã hội, Phân tích diễn ngôn, Biên tập văn bản, Giao tiếp & Thuyết trình.',
    realWorldJobs: ['Biên tập viên / Phóng viên Truyền thông đa phương tiện', 'Chuyên viên Sáng tạo Nội dung & Brand Marketing', 'Luật sư / Kiểm sát viên / Hành chính công', 'Giáo viên Ngữ văn / Nhà nghiên cứu văn hóa'],
    emerging40Trends: 'Kể chuyện thương hiệu số (Digital Storytelling), truyền thông chiến lược, sản xuất nội dung đa nền tảng.',
    suggestedMajorQueries: ['Báo chí', 'Truyền thông đa phương tiện', 'Sư phạm Ngữ văn', 'Luật'],
    gdpt2018Combos: ['C00', 'D01', 'D14', 'C03']
  },
  {
    subject: 'Ngoại ngữ',
    icon: '🌐',
    classroomTopics: 'Nghe – Nói – Đọc – Viết học thuật, Dịch thuật, Giao tiếp liên văn hóa, Chứng chỉ IELTS/HSK/JLPT.',
    realWorldJobs: ['Chuyên viên Kinh doanh Quốc tế & Xuất nhập khẩu', 'Biên – Phiên dịch chuyên ngành / Thư ký đối ngoại', 'Quản trị Khách sạn & Điều hành Du lịch quốc tế', 'Giảng viên / Giáo viên Ngoại ngữ'],
    emerging40Trends: 'Chuỗi cung ứng xuyên biên giới, làm việc từ xa cho doanh nghiệp FDI & bản địa hóa sản phẩm toàn cầu.',
    suggestedMajorQueries: ['Ngôn ngữ Anh', 'Kinh tế đối ngoại', 'Logistics', 'Du lịch'],
    gdpt2018Combos: ['D01', 'A01', 'D07', 'D14']
  },
  {
    subject: 'Địa lý',
    icon: '🗺️',
    classroomTopics: 'Địa lý kinh tế – xã hội, Bản đồ học (GIS), Tài nguyên môi trường, Địa lý du lịch.',
    realWorldJobs: ['Chuyên viên Quản lý Chuỗi cung ứng & Cảng biển Logistics', 'Chuyên viên Quy hoạch Đô thị & Hệ thống GIS', 'Quản trị Lữ hành & Phát triển Du lịch sinh thái', 'Chuyên viên Quản lý Đất đai & Biến đổi khí hậu'],
    emerging40Trends: 'Phân tích dữ liệu không gian (GIS + AI), logistics xanh, du lịch cộng đồng gắn bản sắc vùng miền.',
    suggestedMajorQueries: ['Logistics', 'Du lịch', 'Quản lý đất đai', 'Quy hoạch'],
    gdpt2018Combos: ['C00', 'C04', 'D15', 'A07']
  },
  {
    subject: 'Lịch sử',
    icon: '🏛️',
    classroomTopics: 'Lịch sử Việt Nam & Thế giới, Nghiên cứu tư liệu, Di sản văn hóa, Quan hệ quốc tế.',
    realWorldJobs: ['Chuyên viên Quan hệ Quốc tế & Ngoại giao', 'Chuyên viên Văn hóa – Bảo tồn Di sản & Du lịch', 'Sĩ quan / Nghiệp vụ Công an – Quân đội', 'Giáo viên Lịch sử / Nhà báo phân tích chính trị'],
    emerging40Trends: 'Số hóa bảo tàng 3D/VR, du lịch văn hóa – lịch sử chuyên đề, phân tích địa chính trị doanh nghiệp.',
    suggestedMajorQueries: ['Quan hệ quốc tế', 'Lịch sử', 'Công an', 'Việt Nam học'],
    gdpt2018Combos: ['C00', 'C03', 'D14', 'CA1']
  },
  {
    subject: 'GDKT & Pháp luật',
    icon: '⚖️',
    classroomTopics: 'Kinh tế thị trường, Thuế – Ngân hàng, Quyền công dân, Pháp luật doanh nghiệp & dân sự.',
    realWorldJobs: ['Luật sư Tư vấn Doanh nghiệp & Pháp chế nội bộ', 'Kiểm toán viên / Kế toán trưởng / Chuyên viên Thuế', 'Chuyên viên Tín dụng & Quản trị Rủi ro Ngân hàng', 'Chuyên viên Hành chính công / Nhân sự C&B'],
    emerging40Trends: 'Pháp lý thương mại điện tử & dữ liệu số, kiểm toán ESG, quản trị nhân lực chiến lược.',
    suggestedMajorQueries: ['Luật kinh tế', 'Kế toán', 'Kiểm toán', 'Quản trị nhân lực'],
    gdpt2018Combos: ['X01', 'X14', 'X70', 'C14']
  }
];

export interface RegionalLaborHighlight {
  regionName: string;
  keyProvinces: string;
  prioritySectors: string[];
  localCareerExamples: string;
  majorKeywords: string[];
}

export const REGIONAL_LABOR_HIGHLIGHTS: RegionalLaborHighlight[] = [
  {
    regionName: 'Đồng bằng sông Hồng (Hà Nội – Hải Phòng – Bắc Ninh – Hưng Yên)',
    keyProvinces: 'Hà Nội, Hải Phòng (Hải Phòng + Hải Dương), Bắc Ninh (Bắc Ninh + Bắc Giang), Quảng Ninh, Hưng Yên (Hưng Yên + Thái Bình), Ninh Bình',
    prioritySectors: ['CNTT & Bán dẫn', 'Điện tử – Logistics cảng biển', 'Tài chính – Hành chính – Y tế tuyến TW'],
    localCareerExamples: 'Kỹ sư thiết kế mạch/FDI, chuyên viên Logistics cảng Lạch Huyện, bác sĩ/dược sĩ, chuyên viên kiểm toán – ngân hàng.',
    majorKeywords: ['Công nghệ thông tin', 'Logistics', 'Kế toán']
  },
  {
    regionName: 'Đông Nam Bộ (TP.HCM mở rộng – Đồng Nai – Tây Ninh)',
    keyProvinces: 'TP.HCM (TP.HCM + Bình Dương + Bà Rịa – Vũng Tàu), Đồng Nai (Đồng Nai + Bình Phước), Tây Ninh (Tây Ninh + Long An)',
    prioritySectors: ['Phần mềm – Thương mại điện tử', 'Cơ khí Tự động hóa KCN', 'Dịch vụ Cảng nước sâu Cái Mép – Tài chính'],
    localCareerExamples: 'Lập trình viên AI/Cloud, kỹ sư tự động hóa nhà máy thông minh, chuyên viên xuất nhập khẩu, marketing số.',
    majorKeywords: ['Kỹ thuật phần mềm', 'Tự động hóa', 'Marketing']
  },
  {
    regionName: 'Đồng bằng sông Cửu Long (Cần Thơ – Vĩnh Long – An Giang – Cà Mau)',
    keyProvinces: 'TP. Cần Thơ (Cần Thơ + Hậu Giang + Sóc Trăng), Vĩnh Long (Vĩnh Long + Trà Vinh + Bến Tre), An Giang (An Giang + Kiên Giang), Đồng Tháp, Cà Mau',
    prioritySectors: ['Nông nghiệp & Thủy sản công nghệ cao', 'Chế biến thực phẩm xuất khẩu', 'Y tế – Sư phạm – Du lịch sinh thái'],
    localCareerExamples: 'Kỹ sư nuôi trồng thủy sản sạch, kỹ sư chế biến nông sản, giáo viên địa phương (NĐ 116), bác sĩ đa khoa tuyến tỉnh.',
    majorKeywords: ['Công nghệ thực phẩm', 'Thú y', 'Sư phạm']
  },
  {
    regionName: 'Bắc Trung Bộ & Duyên hải Miền Trung (Đà Nẵng – Huế – Nghệ An)',
    keyProvinces: 'Đà Nẵng (Đà Nẵng + Quảng Nam), TP. Huế, Nghệ An, Thanh Hóa, Khánh Hòa (Khánh Hòa + Ninh Thuận), Quảng Ngãi (Quảng Ngãi + Kon Tum)',
    prioritySectors: ['Công nghệ thông tin & Vi mạch', 'Du lịch biển – Di sản', 'Cơ khí – Lọc hóa dầu – Kinh tế biển'],
    localCareerExamples: 'Kỹ sư phần mềm tại khu CNTT tập trung Đà Nẵng, quản trị khách sạn resort, kỹ sư công nghệ hóa dầu/cơ khí.',
    majorKeywords: ['Công nghệ thông tin', 'Quản trị khách sạn', 'Kỹ thuật hóa học']
  },
  {
    regionName: 'Trung du & Miền núi phía Bắc',
    keyProvinces: 'Thái Nguyên (Thái Nguyên + Bắc Kạn), Phú Thọ (Phú Thọ + Vĩnh Phúc + Hòa Bình), Lào Cai (Lào Cai + Yên Bái), Tuyên Quang (Tuyên Quang + Hà Giang), Điện Biên, Sơn La',
    prioritySectors: ['Điện tử công nghiệp & Năng lượng', 'Giáo dục – Y tế tuyến cơ sở', 'Nông lâm nghiệp & Du lịch cộng đồng'],
    localCareerExamples: 'Kỹ sư sản xuất khu công nghiệp Thái Nguyên, giáo viên mầm non/tiểu học/THPT, bác sĩ/điều dưỡng, quản lý du lịch bản địa.',
    majorKeywords: ['Sư phạm', 'Điều dưỡng', 'Du lịch']
  },
  {
    regionName: 'Tây Nguyên & Nam Trung Bộ mở rộng',
    keyProvinces: 'Đắk Lắk (Đắk Lắk + Phú Yên), Lâm Đồng (Lâm Đồng + Đắk Nông + Bình Thuận), Gia Lai (Gia Lai + Bình Định)',
    prioritySectors: ['Nông – Lâm nghiệp công nghệ cao (cà phê, sầu riêng, hoa)', 'Năng lượng tái tạo & Kinh tế biển', 'Du lịch cao nguyên – Giáo dục'],
    localCareerExamples: 'Kỹ sư nông học & chuỗi cung ứng nông sản sạch, kỹ sư điện gió/mặt trời, giáo viên, hướng dẫn viên du lịch sinh thái.',
    majorKeywords: ['Nông học', 'Kỹ thuật điện', 'Sư phạm']
  }
];

export interface WorkConditionsAndPhysicalInfo {
  workObject: string;
  workEnvironment: string;
  physicalAndPsychReqs: string[];
  academicRetentionTip: string;
}

export function resolveWorkConditionsAndPhysicalReqs(majorName: string): WorkConditionsAndPhysicalInfo {
  const lower = String(majorName || '').toLowerCase();

  if (lower.includes('công an') || lower.includes('quân đội') || lower.includes('biên phòng') || lower.includes('pccc')) {
    return {
      workObject: 'Pháp luật, trật tự an ninh, quốc phòng, kỹ thuật nghiệp vụ & bảo vệ nhân dân.',
      workEnvironment: 'Nội trú 100% trong học viện/nhà trường; sau tốt nghiệp phân công công tác theo điều động toàn quốc.',
      physicalAndPsychReqs: [
        'Bắt buộc đạt tiêu chuẩn sơ tuyển sức khỏe (chiều cao, cân nặng, thị lực theo quy định Bộ CA/BQP)',
        'Bản lĩnh chính trị vững vàng, kỷ luật cao, chịu được cường độ rèn luyện thể lực & trực chiến',
        'Không dị ứng điều lệnh nghiêm ngặt và sẵn sàng công tác xa nhà'
      ],
      academicRetentionTip: 'Thi trượt kiểm tra thể lực hoặc vi phạm kỷ luật điều lệnh là rủi ro lớn nhất; cần tập thể lực 3–6 tháng trước khi nhập học.'
    };
  }

  if (lower.includes('y khoa') || lower.includes('răng hàm mặt') || lower.includes('dược') || lower.includes('điều dưỡng') || lower.includes('y học')) {
    return {
      workObject: 'Sức khỏe thể chất – tinh thần con người, dược phẩm, trang thiết bị xét nghiệm y khoa.',
      workEnvironment: 'Giảng đường + phòng lab tiền lâm sàng + bệnh viện thực hành với lịch trực đêm luân phiên.',
      physicalAndPsychReqs: [
        'Không sợ máu/vết thương; thị giác & vận động tinh khéo léo, cẩn trọng tuyệt đối',
        'Sức bền thể lực tốt để đứng mổ, đi lâm sàng sáng và trực đêm tại bệnh viện',
        'Kiên nhẫn học tập liên tục 5–6 năm + thời gian thực hành lấy chứng chỉ hành nghề'
      ],
      academicRetentionTip: 'Tránh rớt các môn nền tảng Giải phẫu – Sinh lý – Dược lý và rèn kỹ năng thi chạy trạm (OSCE) theo nhóm ngay từ năm 2–3.'
    };
  }

  if (lower.includes('sư phạm') || lower.includes('giáo dục')) {
    return {
      workObject: 'Người học (học sinh phổ thông/mầm non), tri thức chuyên môn bộ môn và phương pháp giáo dục.',
      workEnvironment: 'Trường học công lập/tư thục, trung tâm giáo dục; thường xuyên đứng lớp, chấm bài và trao đổi với phụ huynh.',
      physicalAndPsychReqs: [
        'Giọng nói rõ ràng, truyền cảm, không nói ngọng/khuyết tật phát âm nặng (đặc biệt Mầm non/Tiểu học)',
        'Kiên nhẫn, yêu trẻ, bình tĩnh xử lý tình huống sư phạm và chịu được áp lực đổi mới CT GDPT 2018',
        'Hiểu rõ cam kết công tác ngành giáo dục nếu đăng ký nhận hỗ trợ 3,63 triệu/tháng theo NĐ 116'
      ],
      academicRetentionTip: 'Chú ý vượt qua đủ các học phần Rèn luyện nghiệp vụ sư phạm và giữ tiến độ tín chỉ để không phải bồi hoàn kinh phí NĐ 116.'
    };
  }

  if (
    lower.includes('công nghệ thông tin') ||
    lower.includes('khoa học máy tính') ||
    lower.includes('trí tuệ nhân tạo') ||
    lower.includes('phần mềm') ||
    lower.includes('an toàn thông tin') ||
    lower.includes('dữ liệu') ||
    lower.includes('vi mạch')
  ) {
    return {
      workObject: 'Hệ thống phần mềm, dữ liệu số, thuật toán AI, mạng máy tính và vi mạch phần cứng.',
      workEnvironment: 'Văn phòng công nghệ, phòng lab R&D hoặc làm việc từ xa (hybrid); cường độ làm việc với màn hình máy tính 8+ giờ/ngày.',
      physicalAndPsychReqs: [
        'Tư duy logic Toán–Tin sắc bén, kiên trì gỡ lỗi (debug) và tự học công nghệ mới suốt đời',
        'Khả năng tập trung cao trước máy tính, giữ gìn thị lực và cột sống khi ngồi lâu',
        'Tiếng Anh đọc tài liệu kỹ thuật là bắt buộc để không tụt hậu'
      ],
      academicRetentionTip: 'Cẩn trọng các môn Giải tích, Đại số, Cấu trúc dữ liệu & Thuật toán năm 1–2 và tuyệt đối tránh sao chép mã nguồn đồ án.'
    };
  }

  if (lower.includes('cơ khí') || lower.includes('ô tô') || lower.includes('điện') || lower.includes('xây dựng') || lower.includes('tự động hóa')) {
    return {
      workObject: 'Máy móc công nghiệp, mạch điện – năng lượng, dây chuyền sản xuất, công trình hạ tầng.',
      workEnvironment: 'Xưởng thực hành, nhà máy sản xuất, khu công nghiệp, công trường kết hợp văn phòng thiết kế CAD/BIM.',
      physicalAndPsychReqs: [
        'Sức khỏe dẻo dai, không mắc chứng sợ độ cao/rối loạn tiền đình nếu theo công trường xây dựng hoặc điện lực',
        'Không mù màu nặng (đặc biệt với kỹ sư Điện – Điện tử đấu nối dây & kiểm tra mạch)',
        'Tuân thủ nghiêm ngặt quy tắc an toàn lao động và tư duy không gian kỹ thuật tốt'
      ],
      academicRetentionTip: 'Tập trung ngay từ kỳ 1 các môn Toán cao cấp, Vật lý đại cương, Cơ lý thuyết và đồ án môn học kỹ thuật để tránh nợ môn dây chuyền.'
    };
  }

  if (lower.includes('kiến trúc') || lower.includes('thiết kế') || lower.includes('mỹ thuật') || lower.includes('âm nhạc') || lower.includes('sân khấu')) {
    return {
      workObject: 'Hình khối, không gian công trình, sản phẩm thị giác số, âm thanh và tác phẩm nghệ thuật.',
      workEnvironment: 'Studio thiết kế, công ty sáng tạo, sân khấu/trường quay; lịch làm việc linh hoạt theo tiến độ đồ án (hay thức đêm chạy deadline).',
      physicalAndPsychReqs: [
        'Có năng khiếu thẩm mỹ (thẩm âm, hình họa, bố cục màu hoặc cảm nhận không gian)',
        'Phân biệt màu sắc chuẩn xác (không rối loạn sắc giác với ngành Thiết kế đồ họa/Nội thất/Kiến trúc)',
        'Chịu được phản biện thẳng thắn khi bảo vệ đồ án studio và cập nhật công cụ thiết kế số'
      ],
      academicRetentionTip: 'Quản lý tiến độ đồ án theo tuần ngay từ đầu kỳ để tránh kiệt sức (burnout) sát ngày chấm đồ án.'
    };
  }

  if (lower.includes('luật') || lower.includes('kinh tế') || lower.includes('tài chính') || lower.includes('kế toán') || lower.includes('marketing') || lower.includes('quản trị')) {
    return {
      workObject: 'Số liệu tài chính, hệ thống văn bản pháp luật, khách hàng, thị trường và quy trình quản trị doanh nghiệp.',
      workEnvironment: 'Văn phòng doanh nghiệp, ngân hàng, công ty kiểm toán/luật, cơ quan hành chính; áp lực KPI, thuyết trình & đàm phán cao.',
      physicalAndPsychReqs: [
        'Giao tiếp mạch lạc, chịu được áp lực doanh số/thời hạn báo cáo tài chính theo mùa kiểm toán',
        'Tỉ mỉ, trung thực đạo đức nghề nghiệp (với Kế toán – Kiểm toán – Ngân hàng – Luật)',
        'Chứng chỉ Ngoại ngữ (IELTS/TOEIC) & Tin học văn phòng nâng cao quyết định cơ hội vào tập đoàn lớn'
      ],
      academicRetentionTip: 'Tích cực làm thuyết trình nhóm, tham gia CLB chứng khoán/Moot Court/Marketing từ năm 2 để vừa giữ GPA tốt vừa có kinh nghiệm thực tập sớm.'
    };
  }

  return {
    workObject: 'Con người, dữ liệu chuyên ngành, quy trình tổ chức và giải pháp dịch vụ thực tiễn.',
    workEnvironment: 'Môi trường văn phòng, cơ sở dịch vụ hoặc thực địa chuyên môn tùy theo vị trí đảm nhận sau tốt nghiệp.',
    physicalAndPsychReqs: [
      'Sức khỏe ổn định, tác phong chuyên nghiệp và kỹ năng giao tiếp – làm việc nhóm',
      'Khả năng tự học và thích ứng nhanh với công cụ số trong công việc',
      'Đạt chuẩn đầu ra ngoại ngữ và tin học theo quy chế đào tạo đại học'
    ],
    academicRetentionTip: 'Kiểm soát điểm chuyên cần và bài tập quá trình (chiếm 30–50% điểm học phần) để không bị cấm thi cuối kỳ.'
  };
}

export interface CareerConflictDiagnostic {
  id: string;
  severity: 'ok' | 'warn' | 'action';
  title: string;
  detail: string;
  resolution: string;
}

export function diagnoseCareerConflicts(params: {
  majorName: string;
  candidateScore30?: number | null;
  targetCutoff30?: number | null;
  maxTuitionMln?: number | null;
  estimatedAnnualTuitionMln?: number | null;
  dominantHolland?: string;
  selectedWorkValues?: string[];
}): CareerConflictDiagnostic[] {
  const diagnostics: CareerConflictDiagnostic[] = [];
  const major = params.majorName || 'Ngành đã chọn';

  // 1. Mâu thuẫn Sở thích vs Học lực / Điểm chuẩn (Bài 9 & Bài 7)
  if (typeof params.candidateScore30 === 'number' && params.candidateScore30 > 0) {
    if (typeof params.targetCutoff30 === 'number' && params.targetCutoff30 > 0) {
      const diff = Number((params.candidateScore30 - params.targetCutoff30).toFixed(2));
      if (diff < -1.5) {
        diagnostics.push({
          id: 'score_gap',
          severity: 'action',
          title: `Mâu thuẫn Sở thích ↔ Học lực (Thiếu ${Math.abs(diff)} điểm so với chuẩn ${params.targetCutoff30})`,
          detail: `Điểm quy đổi hiện tại (${params.candidateScore30}/30) đang thấp hơn chuẩn tham chiếu ngành ${major} khá rõ. Nếu dồn toàn bộ nguyện vọng vào trường top sẽ rủi ro trượt cao.`,
          resolution:
            'Hướng hóa giải: (1) Giữ đúng ngành yêu thích nhưng rà các trường top giữa/tỉnh có điểm chuẩn thấp hơn 2–4 điểm; (2) Kết hợp thi ĐGNL/ĐGTD để mở thêm cơ hội; (3) Luôn có phương án dự phòng Cao đẳng thực hành đúng nghề rồi liên thông ĐH.'
        });
      } else if (diff < 0.5) {
        diagnostics.push({
          id: 'score_edge',
          severity: 'warn',
          title: `Điểm đang sát ranh giới cạnh tranh (${params.candidateScore30} vs chuẩn ${params.targetCutoff30})`,
          detail: `Ngành ${major} hoàn toàn trong tầm với nếu tối ưu thêm bài thi đánh giá năng lực/chứng chỉ hoặc giữ vững phong độ học kỳ cuối.`,
          resolution:
            'Hướng hóa giải: Đặt trường mục tiêu này ở nhóm NV1–NV2 (Vừa sức), đồng thời kẹp 2–3 nguyện vọng An toàn có điểm chuẩn thấp hơn ít nhất 1.5 điểm ở bên dưới.'
        });
      } else {
        diagnostics.push({
          id: 'score_ok',
          severity: 'ok',
          title: `Hài hòa Sở thích ↔ Học lực (+${diff} điểm trên ngưỡng chuẩn)`,
          detail: `Mức điểm ${params.candidateScore30}/30 đang tạo biên an toàn tốt cho ngành ${major}.`,
          resolution:
            'Tiếp tục duy trì kết quả học tập, tìm hiểu trước bài kiểm tra đại cương & chuẩn ngoại ngữ trong trường để tránh sốc năm nhất.'
        });
      }
    } else {
      diagnostics.push({
        id: 'score_ok',
        severity: 'ok',
        title: `Đã ghi nhận học lực (${params.candidateScore30}/30) — Chờ đối chiếu trường mục tiêu`,
        detail: `Điểm tổ hợp ${params.candidateScore30}/30 đã được lưu cho ngành ${major}; chọn một trường có điểm chuẩn xác thực để tính chênh lệch chi tiết.`,
        resolution:
          'Sử dụng danh sách trường gợi ý hoặc trang Máy Tính Điểm để đối chiếu từng phương thức xét tuyển.'
      });
    }
  } else {
    diagnostics.push({
      id: 'score_missing',
      severity: 'warn',
      title: 'Chưa đối chiếu đầy đủ Sở thích với Điểm học tập thật',
      detail: 'Theo nghiên cứu hướng nghiệp (Bài 4 & Bài 9), chọn ngành chỉ dựa vào sở thích mà bỏ qua học lực thật dễ dẫn tới áp lực học lại hoặc bỏ học.',
      resolution:
        'Hãy nhập điểm các môn ở Bước 1.3 hoặc dự kiến điểm ở Bước 2 để hệ thống đo chính xác khoảng cách với điểm chuẩn từng trường.'
    });
  }

  // 2. Mâu thuẫn Nguyện vọng ↔ Điều kiện Kinh tế Gia đình (Bài 4, Bài 6, Bài 7)
  if (
    typeof params.maxTuitionMln === 'number' &&
    typeof params.estimatedAnnualTuitionMln === 'number' &&
    params.estimatedAnnualTuitionMln > params.maxTuitionMln
  ) {
    diagnostics.push({
      id: 'budget_gap',
      severity: 'action',
      title: `Cảnh báo Kinh tế Gia đình: Học phí ước tính (~${params.estimatedAnnualTuitionMln} tr/năm) vượt ngân sách (${params.maxTuitionMln} tr/năm)`,
      detail: `Học phí 4 năm + chi phí sinh hoạt có thể gây áp lực lớn cho gia đình nếu chọn hệ chất lượng cao / trường tư mức học phí cao.`,
      resolution:
        'Hướng hóa giải: (1) Ưu tiên hệ Đại trà công lập hoặc trường vùng miền (học phí 15–32 tr/năm); (2) Tìm học bổng tuyển sinh, vay vốn NHCSXH; (3) Nếu yêu thích Giáo dục hoặc Công an/Quân đội, cân nhắc hệ miễn 100% học phí (NĐ 116 / CA-QĐ); (4) Hoặc chọn Cao đẳng thực hành 2.5–3 năm ra nghề sớm.'
    });
  } else {
    diagnostics.push({
      id: 'budget_ok',
      severity: 'ok',
      title: 'Tương thích Điều kiện Kinh tế Gia đình',
      detail:
        typeof params.maxTuitionMln === 'number'
          ? `Ngân sách dự kiến (${params.maxTuitionMln} tr/năm) phù hợp với phân khúc học phí đang lọc.`
          : 'Đã ghi nhận tiêu chí học phí; hãy kiểm tra thêm chi phí sinh hoạt & KTX trong Tab 7 của từng trường.',
      resolution:
        'Khuyên nên xuất "Bản tóm tắt đồng hành cùng Phụ huynh" bên dưới để cha mẹ và bạn thống nhất rõ tổng chi phí 4–6 năm.'
    });
  }

  // 3. Cảnh báo Thị hiếu Đám đông / Bạn bè & Vai trò Tham vấn AI (Bài 1 OECD 2024 + Bài 9)
  diagnostics.push({
    id: 'social_peer_ethics',
    severity: 'ok',
    title: 'Kiểm chứng Thị hiếu Xã hội & Nguyên tắc Tham vấn Khoa học',
    detail: `Kết quả từ trắc nghiệm Holland (${params.dominantHolland || 'chưa chọn'}), Giá trị nghề nghiệp (${
      params.selectedWorkValues && params.selectedWorkValues.length > 0 ? params.selectedWorkValues.length + ' giá trị' : 'chưa chọn'
    }) và AI chỉ là dữ liệu tham vấn hỗ trợ quyết định — không phải mệnh lệnh áp đặt hay chạy theo "ngành hot" theo bạn bè.`,
    resolution:
      'Hãy xem thêm video một ngày làm việc thực tế của ngành, đối chiếu yêu cầu thể chất – tâm lý và trao đổi với thầy cô/cha mẹ trước khi chốt nguyện vọng.'
  });

  return diagnostics;
}
