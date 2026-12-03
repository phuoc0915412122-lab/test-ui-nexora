/**
 * BỘ ÁNH XẠ CƠ HỘI NGHỀ NGHIỆP & TRIỂN VỌNG THỊ TRƯỜNG CHUYÊN SÂU THEO NGÀNH
 * Dự án: NX NEXORA 2026
 * 
 * Cung cấp phân tích chi tiết:
 * - Vị trí việc làm cụ thể (directlyRelatedJobs)
 * - Mức lương thực tế theo kinh nghiệm (salaryRange)
 * - Đơn vị tuyển dụng thực tế (employers)
 * - Triển vọng thị trường & Nhu cầu nhân lực (prospectSummary)
 * - Kỹ năng cốt lõi cần chuẩn bị (keySkills)
 */

export interface CareerProspectDetail {
  sectorTitle: string;
  salaryRange: {
    fresher: string;
    midLevel: string;
    senior: string;
  };
  directlyRelatedJobs: string[];
  employers: string[];
  keySkills: string[];
  prospectSummary: string;
}

function normalizeVi(str: string): string {
  if (!str) return '';
  const s = str.toLowerCase().replace(/đ/g, 'd').replace(/Đ/g, 'd');
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function resolveAuditedCareerProspects(
  majorName: string,
  institutionCode: string,
  schoolName?: string
): CareerProspectDetail {
  const norm = normalizeVi(majorName);
  const inst = (institutionCode || '').toUpperCase();
  const schoolLabel = schoolName || inst;

  // 1. NHÓM ÂM NHẠC & BIỂU DIỄN NGHỆ THUẬT
  if (
    norm.includes('nhac cu') || 
    norm.includes('thanh nhac') || 
    norm.includes('am nhac') || 
    norm.includes('sang tac') || 
    norm.includes('bieu dien nhac') ||
    norm.includes('chi huy dan nhac') ||
    norm.includes('piano') ||
    norm.includes('violin')
  ) {
    return {
      sectorTitle: 'Âm nhạc Chuyên nghiệp & Nghệ thuật Biểu diễn',
      salaryRange: {
        fresher: '9 – 16 triệu/tháng',
        midLevel: '18 – 38 triệu/tháng',
        senior: '45 – 90+ triệu/tháng (theo show/dự án)'
      },
      directlyRelatedJobs: [
        'Nghệ sĩ biểu diễn / Ca sĩ chuyên nghiệp',
        'Nhạc công dàn nhạc thính phòng / Dàn nhạc giao hưởng',
        'Giảng viên Thanh nhạc / Nhạc cụ tại Nhạc viện & Trung tâm âm nhạc',
        'Nhà sản xuất âm nhạc số (Music Producer) / Kỹ sư hòa âm phối khí',
        'Biên tập viên âm nhạc tại Đài truyền hình & Production House'
      ],
      employers: [
        'Nhà hát Ca Múa Nhạc Quốc gia, Nhà hát Giao hưởng Nhạc Vũ Kịch (HBSO, VNOB)',
        'Đoàn văn công Quân đội / Công an nhân dân',
        'Các học viện âm nhạc, trường nghệ thuật, trung tâm đào tạo âm nhạc',
        'Hãng thu âm (Record Labels), Game Studio, Agency truyền thông',
        'Nghệ sĩ tự do (Indie Artist), sự kiện âm nhạc, festival & tour lưu diễn'
      ],
      keySkills: [
        'Xướng âm & ký âm nâng cao',
        'Làm chủ nhạc cụ / Kỹ thuật thanh nhạc Bel Canto',
        'Phần mềm DAW (Logic Pro, Ableton, Cubase)',
        'Bản lĩnh biểu diễn sân khấu'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} được rèn luyện kỹ thuật thanh nhạc/nhạc cụ chuẩn mực và tư duy hòa âm hiện đại. Thị trường công nghiệp văn hóa và giải trí số bùng nổ mở ra cơ hội lớn cho các nghệ sĩ độc lập, sản xuất nhạc phim, nhạc game và giảng dạy nghệ thuật cao cấp.`
    };
  }

  // 1B. NHÓM NGHỆ THUẬT MÚA, BIÊN ĐẠO & VŨ ĐẠO BIỂU DIỄN
  if (
    norm.includes('mua') ||
    norm.includes('bien dao') ||
    norm.includes('vu dao') ||
    norm.includes('khieu vu')
  ) {
    return {
      sectorTitle: 'Nghệ thuật Múa, Biên đạo & Vũ đạo Biểu diễn',
      salaryRange: {
        fresher: '10 – 18 triệu/tháng (biên chế nhà hát / hợp đồng show)',
        midLevel: '20 – 45 triệu/tháng',
        senior: '50 – 120+ triệu/chương trình hoặc sở hữu học viện'
      },
      directlyRelatedJobs: [
        'Diễn viên múa / Vũ công chuyên nghiệp tại nhà hát & sân khấu',
        'Biên đạo múa sân khấu, nhạc kịch, MV ca nhạc & live concert',
        'Giảng viên & Huấn luyện viên múa tại Học viện / Trung tâm vũ đạo',
        'Đạo diễn nghệ thuật hình thể & dàn dựng tiết mục sự kiện lớn',
        'Nghệ sĩ Đoàn Văn công Quân đội / Công an nhân dân'
      ],
      employers: [
        'Nhà hát Ca Múa Nhạc Quốc gia, Nhà hát Giao hưởng Nhạc Vũ Kịch (VNOB, HBSO)',
        'Đoàn Văn công Quân đội & Đoàn Nghệ thuật Công an nhân dân',
        'Đài truyền hình (VTV, HTV), công ty giải trí & tổ chức lễ hội',
        'Trường Đại học Sân khấu - Điện ảnh, Học viện Múa & trung tâm đào tạo vũ đạo'
      ],
      keySkills: [
        'Kỹ thuật múa cổ điển, dân gian dân tộc & múa đương đại',
        'Tư duy biên đạo đội hình, ánh sáng và âm nhạc sân khấu',
        'Sức bền thể chất, cảm thụ tiết tấu và biểu cảm hình thể',
        'Sư phạm & phương pháp huấn luyện kỹ thuật múa'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} được đào tạo bài bản về kỹ thuật hình thể, biên đạo và huấn luyện múa chuyên nghiệp. Nhu cầu dàn dựng show truyền hình, concert, lễ hội văn hóa và trung tâm dạy nhảy hiện đại mang lại thu nhập và cơ hội nghề nghiệp rất năng động.`
    };
  }

  // 2. NHÓM SÂN KHẤU - ĐIỆN ẢNH - TRUYỀN HÌNH
  if (
    norm.includes('dien vien') || 
    norm.includes('san khau') || 
    norm.includes('dien anh') || 
    norm.includes('dao dien') || 
    norm.includes('quay phim') || 
    norm.includes('bien kich')
  ) {
    return {
      sectorTitle: 'Công nghiệp Điện ảnh, Truyền hình & Sân khấu Biểu diễn',
      salaryRange: {
        fresher: '10 – 18 triệu/tháng (theo hợp đồng/dự án)',
        midLevel: '22 – 45 triệu/tháng',
        senior: '50 – 120+ triệu/phim hoặc dự án'
      },
      directlyRelatedJobs: [
        'Diễn viên kịch nói, điện ảnh & phim truyền hình',
        'Đạo diễn phim / Đạo diễn hình ảnh (Director of Photography - DOP)',
        'Biên kịch điện ảnh, kịch bản gameshow & phim bộ',
        'Chuyên viên hậu kỳ kỹ xảo hình ảnh, âm thanh & dựng phim',
        'Giám đốc sản xuất sáng tạo nội dung nghe nhìn (Creative Director)'
      ],
      employers: [
        'Hãng phim truyện, đài truyền hình quốc gia & địa phương (VTV, HTV, VTC)',
        'Các nhà hát kịch, sân khấu kịch nói & sân khấu thực cảnh',
        'Hãng sản xuất phim quảng cáo (Production House), Agency truyền thông',
        'Nền tảng phát sóng trực tuyến (OTT Streaming: Netflix, VieON, Galaxy Play)',
        'Công ty tổ chức sự kiện giải trí quy mô quốc gia & quốc tế'
      ],
      keySkills: [
        'Giải phóng hình thể & tiếng nói sân khấu',
        'Tư duy dàn dựng khung hình điện ảnh',
        'Kỹ năng viết kịch bản phân cảnh',
        'Phần mềm dựng phim chuyên nghiệp (DaVinci Resolve, Premiere)'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} nắm vững ngôn ngữ điện ảnh và nghệ thuật biểu cảm sân khấu. Làn sóng sản xuất phim chiếu rạp, series trực tuyến và video quảng cáo kỹ thuật số đang tạo cơn khát nhân sự chất lượng cao được đào tạo bài bản.`
    };
  }

  // 3. NHÓM MỸ THUẬT, ĐỒ HỌA & THIẾT KẾ
  if (
    norm.includes('hoi hoa') || 
    norm.includes('dieu khac') || 
    norm.includes('my thuat') || 
    norm.includes('thiet ke do hoa') || 
    norm.includes('thiet ke thoi trang') ||
    norm.includes('thiet ke noi that') ||
    norm.includes('thiet ke cong nghiep') ||
    norm.includes('tao dang') ||
    norm.includes('graphic design') ||
    norm.includes('ui/ux') ||
    norm.includes('games art') ||
    norm.includes('animation')
  ) {
    return {
      sectorTitle: 'Mỹ thuật Tạo hình, Thiết kế Sáng tạo & Visual Arts',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng',
        midLevel: '22 – 40 triệu/tháng',
        senior: '45 – 85+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Chuyên viên Thiết kế đồ họa (Graphic Designer) / Art Director',
        'Chuyên viên Thiết kế giao diện & Trải nghiệm số (UI/UX Designer)',
        'Họa sĩ tạo hình Concept Art / Thiết kế nhân vật 3D Game & Animation',
        'Nhà thiết kế nội thất không gian sống / Nhà thiết kế thời trang',
        'Họa sĩ sáng tác mỹ thuật độc lập / Giám tuyển triển lãm nghệ thuật'
      ],
      employers: [
        'Studio thiết kế sáng tạo, công ty phát triển Game & Kỹ xảo VFX',
        'Tập đoàn thời trang quốc tế & Chuỗi thương hiệu nội thất cao cấp',
        'Công ty công nghệ phần mềm, Fintech & Thương mại điện tử',
        'Bảo tàng mỹ thuật, trung tâm triển lãm nghệ thuật đương đại',
        'Tòa soạn xuất bản sách báo, Agency truyền thông quảng cáo'
      ],
      keySkills: [
        'Tư duy thẩm mỹ thị giác & bố cục màu sắc',
        'Phần mềm đồ họa 2D/3D (Photoshop, Illustrator, Blender, Maya, Figma)',
        'Thiết kế định hướng người dùng (User-Centered Design)',
        'Kỹ năng ứng dụng AI tạo sinh trong concept art'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học kết hợp mỹ cảm tinh tế với kỹ năng công nghệ số. Nhu cầu thiết kế giao diện số, đồ họa nhận diện thương hiệu và game/hoạt hình 3D luôn ở mức rất cao với cơ hội nhận dự án quốc tế linh hoạt.`
    };
  }

  // 4. NHÓM KIẾN TRÚC, QUY HOẠCH & CẢNH QUAN
  if (
    norm.includes('kien truc') || 
    norm.includes('quy hoach') || 
    norm.includes('canh quan') || 
    norm.includes('do thi')
  ) {
    return {
      sectorTitle: 'Kiến trúc Công trình & Quy hoạch Đô thị Bền vững',
      salaryRange: {
        fresher: '12 – 19 triệu/tháng',
        midLevel: '25 – 48 triệu/tháng',
        senior: '55 – 110+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Kiến trúc sư chủ trì thiết kế công trình dân dụng & công nghiệp',
        'Kiến trúc sư quy hoạch vùng và phát triển đô thị thông minh (Smart City)',
        'Chuyên viên thiết kế kiến trúc cảnh quan sinh thái & resort nghỉ dưỡng',
        'Chuyên gia mô hình hóa thông tin công trình (BIM Coordinator)',
        'Chuyên viên thẩm định dự án & Giám sát tác giả kiến trúc'
      ],
      employers: [
        'Viện Quy hoạch Đô thị và Nông thôn Quốc gia, Sở Quy hoạch - Kiến trúc',
        'Tập đoàn phát triển bất động sản (Vingroup, Sun Group, Ecopark...)',
        'Công ty tư vấn thiết kế kiến trúc đa quốc gia (HOK, Foster+Partners, Archetype...)',
        'Ban Quản lý dự án đầu tư xây dựng các tỉnh / thành phố',
        'Văn phòng kiến trúc sư độc lập (Architectural Atelier)'
      ],
      keySkills: [
        'Mô hình hóa thông tin công trình (BIM / Revit / AutoCAD)',
        'Tư duy kết cấu không gian & chiếu sáng công trình',
        'Quy chuẩn xây dựng quốc gia & Tiêu chuẩn xanh (LEED, LOTUS)',
        'Diễn họa 3D kiến trúc (3ds Max, Lumion, Enscape)'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} đáp ứng đầy đủ tiêu chuẩn hành nghề Kiến trúc sư quốc gia. Xu hướng phát triển đô thị xanh, công trình thích ứng biến đổi khí hậu và quy hoạch đô thị thông minh mở ra lộ trình phát triển sự nghiệp bền vững và danh giá.`
    };
  }

  // 5A. SƯ PHẠM TOÁN HỌC (Phân tách riêng khỏi Sư phạm tổng quát)
  if (norm.includes('su pham toan')) {
    return {
      sectorTitle: 'Giáo dục Toán học THPT/THCS, Chuyên Toán & EdTech Phân tích',
      salaryRange: {
        fresher: '9,5 – 16 triệu/tháng (+ hỗ trợ sinh hoạt phí theo NĐ 116)',
        midLevel: '18 – 38 triệu/tháng (trường chuyên / song ngữ quốc tế)',
        senior: '40 – 85+ triệu/tháng (tổ trưởng chuyên môn / EdTech Lead)'
      },
      directlyRelatedJobs: [
        'Giáo viên Toán THPT / THCS tại hệ thống trường công lập và trường chuyên',
        'Giáo viên Toán hệ Cambridge / IB bằng tiếng Anh tại trường Song ngữ Quốc tế',
        'Chuyên gia Bồi dưỡng Học sinh giỏi Toán, Olympic và ĐGNL/TSA/HSA',
        'Chuyên viên Phát triển Học liệu Toán số & Thiết kế Ngân hàng đề thích ứng (EdTech)',
        'Nghiên cứu viên Phương pháp dạy học Toán hoặc Chuyên viên Khảo thí Sở GD&ĐT'
      ],
      employers: [
        'Hệ thống trường THPT công lập, THPT Chuyên trực thuộc Sở GD&ĐT & Bộ GD&ĐT',
        'Trường Song ngữ & Quốc tế (Vinschool, TH School, BVIS, Olympia, Archimedes)',
        'Các nền tảng EdTech & Học viện luyện thi tư duy Toán (Vuihoc, Hocmai, Marathon)',
        'Viện Khoa học Giáo dục Việt Nam & Trung tâm Khảo thí ĐHQG',
        'Trường Đại học, Cao đẳng đào tạo ngành Khoa học tự nhiên & Kỹ thuật'
      ],
      keySkills: [
        'Phương pháp sư phạm Toán học & Tư duy giải toán nâng cao',
        'Ứng dụng GeoGebra, LaTeX, Python trực quan hóa hình học và giải tích',
        'Dạy Toán bằng Tiếng Anh theo khung chương trình quốc tế (IGCSE/A-Level)',
        'Xây dựng ma trận đề đánh giá năng lực tư duy logic cho học sinh'
      ],
      prospectSummary: `Cử nhân Sư phạm Toán tại ${schoolLabel} được miễn học phí và hưởng trợ cấp 3,63 triệu/tháng theo Nghị định 116. Nhờ nền tảng tư duy logic vượt trội, sinh viên Sư phạm Toán vừa có đầu ra ổn định tại trường công lập/chuyên, vừa rất được săn đón tại các trường quốc tế và công ty công nghệ giáo dục.`
    };
  }

  // 5. NHÓM SƯ PHẠM & GIÁO DỤC
  if (
    norm.includes('su pham') || 
    norm.includes('giao duc') || 
    norm.includes('mam non') || 
    norm.includes('tieu hoc')
  ) {
    return {
      sectorTitle: 'Hệ thống Giáo dục Quốc gia & Đào tạo Sư phạm Chuẩn mực',
      salaryRange: {
        fresher: '9 – 15 triệu/tháng (+ trợ cấp NĐ 116 khi học)',
        midLevel: '16 – 32 triệu/tháng',
        senior: '35 – 70+ triệu/tháng (trường quốc tế/chuyên viên cấp cao)'
      },
      directlyRelatedJobs: [
        'Giáo viên bộ môn tại hệ thống trường THPT / THCS / Tiểu học / Mầm non',
        'Giáo viên chuyên môn tại trường Quốc tế & Trường Chuyên chất lượng cao',
        'Giảng viên khoa học giáo dục tại trường Đại học - Cao đẳng',
        'Chuyên viên phát triển chương trình & Khảo thí tại Sở / Phòng GD&ĐT',
        'Chuyên gia phát triển học liệu số & Công nghệ giáo dục (EdTech Specialist)'
      ],
      employers: [
        'Hệ thống trường công lập thuộc Sở Giáo dục và Đào tạo toàn quốc',
        'Hệ thống trường tư thục & song ngữ quốc tế (Vinschool, TH School, BVIS, Wellspring)',
        'Viện Khoa học Giáo dục Việt Nam, Nhà xuất bản Giáo dục Việt Nam',
        'Tổ chức giáo dục quốc tế (British Council, UNESCO, IDP)',
        'Tập đoàn công nghệ giáo dục trực tuyến và Trung tâm khảo thí độc lập'
      ],
      keySkills: [
        'Phương pháp giảng dạy tích cực & Tâm lý lứa tuổi',
        'Thiết kế bài giảng điện tử & Học liệu tương tác',
        'Năng lực sư phạm môn học chuyên sâu',
        'Kỹ năng quản trị lớp học & Tư vấn tâm lý học đường'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ngành Sư phạm tại ${schoolLabel} được hưởng chính sách ưu tiên theo Luật Nhà giáo và Nghị định 116. Nhu cầu giáo viên chất lượng cao cho hệ thống trường công lập, trường song ngữ quốc tế và các nền tảng EdTech luôn rất lớn và ổn định lâu dài.`
    };
  }

  // 6. NHÓM BÁO CHÍ, TRUYỀN THÔNG & QUAN HỆ CÔNG CHÚNG
  const isTechNetwork = norm.includes('may tinh') || norm.includes('du lieu') || norm.includes('mang') || norm.includes('vien thong') || norm.includes('iot');
  if (
    !isTechNetwork &&
    (norm.includes('bao chi') || 
    norm.includes('truyen thong') || 
    norm.includes('quan he cong chung') || 
    /\bpr\b/.test(norm) ||
    norm.includes('xuat ban') ||
    norm.includes('da phuong tien'))
  ) {
    return {
      sectorTitle: 'Báo chí Đa phương tiện, Quan hệ Công chúng & Truyền thông Doanh nghiệp',
      salaryRange: {
        fresher: '11 – 17 triệu/tháng',
        midLevel: '20 – 38 triệu/tháng',
        senior: '42 – 80+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Nhà báo đa nền tảng / Phóng viên điều tra, thời sự, kinh tế',
        'Biên tập viên tòa soạn báo điện tử, đài truyền hình & phát thanh',
        'Chuyên viên Quan hệ công chúng (PR Manager) & Quản trị thương hiệu',
        'Chuyên viên Chiến lược truyền thông số & Social Media Lead',
        'Chuyên viên Xử lý khủng hoảng truyền thông & Phát ngôn viên doanh nghiệp'
      ],
      employers: [
        'Cơ quan thông tấn quốc gia (TTXVN), Đài Truyền hình Việt Nam (VTV), Đài TNVN (VOV)',
        'Tòa soạn báo lớn (Tuổi Trẻ, Thanh Niên, VnExpress, Dân Trí, Tiền Phong)',
        'Bộ phận Truyền thông & Thương hiệu của các tập đoàn kinh tế, ngân hàng thương mại',
        'Agency tiếp thị tích hợp quốc tế & trong nước (Ogilvy, Dentsu, Golden, T&A Ogilvy)',
        'Bộ Ngoại giao, cơ quan phụ trách thông tin tuyên truyền nhà nước'
      ],
      keySkills: [
        'Kỹ năng thẩm định nguồn tin & viết bài đa phong cách',
        'Sản xuất video ngắn, podcast & nội dung đa phương tiện',
        'Quản trị thương hiệu & Kỹ năng quan hệ báo giới',
        'Nhạy bén chính trị - xã hội & Quản trị khủng hoảng'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} am hiểu sâu sắc quy luật truyền thông hiện đại và kỹ năng sáng tạo nội dung đa kênh. Mọi doanh nghiệp và tổ chức hiện đại đều coi truyền thông là vũ khí chiến lược cốt lõi, đảm bảo việc làm rộng mở và thăng tiến nhanh.`
    };
  }

  // 7. NHÓM THỂ DỤC THỂ THAO & QUẢN LÝ VẬN ĐỘNG
  if (
    norm.includes('the duc') || 
    norm.includes('the thao') || 
    norm.includes('huan luyen the thao') || 
    norm.includes('giao duc the chat')
  ) {
    return {
      sectorTitle: 'Thể thao Đỉnh cao, Huấn luyện Chuyên nghiệp & Quản lý Thể thao',
      salaryRange: {
        fresher: '10 – 16 triệu/tháng',
        midLevel: '18 – 35 triệu/tháng',
        senior: '40 – 85+ triệu/tháng (theo hợp đồng thể thao/CLB)'
      },
      directlyRelatedJobs: [
        'Huấn luyện viên thể thao chuyên nghiệp tại các đội tuyển / CLB',
        'Chuyên gia phân tích dữ liệu hiệu suất vận động viên (Sports Analyst)',
        'Chuyên viên vật lý trị liệu & Phục hồi chức năng thể thao',
        'Quản lý tổ chức sự kiện thể thao, giải đấu & Tài trợ thể thao',
        'Giám đốc vận hành trung tâm thể thao cao cấp, khu phức hợp fitness'
      ],
      employers: [
        'Cục Thể dục Thể thao, Trung tâm Huấn luyện Thể thao Quốc gia',
        'Câu lạc bộ thể thao chuyên nghiệp (V-League, VBA), liên đoàn từng môn',
        'Hệ thống trung tâm thể hình cao cấp (California, Elite Fitness, CityGym)',
        'Trường học các cấp, trường quốc tế đào tạo thể chất',
        'Thương hiệu đồ dùng thể thao quốc tế (Nike, Adidas, Decathlon)'
      ],
      keySkills: [
        'Giải phẫu sinh lý vận động & Dinh dưỡng thể thao',
        'Phương pháp huấn luyện khoa học theo chu kỳ',
        'Sơ cấp cứu & Phục hồi chấn thương thể thao',
        'Quản lý và tiếp thị sự kiện thể thao'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học làm chủ kiến thức sinh lý vận động và phương pháp huấn luyện chuẩn khoa học. Ngành công nghiệp thể thao và xu hướng chăm sóc sức khỏe thể chất đang tăng trưởng bùng nổ tại Việt Nam.`
    };
  }

  // 7B. NHÓM QUÂN ĐỘI, CÔNG AN, AN NINH & QUỐC PHÒNG (Kiểm tra trước Y tế để tránh 'tham mưu' dính 'ham')
  if (
    norm.includes('quan su') || 
    norm.includes('an ninh') || 
    norm.includes('canh sat') || 
    norm.includes('luc quan') || 
    norm.includes('tham muu') || 
    norm.includes('vu khi') || 
    norm.includes('cong an') || 
    norm.includes('quoc phong') ||
    norm.includes('phong thu') ||
    norm.includes('bien phong') ||
    norm.includes('hau can quan')
  ) {
    return {
      sectorTitle: 'Lực lượng Vũ trang, Quốc phòng & An ninh Trật tự Quốc gia',
      salaryRange: {
        fresher: 'Được phong quân hàm Sĩ quan; 100% bao cấp học phí & sinh hoạt',
        midLevel: 'Hệ số lương Sĩ quan theo cấp bậc + phụ cấp thâm niên nghề',
        senior: 'Chế độ đãi ngộ sĩ quan cao cấp theo quy định Nhà nước'
      },
      directlyRelatedJobs: [
        'Sĩ quan chỉ huy tác chiến / Sĩ quan tham mưu tác chiến tại các đơn vị',
        'Sĩ quan điều tra tội phạm / Cảnh sát hình sự, kinh tế, ma túy',
        'Chuyên viên Tác chiến không gian mạng & An ninh công nghệ cao',
        'Kỹ sư quân sự nghiên cứu chế tạo và bảo dưỡng vũ khí khí tài',
        'Giảng viên tại các Học viện, Nhà trường Quân đội và Công an'
      ],
      employers: [
        'Bộ Quốc phòng: Các Quân khu, Quân đoàn, Quân chủng (Hải quân, PK-KQ)',
        'Bộ Công an: Công an các tỉnh, thành phố, các Cục nghiệp vụ chuyên án',
        'Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05)',
        'Tổng cục Công nghiệp Quốc phòng và các Viện nghiên cứu kỹ thuật quân sự',
        'Các học viện, trường đại học thuộc lực lượng vũ trang nhân dân'
      ],
      keySkills: [
        'Bản lĩnh chính trị kiên định & Tuyệt đối trung thành',
        'Chiến thuật quân sự, võ thuật nghiệp vụ & Bắn súng chuẩn xác',
        'Tư duy trinh sát nghiệp vụ & Pháp luật tố tụng hình sự',
        'Kỷ luật thép & Thể lực sức bền đặc biệt'
      ],
      prospectSummary: `Học viên tốt nghiệp tại ${schoolLabel} được phong quân hàm Sĩ quan, bố trí công tác 100% ngay sau khi tốt nghiệp với chế độ chính sách đãi ngộ đặc thù của Nhà nước, mang lại sự ổn định và niềm vinh dự phụng sự Tổ quốc cao cả.`
    };
  }

  // 8A-1. DƯỢC HỌC (Chuyên biệt Dược phẩm, R&D Bào chế & Dược lâm sàng)
  if (
    (norm.includes('duoc hoc') || norm.includes('duoc sy') || norm.includes('duoc si') || norm.includes('hoa duoc')) &&
    !norm.includes('y khoa') &&
    !norm.includes('bac si')
  ) {
    return {
      sectorTitle: 'Dược học Lâm sàng, Bào chế & Công nghiệp Dược phẩm',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng',
        midLevel: '22 – 45 triệu/tháng (Dược sĩ lâm sàng / QA-QC / Medical Rep)',
        senior: '50 – 110+ triệu/tháng (Quản lý sản xuất GMP / Giám đốc Y khoa)'
      },
      directlyRelatedJobs: [
        'Dược sĩ Lâm sàng tư vấn sử dụng thuốc an toàn tại bệnh viện đa khoa',
        'Chuyên viên Nghiên cứu & Phát triển công thức bào chế thuốc mới (Pharmaceutical R&D)',
        'Chuyên viên Đảm bảo Chất lượng & Kiểm nghiệm Dược phẩm chuẩn GMP-WHO / EU-GMP',
        'Quản lý Chuỗi nhà thuốc GPP, Dược sĩ phụ trách chuyên môn nhà thuốc',
        'Chuyên viên Đăng ký thuốc (Regulatory Affairs) & Trình dược viên Y khoa (Medical Rep)'
      ],
      employers: [
        'Nhà máy sản xuất dược phẩm đạt chuẩn EU-GMP / Japan-GMP (DHG Pharma, Imexpharm, Traphaco, Pymepharco)',
        'Tập đoàn Dược phẩm đa quốc gia (Sanofi, AstraZeneca, Novartis, GSK, Pfizer Việt Nam)',
        'Khoa Dược tại các Bệnh viện tuyến Trung ương và Bệnh viện tư nhân (Vinmec, Tâm Anh, FV)',
        'Hệ thống Chuỗi bán lẻ dược phẩm chuẩn GPP (Long Châu, Pharmacity, An Khang)',
        'Viện Kiểm nghiệm Thuốc Trung ương & Cục Quản lý Dược (Bộ Y tế)'
      ],
      keySkills: [
        'Dược lý học, Dược động học & Cảnh giác tương tác thuốc',
        'Kỹ thuật bào chế, Phân tích kiểm nghiệm (HPLC, GC-MS)',
        'Quy chuẩn Thực hành tốt GMP, GLP, GSP, GDP, GPP & GxP',
        'Ngoại ngữ chuyên ngành để đọc tài liệu thử nghiệm lâm sàng quốc tế'
      ],
      prospectSummary: `Sinh viên Dược học tại ${schoolLabel} được đào tạo bài bản từ hóa dược, bào chế đến thực hành dược lâm sàng. Thị trường dược phẩm Việt Nam tăng trưởng ổn định 2 chữ số cùng xu hướng chuyển giao công nghệ sản xuất thuốc EU-GMP tạo nhu cầu lớn cho dược sĩ làm R&D, QA/QC và dược lâm sàng bệnh viện.`
    };
  }

  // 8A-2. Y KHOA & BÁC SĨ ĐA KHOA (Chuyên biệt Khám chữa bệnh & Nội trú)
  if (norm.includes('y khoa') || norm.includes('bac si')) {
    return {
      sectorTitle: 'Y khoa Lâm sàng, Bác sĩ Nội trú & Điều trị Chuyên khoa',
      salaryRange: {
        fresher: '12 – 20 triệu/tháng (thực hành 12–18 tháng cấp Giấy phép hành nghề)',
        midLevel: '30 – 65 triệu/tháng (Bác sĩ Chuyên khoa I / Thạc sĩ Y khoa)',
        senior: '75 – 200+ triệu/tháng (Bác sĩ CKII / Trưởng khoa / Phẫu thuật viên)'
      },
      directlyRelatedJobs: [
        'Bác sĩ Điều trị Đa khoa & Bác sĩ Nội trú các chuyên khoa Nội, Ngoại, Sản, Nhi',
        'Phẫu thuật viên / Bác sĩ Hồi sức Cấp cứu (ICU) và Chẩn đoán hình ảnh tại bệnh viện',
        'Bác sĩ Gia đình / Y học Dự phòng chăm sóc sức khỏe cộng đồng tuyến cơ sở',
        'Giảng viên Lâm sàng tại Đại học Y Dược & Nghiên cứu viên Thử nghiệm lâm sàng (PI)',
        'Giám đốc Chuyên môn hoặc Bác sĩ chủ chốt tại Bệnh viện / Phòng khám Quốc tế'
      ],
      employers: [
        'Bệnh viện hạng đặc biệt & tuyến Trung ương (Bạch Mai, Việt Đức, Chợ Rẫy, TW Huế, Nhi TW)',
        'Hệ thống Bệnh viện Đa khoa Quốc tế & Tư nhân lớn (Vinmec, Tâm Anh, FV, Hoàn Mỹ, Hồng Ngọc)',
        'Bệnh viện Đa khoa Tỉnh/Thành phố & Trung tâm Y tế dự phòng',
        'Các Trường Đại học Y Dược & Viện Nghiên cứu Lâm sàng Quốc tế (OUCRU, Woolcock)',
        'Tổ chức Y tế Quốc tế (WHO, CDC, UNICEF) trong các dự án y tế công cộng'
      ],
      keySkills: [
        'Thăm khám lâm sàng, Biện luận chẩn đoán & Y học thực chứng (EBM)',
        'Kỹ năng thủ thuật y khoa, Cấp cứu hồi sức & Đọc cận lâm sàng',
        'Giao tiếp đồng cảm với bệnh nhân và phối hợp đa chuyên khoa',
        'Y đức chuẩn mực, Khả năng chịu áp lực cao và học tập suốt đời'
      ],
      prospectSummary: `Chương trình Bác sĩ Y khoa 6 năm tại ${schoolLabel} gắn liền thực tập lâm sàng liên tục tại các bệnh viện thực hành. Sau khi hoàn tất 12–18 tháng thực hành lấy Giấy phép hành nghề (theo Luật Khám bệnh, chữa bệnh mới) và học lên Bác sĩ Nội trú / CKI, vị thế nghề nghiệp và thu nhập luôn thuộc nhóm đỉnh cao của xã hội.`
    };
  }

  // 8. NHÓM Y KHOA, DƯỢC HỌC & KHOA HỌC SỨC KHỎE
  if (
    norm.includes('y khoa') || 
    norm.includes('bac si') || 
    norm.includes('duoc') || 
    norm.includes('dieu duong') || 
    norm.includes('rang ham mat') ||
    norm.includes('rang - ham - mat') ||
    norm.includes('nha khoa') ||
    norm.includes('y te') ||
    norm.includes('y sinh') ||
    norm.includes('xet nghiem y') ||
    norm.includes('hinh anh y') ||
    norm.includes('y hoc') ||
    norm.includes('ho sinh')
  ) {
    return {
      sectorTitle: 'Y tế Lâm sàng, Chăm sóc Sức khỏe Chuyên sâu & Dược phẩm',
      salaryRange: {
        fresher: '11 – 19 triệu/tháng (giai đoạn thực hành nội trú)',
        midLevel: '28 – 55 triệu/tháng (bác sĩ CKI / dược sĩ lâm sàng)',
        senior: '65 – 180+ triệu/tháng (bác sĩ CKII / trưởng khoa / phòng khám riêng)'
      },
      directlyRelatedJobs: [
        'Bác sĩ điều trị đa khoa / Bác sĩ chuyên khoa tại bệnh viện',
        'Bác sĩ phẫu thuật Răng - Hàm - Mặt / Chỉnh nha chuyên sâu',
        'Dược sĩ lâm sàng / Chuyên viên nghiên cứu & phát triển dược phẩm (R&D)',
        'Kỹ thuật viên xét nghiệm y học, sinh học phân tử & vi sinh',
        'Chuyên viên giám định y khoa & Quản lý chất lượng bệnh viện'
      ],
      employers: [
        'Bệnh viện tuyến trung ương (Bạch Mai, Việt Đức, Chợ Rẫy, TW Huế, 108)',
        'Hệ thống y tế quốc tế & Bệnh viện tư nhân chất lượng cao (Vinmec, FV, Hoàn Mỹ, Tâm Anh)',
        'Viện Kiểm nghiệm Thuốc, Viện Vệ sinh Dịch tễ Trung ương',
        'Tập đoàn dược phẩm quốc tế và trong nước (AstraZeneca, Sanofi, DHG Pharma, Traphaco)',
        'Trường Đại học Y Dược và Trung tâm thử nghiệm lâm sàng quốc tế'
      ],
      keySkills: [
        'Chẩn đoán lâm sàng & Y học thực chứng (EBM)',
        'Thao tác thủ thuật / Phẫu thuật vô trùng tuyệt đối',
        'Dược lý học & Tương tác thuốc',
        'Đạo đức y khoa & Kỹ năng giao tiếp với người bệnh'
      ],
      prospectSummary: `Cử nhân / Bác sĩ tốt nghiệp ngành ${majorName} tại ${schoolLabel} được đào tạo lâm sàng khắt khe, đạt chuẩn hành nghề quốc gia. Ngành Y Dược luôn giữ vị thế nghề nghiệp tôn quý với nhu cầu nhân lực bền vững và mức thu nhập gia tăng mạnh mẽ theo thâm niên kinh nghiệm.`
    };
  }

  // 8B. NHÓM KHOA HỌC DỮ LIỆU KINH TẾ, PHÂN TÍCH KINH DOANH & FINTECH
  if (
    (norm.includes('du lieu') && (norm.includes('kinh te') || norm.includes('kinh doanh') || norm.includes('tai chinh'))) ||
    norm.includes('phan tich kinh doanh') ||
    norm.includes('business analytics') ||
    norm.includes('fintech') ||
    norm.includes('cong nghe tai chinh') ||
    norm.includes('thuong mai dien tu')
  ) {
    return {
      sectorTitle: 'Khoa học Dữ liệu Kinh tế, Phân tích Kinh doanh & Fintech',
      salaryRange: {
        fresher: '13 – 21 triệu/tháng',
        midLevel: '26 – 48 triệu/tháng',
        senior: '55 – 115 triệu/tháng'
      },
      directlyRelatedJobs: [
        'Chuyên viên Phân tích Kinh doanh & Dữ liệu (Business Analyst / BI Analyst)',
        'Chuyên viên Phân tích Dữ liệu Kinh tế - Tài chính (Economic & Financial Data Analyst)',
        'Chuyên viên Định lượng & Quản trị rủi ro Fintech (Risk / Quantitative Analyst)',
        'Quản lý Sản phẩm Số & Thương mại điện tử (Digital Product Owner / E-commerce Manager)',
        'Chuyên gia Tư vấn Chuyển đổi số Doanh nghiệp (ERP / CRM Consultant)'
      ],
      employers: [
        'Ngân hàng thương mại & Định chế tài chính số (Vietcombank, Techcombank, VPBank, TPBank)',
        'Công ty Kiểm toán & Tư vấn chiến lược (Big4: Deloitte, PwC, EY, KPMG; McKinsey, BCG)',
        'Sàn Thương mại điện tử & Fintech (Shopee, Lazada, TikTok Shop, MoMo, VNPay)',
        'Tập đoàn bán lẻ, FMCG & Chuỗi cung ứng (Vingroup, Masan, Unilever, Vinamilk)',
        'Các viện nghiên cứu kinh tế, chứng khoán và quỹ đầu tư'
      ],
      keySkills: [
        'Kinh tế lượng, Thống kê ứng dụng & Phân tích dự báo kinh doanh',
        'SQL, Python/R cho dữ liệu tài chính và Dashboard BI (Power BI, Tableau)',
        'Mô hình tài chính doanh nghiệp, định giá & hành vi người tiêu dùng',
        'Kỹ năng kể chuyện bằng dữ liệu (Data Storytelling) & Thuyết trình quản trị'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ${majorName} tại ${schoolLabel} kết hợp tư duy kinh tế học với công cụ dữ liệu định lượng hiện đại. Đây là nhóm nhân lực cầu nối hiếm giữa Ban Giám đốc kinh doanh và Khối công nghệ, rất được săn đón tại các ngân hàng số, Big4 và sàn thương mại điện tử.`
    };
  }

  // 9. NHÓM CÔNG NGHỆ THÔNG TIN, AI, DỮ LIỆU & AN NINH MẠNG
  if (
    norm.includes('may tinh') || 
    norm.includes('mang may tinh') ||
    norm.includes('truyen thong du lieu') ||
    norm.includes('phan mem') || 
    norm.includes('cntt') || 
    norm.includes('tri tue nhan tao') || 
    norm.includes('du lieu') || 
    norm.includes('an toan thong tin') ||
    norm.includes('cong nghe thong tin') ||
    norm.includes('tin hoc') ||
    norm.includes('an ninh mang') ||
    /\biot\b/.test(norm) ||
    /\bgis\b/.test(norm) ||
    norm.includes('ban do so') ||
    norm.includes('vien tham') ||
    norm.includes('trac dia')
  ) {
    const isData = norm.includes('khoa hoc du lieu') || norm.includes('du lieu');
    const isAi = (norm.includes('tri tue nhan tao') || /\bai\b/.test(norm)) && !isData;
    const isSec = norm.includes('an toan') || norm.includes('an ninh mang') || norm.includes('mang may tinh') || norm.includes('truyen thong du lieu');
    const isSoftEng = norm.includes('ky thuat phan mem') || norm.includes('phan mem');
    const isCS = norm.includes('khoa hoc may tinh');
    const fresherSalary = (isAi || isData)
      ? '16 – 27 triệu/tháng'
      : isSec
        ? '15 – 25 triệu/tháng'
        : isSoftEng || isCS
          ? '14 – 24 triệu/tháng'
          : '13 – 21 triệu/tháng';

    const jobsByBranch = isAi
      ? [
          'Kỹ sư Trí tuệ nhân tạo & AI Tạo sinh (AI / GenAI Engineer)',
          'Kỹ sư Học máy & Học sâu (Machine Learning / Deep Learning Engineer)',
          'Kỹ sư Thị giác máy tính & Xử lý ngôn ngữ tự nhiên (CV / NLP Engineer)',
          'Nhà nghiên cứu & Tối ưu mô hình AI ứng dụng (Applied AI Scientist)'
        ]
      : isData
        ? [
            'Nhà khoa học Dữ liệu & Phân tích dự báo (Data Scientist)',
            'Kỹ sư Đường ống & Nền tảng Dữ liệu lớn (Data Engineer)',
            'Chuyên viên Phân tích Kinh doanh & Dữ liệu (BI / Analytics Specialist)',
            'Kiến trúc sư Kho dữ liệu & Mô hình phân tích (Data Architect)'
          ]
        : isSoftEng
          ? [
              'Kỹ sư Phát triển Phần mềm (Fullstack / Backend / Mobile Engineer)',
              'Kiến trúc sư Phần mềm & Hệ thống phân tán (Software Architect)',
              'Kỹ sư Đảm bảo Chất lượng & Kiểm thử tự động (QA / SDET Engineer)',
              'Quản lý Kỹ thuật Sản phẩm Phần mềm (Technical Product Lead)'
            ]
          : isCS
            ? [
                'Kỹ sư Thuật toán & Hệ thống Cốt lõi (Systems / Algorithms Engineer)',
                'Nhà nghiên cứu Khoa học Máy tính & Tính toán hiệu năng cao',
                'Kỹ sư Biên dịch, Đồ họa máy tính & Hệ điều hành (Compiler / Core Engineer)',
                'Kỹ sư Hạ tầng Phần mềm quy mô lớn (Distributed Systems Engineer)'
              ]
            : isSec
              ? [
                  'Chuyên viên An ninh mạng & Kiểm thử xâm nhập (Pentester / Red Team)',
                  'Kỹ sư Giám sát & Ứng cứu sự cố An toàn thông tin (SOC Analyst)',
                  'Kiến trúc sư Bảo mật Hệ thống & Đám mây (Cloud Security Architect)',
                  'Kỹ sư Hạ tầng Mạng & Truyền thông dữ liệu (Network / DevSecOps)'
                ]
              : [
                  'Kỹ sư Công nghệ thông tin & Phát triển ứng dụng doanh nghiệp',
                  'Kỹ sư Điện toán đám mây & Hạ tầng số (Cloud / DevOps Engineer)',
                  'Chuyên viên Phân tích Nghiệp vụ & Tích hợp hệ thống (IT BA / SI)',
                  'Quản trị Cơ sở dữ liệu & Vận hành hệ thống số (DBA / SysAdmin)'
                ];

    const skillsByBranch = isAi
      ? [
          'Học sâu, LLM Fine-tuning & MLOps (PyTorch, TensorFlow, LangChain)',
          'Toán ứng dụng cho AI (Đại số tuyến tính, Xác suất, Tối ưu hóa)',
          'Xử lý dữ liệu đa phương thức (NLP, Computer Vision)',
          'Triển khai mô hình AI hiệu năng cao trên GPU/Cloud'
        ]
      : isData
        ? [
            'Thống kê ứng dụng, SQL chuyên sâu & Khai phá dữ liệu (Python/R)',
            'Xây dựng Data Pipeline & Lakehouse (Spark, Airflow, dbt, Kafka)',
            'Trực quan hóa dữ liệu & Ra quyết định kinh doanh (PowerBI, Tableau)',
            'Mô hình hóa dự báo và A/B Testing trong sản phẩm số'
          ]
        : isSoftEng
          ? [
              'Quy trình phát triển phần mềm Agile/Scrum, Clean Architecture & Design Patterns',
              'Thành thạo TypeScript, Java, Go, React/Node.js & Thiết kế API',
              'Kiểm thử tự động, CI/CD và Quản trị vòng đời ứng dụng',
              'Tối ưu hiệu năng, khả năng mở rộng và bảo trì mã nguồn lớn'
            ]
          : isCS
            ? [
                'Cấu trúc dữ liệu, Giải thuật nâng cao & Lý thuyết độ phức tạp tính toán',
                'Lập trình hệ thống (C/C++, Rust, Go), Hệ điều hành & Mạng máy tính',
                'Thiết kế hệ thống phân tán chịu lỗi & Cơ sở dữ liệu lõi',
                'Tư duy toán học rời rạc và nghiên cứu giải pháp công nghệ nền tảng'
              ]
            : [
                'Cấu trúc dữ liệu, Lập trình (Python, Java, TypeScript) & Cơ sở dữ liệu',
                'Kiến trúc hệ thống, Điện toán đám mây (AWS/GCP/Azure) & DevOps',
                'An toàn thông tin mạng, quản trị hệ thống & phân tích nghiệp vụ',
                'Tư duy giải quyết vấn đề và làm việc nhóm đa chức năng'
              ];

    return {
      sectorTitle: isAi
        ? 'Trí tuệ Nhân tạo & Học máy (AI / ML)'
        : isData
          ? 'Khoa học Dữ liệu & Phân tích Kinh doanh (Data Science & BI)'
          : isSoftEng
            ? 'Kỹ thuật Phần mềm & Kiến trúc Hệ thống'
            : isCS
              ? 'Khoa học Máy tính & Thuật toán Lõi'
              : 'Công nghệ Thông tin, Mạng & An toàn Thông tin',
      salaryRange: {
        fresher: fresherSalary,
        midLevel: (isAi || isData) ? '32 – 65 triệu/tháng' : '28 – 55 triệu/tháng',
        senior: '65 – 145+ triệu/tháng ($3.000 – $6.500 USD)'
      },
      directlyRelatedJobs: jobsByBranch,
      employers: [
        'Tập đoàn công nghệ hàng đầu (FPT, Viettel, VNPT, VNG, CMC, MoMo)',
        'Trung tâm R&D quốc tế tại Việt Nam (Samsung, LG, Grab, Bosch, Shopee)',
        'Hệ thống Ngân hàng số & Kỳ lân Fintech (Vietcombank Digital, Techcombank, MB)',
        'Công ty xuất khẩu phần mềm thị trường Mỹ, Nhật Bản, Châu Âu',
        'Startups công nghệ đổi mới sáng tạo & Viện nghiên cứu AI'
      ],
      keySkills: skillsByBranch,
      prospectSummary: `Kỹ sư ${majorName} tại ${schoolLabel} được săn đón hàng đầu nhờ nền tảng ${isAi ? 'mô hình học máy & AI tạo sinh' : isData ? 'toán thống kê & khai phá dữ liệu lớn' : isSoftEng ? 'quy trình kỹ nghệ phần mềm & kiến trúc ứng dụng' : isCS ? 'thuật toán lõi & tính toán hệ thống' : 'hạ tầng CNTT, điện toán đám mây và chuyển đổi số'}. Mức thu nhập khởi điểm thuộc nhóm cao nhất thị trường và rộng mở cơ hội làm việc toàn cầu.`
    };
  }

  // 10A. KỸ THUẬT Ô TÔ & XE ĐIỆN (Automotive & EV Engineering)
  if (norm.includes('o to')) {
    return {
      sectorTitle: 'Kỹ thuật Ô tô, Xe điện (EV) & Hệ thống Truyền động Thông minh',
      salaryRange: {
        fresher: '12 – 19 triệu/tháng',
        midLevel: '22 – 42 triệu/tháng',
        senior: '45 – 95+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Kỹ sư Thiết kế hệ truyền động, Khung gầm & Pin xe điện (EV Powertrain / BMS)',
        'Kỹ sư Điện – Điện tử Ô tô, Lập trình ECU và Hệ thống hỗ trợ lái ADAS',
        'Kỹ sư Chẩn đoán kỹ thuật cao & Cố vấn Dịch vụ tại Trung tâm 3S chính hãng',
        'Kỹ sư Quản lý Dây chuyền lắp ráp, Sơn/Hàn Robot & Kiểm định chất lượng QA/QC Ô tô',
        'Chuyên viên Đăng kiểm phương tiện cơ giới & Giám định bảo hiểm kỹ thuật ô tô'
      ],
      employers: [
        'Tổ hợp sản xuất & R&D Ô tô – Xe điện (VinFast, THACO Auto, Toyota, Hyundai Thành Công, Ford)',
        'Tập đoàn Công nghệ Phụ trợ Ô tô toàn cầu (Bosch Việt Nam, Denso, ZF, Continental)',
        'Hệ thống Đại lý 3S chính hãng (Mercedes-Benz, BMW, Lexus, Honda, Kia, Mazda)',
        'Các Trung tâm Đăng kiểm & Viện Nghiên cứu Cơ khí Động lực',
        'Doanh nghiệp Công nghệ Vận tải Thông minh & Hạ tầng trạm sạc xe điện'
      ],
      keySkills: [
        'Thiết kế CAD/CAE ô tô (CATIA, SolidWorks, NX, ANSYS)',
        'Mạng giao tiếp CAN Bus, Chẩn đoán ECU & Hệ thống điện áp cao trên EV',
        'Cơ học ô tô, Động lực học truyền động & Công nghệ chẩn đoán lỗi',
        'Tiêu chuẩn an toàn chức năng ô tô (ISO 26262) & Quản trị xưởng 5S'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} được trang bị cả cơ khí động lực truyền thống lẫn công nghệ xe điện (EV) và hệ thống điều khiển điện tử ADAS. Sự mở rộng của các nhà máy ô tô nội địa và trung tâm R&D của Bosch/VinFast mang lại việc làm kỹ sư dồi dào từ khâu thiết kế đến dịch vụ hậu mãi 3S.`
    };
  }

  // 10B. KỸ THUẬT ĐIỆN & NĂNG LƯỢNG TÁI TẠO (Electrical & Power Systems)
  if (
    (norm.includes('ky thuat dien') || norm.includes('he thong dien') || norm.includes('nang luong tai tao')) &&
    !norm.includes('dien tu') &&
    !norm.includes('co dien tu')
  ) {
    return {
      sectorTitle: 'Hệ thống Điện Công nghiệp, M&E & Năng lượng Tái tạo',
      salaryRange: {
        fresher: '12 – 19 triệu/tháng',
        midLevel: '22 – 42 triệu/tháng',
        senior: '45 – 95+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Kỹ sư Vận hành, Bảo dưỡng Nhà máy điện & Trạm biến áp 110kV–500kV',
        'Kỹ sư Thiết kế & Thi công Hệ thống Cơ điện công trình (M&E / HVAC)',
        'Kỹ sư Phát triển Dự án Điện gió ngoài khơi, Điện mặt trời & Tích trữ BESS',
        'Kỹ sư Điều độ Hệ thống điện, Rơ-le bảo vệ & Lưới điện thông minh (Smart Grid)',
        'Kỹ sư Tủ bảng điện công nghiệp, Biến tần & Kiểm toán tiết kiệm năng lượng'
      ],
      employers: [
        'Tập đoàn Điện lực Việt Nam (EVN), Tổng công ty Truyền tải Điện Quốc gia (EVNNPT) & các PC tỉnh',
        'Tập đoàn Năng lượng Đa quốc gia (Schneider Electric, ABB, Siemens Energy, GE Vernova)',
        'Nhà thầu Cơ điện hàng đầu & Chủ đầu tư Năng lượng sạch (REE, Trung Nam, BIM Energy, PC1)',
        'Các Khu công nghiệp FDI & Tổ hợp nhà máy lớn cần đội ngũ kỹ sư tiện ích (Facility/Utility)',
        'Tập đoàn Dầu khí Việt Nam (PVN) và Ban Quản lý Dự án Hạ tầng Điện lực'
      ],
      keySkills: [
        'Thiết kế & Tính toán lưới điện trên ETAP, PSS/E, AutoCAD Electrical, Revit MEP',
        'Bảo vệ rơ-le, Hệ thống SCADA trạm biến áp & Tủ đóng cắt trung/hạ thế',
        'Quy chuẩn an toàn điện quốc gia (QCVN QTĐ) & Tiêu chuẩn IEC',
        'Tích hợp nguồn năng lượng tái tạo và quản lý dự án EPC điện lực'
      ],
      prospectSummary: `Kỹ sư ${majorName} tốt nghiệp tại ${schoolLabel} đóng vai trò thiết yếu trong Quy hoạch điện VIII và cam kết Net Zero 2050 của Việt Nam. Nhu cầu nâng cấp lưới truyền tải 500kV, mở rộng nhà máy FDI và phát triển điện gió/mặt trời đảm bảo tỷ lệ việc làm rất cao với thu nhập tăng đều theo thâm niên.`
    };
  }

  // 10. NHÓM KỸ THUẬT, BÁN DẪN, CƠ ĐIỆN TỬ, Ô TÔ & XÂY DỰNG
  if (
    norm.includes('vi mach') || 
    norm.includes('ban dan') || 
    norm.includes('tu dong hoa') || 
    norm.includes('co dien tu') || 
    norm.includes('dien tu') || 
    norm.includes('co khi') || 
    norm.includes('o to') ||
    norm.includes('ky thuat dien') ||
    norm.includes('hang khong') ||
    norm.includes('che tao') ||
    norm.includes('ky thuat cong nghiep') ||
    norm.includes('xay dung') ||
    norm.includes('cau duong') ||
    norm.includes('cong trinh') ||
    norm.includes('hoa dau') ||
    norm.includes('smart factory') ||
    norm.includes('cong nghiep hoa chat')
  ) {
    return {
      sectorTitle: 'Công nghiệp Bán dẫn, Tự động hóa & Kỹ thuật Chế tạo Công nghệ cao',
      salaryRange: {
        fresher: '13 – 22 triệu/tháng (ngành Bán dẫn có thể từ 18 – 26 triệu)',
        midLevel: '26 – 50 triệu/tháng',
        senior: '55 – 120+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Kỹ sư Thiết kế vi mạch số (RTL Design / FPGA) & Thiết kế Layout vi mạch',
        'Kỹ sư Điều khiển Tự động hóa & Lập trình Robot công nghiệp (PLC/SCADA)',
        'Kỹ sư Thiết kế & Phát triển hệ thống ô tô điện (EV Systems / Powertrain)',
        'Kỹ sư Quản lý chất lượng & Vận hành nhà máy thông minh (Smart Factory)',
        'Kỹ sư Kết cấu công trình xây dựng & Quản lý thi công dự án'
      ],
      employers: [
        'Tập đoàn bán dẫn đa quốc gia (Synopsys, Cadence, Marvell, Intel, Qualcomm, Renesas)',
        'Tổ hợp sản xuất công nghệ cao & Ô tô (VinFast, Foxconn, Bosch, Pegatron, Daikin)',
        'Tổng công ty Xây dựng, Tập đoàn hạ tầng giao thông (Đèo Cả, Coteccons, Hòa Bình)',
        'Doanh nghiệp điện lực, năng lượng tái tạo và tự động hóa công nghiệp',
        'Trung tâm Đổi mới Sáng tạo Quốc gia (NIC) và các Viện cơ điện tử'
      ],
      keySkills: [
        'Thiết kế mạch với công cụ EDA (Synopsys, Cadence, Altium)',
        'Lập trình nhúng C/C++ & Hệ điều hành thời gian thực (RTOS)',
        'Phần mềm mô phỏng kỹ thuật (MATLAB/Simulink, ANSYS, SolidWorks)',
        'Tiêu chuẩn an toàn công nghiệp & Quản lý sản xuất Lean/Six Sigma'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} là trụ cột thực thi chiến lược công nghiệp hóa đất nước. Đặc biệt, chiến lược phát triển công nghiệp bán dẫn và xe điện quốc gia đang tạo ra nhu cầu tuyển dụng kỹ sư chưa từng có với mức đãi ngộ đặc biệt cạnh tranh.`
    };
  }

  // 11-PRE. LUẬT HỌC, LUẬT KINH TẾ & PHÁP CHẾ (Đặt TRƯỚC Kinh tế để "Luật kinh tế" không bị match nhầm bởi "kinh te")
  if (
    (norm.includes('luat') || norm.includes('phap che') || norm.includes('tu phap') || norm.includes('so huu tri tue')) &&
    !norm.includes('giao duc phap luat')
  ) {
    return {
      sectorTitle: norm.includes('kinh te')
        ? 'Luật Kinh tế, Pháp chế Thương mại & Trọng tài Quốc tế'
        : 'Hệ thống Tư pháp, Pháp lý Doanh nghiệp & Tranh tụng Quốc tế',
      salaryRange: {
        fresher: '10 – 18 triệu/tháng (trợ lý luật sư / pháp chế tập sự)',
        midLevel: '24 – 48 triệu/tháng',
        senior: '55 – 150+ triệu/tháng (Luật sư thành danh / Giám đốc Pháp chế)'
      },
      directlyRelatedJobs: norm.includes('kinh te')
        ? [
            'Chuyên viên Pháp chế Doanh nghiệp (In-house Corporate & M&A Counsel)',
            'Luật sư Tư vấn Hợp đồng Thương mại, Đầu tư FDI & Sở hữu trí tuệ',
            'Trọng tài viên / Thư ký Trọng tài thương mại giải quyết tranh chấp kinh doanh',
            'Chuyên viên Tuân thủ Pháp lý Ngân hàng – Tài chính – Chứng khoán (Compliance)',
            'Chuyên gia Tư vấn Pháp luật Thuế, Hải quan và Phòng vệ thương mại quốc tế'
          ]
        : [
            'Luật sư tranh tụng dân sự / hình sự / thương mại quốc tế',
            'Chuyên viên Pháp chế doanh nghiệp (In-house Legal Counsel)',
            'Thẩm phán, Kiểm sát viên tại hệ thống Tòa án & Viện kiểm sát nhân dân',
            'Công chứng viên, Thừa phát lại, Trọng tài viên thương mại quốc tế',
            'Chuyên gia tư vấn tuân thủ pháp lý M&A & Bảo hộ sở hữu trí tuệ'
          ],
      employers: [
        'Các hãng luật danh tiếng trong nước và quốc tế (Baker McKenzie, YKVN, VILAF, LNT)',
        'Bộ phận Pháp chế của tập đoàn kinh tế, ngân hàng thương mại, công ty đa quốc gia',
        'Các cơ quan tư pháp nhà nước: Tòa án nhân dân, Viện kiểm sát nhân dân, Bộ Tư pháp',
        'Trung tâm Trọng tài Quốc tế Việt Nam (VIAC) & Sở Kế hoạch – Đầu tư',
        'Văn phòng công chứng, Cục Sở hữu trí tuệ, hãng kiểm toán – tư vấn thuế Big 4'
      ],
      keySkills: [
        'Tư duy lập luận pháp lý & Phân tích rủi ro hợp đồng kinh tế',
        'Soạn thảo & Rà soát hợp đồng thương mại song ngữ (Việt – Anh)',
        'Kỹ năng tranh tụng trước tòa án và hội đồng trọng tài',
        'Cập nhật văn bản quy phạm pháp luật mới (Luật Doanh nghiệp, Đầu tư, Đất đai)'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} sở hữu tư duy pháp lý chuẩn xác và bản lĩnh tranh biện vững vàng. Làn sóng đầu tư nước ngoài, giao dịch M&A và hội nhập kinh tế quốc tế khiến chuyên viên pháp chế doanh nghiệp và luật sư thương mại trở thành vị trí chiến lược được săn đón.`
    };
  }

  // 11A. LOGISTICS & QUẢN LÝ CHUỖI CUNG ỨNG
  if (norm.includes('logistics') || norm.includes('chuoi cung ung') || norm.includes('xuat nhap khau')) {
    return {
      sectorTitle: 'Logistics Quốc tế, Vận tải Đa phương thức & Chuỗi Cung ứng Toàn cầu',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng',
        midLevel: '22 – 42 triệu/tháng',
        senior: '48 – 110+ triệu/tháng (Supply Chain Director)'
      },
      directlyRelatedJobs: [
        'Chuyên viên Chứng từ Xuất nhập khẩu & Khai báo Hải quan điện tử (Docs/CUS)',
        'Chuyên viên Điều phối Vận tải Biển / Hàng không & Giao nhận 3PL (Freight Forwarder)',
        'Chuyên viên Hoạch định Cung – Cầu & Tồn kho (Demand / Supply Planner)',
        'Chuyên viên Thu mua Chiến lược & Quản trị Nhà cung cấp (Strategic Sourcing)',
        'Quản lý Vận hành Kho thông minh & Trung tâm Phân phối Thương mại điện tử'
      ],
      employers: [
        'Hãng tàu & Tập đoàn Logistics toàn cầu (Maersk, DHL, Kuehne+Nagel, DB Schenker, Nippon Express)',
        'Doanh nghiệp Khai thác Cảng biển lớn (Tân Cảng Sài Gòn, Gemadept, Viconship, Cảng Hải Phòng)',
        'Tập đoàn Sản xuất Đa quốc gia (Samsung, Intel, Foxconn, Nike, Adidas, Unilever)',
        'Trung tâm Fulfillment Thương mại điện tử (Shopee Express, Lazada Logistics, Giao Hàng Nhanh)',
        'Hệ thống Siêu thị Bán lẻ & Xuất khẩu Nông sản, Thủy sản, Dệt may'
      ],
      keySkills: [
        'Nghiệp vụ Incoterms 2020, Vận đơn (B/L, AWB), L/C & Thủ tục Hải quan VNACCS',
        'Phần mềm ERP / WMS / SAP MM-SD & Phân tích tối ưu chi phí vận tải',
        'Tiếng Anh thương mại – giao nhận quốc tế (hoặc Tiếng Trung/Nhật làm việc với nhà máy)',
        'Kỹ năng đàm phán cước vận tải và xử lý sự cố chuỗi cung ứng kịp thời'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, sinh viên bước thẳng vào trục xương sống của nền kinh tế xuất khẩu Việt Nam. Sự bùng nổ của thương mại điện tử xuyên biên giới, cảng nước sâu Lạch Huyện – Cái Mép và dịch chuyển sản xuất toàn cầu đảm bảo nhu cầu nhân lực Logistics tăng trưởng liên tục.`
    };
  }

  // 11B. MARKETING & TRUYỀN THÔNG SỐ
  if (norm.includes('marketing') || norm.includes('tiep thi')) {
    return {
      sectorTitle: 'Chiến lược Thương hiệu, Digital Marketing & Tăng trưởng Đa kênh',
      salaryRange: {
        fresher: '10 – 17 triệu/tháng',
        midLevel: '20 – 45 triệu/tháng',
        senior: '48 – 120+ triệu/tháng (Brand / Growth Marketing Director)'
      },
      directlyRelatedJobs: [
        'Chuyên viên Quản trị Thương hiệu (Brand Executive / Assistant Brand Manager)',
        'Chuyên viên Digital & Performance Marketing (Facebook/Google/TikTok Ads, SEO)',
        'Chuyên viên Chiến lược Nội dung & Sáng tạo Đa nền tảng (Content / Social Lead)',
        'Chuyên viên Nghiên cứu Thị trường & Phân tích Hành vi Khách hàng (Consumer Insights)',
        'Quản lý Kênh Thương mại Điện tử & Trade Marketing (E-commerce / Retail Activation)'
      ],
      employers: [
        'Tập đoàn FMCG & Bán lẻ hàng đầu (Unilever, P&G, Nestlé, Masan Consumer, Suntory PepsiCo)',
        'Hệ thống Global Agency Sáng tạo & Truyền thông (Ogilvy, Dentsu, Publicis, GroupM, MullenLowe)',
        'Nền tảng Công nghệ, Ngân hàng số & Ví điện tử (Shopee, TikTok, MoMo, VNPAY, Techcombank)',
        'Tổ hợp Khảo sát Thị trường Quốc tế (NielsenIQ, Kantar, Ipsos)',
        'Doanh nghiệp Khởi nghiệp tăng trưởng nhanh (D2C Brands) & Xuất khẩu thương hiệu'
      ],
      keySkills: [
        'Tư duy định vị thương hiệu (STP, 4P/7P) & Lập kế hoạch truyền thông tích hợp (IMC)',
        'Phân tích dữ liệu chiến dịch (GA4, Meta Ads, CRM, Cohort Analysis, ROI/ROAS)',
        'Sáng tạo nội dung đa định dạng, Kể chuyện thương hiệu (Storytelling) & AI Content Tools',
        'Thuyết trình, Quản lý ngân sách chiến dịch và Phối hợp đa agency'
      ],
      prospectSummary: `Sinh viên ${majorName} tại ${schoolLabel} kết hợp giữa thấu hiểu tâm lý người tiêu dùng và khả năng đo lường dữ liệu marketing hiện đại. Trong kỷ nguyên kinh tế số và D2C, marketer giỏi dữ liệu và sáng tạo có lộ trình thăng tiến rất nhanh lên vị trí Brand Manager hoặc Head of Growth.`
    };
  }

  // 11C. KẾ TOÁN & KIỂM TOÁN DOANH NGHIỆP
  if (norm.includes('ke toan') || norm.includes('kiem toan')) {
    return {
      sectorTitle: 'Kế toán Doanh nghiệp, Kiểm toán Độc lập & Tư vấn Thuế IFRS',
      salaryRange: {
        fresher: '10 – 17 triệu/tháng',
        midLevel: '20 – 45 triệu/tháng (Senior Auditor / Kế toán trưởng SME)',
        senior: '50 – 130+ triệu/tháng (Audit Manager / CFO / Giám đốc Tài chính)'
      },
      directlyRelatedJobs: [
        'Kiểm toán viên Độc lập (Financial Audit / Risk Advisory) tại Big 4 & hãng kiểm toán',
        'Kế toán Tổng hợp / Kế toán Thuế lập báo cáo tài chính chuẩn VAS & IFRS',
        'Chuyên viên Kế toán Quản trị, Kiểm soát chi phí & Ngân sách (FP&A / Cost Controller)',
        'Chuyên viên Kiểm toán Nội bộ & Đánh giá kiểm soát rủi ro doanh nghiệp',
        'Chuyên viên Tư vấn Thuế, Giá chuyển nhượng (Transfer Pricing) & Thẩm định tài chính M&A'
      ],
      employers: [
        'Nhóm Hãng Kiểm toán & Tư vấn Toàn cầu Big 4 (PwC, Deloitte, EY, KPMG) cùng Grant Thornton, Mazars, RSM',
        'Phòng Tài chính – Kế toán tại Tập đoàn niêm yết VN30 & Doanh nghiệp FDI sản xuất/công nghệ',
        'Hệ thống Ngân hàng Thương mại, Công ty Chứng khoán & Công ty Bảo hiểm',
        'Các Tập đoàn Đa quốc gia cần đội ngũ chuyển đổi chuẩn mực báo cáo quốc tế IFRS',
        'Cơ quan Thanh tra Tài chính, Thuế nhà nước & Kho bạc Nhà nước'
      ],
      keySkills: [
        'Chuẩn mực Kế toán Việt Nam (VAS) & Lộ trình Chuẩn mực Quốc tế (IFRS)',
        'Thành thạo Phần mềm Kế toán/ERP (MISA, SAP FICO, Oracle NetSuite) & Excel nâng cao',
        'Kiến thức Luật Thuế GTGT, Thuế TNDN, Thuế TNCN & Quyết toán thuế',
        'Tích lũy chứng chỉ nghề nghiệp giá trị cao (ACCA, CPA Việt Nam, ICAEW, CMA)'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} là một trong những nghề nghiệp ổn định và có lộ trình chuẩn hóa quốc tế rõ ràng nhất (ACCA, CPA). Khi Việt Nam triển khai áp dụng IFRS cho doanh nghiệp niêm yết và siết minh bạch tài chính, kế – kiểm toán viên am hiểu ERP và chuẩn quốc tế có mức đãi ngộ rất cao.`
    };
  }

  // 11. NHÓM KINH TẾ, THƯƠNG MẠI, TÀI CHÍNH & QUẢN TRỊ CHUNG
  if (
    norm.includes('kinh doanh') || 
    norm.includes('thuong mai') || 
    norm.includes('xuat nhap khau') || 
    norm.includes('logistics') || 
    norm.includes('marketing') || 
    norm.includes('kinh te') || 
    norm.includes('quan tri') ||
    norm.includes('tai chinh') ||
    norm.includes('ngan hang') ||
    norm.includes('ke toan') ||
    norm.includes('kiem toan') ||
    norm.includes('bat dong san') ||
    norm.includes('chuoi cung ung') ||
    norm.includes('dia chinh') ||
    norm.includes('quan ly dat')
  ) {
    return {
      sectorTitle: 'Kinh doanh Toàn cầu, Tài chính Ngân hàng & Chuỗi Cung ứng',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng (Management Trainee: 18 – 28 triệu)',
        midLevel: '22 – 45 triệu/tháng',
        senior: '50 – 130+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Chuyên viên Điều phối chuỗi cung ứng & Quản trị logistics quốc tế',
        'Chuyên viên Phân tích đầu tư tài chính / Thẩm định dự án M&A',
        'Kiểm toán viên độc lập tại các hãng kiểm toán hàng đầu (Big 4)',
        'Chuyên viên Chiến lược tiếp thị số & Tăng trưởng doanh thu (Growth Marketing)',
        'Quản lý phát triển khách hàng doanh nghiệp tại Ngân hàng thương mại'
      ],
      employers: [
        'Tập đoàn đa quốc gia ngành hàng tiêu dùng nhanh (Unilever, P&G, Nestlé, Suntory Pepsico)',
        'Hãng tàu biển, tập đoàn logistics toàn cầu (Maersk, DHL, DB Schenker, Nippon Express)',
        'Các hãng kiểm toán & tư vấn chiến lược (PwC, Deloitte, EY, KPMG, McKinsey, BCG)',
        'Hệ thống Ngân hàng thương mại, Công ty chứng khoán & Quỹ đầu tư mạo hiểm',
        'Tập đoàn thương mại điện tử và bán lẻ quy mô lớn (Shopee, Lazada, Tiki, WinCommerce)'
      ],
      keySkills: [
        'Phân tích tài chính doanh nghiệp & Mô hình định giá',
        'Ngoại ngữ thương mại thành thạo (IELTS 7.0+ / HSK 5)',
        'Phân tích dữ liệu kinh doanh (PowerBI, SQL, Excel nâng cao)',
        'Kỹ năng đàm phán hợp đồng & Quản trị rủi ro chuỗi cung ứng'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, cử nhân có nền tảng phân tích định lượng nhạy bén và kỹ năng quản trị hiện đại. Vị thế trung tâm sản xuất và trung chuyển thương mại quốc tế của Việt Nam tạo nền tảng vững chắc cho sự nghiệp thăng tiến không giới hạn.`
    };
  }

  // 12. NHÓM LUẬT HỌC, PHÁP CHẾ & TƯ PHÁP
  if (
    norm.includes('luat') || 
    norm.includes('phap che') || 
    norm.includes('tu phap') ||
    norm.includes('so huu tri tue')
  ) {
    return {
      sectorTitle: 'Hệ thống Tư pháp, Pháp lý Doanh nghiệp & Tranh tụng Quốc tế',
      salaryRange: {
        fresher: '10 – 17 triệu/tháng (trợ lý luật sư / pháp chế tập sự)',
        midLevel: '22 – 45 triệu/tháng',
        senior: '50 – 140+ triệu/tháng (Luật sư thành danh / Giám đốc Pháp chế)'
      },
      directlyRelatedJobs: [
        'Luật sư tranh tụng dân sự / hình sự / thương mại quốc tế',
        'Chuyên viên Pháp chế doanh nghiệp (In-house Legal Counsel)',
        'Thẩm phán, Kiểm sát viên tại hệ thống Tòa án & Viện kiểm sát nhân dân',
        'Công chứng viên, Thừa phát lại, Trọng tài viên thương mại quốc tế',
        'Chuyên gia tư vấn tuân thủ pháp lý M&A & Bảo hộ sở hữu trí tuệ'
      ],
      employers: [
        'Các hãng luật danh tiếng trong nước và quốc tế (Baker McKenzie, YKVN, VILAF, LNT)',
        'Bộ phận Pháp chế của tập đoàn kinh tế, ngân hàng thương mại, công ty đa quốc gia',
        'Các cơ quan tư pháp nhà nước: Tòa án nhân dân, Viện kiểm sát nhân dân, Bộ Tư pháp',
        'Trung tâm Trọng tài Quốc tế Việt Nam (VIAC)',
        'Văn phòng công chứng, Cục Sở hữu trí tuệ, tổ chức đại diện sáng chế'
      ],
      keySkills: [
        'Tư duy lập luận logic phản biện sắc bén',
        'Soạn thảo & Rà soát hợp đồng thương mại song ngữ',
        'Kỹ năng tranh tụng trước tòa án và hội đồng trọng tài',
        'Nghiên cứu văn bản quy phạm pháp luật và án lệ'
      ],
      prospectSummary: `Cử nhân Luật tại ${schoolLabel} sở hữu tư duy pháp lý chuẩn xác và bản lĩnh tranh biện vững vàng. Làn sóng đầu tư nước ngoài và các giao dịch kinh tế phức tạp khiến chuyên viên pháp chế và luật sư thương mại trở thành vị trí then chốt được săn đón với thù lao xứng đáng.`
    };
  }

  // 13. NHÓM NGÔN NGỮ HỌC, BIÊN PHIÊN DỊCH & QUỐC TẾ HỌC
  if (
    norm.includes('ngon ngu') || 
    norm.includes('bien phien dich') || 
    norm.includes('tieng anh') || 
    norm.includes('tieng trung') || 
    norm.includes('tieng nhat') || 
    norm.includes('tieng han') || 
    norm.includes('tieng duc') || 
    norm.includes('tieng phap') || 
    norm.includes('tieng nga')
  ) {
    return {
      sectorTitle: 'Ngôn ngữ Quốc tế, Biên Phiên dịch Cấp cao & Đối ngoại',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng (biên dịch / trợ lý đối ngoại)',
        midLevel: '22 – 42 triệu/tháng (phiên dịch cabin: $150 – $300 USD/ngày)',
        senior: '45 – 90+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Phiên dịch viên cabin hội nghị quốc tế & Biên dịch tài liệu chuyên ngành',
        'Chuyên viên Điều phối dự án quốc tế & Hợp tác đối ngoại',
        'Trợ lý ngôn ngữ kiêm thư ký tổng giám đốc tập đoàn FDI',
        'Chuyên viên quan hệ công chúng thị trường nước ngoài',
        'Giảng viên ngôn ngữ tại các trường đại học & Viện ngôn ngữ'
      ],
      employers: [
        'Đại sứ quán, Lãnh sự quán, tổ chức phi chính phủ quốc tế (UN, UNDP, JICA, KOICA)',
        'Các tập đoàn đa quốc gia và doanh nghiệp FDI (Mỹ, Châu Âu, Nhật Bản, Hàn Quốc, Trung Quốc)',
        'Hãng thông tấn báo chí quốc tế, nhà xuất bản đa ngữ',
        'Bộ Ngoại giao, Sở Ngoại vụ các tỉnh/thành phố',
        'Hãng hàng không quốc tế, tập đoàn lữ hành & Khách sạn 5 sao quốc tế'
      ],
      keySkills: [
        'Năng lực ngôn ngữ bản ngữ C1/C2 (IELTS 8.0+, HSK 6, JLPT N1, TOPIK 6)',
        'Kỹ năng phiên dịch song song (Cabin) và dịch đuổi',
        'Am hiểu văn hóa, tập quán kinh doanh và ngoại giao quốc tế',
        'Kỹ năng giao tiếp liên văn hóa & Thuyết trình chuyên nghiệp'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} đạt chuẩn năng lực ngôn ngữ quốc tế cao nhất kết hợp kiến thức kinh tế - xã hội liên văn hóa. Dòng vốn FDI mạnh mẽ từ Hàn Quốc, Nhật Bản, Trung Quốc và phương Tây tạo cơ hội nghề nghiệp đa dạng với mức đãi ngộ hấp dẫn.`
    };
  }

  // 14. NHÓM QUÂN ĐỘI, CÔNG AN, AN NINH & QUỐC PHÒNG
  if (
    norm.includes('quan su') || 
    norm.includes('an ninh') || 
    norm.includes('canh sat') || 
    norm.includes('luc quan') || 
    norm.includes('tham muu') || 
    norm.includes('vu khi') || 
    norm.includes('cong an') || 
    norm.includes('quoc phong') ||
    norm.includes('phong thu')
  ) {
    return {
      sectorTitle: 'Lực lượng Vũ trang, Quốc phòng & An ninh Trật tự Quốc gia',
      salaryRange: {
        fresher: 'Được phong quân hàm Sĩ quan; 100% bao cấp học phí & sinh hoạt',
        midLevel: 'Hệ số lương Sĩ quan theo cấp bậc + phụ cấp thâm niên nghề',
        senior: 'Chế độ đãi ngộ sĩ quan cao cấp theo quy định Nhà nước'
      },
      directlyRelatedJobs: [
        'Sĩ quan chỉ huy tác chiến / Sĩ quan tham mưu tác chiến tại các đơn vị',
        'Sĩ quan điều tra tội phạm / Cảnh sát hình sự, kinh tế, ma túy',
        'Chuyên viên Tác chiến không gian mạng & An ninh công nghệ cao',
        'Kỹ sư quân sự nghiên cứu chế tạo và bảo dưỡng vũ khí khí tài',
        'Giảng viên tại các Học viện, Nhà trường Quân đội và Công an'
      ],
      employers: [
        'Bộ Quốc phòng: Các Quân khu, Quân đoàn, Quân chủng (Hải quân, PK-KQ)',
        'Bộ Công an: Công an các tỉnh, thành phố, các Cục nghiệp vụ chuyên án',
        'Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (A05)',
        'Tổng cục Công nghiệp Quốc phòng và các Viện nghiên cứu kỹ thuật quân sự',
        'Các học viện, trường đại học thuộc lực lượng vũ trang nhân dân'
      ],
      keySkills: [
        'Bản lĩnh chính trị kiên định & Tuyệt đối trung thành',
        'Chiến thuật quân sự, võ thuật nghiệp vụ & Bắn súng chuẩn xác',
        'Tư duy trinh sát nghiệp vụ & Pháp luật tố tụng hình sự',
        'Kỷ luật thép & Thể lực sức bền đặc biệt'
      ],
      prospectSummary: `Học viên tốt nghiệp tại ${schoolLabel} được phong quân hàm Sĩ quan, bố trí công tác 100% ngay sau khi tốt nghiệp với chế độ chính sách đãi ngộ đặc thù của Nhà nước, mang lại sự ổn định và niềm vinh dự phụng sự Tổ quốc cao cả.`
    };
  }

  // 15. NHÓM DU LỊCH, KHÁCH SẠN, NHÀ HÀNG & LỮ HÀNH
  if (
    norm.includes('du lich') || 
    norm.includes('khach san') || 
    norm.includes('nha hang') || 
    norm.includes('lu hanh')
  ) {
    return {
      sectorTitle: 'Ngành Khách sạn Quốc tế, Quản trị Dịch vụ & Du lịch Lữ hành',
      salaryRange: {
        fresher: '10 – 16 triệu/tháng (+ tiền thưởng dịch vụ Service Charge)',
        midLevel: '18 – 35 triệu/tháng',
        senior: '40 – 90+ triệu/tháng (Tổng quản lý GM: $3.000 – $5.000 USD)'
      },
      directlyRelatedJobs: [
        'Giám đốc Tiền sảnh (Front Office Manager) / Quản lý ẩm thực (F&B)',
        'Chuyên viên Điều hành tour lữ hành quốc tế (Inbound/Outbound)',
        'Chuyên viên Quản trị trải nghiệm khách hàng cao cấp (Guest Experience)',
        'Giám đốc Kinh doanh & Tiếp thị khu nghỉ dưỡng (Director of Sales Resort)',
        'Chuyên gia phát triển sản phẩm du lịch sinh thái & Du lịch MICE'
      ],
      employers: [
        'Chuỗi khách sạn 5 sao quốc tế (Marriott, InterContinental, Accor, Hilton, Hyatt)',
        'Tập đoàn du lịch nghỉ dưỡng lớn (Vinpearl, Sun World, Flamingo)',
        'Các công ty lữ hành hàng đầu (Saigontourist, Vietravel, BenThanh Tourist)',
        'Hãng hàng không quốc gia và quốc tế',
        'Sở Du lịch các địa phương & Cơ quan xúc tiến du lịch quốc gia'
      ],
      keySkills: [
        'Ngoại ngữ giao tiếp lưu loát & Kỹ năng ứng xử tình huống tinh tế',
        'Nghiệp vụ quản trị khách sạn chuẩn quốc tế (Opera, Fidelio)',
        'Thiết kế và định giá sản phẩm tour lữ hành',
        'Tư duy dịch vụ hiếu khách (Hospitality Mindset)'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} được rèn luyện tác phong chuẩn mực và tiêu chuẩn vận hành 5 sao quốc tế. Sự hồi phục và tăng trưởng vượt bậc của ngành du lịch Việt Nam tạo vô số cơ hội việc làm quản lý tại các thương hiệu khách sạn toàn cầu.`
    };
  }

  // 16A. CÔNG NGHỆ THỰC PHẨM (Tách hoàn toàn khỏi Thú y - không nhắc Bác sĩ Thú y)
  if (
    norm.includes('cong nghe thuc pham') ||
    norm.includes('che bien thuc pham') ||
    norm.includes('an toan thuc pham') ||
    norm.includes('dinh duong va khoa hoc thuc pham')
  ) {
    return {
      sectorTitle: 'Công nghệ Chế biến Thực phẩm, Food R&D & Quản lý Chất lượng HACCP/ISO',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng',
        midLevel: '20 – 40 triệu/tháng (Food R&D Lead / QA Manager)',
        senior: '45 – 95+ triệu/tháng (Giám đốc Sản xuất / Giám đốc R&D Thực phẩm)'
      },
      directlyRelatedJobs: [
        'Kỹ sư Nghiên cứu & Phát triển Sản phẩm Thực phẩm mới (Food R&D / Formulation)',
        'Chuyên viên Đảm bảo & Kiểm soát Chất lượng Thực phẩm (Food QA/QC)',
        'Kỹ sư Vận hành Dây chuyền Chế biến, Sấy thăng hoa, Tiết trùng UHT & Đóng gói',
        'Chuyên gia Đánh giá Cảm quan (Sensory Scientist) & Cải tiến hương vị/dinh dưỡng',
        'Chuyên viên Đánh giá & Tư vấn Tiêu chuẩn An toàn Thực phẩm quốc tế (HACCP, ISO 22000, FSSC)'
      ],
      employers: [
        'Tập đoàn Thực phẩm – Đồ uống hàng đầu (Vinamilk, Masan Consumer, TH True Milk, Nestlé, Acecook, Ajinomoto)',
        'Doanh nghiệp Chế biến Nông sản & Thủy sản xuất khẩu lớn (Vĩnh Hoàn, Minh Phú, Lộc Trời, NutiFood)',
        'Chuỗi Hệ thống Kiểm nghiệm & Chứng nhận Quốc tế (SGS, Intertek, Bureau Veritas, Eurofins)',
        'Công ty Hương liệu – Phụ gia thực phẩm toàn cầu (Givaudan, Symrise, Kerry)',
        'Viện Công nghiệp Thực phẩm, Trung tâm Kỹ thuật Tiêu chuẩn Đo lường Chất lượng (QUATEST)'
      ],
      keySkills: [
        'Hóa sinh thực phẩm, Vi sinh vật thực phẩm & Công nghệ bảo quản sau thu hoạch',
        'Quản trị Hệ thống An toàn Thực phẩm (HACCP, ISO 22000, FSSC 22000, BRC, Halal)',
        'Thiết kế thí nghiệm phát triển sản phẩm (R&D) & Đánh giá cảm quan thống kê',
        'Kỹ thuật phân tích thành phần dinh dưỡng, hạn sử dụng (Shelf-life) và bao bì thông minh'
      ],
      prospectSummary: `Kỹ sư ${majorName} tốt nghiệp tại ${schoolLabel} làm chủ chuỗi giá trị từ nghiên cứu công thức (Food R&D), công nghệ chế biến sâu đến kiểm soát chất lượng xuất khẩu đạt chuẩn châu Âu/Mỹ. Ngành thực phẩm – đồ uống Việt Nam luôn duy trì sức cầu nhân lực kỹ sư QA/QC và R&D rất lớn bất kể chu kỳ kinh tế.`
    };
  }

  // 16. NHÓM NÔNG NGHIỆP, THỦY SẢN & THÚ Y
  if (
    norm.includes('nong nghiep') || 
    norm.includes('thuy san') || 
    norm.includes('thu y') || 
    norm.includes('lam nghiep') || 
    norm.includes('thuc pham') || 
    norm.includes('cay trong') ||
    norm.includes('gen so') ||
    norm.includes('sinh thai')
  ) {
    return {
      sectorTitle: 'Nông nghiệp Công nghệ cao, Thú y & Công nghệ Thực phẩm',
      salaryRange: {
        fresher: '11 – 17 triệu/tháng',
        midLevel: '20 – 38 triệu/tháng',
        senior: '42 – 80+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Bác sĩ Thú y điều trị / Quản lý dịch bệnh tại các trang trại quy mô lớn',
        'Kỹ sư Nông nghiệp thông minh vận hành nhà màng IoT & Canh tác chính xác',
        'Kỹ sư Nghiên cứu và phát triển sản phẩm thực phẩm mới (Food R&D)',
        'Chuyên viên Đảm bảo & Kiểm soát chất lượng thực phẩm (QA/QC Food)',
        'Chuyên viên Kỹ thuật nuôi trồng thủy sản tuần hoàn (RAS) & Chế biến xuất khẩu'
      ],
      employers: [
        'Tập đoàn nông nghiệp & thực phẩm hàng đầu (CP Group, De Heus, Masan, Vinamilk, TH True Milk)',
        'Tập đoàn xuất khẩu thủy hải sản lớn (Minh Phú, Vĩnh Hoàn, Hùng Vương)',
        'Chuỗi bệnh viện thú cưng cao cấp và phòng khám thú y tư nhân',
        'Viện Nghiên cứu Nông nghiệp, Viện Nghiên cứu Nuôi trồng Thủy sản',
        'Tổ chức chứng nhận tiêu chuẩn nông sản quốc tế (GlobalGAP, HACCP, ISO 22000)'
      ],
      keySkills: [
        'Chẩn đoán bệnh lý động thực vật & Quy trình an toàn sinh học',
        'Hệ thống quản lý an toàn thực phẩm (HACCP, ISO 22000, FSSC)',
        'Ứng dụng cảm biến IoT & Tự động hóa trong nông trại',
        'Phân tích thành phần dinh dưỡng và phát triển công thức thực phẩm'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học đáp ứng chuyển đổi từ nông nghiệp truyền thống sang nông nghiệp tuần hoàn và công nghệ chế biến sâu. Nhu cầu đảm bảo an ninh lương thực và xuất khẩu nông sản tỷ USD giúp ngành có đầu ra việc làm rất ổn định.`
    };
  }

  // 16B. NHÓM TOÁN HỌC, TOÁN ỨNG DỤNG & TOÁN TIN (Quantitative & Modeling)
  if (
    (norm.includes('toan hoc') || norm.includes('toan ung dung') || norm.includes('toan tin')) &&
    !norm.includes('su pham')
  ) {
    return {
      sectorTitle: 'Toán học, Toán ứng dụng, Định lượng & Mô hình hóa Dữ liệu',
      salaryRange: {
        fresher: '14 – 24 triệu/tháng',
        midLevel: '28 – 55 triệu/tháng',
        senior: '55 – 120+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Chuyên viên phân tích dữ liệu định lượng (Quantitative Analyst)',
        'Kỹ sư mô hình toán & Tối ưu hóa hệ thống (Mathematical Modeling Engineer)',
        'Chuyên viên định phí bảo hiểm (Actuary)',
        'Nhà nghiên cứu toán ứng dụng, Khoa học dữ liệu & Học máy'
      ],
      employers: [
        'Ngân hàng thương mại, Quỹ đầu tư tài chính & Công ty bảo hiểm (Prudential, Manulife, AIA, Bảo Việt)',
        'Tập đoàn công nghệ, Trung tâm R&D AI & Phân tích dữ liệu lớn (Viettel, FPT, VNG, MoMo)',
        'Công ty tư vấn chiến lược, Logistics tối ưu hóa & Thương mại điện tử',
        'Viện Toán học (VAST), Trường Đại học & Tổ chức nghiên cứu quốc tế'
      ],
      keySkills: [
        'Giải tích, Đại số tuyến tính, Xác suất thống kê & Quá trình ngẫu nhiên',
        'Tối ưu hóa lồi, Mô hình toán tài chính & Định phí bảo hiểm',
        'Lập trình phân tích định lượng (Python, R, MATLAB, C++, SQL)',
        'Nền tảng thuật toán học máy và suy diễn thống kê nâng cao'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} sở hữu nền tảng tư duy logic và định lượng xuất sắc. Đây là ngành lõi cung cấp nhân lực cho phân tích dữ liệu định lượng (Quant), định phí bảo hiểm (Actuary), tối ưu hóa AI và nghiên cứu sau đại học.`
    };
  }

  // 17A. SINH HỌC & CÔNG NGHỆ SINH HỌC (Tách hoàn toàn khỏi R&D Materials Scientist)
  if (norm.includes('sinh hoc') && !norm.includes('su pham')) {
    return {
      sectorTitle: 'Sinh học Thực nghiệm, Công nghệ Sinh học Y – Nông & Sinh học Phân tử',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng (học bổng Thạc sĩ/Tiến sĩ nước ngoài: $1.200 – $2.400/tháng)',
        midLevel: '20 – 42 triệu/tháng (Lab Specialist / Clinical Research)',
        senior: '45 – 95+ triệu/tháng (Principal Investigator / Lab Director)'
      },
      directlyRelatedJobs: [
        'Chuyên viên Phòng thí nghiệm Sinh học phân tử, Xét nghiệm Di truyền (PCR, Giải trình tự Gen NGS)',
        'Chuyên viên Nghiên cứu Công nghệ Sinh học Y dược, Vaccine, Tế bào gốc & Sinh phẩm',
        'Chuyên viên Công nghệ Vi sinh, Lên men công nghiệp & Chế phẩm sinh học nông nghiệp',
        'Chuyên viên Theo dõi Thử nghiệm Lâm sàng (CRA – Clinical Research Associate)',
        'Chuyên viên Tin sinh học (Bioinformatics), Bảo tồn đa dạng sinh học & Đánh giá sinh thái'
      ],
      employers: [
        'Hệ thống Viện Công nghệ Sinh học (VAST), Viện Pasteur TP.HCM / Nha Trang, Viện Vệ sinh Dịch tễ TW',
        'Trung tâm Xét nghiệm Di truyền & Y học chính xác (Gene Solutions, Gentis, Medlatec, Diag)',
        'Doanh nghiệp Công nghệ Sinh học – Vaccine & Thủy sản sạch (Nanogen, Vabiotech, Navetco, Việt Úc)',
        'Bệnh viện Đa khoa Quốc tế có Trung tâm Hỗ trợ sinh sản IVF & Tế bào gốc (Vinmec, Tâm Anh, Từ Dũ)',
        'Tổ chức Nghiên cứu Lâm sàng Đa quốc gia (IQVIA, Parexel) & Đại học Nghiên cứu Quốc tế'
      ],
      keySkills: [
        'Kỹ thuật Sinh học phân tử (DNA/RNA Extraction, Real-time PCR, ELISA, Western Blot)',
        'Kỹ thuật nuôi cấy mô tế bào, Vi sinh vô trùng & Vận hành quy trình an toàn sinh học (BSL)',
        'Phân tích dữ liệu sinh học bằng R / Python và Thiết kế thí nghiệm thống kê',
        'Đọc viết bài báo khoa học tiếng Anh chuẩn Scopus/ISI để săn học bổng hoặc làm R&D'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} nắm vững nền tảng di truyền phân tử, vi sinh và công nghệ tế bào. Sự phát triển mạnh của y học chính xác (xét nghiệm gen, vaccine mRNA, tế bào gốc) và nông nghiệp công nghệ sinh học mở ra cơ hội việc làm tại phòng lab doanh nghiệp lẫn học bổng Thạc sĩ/Tiến sĩ quốc tế.`
    };
  }

  // 17. NHÓM KHOA HỌC TỰ NHIÊN, VẬT LIỆU, MÔI TRƯỜNG & HÀN LÂM
  if (
    norm.includes('vat ly') || 
    norm.includes('hoa hoc') || 
    norm.includes('sinh hoc') || 
    norm.includes('dia chat') || 
    norm.includes('khi tuong') || 
    norm.includes('thien van') || 
    norm.includes('khoa hoc vat lieu') || 
    norm.includes('hai duong hoc') ||
    norm.includes('hoa tin hoc') ||
    norm.includes('moi truong') ||
    norm.includes('khoang san') ||
    norm.includes('tho nhuong') ||
    norm.includes('vat lieu') ||
    norm.includes('dia ly')
  ) {
    return {
      sectorTitle: 'Khoa học Cơ bản, Nghiên cứu Phát triển (R&D) & Công nghệ Môi trường',
      salaryRange: {
        fresher: '11 – 18 triệu/tháng (học bổng Thạc sĩ/Tiến sĩ: $1.200 – $2.500 USD/tháng)',
        midLevel: '22 – 45 triệu/tháng',
        senior: '50 – 100+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Nghiên cứu viên khoa học tại các Viện Hàn lâm & Phòng thí nghiệm trọng điểm',
        'Chuyên viên Nghiên cứu và Phát triển vật liệu mới (R&D Materials Scientist)',
        'Kỹ sư Quan trắc & Đánh giá tác động môi trường (EIA Consultant)',
        'Chuyên gia Phân tích định lượng dữ liệu khoa học (Quantitative Analyst)',
        'Giảng viên đại học & Nghiên cứu sinh sau đại học tại các nước tiên tiến'
      ],
      employers: [
        'Viện Hàn lâm Khoa học và Công nghệ Việt Nam (VAST), Viện Năng lượng Nguyên tử',
        'Tập đoàn công nghiệp sản xuất linh kiện, hóa chất, vật liệu bán dẫn',
        'Tổng cục Khí tượng Thủy văn, Viện Khoa học Địa chất và Khoáng sản',
        'Công ty tư vấn giải pháp môi trường & Chuyển dịch năng lượng xanh',
        'Các trường Đại học nghiên cứu hàng đầu trong và ngoài nước'
      ],
      keySkills: [
        'Phương pháp luận nghiên cứu khoa học thực nghiệm',
        'Kỹ thuật vận hành thiết bị phân tích hiện đại (SEM, XRD, HPLC, GC-MS)',
        'Mô hình hóa dữ liệu toán học và mô phỏng số',
        'Viết báo cáo khoa học và bài báo quốc tế (ISI/Scopus)'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} được trang bị nền tảng khoa học cốt lõi vững chắc. Đây là nguồn nhân lực vàng cho các trung tâm R&D vật liệu mới, chuyển dịch năng lượng xanh và sở hữu cơ hội giành học bổng sau đại học toàn cầu.`
    };
  }

  // 18. NHÓM CHÍNH TRỊ, HÀNH CHÍNH CÔNG, XÃ HỘI HỌC, TÂM LÝ & NHÂN VĂN
  if (
    norm.includes('chinh tri') || 
    norm.includes('chinh sach') || 
    norm.includes('quan ly nha nuoc') || 
    norm.includes('hanh chinh') || 
    norm.includes('dang') || 
    norm.includes('triet hoc') || 
    norm.includes('xa hoi') || 
    norm.includes('cong tac xa hoi') || 
    norm.includes('tam ly') || 
    norm.includes('lich su') || 
    norm.includes('viet nam hoc') || 
    norm.includes('quan he quoc te') || 
    norm.includes('khao co') || 
    norm.includes('di san')
  ) {
    return {
      sectorTitle: 'Quản lý Công, Khoa học Xã hội, Tư vấn Tâm lý & Phát triển Cộng đồng',
      salaryRange: {
        fresher: '9 – 16 triệu/tháng (khối tư vấn/doanh nghiệp: 12 – 18 triệu)',
        midLevel: '18 – 35 triệu/tháng',
        senior: '40 – 80+ triệu/tháng'
      },
      directlyRelatedJobs: [
        'Chuyên viên Hoạch định và đánh giá chính sách công tại cơ quan nhà nước',
        'Chuyên gia Tư vấn tâm lý học đường, tâm lý lâm sàng & Tham vấn trị liệu',
        'Chuyên viên Quản trị nguồn nhân lực (HRBP) & Đào tạo nội bộ doanh nghiệp',
        'Điều phối viên dự án phát triển cộng đồng tại các tổ chức phi chính phủ (NGOs)',
        'Chuyên viên Bảo tồn di sản văn hóa, nghiên cứu lịch sử & Giám tuyển bảo tàng'
      ],
      employers: [
        'Hệ thống cơ quan hành chính nhà nước: UBND, Sở Nội vụ, Sở Lao động - TB&XH',
        'Các tổ chức quốc tế và tổ chức phi chính phủ (UNICEF, UNDP, World Vision, Oxfam)',
        'Hệ thống bệnh viện tâm thần, phòng khám tâm lý và trung tâm can thiệp sớm',
        'Bộ phận Nhân sự (HR) của các tập đoàn kinh tế và doanh nghiệp tư nhân',
        'Viện Nghiên cứu Phát triển Xã hội, Viện Lịch sử, Viện Khảo cổ học'
      ],
      keySkills: [
        'Kỹ năng lắng nghe thấu cảm & Kỹ thuật tham vấn tâm lý',
        'Phương pháp nghiên cứu định tính và định lượng xã hội',
        'Soạn thảo văn bản hành chính & Phân tích chính sách',
        'Quản trị dự án cộng đồng & Kỹ năng làm việc đa văn hóa'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học sở hữu sự am hiểu sâu sắc về con người và cấu trúc xã hội. Nhu cầu chăm sóc sức khỏe tinh thần, quản trị nhân sự hiện đại và điều phối chính sách công đang mở ra nhiều hướng đi ý nghĩa và giá trị.`
    };
  }

  // 19. DEFAULT TỐI ƯU CÓ TÍNH NĂNG ĐỊNH DANH THEO NGÀNH VÀ TRƯỜNG
  return {
    sectorTitle: `Chuyên ngành Đào tạo: ${majorName}`,
    salaryRange: {
      fresher: '10 – 17 triệu/tháng',
      midLevel: '20 – 38 triệu/tháng',
      senior: '40 – 80+ triệu/tháng'
    },
    directlyRelatedJobs: [
      `Chuyên viên chuyên môn kỹ thuật theo chuẩn đào tạo ngành ${majorName}`,
      'Nghiên cứu viên phát triển giải pháp & Dự án thực tế',
      'Chuyên viên quản lý vận hành chuyên trách tại tổ chức & Doanh nghiệp'
    ],
    employers: [
      'Các cơ quan ban ngành chuyên trách, viện nghiên cứu phù hợp chuyên môn',
      'Doanh nghiệp trong nước và tập đoàn quốc tế hoạt động trong ngành nghề liên quan',
      'Hệ thống các trường đại học, viện nghiên cứu & Trung tâm đào tạo chuyên sâu'
    ],
    keySkills: [
      `Kiến thức chuyên môn cốt lõi ngành ${majorName}`,
      'Kỹ năng giải quyết vấn đề và tư duy phản biện',
      'Năng lực ngoại ngữ và ứng dụng công nghệ số trong công việc'
    ],
    prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} được trang bị chương trình chuẩn mực theo quy định của Bộ Giáo dục & Đào tạo. Nền tảng chuyên môn vững vàng cho phép thích ứng linh hoạt với thị trường lao động và thăng tiến bền vững.`
  };
}
