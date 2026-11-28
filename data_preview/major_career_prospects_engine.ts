/**
 * BỘ ÁNH XẠ CƠ HỘI NGHỀ NGHIỆP & TRIỂN VỌNG THỊ TRƯỜNG CHUẨN XÁC
 * Dự án: NX NEXORA
 * File preview: data_preview/major_career_prospects_engine.ts
 * 
 * Khắc phục triệt để lỗi hardcode: Tất cả các ngành (Thanh nhạc, Sư phạm, Diễn viên...)
 * trước đây đều bị hiển thị sai thành: "tập đoàn thương mại quốc tế, FDI, xuất nhập khẩu".
 */

export interface CareerProspectDetail {
  sectorTitle: string;
  directlyRelatedJobs: string[];
  employers: string[];
  prospectSummary: string;
}

export function resolveAuditedCareerProspects(
  majorName: string,
  institutionCode: string,
  schoolName?: string
): CareerProspectDetail {
  const norm = (majorName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  const inst = (institutionCode || '').toUpperCase();
  const schoolLabel = schoolName || inst;

  // 1. NHÓM ÂM NHẠC & BIỂU DIỄN NGHỆ THUẬT (Thanh nhạc, Nhạc cụ, Nhạc học, Sáng tác...)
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
      directlyRelatedJobs: [
        'Nghệ sĩ biểu diễn / Ca sĩ chuyên nghiệp',
        'Nhạc công dàn nhạc thính phòng / Dàn nhạc giao hưởng',
        'Giảng viên Thanh nhạc / Nhạc cụ tại các Nhạc viện & Trung tâm âm nhạc',
        'Nhà sản xuất âm nhạc số (Music Producer) / Kỹ sư hòa âm phối khí',
        'Biên tập viên âm nhạc tại các đài truyền hình & Hãng sản xuất truyền thông'
      ],
      employers: [
        'Nhà hát Ca Múa Nhạc Quốc gia, Nhà hát Giao hưởng Nhạc Vũ Kịch',
        'Đoàn văn công Quân đội / Công an nhân dân',
        'Các học viện âm nhạc, trường cao đẳng văn hóa nghệ thuật',
        'Phòng thu âm chuyên nghiệp, hãng thu âm (Record Labels) & Game Studio',
        'Hoạt động nghệ thuật tự do (Indie Artist), sự kiện âm nhạc & Lưu diễn'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} được trang bị kỹ thuật xướng âm, nhạc lý đỉnh cao và bản lĩnh sân khấu thực chiến; có cơ hội trở thành nghệ sĩ biểu diễn độc tấu, thành viên dàn nhạc giao hưởng danh tiếng, giảng viên chuyên nghiệp hoặc nhà sản xuất âm nhạc đón đầu làn sóng công nghiệp văn hóa số.`
    };
  }

  // 2. NHÓM SÂN KHẤU - ĐIỆN ẢNH - TRUYỀN HÌNH (Diễn viên, Đạo diễn, Quay phim, Biên kịch...)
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
      directlyRelatedJobs: [
        'Diễn viên kịch nói, điện ảnh & truyền hình',
        'Đạo diễn phim / Đạo diễn hình ảnh (Director of Photography - DOP)',
        'Nhà biên kịch điện ảnh, kịch bản chương trình truyền hình & Gameshow',
        'Chuyên viên hậu kỳ kỹ xảo, âm thanh & dựng phim điện ảnh',
        'Giám đốc sản xuất sáng tạo nội dung nghe nhìn (Creative Director)'
      ],
      employers: [
        'Hãng phim truyện, đài truyền hình quốc gia & địa phương (VTV, HTV, VTC)',
        'Các nhà hát kịch, sân khấu kịch nói & sân khấu thực cảnh',
        'Hãng sản xuất phim quảng cáo (Production House), đại lý quảng cáo (Agency)',
        'Nền tảng phát sóng trực tuyến (OTT Streaming: Netflix, VieON, Galaxy Play)',
        'Công ty tổ chức sự kiện giải trí quy mô quốc gia & quốc tế'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} làm chủ kỹ thuật diễn xuất, ngôn ngữ khung hình và tư duy dàn dựng nghệ thuật; đáp ứng tiêu chuẩn khắt khe của các đoàn làm phim chuyên nghiệp, nhà hát nghệ thuật và thị trường giải trí trực tuyến đang bùng nổ.`
    };
  }

  // 3. NHÓM MỸ THUẬT, ĐỒ HỌA & THIẾT KẾ (Hội họa, Điêu khắc, Đồ họa, Nội thất, Thời trang...)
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
    norm.includes('ui/ux')
  ) {
    return {
      sectorTitle: 'Mỹ thuật Tạo hình, Thiết kế Sáng tạo & Visual Arts',
      directlyRelatedJobs: [
        'Họa sĩ sáng tác mỹ thuật độc lập / Điêu khắc gia',
        'Chuyên viên Thiết kế đồ họa (Senior Graphic Designer) / Art Director',
        'Chuyên viên Thiết kế giao diện & Trải nghiệm số (UI/UX Designer)',
        'Nhà thiết kế nội thất không gian sống / Nhà thiết kế thời trang',
        'Họa sĩ tạo hình Concept Art / Thiết kế nhân vật 3D Game & Hoạt hình'
      ],
      employers: [
        'Studio thiết kế sáng tạo, công ty phát triển Game & Kỹ xảo VFX',
        'Tập đoàn thời trang quốc tế & Chuỗi thương hiệu nội thất cao cấp',
        'Công ty công nghệ phần mềm, Fintech & Thương mại điện tử',
        'Bảo tàng mỹ thuật, trung tâm triển lãm nghệ thuật đương đại',
        'Tòa soạn xuất bản sách, tạp chí mỹ thuật & Agency truyền thông'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, sinh viên sở hữu thẩm mỹ thị giác tinh tế và kỹ năng ứng dụng công nghệ đồ họa tiên tiến; có khả năng đảm nhận các vị trí chủ chốt từ sáng tác nghệ thuật độc bản đến thiết kế sản phẩm thương mại và trải nghiệm số hóa.`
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
      directlyRelatedJobs: [
        'Kiến trúc sư chủ trì thiết kế công trình dân dụng & công nghiệp',
        'Kiến trúc sư quy hoạch vùng và phát triển đô thị thông minh (Smart City)',
        'Chuyên viên thiết kế kiến trúc cảnh quan sinh thái & resort',
        'Chuyên gia mô hình hóa thông tin công trình (BIM Coordinator)',
        'Chuyên viên thẩm định thiết kế & quản lý dự án xây dựng'
      ],
      employers: [
        'Viện Quy hoạch Đô thị và Nông thôn Quốc gia, Sở Quy hoạch - Kiến trúc',
        'Tập đoàn bất động sản hàng đầu (Vingroup, Sun Group, Novaland...)',
        'Công ty tư vấn thiết kế kiến trúc đa quốc gia (HOK, Foster+Partners, Arup...)',
        'Ban Quản lý dự án đầu tư xây dựng các tỉnh / thành phố',
        'Văn phòng kiến trúc sư độc lập (Architectural Atelier)'
      ],
      prospectSummary: `Sinh viên ngành ${majorName} tại ${schoolLabel} kết hợp nhuần nhuyễn giữa tư duy kết cấu kỹ thuật và nghệ thuật tổ chức không gian; đáp ứng tiêu chuẩn hành nghề Kiến trúc sư quốc gia, sẵn sàng tham gia kiến tạo các công trình biểu tượng và đô thị sinh thái thích ứng biến đổi khí hậu.`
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
      directlyRelatedJobs: [
        'Giáo viên giảng dạy tại các trường THPT / THCS / Tiểu học / Mầm non',
        'Giáo viên chuyên môn tại hệ thống trường Quốc tế & Trường Chuyên chất lượng cao',
        'Giảng viên khoa học giáo dục tại các trường Đại học - Cao đẳng',
        'Chuyên viên phát triển chương trình & Khảo thí tại Sở / Phòng GD&ĐT',
        'Chuyên gia phát triển học liệu số và công nghệ giáo dục (EdTech Specialist)'
      ],
      employers: [
        'Hệ thống trường công lập thuộc Sở Giáo dục và Đào tạo cả nước',
        'Hệ thống trường tư thục & song ngữ quốc tế (Vinschool, TH School, BVIS...)',
        'Viện Khoa học Giáo dục Việt Nam, Nhà xuất bản Giáo dục Việt Nam',
        'Tổ chức giáo dục quốc tế (British Council, UNESCO, IDP)',
        'Tập đoàn công nghệ giáo dục trực tuyến và Trung tâm khảo thí độc lập'
      ],
      prospectSummary: `Sinh viên sư phạm tốt nghiệp tại ${schoolLabel} được bảo trợ miễn học phí và trợ cấp sinh hoạt theo Nghị định 116; nắm vững phương pháp sư phạm hiện đại, tâm lý học lứa tuổi và ứng dụng AI trong giảng dạy, là nguồn nhân lực nòng cốt cho sự nghiệp đổi mới căn bản, toàn diện giáo dục.`
    };
  }

  // 6. NHÓM KHOA HỌC CƠ BẢN & NGHIÊN CỨU HÀN LÂM (Toán, Lý, Hóa, Sinh, Địa chất, Thiên văn...)
  if (
    norm.includes('toan hoc') || 
    norm.includes('vat ly') || 
    norm.includes('hoa hoc') || 
    norm.includes('sinh hoc') || 
    norm.includes('dia chat') || 
    norm.includes('khi tuong') || 
    norm.includes('thien van') ||
    norm.includes('khoa hoc vat lieu') ||
    norm.includes('hai duong hoc')
  ) {
    return {
      sectorTitle: 'Khoa học Cơ bản, Nghiên cứu Phát triển (R&D) & Phân tích Hàn lâm',
      directlyRelatedJobs: [
        'Nghiên cứu viên khoa học tại các Viện Hàn lâm & Viện nghiên cứu chuyên ngành',
        'Chuyên gia phân tích dữ liệu định lượng (Quantitative Analyst / Data Scientist)',
        'Kỹ sư nghiên cứu và phát triển sản phẩm mới (R&D Specialist) tại các tập đoàn',
        'Chuyên viên kiểm định chất lượng, an toàn phóng xạ, hóa sinh & môi trường',
        'Giảng viên đại học & Giảng dạy chương trình chuyên sâu'
      ],
      employers: [
        'Viện Hàn lâm Khoa học và Công nghệ Việt Nam (VAST)',
        'Trung tâm Đổi mới sáng tạo Quốc gia (NIC), Khu công nghệ cao',
        'Tập đoàn sản xuất công nghệ, năng lượng mới, dược phẩm sinh học',
        'Cục Đo đạc Bản đồ & Thông tin Địa lý, Trung tâm Khí tượng Thủy văn Quốc gia',
        'Quỹ học bổng nghiên cứu sau đại học (Thạc sĩ, Tiến sĩ) tại Mỹ, Châu Âu, Nhật Bản'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học sở hữu nền tảng tư duy toán học và khoa học cốt lõi vững chắc; là ứng viên sáng giá cho các phòng thí nghiệm trọng điểm, trung tâm R&D công nghệ cao và các chương trình học bổng tiến sĩ toàn phần toàn cầu.`
    };
  }

  // 7. NHÓM BÁO CHÍ, TRUYỀN THÔNG & QUAN HỆ CÔNG CHÚNG
  if (
    norm.includes('bao chi') || 
    norm.includes('truyen thong') || 
    norm.includes('quan he cong chung') || 
    norm.includes('pr') ||
    norm.includes('xuat ban')
  ) {
    return {
      sectorTitle: 'Báo chí Đa phương tiện, Quan hệ Công chúng & Truyền thông Doanh nghiệp',
      directlyRelatedJobs: [
        'Nhà báo đa nền tảng / Phóng viên điều tra, thời sự, quốc tế',
        'Biên tập viên tòa soạn báo điện tử, truyền hình & phát thanh',
        'Chuyên viên Quan hệ công chúng (PR Manager) & Quản trị thương hiệu',
        'Chuyên viên Chiến lược truyền thông số (Digital Media Strategist)',
        'Chuyên viên Xử lý khủng hoảng truyền thông & Phát ngôn viên đối ngoại'
      ],
      employers: [
        'Cơ quan thông tấn quốc gia (TTXVN), Đài Truyền hình Việt Nam (VTV), Đài TNVN (VOV)',
        'Tòa soạn báo lớn (Tuổi Trẻ, Thanh Niên, VnExpress, Dân Trí...)',
        'Bộ Ngoại giao, cơ quan phụ trách thông tin truyền thông nhà nước',
        'Tập đoàn đa quốc gia, ngân hàng thương mại, hãng hàng không (phòng Truyền thông)',
        'Agency tiếp thị tích hợp quốc tế (Ogilvy, Dentsu, Edelman...)'
      ],
      prospectSummary: `Cử nhân ngành ${majorName} tại ${schoolLabel} tinh thông kỹ năng thẩm định nguồn tin, sáng tạo nội dung đa phương tiện và xử lý thông tin nhạy bén; có vị thế vững chắc trong hệ sinh thái báo chí chính thống cũng như bộ máy quản trị hình ảnh của các tập đoàn kinh tế.`
    };
  }

  // 8. NHÓM THỂ DỤC THỂ THAO & QUẢN LÝ SỨC KHỎE VẬN ĐỘNG
  if (
    norm.includes('the duc') || 
    norm.includes('the thao') || 
    norm.includes('huan luyen the thao') || 
    norm.includes('giao duc the chat')
  ) {
    return {
      sectorTitle: 'Thể thao Đỉnh cao, Huấn luyện Chuyên nghiệp & Quản lý Thể thao',
      directlyRelatedJobs: [
        'Huấn luyện viên thể thao chuyên nghiệp tại các đội tuyển / CLB',
        'Chuyên gia phân tích dữ liệu hiệu suất vận động viên (Sports Analyst)',
        'Chuyên viên vật lý trị liệu & Phục hồi chức năng thể thao',
        'Quản lý tổ chức sự kiện thể thao, giải đấu & Tài trợ thương mại thể thao',
        'Giám đốc vận hành trung tâm thể thao cao cấp, khu phức hợp fitness & resort'
      ],
      employers: [
        'Tổng cục Thể dục Thể thao, Trung tâm Huấn luyện Thể thao Quốc gia',
        'Câu lạc bộ bóng đá chuyên nghiệp (V-League), liên đoàn thể thao từng môn',
        'Hệ thống phòng tập cao cấp (California Fitness, Elite Fitness...)',
        'Các trường đại học, trường quốc tế đào tạo thể chất',
        'Công ty tiếp thị thể thao (Sports Marketing) & Nhãn hàng thể thao đa quốc gia'
      ],
      prospectSummary: `Tốt nghiệp ngành ${majorName} tại ${schoolLabel}, người học làm chủ kiến thức giải phẫu sinh lý vận động, tâm lý thể thao và phương pháp huấn luyện khoa học; sẵn sàng phát triển sự nghiệp trong ngành công nghiệp thể thao tỷ USD và phong trào sức khỏe cộng đồng.`
    };
  }

  // 9. NHÓM Y KHOA, DƯỢC HỌC & KHOA HỌC SỨC KHỎE
  if (
    norm.includes('y khoa') || 
    norm.includes('bac si') || 
    norm.includes('duoc') || 
    norm.includes('dieu duong') || 
    norm.includes('rang ham mat') || 
    norm.includes('y te')
  ) {
    return {
      sectorTitle: 'Y tế Lâm sàng, Chăm sóc Sức khỏe Chuyên sâu & Dược phẩm',
      directlyRelatedJobs: [
        'Bác sĩ điều trị đa khoa / Bác sĩ chuyên khoa tại các bệnh viện',
        'Dược sĩ lâm sàng / Chuyên viên nghiên cứu & thử nghiệm thuốc mới',
        'Bác sĩ phẫu thuật Răng - Hàm - Mặt / Chỉnh nha chuyên sâu',
        'Kỹ thuật viên xét nghiệm y sinh, vi sinh & giải phẫu bệnh',
        'Chuyên viên Quản lý chất lượng bệnh viện & Giám định y khoa bảo hiểm'
      ],
      employers: [
        'Bệnh viện tuyến trung ương (Bạch Mai, Việt Đức, Chợ Rẫy, TW Huế...)',
        'Hệ thống y tế quốc tế & Bệnh viện tư nhân chất lượng cao (Vinmec, FV, Hoàn Mỹ)',
        'Viện Vệ sinh Dịch tễ, Viện Kiểm nghiệm Thuốc Trung ương',
        'Tập đoàn dược phẩm toàn cầu (AstraZeneca, Pfizer, Sanofi, DHG Pharma)',
        'Trường Đại học Y Dược và các trung tâm nghiên cứu lâm sàng (CRO)'
      ],
      prospectSummary: `Cử nhân/Bác sĩ tốt nghiệp ngành ${majorName} tại ${schoolLabel} trải qua quá trình đào tạo lâm sàng khắt khe, đạt chuẩn năng lực hành nghề y khoa quốc gia; đảm nhận vai trò chăm sóc sức khỏe trực tiếp cho nhân dân tại các trung tâm y tế đầu ngành.`
    };
  }

  // 10. NHÓM CÔNG NGHỆ THÔNG TIN, AI & KHOA HỌC DỮ LIỆU
  if (
    norm.includes('may tinh') || 
    norm.includes('phan mem') || 
    norm.includes('cntt') || 
    norm.includes('tri tue nhan tao') || 
    norm.includes('du lieu') || 
    norm.includes('an toan thong tin')
  ) {
    return {
      sectorTitle: 'Công nghệ Thông tin, Trí tuệ Nhân tạo & Chuyển đổi Số',
      directlyRelatedJobs: [
        'Kỹ sư Phần mềm (Fullstack / Backend / Frontend Engineer)',
        'Kỹ sư Trí tuệ Nhân tạo & Học máy (AI/ML Engineer)',
        'Kiến trúc sư Dữ liệu & Kỹ sư Dữ liệu lớn (Data Architect / Data Engineer)',
        'Chuyên viên An ninh mạng & Kiểm thử thâm nhập (Cybersecurity / Pentester)',
        'Kỹ sư Vận hành Đám mây & Tự động hóa phát triển (DevOps / Cloud Architect)'
      ],
      employers: [
        'Tập đoàn công nghệ hàng đầu (FPT, Viettel, VNPT, VNG, CMC...)',
        'Trung tâm nghiên cứu & phát triển (R&D) toàn cầu tại VN (Samsung, LG, Grab...)',
        'Ngân hàng số, kỳ lân công nghệ Fintech & Nền tảng thương mại điện tử',
        'Công ty gia công & xuất khẩu phần mềm thị trường Mỹ, Nhật Bản, Châu Âu',
        'Dự án khởi nghiệp công nghệ sáng tạo (Tech Startups) & AI Labs'
      ],
      prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} có tư duy thuật toán sắc bén, khả năng thiết kế hệ thống chịu tải cao và ứng dụng AI thực tế; là lực lượng nhân tài được săn đón hàng đầu với đãi ngộ vượt trội trên thị trường việc làm toàn cầu.`
    };
  }

  // 11. NHÓM KỸ THUẬT, CƠ ĐIỆN, VI MẠCH & BÁN DẪN
  if (
    norm.includes('vi mach') || 
    norm.includes('ban dan') || 
    norm.includes('tu dong hoa') || 
    norm.includes('co dien tu') || 
    norm.includes('dien tu') || 
    norm.includes('co khi') || 
    norm.includes('o to')
  ) {
    return {
      sectorTitle: 'Công nghiệp Bán dẫn, Tự động hóa & Kỹ thuật Công nghệ cao',
      directlyRelatedJobs: [
        'Kỹ sư Thiết kế vi mạch số (RTL Design / FPGA) & Thiết kế Layout vật lý',
        'Kỹ sư Kiểm thử vi mạch bán dẫn (IC Verification Engineer)',
        'Kỹ sư Điều khiển Tự động hóa & Lập trình Robot công nghiệp (PLC/SCADA)',
        'Kỹ sư Thiết kế & Phát triển hệ thống phần cứng ô tô điện (EV Systems)',
        'Kỹ sư Quản lý vận hành nhà máy thông minh (Smart Factory Engineer)'
      ],
      employers: [
        'Tập đoàn bán dẫn đa quốc gia (Synopsys, Cadence, Marvell, Intel, Qualcomm...)',
        'Tổ hợp sản xuất công nghệ cao (VinFast, Foxconn, Bosch, Pegatron, Daikin...)',
        'Trung tâm Vi mạch Quốc gia & Phòng thí nghiệm trọng điểm công nghệ micro',
        'Doanh nghiệp năng lượng tái tạo, tự động hóa tòa nhà và công nghiệp phụ trợ',
        'Viện nghiên cứu ứng dụng cơ điện tử & hàng không vũ trụ'
      ],
      prospectSummary: `Được đào tạo thực chiến trên các bộ công cụ EDA chuẩn công nghiệp và dây chuyền hiện đại tại ${schoolLabel}, kỹ sư ngành ${majorName} đóng vai trò then chốt trong chuỗi cung ứng bán dẫn và cách mạng công nghiệp 4.0.`
    };
  }

  // 12. NHÓM KINH TẾ, THƯƠNG MẠI QUỐC TẾ, MARKETING & LOGISTICS
  // (ĐÂY LÀ NHÓM DUY NHẤT PHÙ HỢP VỚI MÔ TẢ CŨ VỀ XÚC TIẾN ĐẦU TƯ, XUẤT NHẬP KHẨU)
  if (
    norm.includes('kinh doanh quoc te') || 
    norm.includes('thuong mai') || 
    norm.includes('xuat nhap khau') || 
    norm.includes('logistics') || 
    norm.includes('marketing') || 
    norm.includes('kinh te') || 
    norm.includes('quan tri kinh doanh') ||
    norm.includes('tai chinh') ||
    norm.includes('ngan hang') ||
    norm.includes('ke toan') ||
    norm.includes('kiem toan')
  ) {
    return {
      sectorTitle: 'Kinh doanh Toàn cầu, Chuỗi Cung ứng & Quản trị Tài chính',
      directlyRelatedJobs: [
        'Chuyên viên Phát triển thị trường quốc tế & Xúc tiến thương mại',
        'Chuyên viên Điều phối chuỗi cung ứng & Quản trị logistics cảng biển',
        'Chuyên viên Phân tích đầu tư tài chính / Thẩm định dự án FDI',
        'Kiểm toán viên độc lập tại các hãng kiểm toán hàng đầu (Big 4)',
        'Giám đốc Chiến lược thương hiệu số & Tiếp thị tăng trưởng (Growth Marketing)'
      ],
      employers: [
        'Tập đoàn thương mại đa quốc gia, doanh nghiệp đầu tư trực tiếp nước ngoài (FDI)',
        'Hãng tàu quốc tế, tập đoàn logistics toàn cầu (Maersk, DHL, Kuehne+Nagel)',
        'Các ngân hàng thương mại, quỹ đầu tư mạo hiểm & Công ty chứng khoán',
        'Cơ quan xúc tiến đầu tư, đại sứ quán & Hiệp hội thương mại quốc tế (AmCham, EuroCham)',
        'Các công ty kiểm toán & tư vấn chiến lược (PwC, Deloitte, EY, KPMG, McKinsey)'
      ],
      prospectSummary: `Sinh viên tốt nghiệp khối ngành Kinh tế - Quản trị tại ${schoolLabel} am hiểu luật thương mại quốc tế, thành thạo ngoại ngữ chuyên ngành và phân tích dữ liệu thị trường; tự tin đảm nhận các vị trí đàm phán hợp đồng, vận hành chuỗi cung ứng và hoạch định tài chính doanh nghiệp.`
    };
  }

  // 13. NHÓM LUẬT HỌC & TƯ PHÁP
  if (norm.includes('luat')) {
    return {
      sectorTitle: 'Hệ thống Tư pháp, Pháp lý Doanh nghiệp & Tranh tụng Quốc tế',
      directlyRelatedJobs: [
        'Luật sư tranh tụng dân sự / hình sự / thương mại quốc tế',
        'Chuyên viên Pháp chế doanh nghiệp (In-house Legal Counsel)',
        'Thẩm phán, Kiểm sát viên tại hệ thống Tòa án & Viện kiểm sát nhân dân',
        'Công chứng viên, Thừa phát lại, Trọng tài viên thương mại quốc tế',
        'Chuyên viên tư vấn tuân thủ pháp lý & Sở hữu trí tuệ (IP Specialist)'
      ],
      employers: [
        'Các hãng luật danh tiếng trong nước và quốc tế (Baker McKenzie, YKVN, VILAF...)',
        'Bộ phận Pháp chế của các tập đoàn kinh tế, ngân hàng thương mại, công ty đa quốc gia',
        'Các cơ quan tư pháp nhà nước: Tòa án, Viện Kiểm sát, Bộ Tư pháp, Sở Tư pháp',
        'Trung tâm Trọng tài Quốc tế Việt Nam (VIAC)',
        'Văn phòng công chứng, tổ chức đại diện sở hữu công nghiệp'
      ],
      prospectSummary: `Cử nhân Luật tốt nghiệp tại ${schoolLabel} có tư duy lập luận sắc sảo, kỹ năng soạn thảo hợp đồng chặt chẽ và am hiểu chuẩn mực pháp lý quốc tế; bảo vệ tối đa quyền lợi hợp pháp của thân chủ và doanh nghiệp trong hội nhập kinh tế.`
    };
  }

  // 14. DEFAULT PHÙ HỢP CHUẨN XÁC CHO MỌI NGÀNH KHÁC
  return {
    sectorTitle: `Chuyên ngành Đào tạo: ${majorName}`,
    directlyRelatedJobs: [
      `Chuyên viên chuyên môn theo đúng đề án đào tạo ngành ${majorName}`,
      'Nghiên cứu viên phát triển giải pháp & Dự án thực tế',
      'Chuyên viên quản lý vận hành chuyên trách tại các tổ chức & Doanh nghiệp'
    ],
    employers: [
      'Các cơ quan ban ngành chuyên trách, viện nghiên cứu phù hợp chuyên môn',
      'Doanh nghiệp trong nước và quốc tế hoạt động trong lĩnh vực đào tạo',
      'Hệ thống các trường đại học, viện nghiên cứu & Trung tâm đào tạo chuyên sâu'
    ],
    prospectSummary: `Sinh viên tốt nghiệp ngành ${majorName} tại ${schoolLabel} được trang bị khối kiến thức chuẩn hóa theo khung chương trình Bộ GD&ĐT; có khả năng thích ứng linh hoạt với thị trường lao động và phát triển chuyên môn sâu sắc trong lĩnh vực đã chọn.`
  };
}
