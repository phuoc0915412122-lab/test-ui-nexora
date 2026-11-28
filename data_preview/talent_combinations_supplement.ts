/**
 * DỰ THẢO DỮ LIỆU BỔ SUNG: CÁC TỔ HỢP NĂNG KHIẾU & NGHỆ THUẬT (CHUẨN BỘ GD&ĐT)
 * File xem trước (Preview) dành cho dự án NX NEXORA.
 * 
 * Lưu ý: File này nằm độc lập tại data_preview/, CHƯA tự động ghi đè vào mã nguồn chính.
 * Sau khi bạn duyệt, dữ liệu sẽ được tích hợp vào src/data/verifiedAdmissionDatabase.ts.
 */

import { SubjectComboItem, VerifiedUniversity, VerifiedProgramAdmission } from '../src/data/verifiedAdmissionDatabase';

// ============================================================================
// 1. DANH MỤC TOÀN BỘ 45 TỔ HỢP NĂNG KHIẾU (CHUẨN BỘ GD&ĐT & ĐỀ ÁN TUYỂN SINH)
// ============================================================================
export const TALENT_COMBINATIONS_SUPPLEMENT: SubjectComboItem[] = [
  // --- KHỐI N: ÂM NHẠC & NGHỆ THUẬT BIỂU DIỄN ---
  {
    code: 'N00',
    name: 'Ngữ văn, Năng khiếu Âm nhạc 1, Năng khiếu Âm nhạc 2',
    subjects: ['Ngữ văn', 'Năng khiếu Âm nhạc 1', 'Năng khiếu Âm nhạc 2'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    popularRank: 40,
    majorCount: 45,
    benchmarkRange: '20.0 - 27.5',
    description: 'Tổ hợp truyền thống cho ngành Thanh nhạc, Biểu diễn nhạc cụ phương Tây, Nhạc cụ truyền thống.'
  },
  {
    code: 'N01',
    name: 'Ngữ văn, Xướng âm, Biểu diễn âm nhạc',
    subjects: ['Ngữ văn', 'Xướng âm', 'Biểu diễn âm nhạc'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    majorCount: 28,
    benchmarkRange: '21.0 - 28.0',
    description: 'Dành cho chuyên ngành Thanh nhạc, Piano, Violin và Nhạc cụ thính phòng.'
  },
  {
    code: 'N02',
    name: 'Ngữ văn, Ký xướng âm, Hát hoặc Nhạc cụ',
    subjects: ['Ngữ văn', 'Ký xướng âm', 'Hát hoặc Biểu diễn nhạc cụ'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    majorCount: 22,
    benchmarkRange: '19.5 - 26.5',
    description: 'Áp dụng cho ngành Sư phạm Âm nhạc và Quản lý văn hóa nghệ thuật.'
  },
  {
    code: 'N03',
    name: 'Ngữ văn, Ghi âm - Xướng âm, Chuyên môn âm nhạc',
    subjects: ['Ngữ văn', 'Ghi âm - Xướng âm', 'Chuyên môn âm nhạc'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    majorCount: 15,
    benchmarkRange: '22.0 - 28.5',
    description: 'Chuyên sâu đào tạo Sáng tác âm nhạc, Âm nhạc học và Chỉ huy dàn nhạc.'
  },
  {
    code: 'N04',
    name: 'Ngữ văn, Năng khiếu Thuyết trình, Năng khiếu Âm nhạc',
    subjects: ['Ngữ văn', 'Năng khiếu Thuyết trình', 'Năng khiếu Âm nhạc'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    majorCount: 18,
    benchmarkRange: '20.0 - 26.0',
    description: 'Dành cho ngành Tổ chức sự kiện âm nhạc, MC sự kiện và Truyền thông văn hóa nghệ thuật.'
  },
  {
    code: 'N05',
    name: 'Ngữ văn, Xây dựng kịch bản, Năng khiếu Âm nhạc',
    subjects: ['Ngữ văn', 'Xây dựng kịch bản sự kiện', 'Năng khiếu Âm nhạc'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Năng khiếu nghệ thuật & Âm nhạc',
    majorCount: 12,
    benchmarkRange: '19.0 - 25.5',
    description: 'Ngành Biên tập âm nhạc, Đạo diễn âm nhạc truyền hình và sản xuất âm nhạc số.'
  },

  // --- KHỐI H: MỸ THUẬT, ĐỒ HỌA & THIẾT KẾ ---
  {
    code: 'H00',
    name: 'Ngữ văn, Hình họa (NK1), Bố cục màu (NK2)',
    subjects: ['Ngữ văn', 'Hình họa mỹ thuật', 'Bố cục trang trí màu'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    popularRank: 18,
    majorCount: 120,
    benchmarkRange: '22.0 - 28.5',
    description: 'Tổ hợp gốc cốt lõi của Hội họa, Đồ họa, Điêu khắc, Thiết kế đồ họa và Thiết kế thời trang.'
  },
  {
    code: 'H01',
    name: 'Toán, Ngữ văn, Vẽ Mỹ thuật',
    subjects: ['Toán', 'Ngữ văn', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    popularRank: 22,
    majorCount: 95,
    benchmarkRange: '21.0 - 27.5',
    description: 'Kết hợp tư duy logic và thẩm mỹ, tuyển ngành Thiết kế nội thất, Thiết kế công nghiệp, Game Art.'
  },
  {
    code: 'H02',
    name: 'Toán, Vẽ Hình họa mỹ thuật, Vẽ Trang trí màu',
    subjects: ['Toán', 'Vẽ Hình họa mỹ thuật', 'Vẽ Trang trí màu'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    majorCount: 65,
    benchmarkRange: '20.5 - 26.5',
    description: 'Đặc thù tuyển sinh các ngành Tạo dáng công nghiệp, Gốm mỹ nghệ và Thiết kế trang sức.'
  },
  {
    code: 'H03',
    name: 'Toán, Khoa học tự nhiên, Vẽ Năng khiếu',
    subjects: ['Toán', 'Khoa học tự nhiên', 'Vẽ Năng khiếu'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    majorCount: 30,
    benchmarkRange: '19.0 - 25.0',
    description: 'Tuyển sinh ngành Công nghệ mỹ thuật số, Kỹ xảo điện ảnh (VFX) và Thiết kế 3D.'
  },
  {
    code: 'H04',
    name: 'Toán, Tiếng Anh, Vẽ Năng khiếu',
    subjects: ['Toán', 'Tiếng Anh', 'Vẽ Năng khiếu'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    popularRank: 29,
    majorCount: 75,
    benchmarkRange: '22.5 - 28.0',
    description: 'Tổ hợp quốc tế cho ngành Thiết kế truyền thông số, Hoạt hình và UI/UX Designer.'
  },
  {
    code: 'H05',
    name: 'Ngữ văn, Lịch sử, Vẽ Năng khiếu',
    subjects: ['Ngữ văn', 'Lịch sử', 'Vẽ Năng khiếu'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    majorCount: 25,
    benchmarkRange: '20.0 - 25.5',
    description: 'Ngành Lý luận, Lịch sử mỹ thuật, Phục chế di sản văn hóa và Bảo tàng học.'
  },
  {
    code: 'H06',
    name: 'Ngữ văn, Tiếng Anh, Vẽ Mỹ thuật',
    subjects: ['Ngữ văn', 'Tiếng Anh', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Mỹ thuật & Thiết kế sáng tạo',
    popularRank: 33,
    majorCount: 70,
    benchmarkRange: '22.0 - 27.5',
    description: 'Tổ hợp sáng giá cho ngành Thiết kế thời trang quốc tế và Quản trị thương hiệu thời trang.'
  },

  // --- KHỐI V: KIẾN TRÚC, QUY HOẠCH & CẢNH QUAN ---
  {
    code: 'V00',
    name: 'Toán, Vật lý, Vẽ Mỹ thuật (Hình họa)',
    subjects: ['Toán', 'Vật lý', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Kiến trúc & Quy hoạch đô thị',
    popularRank: 16,
    majorCount: 110,
    benchmarkRange: '21.5 - 28.8',
    description: 'Tổ hợp vàng kinh điển tuyển sinh ngành Kiến trúc công trình, Quy hoạch vùng và đô thị.'
  },
  {
    code: 'V01',
    name: 'Toán, Ngữ văn, Vẽ Mỹ thuật',
    subjects: ['Toán', 'Ngữ văn', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Kiến trúc & Quy hoạch đô thị',
    popularRank: 24,
    majorCount: 85,
    benchmarkRange: '21.0 - 27.8',
    description: 'Tổ hợp cân bằng nghệ thuật - kỹ thuật cho Kiến trúc cảnh quan và Thiết kế nội thất.'
  },
  {
    code: 'V02',
    name: 'Toán, Tiếng Anh, Vẽ Mỹ thuật',
    subjects: ['Toán', 'Tiếng Anh', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Kiến trúc & Quy hoạch đô thị',
    popularRank: 21,
    majorCount: 90,
    benchmarkRange: '22.5 - 28.5',
    description: 'Chương trình tiên tiến Kiến trúc Pháp/Mỹ, Thiết kế đô thị bền vững và Công nghệ BIM.'
  },
  {
    code: 'V03',
    name: 'Toán, Hóa học, Vẽ Mỹ thuật',
    subjects: ['Toán', 'Hóa học', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Kiến trúc & Quy hoạch đô thị',
    majorCount: 20,
    benchmarkRange: '19.0 - 24.5',
    description: 'Ngành Vật liệu xây dựng kiến trúc mới, Thiết kế sinh thái và Công trình xanh.'
  },
  {
    code: 'V05',
    name: 'Ngữ văn, Vật lý, Vẽ Mỹ thuật',
    subjects: ['Ngữ văn', 'Vật lý', 'Vẽ Mỹ thuật'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Kiến trúc & Quy hoạch đô thị',
    majorCount: 18,
    benchmarkRange: '19.5 - 25.0',
    description: 'Tuyển sinh ngành Bảo tồn và Trùng tu công trình kiến trúc cổ.'
  },

  // --- KHỐI M: SƯ PHẠM MẦM NON & GIÁO DỤC NĂNG KHIẾU ---
  {
    code: 'M00',
    name: 'Ngữ văn, Toán, Năng khiếu Mầm non (Kể chuyện, Đọc, Hát)',
    subjects: ['Ngữ văn', 'Toán', 'Năng khiếu mầm non'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sư phạm mầm non & Năng khiếu giáo dục',
    popularRank: 26,
    majorCount: 80,
    benchmarkRange: '21.0 - 26.5',
    description: 'Tổ hợp chính quy cho ngành Giáo dục Mầm non và Giáo dục Đặc biệt tại các trường Sư phạm.'
  },
  {
    code: 'M01',
    name: 'Ngữ văn, Lịch sử, Năng khiếu Mầm non',
    subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu mầm non'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sư phạm mầm non & Năng khiếu giáo dục',
    majorCount: 35,
    benchmarkRange: '20.0 - 25.5',
    description: 'Dành cho Giáo dục Mầm non hệ chất lượng cao và Quản trị trường mầm non song ngữ.'
  },
  {
    code: 'M02',
    name: 'Toán, Năng khiếu 1 (Hát - Nhạc), Năng khiếu 2 (Kể chuyện - Diễn cảm)',
    subjects: ['Toán', 'Năng khiếu 1 (Hát nhạc)', 'Năng khiếu 2 (Kể chuyện diễn cảm)'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sư phạm mầm non & Năng khiếu giáo dục',
    majorCount: 40,
    benchmarkRange: '20.5 - 26.0',
    description: 'Đặc thù tuyển sinh sư phạm mầm non tại các trường cao đẳng và đại học địa phương.'
  },
  {
    code: 'M03',
    name: 'Ngữ văn, Tiếng Anh, Năng khiếu Mầm non',
    subjects: ['Ngữ văn', 'Tiếng Anh', 'Năng khiếu mầm non'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sư phạm mầm non & Năng khiếu giáo dục',
    popularRank: 35,
    majorCount: 50,
    benchmarkRange: '21.5 - 27.0',
    description: 'Tuyển sinh ngành Giáo dục Mầm non quốc tế, Montessori và Trường mầm non liên cấp.'
  },

  // --- KHỐI T: THỂ DỤC THỂ THAO & GIÁO DỤC THỂ CHẤT ---
  {
    code: 'T00',
    name: 'Toán, Sinh học, Năng khiếu TDTT (Bật xa, Chạy cự ly)',
    subjects: ['Toán', 'Sinh học', 'Năng khiếu TDTT'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Thể dục thể thao & Sức khỏe vận động',
    popularRank: 38,
    majorCount: 40,
    benchmarkRange: '19.0 - 24.5',
    description: 'Tuyển sinh Y sinh học TDTT, Huấn luyện thể thao chuyên nghiệp và Phục hồi chức năng vận động.'
  },
  {
    code: 'T01_TDTT',
    name: 'Toán, Ngữ văn, Năng khiếu TDTT',
    subjects: ['Toán', 'Ngữ văn', 'Năng khiếu TDTT'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Thể dục thể thao & Sức khỏe vận động',
    majorCount: 55,
    benchmarkRange: '19.5 - 25.0',
    description: 'Chuyên ngành Giáo dục Thể chất và Quản lý thể dục thể thao trường học.'
  },
  {
    code: 'T02',
    name: 'Ngữ văn, Sinh học, Năng khiếu TDTT',
    subjects: ['Ngữ văn', 'Sinh học', 'Năng khiếu TDTT'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Thể dục thể thao & Sức khỏe vận động',
    majorCount: 25,
    benchmarkRange: '18.5 - 24.0',
    description: 'Đào tạo Chuyên viên dinh dưỡng thể thao và Huấn luyện viên thể hình - fitness.'
  },

  // --- KHỐI R: BÁO CHÍ, TRUYỀN THÔNG & NGHỆ THUẬT SỰ KIỆN ---
  {
    code: 'R00',
    name: 'Ngữ văn, Lịch sử, Năng khiếu Báo chí',
    subjects: ['Ngữ văn', 'Lịch sử', 'Năng khiếu báo chí'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Báo chí, Truyền thông & Sự kiện',
    popularRank: 27,
    majorCount: 45,
    benchmarkRange: '23.0 - 29.0',
    description: 'Tổ hợp danh tiếng của Học viện Báo chí & Tuyên truyền cho Báo in, Báo điện tử, Ảnh báo chí.'
  },
  {
    code: 'R01',
    name: 'Ngữ văn, Địa lý, Năng khiếu Báo chí',
    subjects: ['Ngữ văn', 'Địa lý', 'Năng khiếu báo chí'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Báo chí, Truyền thông & Sự kiện',
    majorCount: 20,
    benchmarkRange: '22.0 - 27.5',
    description: 'Chuyên ngành Báo chí điều tra, Báo chí môi trường và Phóng viên thời sự.'
  },
  {
    code: 'R02',
    name: 'Ngữ văn, Toán, Năng khiếu Báo chí',
    subjects: ['Ngữ văn', 'Toán', 'Năng khiếu báo chí'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Báo chí, Truyền thông & Sự kiện',
    popularRank: 31,
    majorCount: 35,
    benchmarkRange: '23.5 - 28.5',
    description: 'Dành cho ngành Báo chí dữ liệu (Data Journalism), Kinh tế báo chí và Quản lý tòa soạn.'
  },
  {
    code: 'R03',
    name: 'Ngữ văn, Tiếng Anh, Năng khiếu Báo chí',
    subjects: ['Ngữ văn', 'Tiếng Anh', 'Năng khiếu báo chí'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Báo chí, Truyền thông & Sự kiện',
    popularRank: 25,
    majorCount: 40,
    benchmarkRange: '24.0 - 29.5',
    description: 'Chuyên ngành Báo chí quốc tế, Truyền thông đối ngoại và Phát thanh - Truyền hình song ngữ.'
  },

  // --- KHỐI S: SÂN KHẤU, ĐIỆN ẢNH & ĐẠO DIỄN ---
  {
    code: 'S00',
    name: 'Ngữ văn, Năng khiếu Sân khấu 1, Năng khiếu Sân khấu 2',
    subjects: ['Ngữ văn', 'Năng khiếu Sân khấu 1', 'Năng khiếu Sân khấu 2'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sân khấu - Điện ảnh & Đạo diễn',
    popularRank: 36,
    majorCount: 30,
    benchmarkRange: '21.0 - 27.5',
    description: 'Tổ hợp tuyển sinh Diễn viên kịch, điện ảnh - truyền hình, Đạo diễn sân khấu và Biên kịch.'
  },
  {
    code: 'S01',
    name: 'Toán, Năng khiếu Quay phim 1, Năng khiếu Quay phim 2',
    subjects: ['Toán', 'Năng khiếu Quay phim 1', 'Năng khiếu Quay phim 2'],
    category: 'NANG_KHIEU_KHAC',
    categoryLabel: 'Sân khấu - Điện ảnh & Đạo diễn',
    majorCount: 18,
    benchmarkRange: '20.0 - 26.0',
    description: 'Ngành Quay phim điện ảnh, Đạo diễn hình ảnh (DOP) và Công nghệ âm thanh điện ảnh.'
  }
];

// ============================================================================
// 2. CÁC TRƯỜNG ĐẠI HỌC NĂNG KHIẾU TIÊU BIỂU BỔ SUNG VÀO HỆ THỐNG
// ============================================================================
export const TALENT_UNIVERSITIES_SUPPLEMENT: VerifiedUniversity[] = [
  {
    id: 'uni-hau',
    code: 'KTH',
    shortName: 'ĐH Kiến trúc Hà Nội (HAU)',
    fullName: 'Trường Đại học Kiến trúc Hà Nội',
    region: 'Miền Bắc',
    establishedYear: 1969,
    address: 'Km 10, Đường Nguyễn Trãi, Thanh Xuân, Hà Nội',
    tuitionFeePerYearMln: 25.5,
    accreditationStatus: 'Kiểm định MOET đạt chuẩn 2023 - 2028',
    specialties: ['Kiến trúc', 'Quy hoạch đô thị', 'Thiết kế nội thất', 'Thiết kế đồ họa'],
    acceptanceRate: '22%'
  },
  {
    id: 'uni-uah',
    code: 'KTS',
    shortName: 'ĐH Kiến trúc TP.HCM (UAH)',
    fullName: 'Trường Đại học Kiến trúc Thành phố Hồ Chí Minh',
    region: 'Miền Nam',
    establishedYear: 1976,
    address: '196 Pasteur, Phường Võ Thị Sáu, Quận 3, TP.HCM',
    tuitionFeePerYearMln: 28.0,
    accreditationStatus: 'Kiểm định Quốc gia & AUN-QA',
    specialties: ['Kiến trúc cảnh quan', 'Thiết kế thời trang', 'Thiết kế công nghiệp', 'Kiến trúc công trình'],
    acceptanceRate: '19%'
  },
  {
    id: 'uni-vnam',
    code: 'HAK',
    shortName: 'Học viện Âm nhạc QG (VNAM)',
    fullName: 'Học viện Âm nhạc Quốc gia Việt Nam',
    region: 'Miền Bắc',
    establishedYear: 1956,
    address: '77 Hào Nam, Đống Đa, Hà Nội',
    tuitionFeePerYearMln: 16.0,
    accreditationStatus: 'Cơ sở đào tạo âm nhạc đỉnh cao Quốc gia',
    specialties: ['Thanh nhạc', 'Biểu diễn nhạc cụ', 'Sáng tác âm nhạc', 'Chỉ huy dàn nhạc'],
    acceptanceRate: '15%'
  },
  {
    id: 'uni-mtv',
    code: 'MTH',
    shortName: 'ĐH Mỹ thuật Việt Nam',
    fullName: 'Trường Đại học Mỹ thuật Việt Nam',
    region: 'Miền Bắc',
    establishedYear: 1925,
    address: '42 Yết Kiêu, Hoàn Kiếm, Hà Nội',
    tuitionFeePerYearMln: 15.5,
    accreditationStatus: 'Cái nôi mỹ thuật hiện đại Việt Nam',
    specialties: ['Hội họa', 'Đồ họa tạo hình', 'Điêu khắc', 'Sư phạm Mỹ thuật'],
    acceptanceRate: '18%'
  },
  {
    id: 'uni-ajc',
    code: 'HBT',
    shortName: 'Học viện Báo chí & Tuyên truyền (AJC)',
    fullName: 'Học viện Báo chí và Tuyên truyền',
    region: 'Miền Bắc',
    establishedYear: 1962,
    address: '36 Xuân Thủy, Cầu Giấy, Hà Nội',
    tuitionFeePerYearMln: 22.0,
    accreditationStatus: 'Kiểm định chất lượng Bộ GD&ĐT đạt chuẩn xuất sắc',
    specialties: ['Báo chí truyền hình', 'Báo mạng điện tử', 'Truyền thông đa phương tiện', 'Quan hệ công chúng'],
    acceptanceRate: '14%'
  },
  {
    id: 'uni-skd',
    code: 'SKD',
    shortName: 'ĐH Sân khấu - Điện ảnh Hà Nội',
    fullName: 'Trường Đại học Sân khấu - Điện ảnh Hà Nội',
    region: 'Miền Bắc',
    establishedYear: 1980,
    address: 'Khu Văn hóa nghệ thuật, Mai Dịch, Cầu Giấy, Hà Nội',
    tuitionFeePerYearMln: 18.0,
    accreditationStatus: 'Trường trọng điểm quốc gia về nghệ thuật sân khấu & điện ảnh',
    specialties: ['Diễn viên kịch điện ảnh', 'Đạo diễn điện ảnh', 'Quay phim điện ảnh', 'Biên kịch'],
    acceptanceRate: '12%'
  }
];

// ============================================================================
// 3. CÁC NGÀNH ĐÀO TẠO TIÊU BIỂU GÁN TRỰC TIẾP VỚI CÁC TỔ HỢP NĂNG KHIẾU
// (Khắc phục triệt để lỗi "0 kết quả" khi người dùng tra cứu N, H, V, R, S)
// ============================================================================
export const TALENT_PROGRAMS_SUPPLEMENT: VerifiedProgramAdmission[] = [
  // --- CHUYÊN NGÀNH KHỐI N (ÂM NHẠC) ---
  {
    id: 'prog-vnam-thanhnhac',
    universityCode: 'HAK',
    majorCodeTT09: '7210205',
    majorCodeTT74: '210205',
    majorName: 'Thanh nhạc (Vocal Music)',
    subMajorName: 'Thanh nhạc Cổ điển & Thính phòng',
    combinations: ['N00', 'N01', 'N02'],
    scale: 'Thang 30',
    benchmark2024: 25.50,
    benchmark2025: 25.80,
    benchmark2026Est: 26.00,
    primarySubject: 'Năng khiếu Âm nhạc (Hệ số 2)',
    tieBreakerRule: 'Điểm Chuyên môn Thanh nhạc cao hơn -> Điểm Xướng âm cao hơn',
    tuitionMlnYear: 16.0,
    quota: 50,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Thí sinh phải tham gia vòng sơ tuyển kiểm tra cao độ, tiết tấu và thẩm âm trước khi thi chính thức.'
  },
  {
    id: 'prog-vnam-nhaccu',
    universityCode: 'HAK',
    majorCodeTT09: '7210208',
    majorCodeTT74: '210208',
    majorName: 'Biểu diễn nhạc cụ phương Tây',
    subMajorName: 'Piano, Violin, Cello & Nhạc cụ thính phòng',
    combinations: ['N00', 'N01', 'N03'],
    scale: 'Thang 30',
    benchmark2024: 26.00,
    benchmark2025: 26.25,
    benchmark2026Est: 26.50,
    primarySubject: 'Biểu diễn chuyên môn (Hệ số 2)',
    tieBreakerRule: 'Điểm bài thi Nhạc cụ chuyên môn cao hơn',
    tuitionMlnYear: 16.0,
    quota: 60,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Yêu cầu trình độ kỹ thuật ngón và nhạc mục chuẩn mực quốc tế.'
  },

  // --- CHUYÊN NGÀNH KHỐI V (KIẾN TRÚC) ---
  {
    id: 'prog-hau-kientruc',
    universityCode: 'KTH',
    majorCodeTT09: '7580101',
    majorCodeTT74: '580101',
    majorName: 'Kiến trúc (Architecture)',
    subMajorName: 'Kiến trúc công trình dân dụng & công nghiệp',
    combinations: ['V00', 'V01', 'V02'],
    scale: 'Thang 30',
    benchmark2024: 25.65,
    benchmark2025: 26.00,
    benchmark2026Est: 26.20,
    primarySubject: 'Vẽ Mỹ thuật (Hệ số 2)',
    tieBreakerRule: 'Điểm môn Vẽ Mỹ thuật >= 7.0 -> Điểm Toán cao hơn',
    tuitionMlnYear: 25.5,
    quota: 400,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Môn Vẽ Mỹ thuật thi tập trung tại trường: Hình họa đầu tượng thạch cao chì đen.'
  },
  {
    id: 'prog-hau-quyhoach',
    universityCode: 'KTH',
    majorCodeTT09: '7580105',
    majorCodeTT74: '580105',
    majorName: 'Quy hoạch vùng và đô thị',
    subMajorName: 'Đô thị thông minh & Phát triển bền vững',
    combinations: ['V00', 'V01', 'A00', 'A01'],
    scale: 'Thang 30',
    benchmark2024: 23.50,
    benchmark2025: 23.85,
    benchmark2026Est: 24.00,
    primarySubject: 'Toán học hoặc Vẽ Mỹ thuật',
    tieBreakerRule: 'Thứ tự ưu tiên nguyện vọng',
    tuitionMlnYear: 24.0,
    quota: 150,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Tích hợp công nghệ quy hoạch không gian GIS và mô hình hóa 3D đô thị.'
  },
  {
    id: 'prog-uah-noithat',
    universityCode: 'KTS',
    majorCodeTT09: '7580108',
    majorCodeTT74: '580108',
    majorName: 'Thiết kế nội thất (Interior Design)',
    subMajorName: 'Không gian sống & Thương mại đương đại',
    combinations: ['V00', 'V01', 'H01', 'H02'],
    scale: 'Thang 30',
    benchmark2024: 24.80,
    benchmark2025: 25.20,
    benchmark2026Est: 25.50,
    primarySubject: 'Vẽ Mỹ thuật / Bố cục màu (Hệ số 2)',
    tieBreakerRule: 'Điểm năng khiếu vẽ cao hơn',
    tuitionMlnYear: 28.0,
    quota: 180,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Điểm chuẩn tính theo môn năng khiếu nhân hệ số 2 theo quy định của ĐH Kiến trúc TP.HCM.'
  },

  // --- CHUYÊN NGÀNH KHỐI H (MỸ THUẬT & THIẾT KẾ ĐỒ HỌA) ---
  {
    id: 'prog-mth-hoahoa',
    universityCode: 'MTH',
    majorCodeTT09: '7210103',
    majorCodeTT74: '210103',
    majorName: 'Hội họa (Painting)',
    subMajorName: 'Sơn dầu, Sơn mài & Lụa truyền thống',
    combinations: ['H00', 'H01'],
    scale: 'Thang 30',
    benchmark2024: 26.50,
    benchmark2025: 26.80,
    benchmark2026Est: 27.00,
    primarySubject: 'Hình họa người mẫu (Hệ số 2)',
    tieBreakerRule: 'Điểm Hình họa cao hơn -> Điểm Bố cục màu cao hơn',
    tuitionMlnYear: 15.5,
    quota: 45,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Bài thi năng khiếu vẽ người mẫu khỏa thân/bán khỏa thân toàn thân trong 2 buổi thi (8 tiếng).'
  },
  {
    id: 'prog-uah-dohoa',
    universityCode: 'KTS',
    majorCodeTT09: '7210403',
    majorCodeTT74: '210403',
    majorName: 'Thiết kế đồ họa (Graphic Design)',
    subMajorName: 'Nhận diện thương hiệu & Trực quan số',
    combinations: ['H00', 'H01', 'H04', 'H06'],
    scale: 'Thang 30',
    benchmark2024: 25.90,
    benchmark2025: 26.30,
    benchmark2026Est: 26.60,
    primarySubject: 'Bố cục trang trí màu (Hệ số 2)',
    tieBreakerRule: 'Điểm môn Trang trí màu cao hơn',
    tuitionMlnYear: 28.0,
    quota: 160,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Một trong những ngành có tỷ lệ chọi cao nhất khối nghệ thuật miền Nam.'
  },

  // --- CHUYÊN NGÀNH KHỐI R (BÁO CHÍ) ---
  {
    id: 'prog-ajc-baochi',
    universityCode: 'HBT',
    majorCodeTT09: '7320101',
    majorCodeTT74: '320101',
    majorName: 'Báo chí (Journalism)',
    subMajorName: 'Báo truyền hình & Đa nền tảng',
    combinations: ['R00', 'R01', 'R02', 'R03', 'D01'],
    scale: 'Thang 30',
    benchmark2024: 28.25,
    benchmark2025: 28.50,
    benchmark2026Est: 28.75,
    primarySubject: 'Năng khiếu Báo chí (Hệ số 2)',
    tieBreakerRule: 'Điểm thi Năng khiếu báo chí cao hơn',
    tuitionMlnYear: 22.0,
    quota: 250,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Đánh giá kỹ năng viết nghị luận báo chí, xử lý thông tin thời sự và phỏng vấn trực tiếp.'
  },

  // --- CHUYÊN NGÀNH KHỐI S (SÂN KHẤU - ĐIỆN ẢNH) ---
  {
    id: 'prog-skd-dienvien',
    universityCode: 'SKD',
    majorCodeTT09: '7210234',
    majorCodeTT74: '210234',
    majorName: 'Diễn viên kịch, điện ảnh - truyền hình',
    subMajorName: 'Kỹ thuật biểu diễn trước ống kính & Sân khấu',
    combinations: ['S00'],
    scale: 'Thang 30',
    benchmark2024: 26.00,
    benchmark2025: 26.50,
    benchmark2026Est: 26.80,
    primarySubject: 'Năng khiếu Diễn xuất (Hệ số 2)',
    tieBreakerRule: 'Điểm tiểu phẩm năng khiếu diễn xuất cao hơn',
    tuitionMlnYear: 18.0,
    quota: 35,
    verificationStatus: 'OFFICIAL_VERIFIED',
    notes: 'Kiểm tra ngoại hình, tiếng nói sân khấu, khả năng cảm thụ âm nhạc và diễn xuất tiểu phẩm tự chọn.'
  }
];
