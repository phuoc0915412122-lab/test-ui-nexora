import { Institution } from './admissionsAuditedEngine';

/**
 * 02_Institution_Registry: TOÀN BỘ 300 TRƯỜNG ĐẠI HỌC VÀ HỌC VIỆN VIỆT NAM 2026/2027
 * Chuẩn hóa 300 mã trường theo danh bạ kiểm toán độc lập (Thông tư 06/2026/TT-BGDĐT & NQ 202/2025/QH15)
 */
const RAW_INSTITUTIONS_300: Institution[] = [
  {
    "institution_code": "KHA",
    "official_name": "Đại Học Kinh Tế Quốc Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "207 Giải Phóng, Phường Bạch Mai, TP. Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://neu.edu.vn/wp-content/uploads/2026/03/Thong-tin-TS-nam-2026-hinh-thuc-dao-tao-DHCQ.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển theo điểm thi tốt nghiệp THPT",
      "Xét tuyển thẳng & Ưu tiên xét tuyển thẳng",
      "Xét tuyển theo điểm ĐGNL / ĐGTD kết hợp",
      "Xét tuyển chứng chỉ quốc tế SAT/ACT",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "23,48-28,84",
    "cutoff_2025_summary": "23-28,83",
    "code": "KHA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "BKA",
    "official_name": "Đại Học Bách Khoa Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 1 Đại Cồ Việt, Phường Bạch Mai, TP. Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://ts.hust.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm Đánh giá tư duy (TSA)",
      "Xét điểm thi tốt nghiệp THPT (8 tổ hợp: K01, A00, A01, B00, D01, D04, D07, DD2)",
      "Xét điểm SAT (mã 7740)",
      "Tuyển thẳng theo quy định Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "20,06 – 29,54 (THPT 2026, 68 CTĐT; cao nhất IT-E10 29,54)",
    "cutoff_2025_summary": "19-29,39",
    "code": "BKA",
    "ownership_type": "Công lập",
    "official_total_programs": 77,
    "official_program_unit": "CTĐT",
    "official_scheme_year": 2027,
    "official_thpt_combinations": [
      "K01",
      "A00",
      "A01",
      "B00",
      "D01",
      "D04",
      "D07",
      "DD2"
    ]
  },
  {
    "institution_code": "HTC",
    "official_name": "Học Viện Tài Chính",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 58 Lê Văn Hiến, Đức Thắng, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://xettuyen.hvtc.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết hợp (Phương thức 2)",
      "Xét tuyển dựa vào kết quả thi tốt nghiệp THPT (Phương thức 3)"
    ],
    "cutoff_2026_summary": "21-28,07",
    "cutoff_2025_summary": "21-26,6",
    "code": "HTC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NHH",
    "official_name": "Học Viện Ngân Hàng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "12 Chùa Bộc, Quang Trung, Đống Đa, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hvnh.edu.vn/ts/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết hợp học bạ THPT với chứng chỉ quốc tế (PTXT 2.1)",
      "Xét tuyển dựa trên kết quả thi tốt nghiệp THPT",
      "Chính sách cộng điểm khuyến khích chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "20,2-26,61",
    "cutoff_2025_summary": "21-26,97",
    "code": "NHH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NTH",
    "official_name": "Trường Đại Học Ngoại Thương",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "91 Phố Chùa Láng, Láng Thượng, Đống Đa, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://thongtintuyensinh.ftu.edu.vn/admissions-methods",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (và kết hợp CCQT)",
      "Xét kết hợp học bạ THPT và chứng chỉ quốc tế",
      "Xét kết hợp ĐGNL / ĐGTD và chứng chỉ quốc tế",
      "Xét kết hợp chứng chỉ quốc tế và ngoại ngữ"
    ],
    "cutoff_2026_summary": "23-29,7",
    "cutoff_2025_summary": "24-28,5",
    "code": "NTH",
    "extraProvinces": [
      "Quảng Ninh"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSB",
    "official_name": "Trường Đại Học Bách Khoa HCM",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "268 Lý Thường Kiệt, Phường 14, Quận 10 / KĐT ĐHQG TP.HCM, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://hcmut.edu.vn/tuyen-sinh/dai-hoc-chinh-quy/phuong-thuc-tuyen-sinh/xet-tuyen-thang-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển tổng hợp",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "55,76-85,8 (thang 100)",
    "cutoff_2025_summary": "55,05-85,41",
    "code": "QSB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YHB",
    "official_name": "Trường Đại Học Y Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 1 Tôn Thất Tùng, Đống Đa, Hà Nội (và Phân hiệu tại Đường Quang Trung, TP. Thanh Hóa)",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hmu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển thẳng",
      "Xét kết quả thi ĐGNL ĐHSP Hà Nội"
    ],
    "cutoff_2026_summary": "17,75-28,5",
    "cutoff_2025_summary": "17-28,7",
    "code": "YHB",
    "extraProvinces": [
      "Thanh Hóa"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "BVH",
    "official_name": "Học Viện Công Nghệ Bưu Chính Viễn Thông",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "122 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ptit.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh QT và học bạ THPT",
      "Xét tuyển tài năng / Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "20,21-26,91",
    "cutoff_2025_summary": "21-26,21",
    "code": "BVH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SPH",
    "official_name": "Trường Đại Học Sư Phạm Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "136 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://ts2026.hnue.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (PT1)",
      "Xét thí sinh có năng lực, thành tích vượt trội (PT2)",
      "Xét kết quả kỳ thi Đánh giá năng lực SPT (PT3)"
    ],
    "cutoff_2026_summary": "19-29",
    "cutoff_2025_summary": "19-29,06",
    "code": "SPH",
    "extraProvinces": [
      "Ninh Bình"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TMU",
    "official_name": "Trường Đại Học Thương Mại",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "79 Hồ Tùng Mậu, Mai Dịch, Cầu Giấy, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.tmu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết hợp chứng chỉ ngoại ngữ và điểm thi THPT (PT 409)",
      "Xét kết hợp chứng chỉ ngoại ngữ và học bạ THPT (PT 410)"
    ],
    "cutoff_2026_summary": "21,5-26,5",
    "cutoff_2025_summary": "22,5-27,8 (thi tốt nghiệp THPT, xét tuyển kết hợp chứng chỉ ngoại ngữ và điểm thi, xét giải học sinh giỏi và điểm thi). 89-117,333 (đánh giá năng lực Đại học Quốc gia Hà Nội). 58-87,855 (đánh giá ...",
    "code": "TMU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SPS",
    "official_name": "Trường Đại Học Sư Phạm TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "280 An Dương Vương, Phường 4, Quận 5, TP.HCM",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmue.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "ĐGNL chuyên biệt H-SCA",
      "Điểm thi THPT 2026"
    ],
    "cutoff_2026_summary": "18-29,83",
    "cutoff_2025_summary": "19-29,38",
    "code": "SPS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YDS",
    "official_name": "Đại Học Y Dược TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "217 Hồng Bàng, Phường 11, Quận 5, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://ump.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Điểm thi THPT 2026 (+ điểm khuyến khích IELTS)",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "17,25-27,95",
    "cutoff_2025_summary": "17-27,3",
    "code": "YDS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHI",
    "official_name": "Trường Đại Học Công Nghệ – Đại Học Quốc Gia Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "144 Xuân Thủy, Cầu Giấy, Hà Nội (Năm 1 học tại KĐT ĐHQGHN Hòa Lạc)",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.uet.vnu.edu.vn/wp-content/images/Thong-tin-tuyen-sinh-DHCQ-nam-2026-cap-nhat.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển thẳng HSG quốc gia/quốc tế",
      "Xét tuyển / quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "22-27,78",
    "cutoff_2025_summary": "22,13-28,19",
    "code": "QHI",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HNM",
    "official_name": "Trường Đại học Thủ Đô Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "98 Dương Quảng Hàm, Quan Hoa, Cầu Giấy, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://hnmu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (PT3)",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế IELTS"
    ],
    "cutoff_2026_summary": "17,75-27,25",
    "cutoff_2025_summary": "20,86-25,38",
    "code": "HNM",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "GHA",
    "official_name": "Trường Đại Học Giao Thông Vận Tải",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 3 phố Cầu Giấy, Láng Thượng, Đống Đa, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.utc.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (PT1)",
      "Xét tuyển thẳng HSG quốc gia/quốc tế",
      "Xét tuyển kết hợp học bạ và điểm thi THPT (PT2)",
      "Xét kết quả thi HSA (PT3) và TSA (PT4)"
    ],
    "cutoff_2026_summary": "17,74-26,5",
    "cutoff_2025_summary": "15,06-27,52",
    "code": "GHA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YTB",
    "official_name": "Trường Đại Học Y Dược Thái Bình",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "460 Lý Bôn, Phường Trần Hưng Đạo, Hưng Yên",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tbump.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (PT100)",
      "Xét kết quả thi ĐGNL ĐH Sư phạm Hà Nội (402_SPT)",
      "Xét tuyển thẳng, ưu tiên xét tuyển và dự bị đại học"
    ],
    "cutoff_2026_summary": "18-25,1",
    "cutoff_2025_summary": "17-24,6",
    "code": "YTB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KMA",
    "official_name": "Học Viện Kỹ Thuật Mật Mã",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "141 Chiến Thắng, Tân Triều, Thanh Trì, Hà Nội (và Cơ sở TP.HCM)",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://actvn.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm ĐGNL / ĐGTD"
    ],
    "cutoff_2026_summary": "24,10 – 25,10 (THPT 2026)",
    "cutoff_2025_summary": "23,2-24,17",
    "code": "KMA",
    "extraProvinces": [
      "TP. Hồ Chí Minh"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DCN",
    "official_name": "Đại Học Công Nghiệp Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 298 đường Cầu Diễn, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://www.haui.edu.vn/vn/page/ts/detail/67454",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết hợp học bạ và chứng chỉ quốc tế / HSG tỉnh",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "17-27,39",
    "cutoff_2025_summary": "18-26,27",
    "code": "DCN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YPB",
    "official_name": "Trường Đại Học Y Dược Hải Phòng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "72A Nguyễn Bỉnh Khiêm, Đằng Giang, Ngô Quyền, Hải Phòng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hpmu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "18-25,1",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hpmu.edu.vn",
    "code": "YPB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "IUH",
    "official_name": "Trường Đại Học Công Nghiệp TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "12 Nguyễn Văn Bảo, Phường 4, Gò Vấp, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.iuh.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết hợp (PT 500)",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "20,50 – 25,50 (THPT 2026)",
    "code": "IUH",
    "extraProvinces": [
      "Quảng Ngãi"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HPN",
    "official_name": "Học Viện Phụ Nữ Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "68 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hvpnvn.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng (Mã 301)",
      "Xét kết quả thi tốt nghiệp THPT 2026 (Mã 100)",
      "Xét học bạ THPT (Mã 200)",
      "Xét kết quả thi Đánh giá năng lực",
      "Phương thức khác (Dự bị đại học)"
    ],
    "cutoff_2026_summary": "17,35-26,1",
    "cutoff_2025_summary": "20,68-26,62 (theo điểm thi tốt nghiệp). 23,01-27,84 (học bạ). 15,2-22,76 (xét đánh giá năng lực)",
    "code": "HPN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DKH",
    "official_name": "Trường Đại Học Dược Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "13-15 Lê Thánh Tông, Phan Chu Trinh, Hoàn Kiếm, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hup.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT (học sinh chuyên)",
      "Xét điểm thi Đánh giá tư duy (TSA)",
      "Xét tuyển chương trình liên kết quốc tế ĐH Sydney"
    ],
    "cutoff_2026_summary": "21,35-23,5",
    "cutoff_2025_summary": "20-24,5",
    "code": "DKH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "ANH",
    "official_name": "Học Viện An Ninh Nhân Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "125 Trần Phú, Văn Quán, Hà Đông, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvannd.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Phương thức 1: Tuyển thẳng theo quy chế Bộ GD&ĐT và Bộ Công an",
      "Phương thức 2: Kết hợp chứng chỉ ngoại ngữ quốc tế với kết quả Bài thi đánh giá của Bộ Công an",
      "Phương thức 3: Kết hợp điểm thi tốt nghiệp THPT với kết quả Bài thi đánh giá của Bộ Công an (40% THPT + 60% BTBCA)"
    ],
    "cutoff_2026_summary": "19,01 – 24,30 đ (Nam: 19,01–22,78 | Nữ: 23,10–24,30 · PT3)",
    "cutoff_2025_summary": "18,78-26,27",
    "code": "ANH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "DKY",
    "official_name": "Trường Đại Học Kỹ Thuật Y Tế Hải Dương",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "Số 1 Vũ Hựu, Phường Lê Thanh Nghị, TP. Hải Phòng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hmtu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT / Xét tuyển riêng",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "22,5-25",
    "cutoff_2025_summary": "21-23,8",
    "code": "DKY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "UTH",
    "official_name": "Trường Đại Học Giao Thông Vận Tải TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 2 Võ Oanh, Phường 25, Bình Thạnh, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://ts26.uth.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét tuyển kết hợp"
    ],
    "cutoff_2026_summary": "20,50 – 25,60 (THPT 2026)",
    "code": "UTH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HYD",
    "official_name": "Học Viện Y Dược Học Cổ Truyền Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 2 Trần Phú, Mộ Lao, Hà Đông, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://vutm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết hợp/cộng điểm khuyến khích chứng chỉ ngoại ngữ",
      "Xét tuyển ưu tiên chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "22-24,5",
    "cutoff_2025_summary": "21-24,25",
    "code": "HYD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "CSH",
    "official_name": "Học Viện Cảnh Sát Nhân Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Cổ Nhuế 2, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvcsnd.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Tuyển thẳng (PT1)",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế & Bài thi BCA (PT2)",
      "Xét tuyển kết hợp điểm thi THPT & Bài thi BCA (PT3)"
    ],
    "cutoff_2026_summary": "21,61 – 24,42 đ (Nam: 21,61 | Nữ: 24,42 · PT3)",
    "cutoff_2025_summary": "18,67-26,01",
    "code": "CSH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "DKK",
    "official_name": "Trường Đại Học Kinh Tế Kỹ Thuật Công Nghiệp",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "456 Minh Khai, Vĩnh Tuy, Hai Bà Trưng, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://uneti.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL (HSA) và ĐGTD (TSA)"
    ],
    "cutoff_2026_summary": "20-24,5",
    "cutoff_2025_summary": "19-25 (thi tốt nghiệp). 21,625-27,625 (học bạ). 66,25-81,25 (đánh giá năng lực). 46,25-57,5 (đánh giá tư duy)",
    "code": "DKK",
    "extraProvinces": [
      "Ninh Bình"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DCT",
    "official_name": "Trường Đại Học Công Thương TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "140 Lê Trọng Tấn, Tây Thạnh, Tân Phú, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://ts.huit.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng",
      "Xét ĐGNL chuyên biệt kết hợp học bạ"
    ],
    "cutoff_2026_summary": "16-23 (thi tốt nghiệp) 20-25,63 (học bạ) 600-825 (V-ACT) 20-24,44 (điểm đánh giá năng lực Đại học Sư phạm TP HCM)",
    "cutoff_2025_summary": "17-24,5 (điểm thi tốt nghiệp THPT). 20-26,5 (học bạ). 607-800 (điểm đánh giá năng lực Đại học Quốc gia TP HCM). 20,25-26,25 (V-SAT)",
    "code": "DCT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LAH",
    "official_name": "Trường Sĩ Quan Lục Quân 1 - Đại học Trần Quốc Tuấn",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Cổ Đông, Thị xã Sơn Tây, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://daihoctranquoctuan.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm ĐGNL ĐHQG và Bộ Quốc phòng",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "24.50 đ (THPT)",
    "code": "LAH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HQH",
    "official_name": "Học Viện Hải Quân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "30 Trần Phú, Vĩnh Nguyên, Nha Trang, Khánh Hòa",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hocvienhaiquan.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm ĐGNL ĐHQG và Bộ Quốc phòng",
      "Phương thức kết hợp theo quy định Bộ Quốc phòng"
    ],
    "cutoff_2026_summary": "24,07-24,75",
    "cutoff_2025_summary": "23,08-23,96",
    "code": "HQH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HHK",
    "official_name": "Học Viện Hàng không Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "104 Nguyễn Văn Trỗi, Phường 8, Phú Nhuận, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vaa.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM / Hà Nội",
      "Xét tuyển chứng chỉ quốc tế",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "18-27,5",
    "cutoff_2025_summary": "18-27",
    "code": "HHK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "PKA",
    "official_name": "Đại Học Phenikaa",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Yên Nghĩa, Hà Đông, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://phenikaa-uni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển kết hợp / Chứng chỉ quốc tế",
      "Xét kết quả kỳ thi riêng"
    ],
    "cutoff_2026_summary": "18-27",
    "cutoff_2025_summary": "17-25,5",
    "code": "PKA",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "PKH",
    "official_name": "Học Viện Phòng Không – Không Quân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Kim Sơn, Thị xã Sơn Tây, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hocvienpkkq.com/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả ĐGNL ĐHQG Hà Nội và ĐHQG TP.HCM",
      "Xét kết quả ĐGNL Bộ Quốc phòng",
      "Xét kết quả thi tốt nghiệp THPT",
      "Sơ tuyển Quân sự bắt buộc"
    ],
    "cutoff_2026_summary": "21,85-23,5",
    "cutoff_2025_summary": "23,25-26,5",
    "code": "PKH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "CSS",
    "official_name": "Trường Đại Học Cảnh Sát Nhân Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "36 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP.HCM",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://pup.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng (Phương thức 1)",
      "Xét kết hợp chứng chỉ quốc tế và bài thi Bộ Công an (Phương thức 2)",
      "Xét kết hợp điểm thi THPT và bài thi Bộ Công an (Phương thức 3)",
      "Bài thi đánh giá của Bộ Công an"
    ],
    "cutoff_2026_summary": "20,85 – 22,95 đ (Nam: 20,85 | Nữ: 22,95 · PT3)",
    "cutoff_2025_summary": "15,95-26,28",
    "code": "CSS",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "TTH",
    "official_name": "Trường Sĩ Quan Thông Tin",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "101 Mai Xuân Thưởng, Vĩnh Hải, Nha Trang, Khánh Hòa",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://tsqtt.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển (Phương thức 1)",
      "Xét kết quả ĐGNL ĐHQG Hà Nội và ĐHQG TP.HCM (Phương thức 2)",
      "Xét kết quả thi tốt nghiệp THPT (Phương thức 3)",
      "Xét kết quả ĐGNL Bộ Quốc phòng (Phương thức 4)",
      "Sơ tuyển Quân sự bắt buộc (hệ Quân sự)"
    ],
    "cutoff_2026_summary": "24.00 đ (THPT)",
    "code": "TTH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "NHF",
    "official_name": "Trường Đại Học Hà Nội (HANU)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Km 9 đường Nguyễn Trãi, Thanh Xuân Bắc, Nam Từ Liêm, Hà Nội",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://hanu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp học bạ và chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "21,00 – 22,60 (thang 30) · 29,99 – 34,08 (thang 40, ngành ngôn ngữ/truyền thông)",
    "cutoff_2025_summary": "22,1-34,35/40",
    "code": "NHF",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KQH",
    "official_name": "Học Viện Kỹ Thuật Quân Sự",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "236 Hoàng Quốc Việt, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.mta.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Cộng điểm ưu tiên chứng chỉ quốc tế & HSG (Hệ dân sự)",
      "Tuyển sinh hệ quân sự (Ban Tuyển sinh quân sự)"
    ],
    "cutoff_2026_summary": "21,50 – 26,50 (THPT 2026)",
    "code": "KQH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "YTC",
    "official_name": "Trường Đại Học Y Tế Công Cộng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 1A Đức Thắng, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.huph.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và học sinh dự bị đại học",
      "Xét tuyển học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét điểm Đánh giá năng lực ĐHQG Hà Nội (HSA) 2026"
    ],
    "cutoff_2026_summary": "18,8-22,9",
    "cutoff_2025_summary": "18,3-23,5",
    "code": "YTC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HQT",
    "official_name": "Học Viện Ngoại Giao",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "69 Phố Chùa Láng, Láng Thượng, Đống Đa, Hà Nội",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.dav.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển kết hợp học bạ THPT và chứng chỉ ngoại ngữ quốc tế",
      "Xét tuyển kết hợp chứng chỉ đánh giá năng lực quốc tế và ngoại ngữ quốc tế",
      "Xét điểm thi tốt nghiệp THPT 2026"
    ],
    "cutoff_2026_summary": "23,75-27,75",
    "cutoff_2025_summary": "24,17-26,09",
    "code": "HQT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "ANS",
    "official_name": "Trường Đại Học An Ninh Nhân Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Km 18 Xa lộ Hà Nội, Linh Trung, TP. Thủ Đức, TP.HCM",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://dhannd.bocongan.gov.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Tuyển thẳng",
      "Xét kết hợp chứng chỉ ngoại ngữ quốc tế và bài thi Bộ Công an",
      "Xét kết hợp điểm thi tốt nghiệp THPT và bài thi Bộ Công an"
    ],
    "cutoff_2026_summary": "20,69 – 23,87 đ (Nam: 20,69 | Nữ: 23,87 · PT3)",
    "cutoff_2025_summary": "17,66-26,05",
    "code": "ANS",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "YCT",
    "official_name": "Trường Đại Học Y Dược Cần Thơ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Số 179 Nguyễn Văn Cừ, Phường Tân An, TP. Cần Thơ",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ctump.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm kỳ thi V-SAT",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "19,60 – 25,30 (THPT 2026, 14/15 ngành: Y khoa 25,30; RHM 25,25; Tâm lý học 24,45; Dược 23,60; Hộ sinh 19,60)",
    "cutoff_2025_summary": "17-24",
    "code": "YCT",
    "ownership_type": "Công lập",
    "official_total_programs": 15,
    "official_program_unit": "ngành",
    "official_scheme_year": 2026,
    "official_thpt_combinations": [
      "A00",
      "B00",
      "B08",
      "C00",
      "D01",
      "D07",
      "X06"
    ]
  },
  {
    "institution_code": "TDM",
    "official_name": "Trường Đại học Thủ Dầu Một",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 6 Trần Văn Ơn, Phường Phú Lợi, TP. Hồ Chí Minh",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tdmu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm Đánh giá năng lực"
    ],
    "cutoff_2026_summary": "15-25,89 (thi tốt nghiệp) 16,5-27 (học bạ) 600-1020 (V-ACT) 16,5-25,25 (đánh giá năng lực Đại học Sư phạm Hà Nội)",
    "cutoff_2025_summary": "15-26,86 (thi tốt nghiệp). 15,75-26,5 (học bạ). 600-1030/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM). 16-26,75 (điểm thi đánh giá năng lực ĐH Sư phạm Hà Nội)",
    "code": "TDM",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TYS",
    "official_name": "Trường Đại Học Y Khoa Phạm Ngọc Thạch",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 2 Dương Quang Trung, Phường 12, Quận 10, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://pnt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển Chương trình Y khoa Tăng cường Tiếng Anh (sau trúng tuyển)"
    ],
    "cutoff_2026_summary": "19-25,8",
    "cutoff_2025_summary": "18-25,55",
    "code": "TYS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTL",
    "official_name": "Trường Đại Học Thăng Long",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Đường Nghiêm Xuân Yêm, Đại Kim, Hoàng Mai, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://thanglong.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét kết hợp điểm thi THPT và chứng chỉ ngoại ngữ quốc tế",
      "Xét điểm thi ĐGNL (HSA, ĐHSP HN) và ĐGTD (TSA)",
      "Xét kết hợp điểm thi THPT và học bạ THPT",
      "Xét kết hợp học bạ THPT và điểm thi năng khiếu",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "16-23,31",
    "cutoff_2025_summary": "16-23,75",
    "code": "DTL",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "TLA",
    "official_name": "Trường Đại Học Thủy Lợi",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "175 Tây Sơn, Trung Liệt, Đống Đa, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://ts.tlu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết hợp học bạ THPT và điều kiện ưu tiên",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét điểm thi Đánh giá tư duy (TSA)"
    ],
    "cutoff_2026_summary": "19-24,64 (thi tốt nghiệp) 24-29,67 (học bạ) 50,77-65,47 (TSA)",
    "cutoff_2025_summary": "17-25,5 (thi tốt nghiệp). 21-30 (xét học bạ)",
    "code": "TLA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QST",
    "official_name": "Trường Đại Học Khoa Học Tự Nhiên TPHCM",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "227 Nguyễn Văn Cừ, Phường 4, Quận 5, TP.HCM",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmus.edu.vn/2026-thong-tin-tuyen-sinh/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét kết hợp điểm thi THPT và quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "21,5-29,32",
    "cutoff_2025_summary": "29,56-29,92",
    "code": "QST",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VHH",
    "official_name": "Trường Đại Học Văn Hóa Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "418 Đê La Thành, Chợ Dừa, Đống Đa, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://huc.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét kết hợp học bạ THPT và điểm thi năng khiếu"
    ],
    "cutoff_2026_summary": "20,25-27,09 (thi tốt nghiệp) 25,39-28,04 (học bạ) 18,25-25,15 (học bạ kết hợp thi năng khiếu)",
    "cutoff_2025_summary": "22,8-27,55",
    "code": "VHH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTT",
    "official_name": "Trường Đại Học Tôn Đức Thắng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "19 Nguyễn Hữu Thọ, Tân Phong, Quận 7, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tdtu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển theo kết quả thi THPT (có quy đổi ngoại ngữ)",
      "Xét tuyển chương trình tiếng Anh / Liên kết quốc tế bằng CCQT"
    ],
    "cutoff_2026_summary": "50-70,09/100 (xét tổng hợp) 600-911,52/1200 (điểm đánh giá năng lực)",
    "cutoff_2025_summary": "24-37,85 (kết quả học tập THPT). 20-32,55 (thi tốt nghiệp). 600-895 (đánh giá năng lực Đại học Quốc gia TP HCM)",
    "code": "DTT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HVN",
    "official_name": "Học Viện Nông Nghiệp Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Thị trấn Trâu Quỳ, Gia Lâm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vnua.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp học sinh giỏi và IELTS"
    ],
    "cutoff_2026_summary": "16-24,41",
    "cutoff_2025_summary": "17-24,1",
    "code": "HVN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHX",
    "official_name": "Trường Đại Học Khoa Học Xã Hội và Nhân Văn Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "336 Nguyễn Trãi, Thanh Xuân Trung, Thanh Xuân, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ussh.vnu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển (Mã 301)",
      "Xét tuyển kết quả thi ĐGNL HSA (Mã 401)",
      "Xét tuyển điểm thi tốt nghiệp THPT (Mã 100)"
    ],
    "cutoff_2026_summary": "19-25,5",
    "cutoff_2025_summary": "21,75-29",
    "code": "QHX",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LPH",
    "official_name": "Trường Đại Học Luật Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "87 Nguyễn Chí Thanh, Láng Hạ, Đống Đa, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hlu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Quy đổi hoặc cộng điểm khuyến khích bằng CCQT"
    ],
    "cutoff_2026_summary": "20-25,95",
    "cutoff_2025_summary": "19,75-25,55 (tổ hợp D01)",
    "code": "LPH",
    "extraProvinces": [
      "Đắk Lắk"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHF",
    "official_name": "Trường Đại Học Ngoại Ngữ - ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 2 Phạm Văn Đồng, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://dangkyxettuyendaihoc.ulis.vnu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm Đánh giá năng lực HSA"
    ],
    "cutoff_2026_summary": "21,05-28,12",
    "cutoff_2025_summary": "15,06-30",
    "code": "QHF",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HBT",
    "official_name": "Học viện Báo chí và Tuyên truyền",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "36 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://ajc.hcma.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ quốc tế và học bạ"
    ],
    "cutoff_2026_summary": "22,76-27,23 (thang 30) 28,6-32,83 (thang 40)",
    "cutoff_2025_summary": "22,96 - 25,08/30. 33,64 -37,5/40",
    "code": "HBT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHT",
    "official_name": "Trường Đại Học Khoa Học Tự Nhiên Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "334 Nguyễn Trãi, Thanh Xuân Trung, Thanh Xuân, Hà Nội",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hus.vnu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết hợp điểm thi THPT và chứng chỉ quốc tế (PT 409)",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "22-26,35",
    "cutoff_2025_summary": "20,05-26",
    "code": "QHT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHE",
    "official_name": "Trường Đại Học Kinh Tế - ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "144 Xuân Thủy, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ueb.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết hợp chứng chỉ tiếng Anh quốc tế với điểm thi THPT",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "24,2-25,17",
    "cutoff_2025_summary": "24,2-25,72",
    "code": "QHE",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSX",
    "official_name": "Trường Đại Học Khoa Học Xã Hội và Nhân Văn TPHCM",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "10-12 Đinh Tiên Hoàng, Bến Nghé, Quận 1, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://hcmussh.edu.vn/tuyensinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng theo quy định Bộ GD&ĐT",
      "Xét tuyển tổng hợp"
    ],
    "cutoff_2026_summary": "70-88,8/100",
    "cutoff_2025_summary": "20-28,55",
    "code": "QSX",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTS",
    "official_name": "Đại Học Sư Phạm Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "20 đường Lương Ngọc Quyến, TP. Thái Nguyên",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://admissions.tnue.edu.vn/dai-hoc-chinh-quy/thong-tin-tuyen-sinh-trinh-do-dai-hoc-nam-2026-hinh-thuc-dao-tao-dai-hoc-chinh-quy-cua-truong-dai-hoc-su-pham-dai-hoc-thai-nguyen",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng (PT 301)",
      "Xét điểm thi ĐGNL ĐHSP Hà Nội (PT 402)",
      "Xét điểm thi tốt nghiệp THPT (PT 100)",
      "Xét THPT kết hợp thi năng khiếu (PT 405)",
      "Xét kết hợp THPT và chứng chỉ ngoại ngữ QT (PT 409)",
      "Xét chuyển học sinh dự bị đại học (PT 500)"
    ],
    "cutoff_2026_summary": "17,35-27,13",
    "cutoff_2025_summary": "19,4-27,94",
    "code": "DTS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LCH",
    "official_name": "Trường Sĩ Quan Chính Trị",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Bắc Ninh & Thạch Thất, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://daihocchinhtri.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Sơ tuyển quân sự bắt buộc",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Quy đổi / ưu tiên chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "27,50 (THPT 2026)",
    "code": "LCH",
    "extraProvinces": [
      "Bắc Ninh"
    ],
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "TCT",
    "official_name": "Đại Học Cần Thơ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Khu II, đường 3/2, Phường Ninh Kiều, TP. Cần Thơ (cùng Khu I, Cơ sở Hòa An & Khu Sóc Trăng)",
    "primary_sector": "DA_NGANH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ctu.edu.vn/chuong-trinh-dai-tra/177-thong-tin/943-phuong-thuc-xet-tuyen.html",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Tuyển thẳng, ưu tiên xét tuyển (PT1)",
      "Xét điểm thi tốt nghiệp THPT 2026 (PT2)",
      "Xét học bạ THPT (PT3)",
      "Xét điểm thi V-SAT (PT4)",
      "Xét tuyển Chương trình Tiên tiến / Chất lượng cao (PT5)"
    ],
    "cutoff_2026_summary": "15,00 – 28,12 (THPT/Học bạ/V-SAT 2026, 127 mã ngành; gồm CS Hòa An & Khu Sóc Trăng)",
    "cutoff_2025_summary": "15-28,61",
    "code": "TCT",
    "ownership_type": "Công lập",
    "official_total_programs": 127,
    "official_program_unit": "mã xét tuyển",
    "official_scheme_year": 2026
  },
  {
    "institution_code": "DKS",
    "official_name": "Trường Đại học Kiểm Sát Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Phường Dương Nội, Hà Đông, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tks.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng & Ưu tiên xét tuyển",
      "Xét học bạ THPT kết hợp (PT2)",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét kết hợp chứng chỉ IELTS (PT2 & PT4)"
    ],
    "cutoff_2026_summary": "21,5-26,32",
    "cutoff_2025_summary": "22-25,5",
    "code": "DKS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "BPH",
    "official_name": "Học Viện Biên Phòng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Phường Sơn Lộc, Thị xã Sơn Tây, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvbp.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng & Ưu tiên xét tuyển quân sự",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm Đánh giá năng lực (HSA/V-ACT/Bộ Quốc phòng)",
      "Xét kết hợp quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "21,75-24,68",
    "cutoff_2025_summary": "24,2-28,2",
    "code": "BPH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "QHL",
    "official_name": "Trường Đại học Luật – ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà E1, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://law.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (Mã 100)",
      "Xét tuyển thẳng & Ưu tiên xét tuyển (Mã 301)",
      "Xét điểm Đánh giá năng lực HSA (Mã 401)",
      "Xét kết hợp chứng chỉ quốc tế & Dự bị ĐH (Mã 100/500)"
    ],
    "cutoff_2026_summary": "24,5 - 24,83",
    "cutoff_2025_summary": "23,72-24,2",
    "code": "QHL",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHS",
    "official_name": "Trường Đại Học Sư Phạm Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "34 Lê Lợi, Phú Hội, TP. Huế",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.dhsphue.edu.vn/Modules/Tintuc/front_detail_news.aspx?idmenu=135&idnews=1282",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng & Ưu tiên xét tuyển (PT1)",
      "Xét điểm thi tốt nghiệp THPT (PT2)",
      "Xét học bạ THPT (PT3)",
      "Xét điểm Đánh giá năng lực (PT4)",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ (PT5)"
    ],
    "cutoff_2026_summary": "17,5 - 27,77 (Các ngành Sư phạm lấy từ 25 - 27,77)",
    "cutoff_2025_summary": "17,5-28,9 (điểm thi). 700-1156/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "DHS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSC",
    "official_name": "Trường Đại Học Công Nghệ Thông Tin - ĐHQG TPHCM",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Khu phố 6, Linh Trung, TP. Thủ Đức, TP.HCM",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.uit.edu.vn/2026-thong-bao-nguong-dam-bao-chat-luong-dau-vao-theo-phuong-thuc-xet-tuyen-tong-hop-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển tổng hợp năm 2026",
      "Xét tuyển thẳng (Hệ thống Bộ GD&ĐT)"
    ],
    "cutoff_2026_summary": "22,8-30 (76-100/100)",
    "cutoff_2025_summary": "24-29,6",
    "code": "QSC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SGD",
    "official_name": "Trường Đại Học Sài Gòn",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "273 An Dương Vương, Phường 3, Quận 5, TP.HCM",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.sgu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả ĐGNL ĐHQG TP.HCM",
      "Xét kết quả kỳ thi V-SAT",
      "Xét điểm thi tốt nghiệp THPT 2026"
    ],
    "cutoff_2026_summary": "17,01-28,89",
    "cutoff_2025_summary": "22-28,98",
    "code": "SGD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NQH",
    "official_name": "Học Viện Khoa Học Quân Sự",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Lai Xá, Kim Chung, Hoài Đức, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvkhqs.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Xét kết quả ĐGNL ĐHQG Hà Nội & ĐHQG TP.HCM",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét kết quả ĐGNL Bộ Quốc phòng",
      "Sơ tuyển quân sự & Nguyện vọng 1"
    ],
    "cutoff_2026_summary": "26,03-29,76",
    "cutoff_2025_summary": "24,19-30",
    "code": "NQH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "NTS",
    "official_name": "Trường Đại học Ngoại thương (Cơ sở II)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 15 đường D5, Phường 25, Bình Thạnh, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://thongtintuyensinh.ftu.edu.vn/admissions-methods",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "NTH",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết hợp Học bạ THPT và CCQT",
      "Xét kết hợp điểm thi THPT và CCQT",
      "Xét kết hợp SAT/ACT và CCQT ngoại ngữ"
    ],
    "cutoff_2026_summary": "27,60 – 28,35 (THPT 2026)",
    "code": "NTS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HTA",
    "official_name": "Học viện Tòa án",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Đường 282, Kim Sơn, Gia Lâm, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://hvta.toaan.gov.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Sơ tuyển bắt buộc (tiên quyết)",
      "Xét điểm thi tốt nghiệp THPT 2026 (Mã 100)",
      "Xét học bạ THPT (Mã 200)",
      "Xét tuyển thẳng (Mã 301)"
    ],
    "cutoff_2026_summary": "26.40 đ (THPT)",
    "cutoff_2025_summary": "21,93-23 (thí sinh phía Bắc). 21,03-22,26 (phía Nam)",
    "code": "HTA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDS",
    "official_name": "Trường Đại Học Sư Phạm - Đại Học Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "459 Tôn Đức Thắng, Hòa Khánh Nam, Liên Chiểu, Đà Nẵng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ued.udn.vn/wp-content/uploads/2026/02/DDS.-THONG-TIN-TUYEN-SINH-08.6.2026.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét kết hợp điểm thi THPT và học bạ",
      "Xét kết hợp ĐGNL ĐHSP Hà Nội/TP.HCM với THPT và học bạ"
    ],
    "cutoff_2026_summary": "17,3-26,93",
    "cutoff_2025_summary": "16,71-28,84",
    "code": "DDS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SP2",
    "official_name": "Trường Đại Học Sư Phạm Hà Nội 2",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Phú Thọ",
    "detailed_address_and_history": "Số 32 đường Nguyễn Văn Linh, Phường Xuân Hòa, Phú Thọ",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hpu2.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế trong tổ hợp xét tuyển"
    ],
    "cutoff_2026_summary": "15,6-27,51",
    "cutoff_2025_summary": "20,25-28,52",
    "code": "SP2",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHS",
    "official_name": "Trường Đại Học Giáo Dục - ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà G7, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://education.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển dự bị đại học",
      "Xét kết quả thi Đánh giá năng lực HSA của ĐHQGHN",
      "Xét điểm thi tốt nghiệp THPT 2026"
    ],
    "cutoff_2026_summary": "19,5-27,55",
    "cutoff_2025_summary": "25,37-28,99",
    "code": "QHS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VHS",
    "official_name": "Trường Đại Học Văn Hóa TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "51 Quốc Hương, Thảo Điền, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://hcmuc.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp thi Năng khiếu nghệ thuật",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "20,3-24,4 (thi tốt nghiệp), 23,6-27,5 (học bạ)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hcmuc.edu.vn",
    "code": "VHS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SPK",
    "official_name": "Trường Đại Học Công nghệ Kỹ thuật TP HCM (HCMUTE)",
    "institution_status": "RENAMED_2025",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "01 Võ Văn Ngân, Linh Chiểu, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmute.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp / Chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "18-26,83",
    "cutoff_2025_summary": "21,1-29,57",
    "code": "SPK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HTN",
    "official_name": "Học Viện Thanh Thiếu Niên Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 3-5 Chùa Láng, Láng Thượng, Đống Đa, Hà Nội",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vya.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng (Mã 301)",
      "Xét tuyển học bạ THPT (Mã 200)",
      "Xét điểm thi tốt nghiệp THPT (Mã 100)",
      "Xét kết hợp điểm thi THPT và chứng chỉ quốc tế (Mã 409)",
      "Xét kết hợp học bạ và chứng chỉ quốc tế (Mã 410)"
    ],
    "cutoff_2026_summary": "17-22",
    "cutoff_2025_summary": "21-25,8 (thi tốt nghiệp). 24-27,4 (học bạ)",
    "code": "HTN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YQH",
    "official_name": "Học Viện Quân Y",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "160 Phùng Hưng, Phúc La, Hà Đông, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hocvienquany.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm thi Đánh giá năng lực (ĐGNL)",
      "Xét kết hợp học bạ và ưu tiên/khuyến khích",
      "Sơ tuyển quân sự và đăng ký NV1"
    ],
    "cutoff_2026_summary": "27,75-29,76",
    "cutoff_2025_summary": "21,47-30",
    "code": "YQH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "QSK",
    "official_name": "Trường Đại học Kinh Tế Luật TPHCM (UEL)",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "669 Quốc lộ 1, Linh Xuân, TP. Thủ Đức, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.uel.edu.vn/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển tổng hợp",
      "Đánh giá năng lực ĐHQG-HCM",
      "Điểm thi tốt nghiệp THPT",
      "Học bạ THPT",
      "Chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "65,01-90,01",
    "cutoff_2025_summary": "23,5-28,08",
    "code": "QSK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HEH",
    "official_name": "Học Viện Hậu Cần",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Ngọc Thụy, Long Biên, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hocvienhaucan.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển kết quả ĐGNL ĐHQG Hà Nội & ĐHQG TP.HCM",
      "Xét tuyển kết quả thi tốt nghiệp THPT",
      "Đánh giá năng lực Bộ Quốc phòng",
      "Sơ tuyển Quân đội"
    ],
    "cutoff_2026_summary": "25,65-26,98",
    "cutoff_2025_summary": "23,67-28,33",
    "code": "HEH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "LPS",
    "official_name": "Trường Đại Học Luật TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 2 Nguyễn Tất Thành, Phường 12, Quận 4, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmulaw.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết hợp học bạ và chứng chỉ quốc tế",
      "Kết quả học tập THPT (Học bạ)",
      "Chứng chỉ quốc tế (IELTS/SAT)"
    ],
    "cutoff_2026_summary": "16-21,25",
    "cutoff_2025_summary": "18,12-25,65",
    "code": "LPS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDF",
    "official_name": "Trường Đại Học Ngoại Ngữ Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "131 Lương Nhữ Hộc, Khuê Trung, Cẩm Lệ, Đà Nẵng",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ufl.udn.vn/wp-content/uploads/2026/03/2026.03.25-Thong-tin-tuyen-sinh-nam-2026.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT",
      "Quy đổi hoặc cộng điểm chứng chỉ ngoại ngữ quốc tế",
      "Xét tuyển có cộng điểm khuyến khích"
    ],
    "cutoff_2026_summary": "17,34-26,15",
    "cutoff_2025_summary": "17,25-27,25",
    "code": "DDF",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KSA",
    "official_name": "Đại Học Kinh Tế TPHCM (UEH)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "59C Nguyễn Đình Chiểu, Phường Võ Thị Sáu, Quận 3, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ueh.edu.vn/bai-viet/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-ma-truong-ksa-ksv-khoa-52-nam-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng theo quy định Bộ GD&ĐT",
      "Xét tuyển tích hợp (Khóa 52)"
    ],
    "cutoff_2026_summary": "60-97/100",
    "cutoff_2025_summary": "22,8-27,7",
    "code": "KSA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHY",
    "official_name": "Trường Đại học Y Dược - ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà Y1, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://ump.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển theo kết quả thi tốt nghiệp THPT",
      "Xét tuyển theo kết quả thi Đánh giá năng lực HSA",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "22,51-27,43",
    "cutoff_2025_summary": "19-27,43",
    "code": "QHY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDK",
    "official_name": "Trường Đại Học Bách Khoa Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "54 Nguyễn Lương Bằng, Hòa Khánh Bắc, Liên Chiểu, Đà Nẵng",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://dut.udn.vn/Tuyensinh2019/Tintuc/id/11780",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT",
      "Xét tuyển có sử dụng chứng chỉ tiếng Anh quốc tế (IELTS)"
    ],
    "cutoff_2026_summary": "18,35-27,1 (thi tốt nghiệp) 13,03-18,97/30 (TSA)",
    "cutoff_2025_summary": "16,5-27,2",
    "code": "DDK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHF",
    "official_name": "Trường Đại Học Ngoại Ngữ Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "57 Nguyễn Khoa Chiêm, An Cựu, TP. Huế",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.huflis.edu.vn/tin-tuc/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2026_20251231114356",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét kết quả học tập THPT (học bạ)",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "18-28,26 (thi tốt nghiệp)",
    "cutoff_2025_summary": "15-30 (điểm thi). 18-30 (học bạ)",
    "code": "DHF",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DMS",
    "official_name": "Trường Đại Học Tài Chính Marketing",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "778 Nguyễn Kiệm, Phường 4, Phú Nhuận, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ufm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng Bộ GD&ĐT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét điểm V-SAT",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "24,00 – 26,50 (THPT 2026)",
    "cutoff_2025_summary": "22,1-25,63",
    "code": "DMS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "GSA",
    "official_name": "Trường Đại Học Giao Thông Vận Tải (Cơ sở 2)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "450-451 Lê Văn Việt, Tăng Nhơn Phú A, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.utc2.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "GHA",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT và phương thức chung UTC2",
      "Xét kết hợp điều kiện chứng chỉ ngoại ngữ"
    ],
    "cutoff_2026_summary": "19,00 – 24,80 (THPT 2026)",
    "code": "GSA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TSN",
    "official_name": "Trường Đại Học Nha Trang",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "Số 2 Nguyễn Đình Chiểu, Vĩnh Thọ, Nha Trang, Khánh Hòa",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ntu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm ĐGNL ĐHQG TP.HCM và ĐHQG Hà Nội",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "19,98-27,66/40 (thi tốt nghiệp) 654,37-824,96 (V-ACT) 77,22-92,78 (HSA)",
    "cutoff_2025_summary": "18,87-27 (điểm thi tốt nghiệp THPT). 527,94-737,29/1200 (điểm đánh giá năng lực ĐHQG TP HCM). 69,24-95,74/150 (điểm đánh giá năng lực ĐHQG Hà Nội)",
    "code": "TSN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LBH",
    "official_name": "Trường Sĩ Quan Lục Quân 2 - Đại học Nguyễn Huệ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Tam Phước, TP. Biên Hòa, Đồng Nai",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqlq2.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển Quân đội",
      "Xét điểm ĐGNL ĐHQG Hà Nội và ĐHQG TP.HCM",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm ĐGNL Bộ Quốc phòng"
    ],
    "cutoff_2026_summary": "24,50 (THPT 2026)",
    "code": "LBH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "BVS",
    "official_name": "Học Viện Công Nghệ Bưu Chính Viễn Thông (Cơ sở TP.HCM)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "11 Nguyễn Đình Chiểu, Đa Kao, Quận 1, TP.HCM",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ptit.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "BVH",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển tài năng / Xét tuyển thẳng",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh quốc tế với Học bạ THPT"
    ],
    "cutoff_2026_summary": "24,20 – 26,20 (THPT 2026)",
    "code": "BVS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YKV",
    "official_name": "Trường Đại Học Y Khoa Vinh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "161 Lê Viết Thuật, Hưng Lộc, TP. Vinh, Nghệ An",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://vmu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Phương thức khác (Dự bị đại học / Lưu học sinh)"
    ],
    "cutoff_2026_summary": "19,20 – 24,20 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vmu.edu.vn",
    "code": "YKV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YDN",
    "official_name": "Trường Đại học Kỹ thuật Y Dược Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "99 Hùng Vương, Hải Châu 1, Hải Châu, Đà Nẵng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://dhktyduocdn.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét kết hợp THPT và chứng chỉ tiếng Anh quốc tế",
      "Xét điểm thi Đánh giá năng lực",
      "Xét học bạ THPT",
      "Xét tuyển thẳng & Dự bị đại học"
    ],
    "cutoff_2026_summary": "19,20 – 25,40 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://dhktyduocdn.edu.vn",
    "code": "YDN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTY",
    "official_name": "Trường Đại Học Y Dược Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "284 Lương Ngọc Quyến, Quang Trung, TP. Thái Nguyên",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tump.edu.vn/post/thong-tin-tuyen-sinh-dai-hoc-cao-dang-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển theo tổ hợp môn thang 30",
      "Xét quy đổi / cộng điểm chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "19,75-26,8",
    "cutoff_2025_summary": "18,3-26,15",
    "code": "DTY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHY",
    "official_name": "Trường Đại Học Y Dược Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "06 Ngô Quyền, Vĩnh Ninh, TP. Huế",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://huemed-univ.edu.vn/uploads/Thongbao/TTTS2026_977.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển thẳng",
      "Xét điểm thi Đánh giá năng lực",
      "Xét kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "18-26 (xét kết hợp)",
    "cutoff_2025_summary": "17-25,17",
    "code": "DHY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDY",
    "official_name": "Khoa Y Dược - Đại học Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "Khu Đô thị ĐH Đà Nẵng, Hòa Quý, Ngũ Hành Sơn, Đà Nẵng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://smp.udn.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Quy đổi chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "21,40 – 25,80 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://smp.udn.vn",
    "code": "DDY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KTS",
    "official_name": "Trường Đại Học Kiến Trúc TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "196 Pasteur, Phường Võ Thị Sáu, Quận 3, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://uah.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm thi Đánh giá năng lực ĐHQG TP.HCM",
      "Xét học bạ THPT trường chuyên, năng khiếu",
      "Thi tuyển môn Năng khiếu"
    ],
    "cutoff_2026_summary": "16-24,52",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://uah.edu.vn",
    "code": "KTS",
    "extraProvinces": [
      "TP. Cần Thơ",
      "Lâm Đồng"
    ],
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HCA",
    "official_name": "Học Viện Chính Trị Công An Nhân Dân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Thôn Lương Châu, Xã Tiên Dược, Sóc Sơn, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvctcand.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Phương thức 1: Tuyển thẳng theo quy chế Bộ GD&ĐT và Bộ Công an",
      "Phương thức 2: Kết hợp chứng chỉ ngoại ngữ quốc tế với kết quả Bài thi đánh giá của Bộ Công an",
      "Phương thức 3: Kết hợp điểm thi tốt nghiệp THPT với kết quả Bài thi đánh giá của Bộ Công an"
    ],
    "cutoff_2026_summary": "20,46 – 24,28 đ (Nam: 20,46 | Nữ: 24,28 · PT3)",
    "cutoff_2025_summary": "21,74-25,21",
    "code": "HCA",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "QSY",
    "official_name": "Khoa Y - ĐHQG TPHCM (ĐH KH Sức Khỏe)",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Khu đô thị ĐHQG TP.HCM, TP. Thủ Đức, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://www.uhsvnu.edu.vn/tuyen-sinh-dao-tao/thong-tin-tuyen-sinh/tu-van-tuyen-sinh/thong-tin-tuyen-sinh-nam-2026-18052026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển tổng hợp ĐHQG-HCM",
      "Điểm ĐGNL ĐHQG-HCM (V-ACT)",
      "Điểm thi tốt nghiệp THPT",
      "Điểm học bạ THPT",
      "Điểm cộng chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "67-82,6/100",
    "cutoff_2025_summary": "18-25,6 (điểm thi tốt nghiệp). 559-896./1200 (điểm thi đánh giá năng lực)",
    "code": "QSY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSQ",
    "official_name": "Trường Đại Học Quốc Tế - ĐHQG TPHCM",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Khu phố 6, Linh Trung, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmiu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển tổng hợp ĐHQG-HCM",
      "Điểm thi tốt nghiệp THPT quy đổi",
      "Điểm ĐGNL ĐHQG-HCM quy đổi",
      "Điểm học bạ THPT quy đổi",
      "Chứng chỉ tiếng Anh quốc tế (IELTS)"
    ],
    "cutoff_2026_summary": "50-73/100",
    "cutoff_2025_summary": "23,44-28,17",
    "code": "QSQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "THV",
    "official_name": "Trường Đại Học Hùng Vương",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Phú Thọ",
    "detailed_address_and_history": "Phường Nông Trang, TP. Việt Trì, Phú Thọ",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://hvu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (TS01)",
      "Xét học bạ THPT (TS02)",
      "Xét kết hợp học bạ và chứng chỉ quốc tế (TS03)",
      "Xét kết hợp điểm thi năng khiếu (TS04, TS05)",
      "Xét tuyển thẳng và cử tuyển/dự bị (TS06, TS07)"
    ],
    "cutoff_2026_summary": "18-26,5",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hvu.edu.vn",
    "code": "THV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "THP",
    "official_name": "Trường Đại Học Hải Phòng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "171 Phan Đăng Lưu, Kiến An, Hải Phòng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://dhhp.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển theo tổ hợp môn THPT",
      "Xét tuyển kết hợp chứng chỉ quốc tế (Phương thức 3)"
    ],
    "cutoff_2026_summary": "17-25,75",
    "cutoff_2025_summary": "15-26/30. 26,5-33,25/40",
    "code": "THP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HCP",
    "official_name": "Học Viện Chính Sách và Phát Triển",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu đô thị Nam An Khánh, Hoài Đức, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://apd.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét kết quả học tập THPT (Học bạ)",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "24,80 – 26,20 (THPT 2026)",
    "cutoff_2025_summary": "26,54-30,2/40. 22-24,73/30",
    "code": "HCP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MHN",
    "official_name": "Trường Đại Học Mở Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà B101 đường Nguyễn Hiền, Bách Khoa, Hai Bà Trưng, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hou.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (Mã 100)",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế IELTS Academic"
    ],
    "cutoff_2026_summary": "17,34-24,26",
    "cutoff_2025_summary": "16-23,75",
    "code": "MHN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LDA",
    "official_name": "Trường Đại Học Công Đoàn",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "169 Tây Sơn, Quang Trung, Đống Đa, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://dhcd.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Quy đổi và cộng điểm chứng chỉ tiếng Anh quốc tế IELTS"
    ],
    "cutoff_2026_summary": "15,09-22,78",
    "cutoff_2025_summary": "18,2-25,25 (điểm thi tốt nghiệp). 23,14-27,47",
    "code": "LDA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HHA",
    "official_name": "Trường Đại Học Hàng Hải Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "484 Lạch Tray, Kênh Dương, Lê Chân, Hải Phòng",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vimaru.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển theo kết quả thi tốt nghiệp THPT",
      "Xét tuyển kết hợp điểm thi THPT và tiêu chí riêng",
      "Xét tuyển chương trình chuẩn quốc tế và liên kết quốc tế (ISE)"
    ],
    "cutoff_2026_summary": "18-24,75",
    "cutoff_2025_summary": "19-23,75/30. 27-28,5/40",
    "code": "HHA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KTA",
    "official_name": "Trường Đại Học Kiến Trúc Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Km 10 đường Nguyễn Trãi, Văn Quán, Hà Đông, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hau.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét kết hợp thi THPT và năng khiếu"
    ],
    "cutoff_2026_summary": "17-23,47/30 25,92-28,27/40",
    "cutoff_2025_summary": "18,6-24,15 (thang 30). 24,85-26,25 (thang 40)",
    "code": "KTA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TDV",
    "official_name": "Trường Đại Học Vinh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "182 Lê Duẩn, Bến Thủy, TP. Vinh, Nghệ An",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://vinhuni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT lớp 12",
      "Xét kết hợp thi THPT và năng khiếu"
    ],
    "cutoff_2026_summary": "16-26,5",
    "cutoff_2025_summary": "16-28,4",
    "code": "TDV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSA",
    "official_name": "Trường Đại Học An Giang",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "An Giang",
    "detailed_address_and_history": "18 Ung Văn Khiêm, Đông Xuyên, Long Xuyên, An Giang",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.agu.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển tổng hợp"
    ],
    "cutoff_2026_summary": "17,50 – 26,00 (THPT 2026)",
    "cutoff_2025_summary": "16-28",
    "code": "QSA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HCH",
    "official_name": "Học Viện Hành Chính và Quản trị công (APAG)",
    "institution_status": "MERGED_RESTRUCTURED",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "77 Nguyễn Chí Thanh, Láng Thượng, Đống Đa, Hà Nội (Kế thừa ĐH Nội vụ DNV)",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://napa.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét tuyển kết hợp (ĐGNL / Chứng chỉ quốc tế)"
    ],
    "cutoff_2026_summary": "23,00 – 25,50 (THPT 2026)",
    "code": "HCH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SPD",
    "official_name": "Trường Đại Học Đồng Tháp",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đồng Tháp",
    "detailed_address_and_history": "783 Phạm Hữu Lầu, Phường 6, TP. Cao Lãnh, Đồng Tháp",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.dthu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (PT 100)",
      "Xét học bạ THPT (PT 200)",
      "Xét tuyển thẳng (PT 301)",
      "Xét ĐGNL ĐHQG TP.HCM (PT 402)",
      "Xét kết quả kỳ thi V-SAT (PT 416)"
    ],
    "cutoff_2026_summary": "15-25,65",
    "cutoff_2025_summary": "15-28,1 (điểm thi tốt nghiệp). 18-29,39 (học bạ). 252,92-422,3/450 (V-SAT). 600-1091,51 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "SPD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHK",
    "official_name": "Trường Khoa học liên ngành và Nghệ thuật Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà G7, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://sis.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét kết quả ĐGNL HSA ĐHQGHN",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét chứng chỉ quốc tế và đối tượng đặc thù",
      "Xét tuyển kết hợp môn Năng khiếu"
    ],
    "cutoff_2026_summary": "20,01-24,5",
    "cutoff_2025_summary": "22,43-26,38",
    "code": "QHK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TTN",
    "official_name": "Trường Đại Học Tây Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đắk Lắk",
    "detailed_address_and_history": "567 Lê Duẩn, Ea Tam, TP. Buôn Ma Thuột, Đắk Lắk",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ttn.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (PT 100)",
      "Xét học bạ THPT (PT 200)",
      "Xét ĐGNL ĐHQG TP.HCM (PT 402)",
      "Xét kết hợp THPT và Năng khiếu (PT 405)",
      "Xét tuyển thẳng (PT 301)",
      "Xét chuyển dự bị đại học (PT 500)"
    ],
    "cutoff_2026_summary": "16,00 – 25,20 (THPT 2026)",
    "cutoff_2025_summary": "21,76-24,13 (điểm thi)",
    "code": "TTN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DQN",
    "official_name": "Trường Đại Học Quy Nhơn",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Gia Lai",
    "detailed_address_and_history": "170 An Dương Vương, Phường Quy Nhơn Nam, Gia Lai",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.qnu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT 3 năm",
      "Xét ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "15-25,5 (thi tốt nghiệp)",
    "cutoff_2025_summary": "15-27,21",
    "code": "DQN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHC",
    "official_name": "Khoa Giáo Dục Thể Chất Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "52 Hồ Đắc Di, An Cựu, TP. Huế",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://fpe.hueuni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT kết hợp năng khiếu",
      "Xét học bạ THPT kết hợp năng khiếu",
      "Tuyển thẳng và ưu tiên xét tuyển",
      "Thi môn năng khiếu thể thao"
    ],
    "cutoff_2026_summary": "19,50 (THPT 2026)",
    "code": "DHC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "GNT",
    "official_name": "Trường Đại Học Sư Phạm Nghệ Thuật Trung Ương",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "18 ngõ 55 Trần Phú, Văn Quán, Hà Đông, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://spnttw.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp thi năng khiếu",
      "Thi tuyển môn năng khiếu nghệ thuật"
    ],
    "cutoff_2026_summary": "18,50 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://spnttw.edu.vn",
    "code": "GNT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDQ",
    "official_name": "Trường Đại Học Kinh Tế – Đại Học Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "71 Ngũ Hành Sơn, Bắc Mỹ An, Ngũ Hành Sơn, Đà Nẵng",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://due.udn.vn/vi-vn/daotao/daotaochitiet/id/22895/cid/3419",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét kết quả thi ĐGNL ĐHQG TP.HCM",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "19-26",
    "cutoff_2025_summary": "20-24",
    "code": "DDQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTF",
    "official_name": "Trường Ngoại Ngữ Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Xã Quyết Thắng, TP. Thái Nguyên",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://sfl.tnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế",
      "Xét kết quả kỳ thi V-SAT",
      "Xét tuyển hoàn thành dự bị đại học"
    ],
    "cutoff_2026_summary": "22,00 – 25,80 (THPT 2026)",
    "code": "DTF",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HLU",
    "official_name": "Trường Đại Học Hạ Long",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Quảng Ninh",
    "detailed_address_and_history": "Số 258 đường Bạch Đằng, Nam Khê, Uông Bí, Quảng Ninh",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://daihochalong.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15-25,3",
    "cutoff_2025_summary": "15-27,32 (theo điểm thi tốt nghiệp)",
    "code": "HLU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DKT",
    "official_name": "Trường Đại Học Hải Dương",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "Khu 8, Phường Tân Hưng, TP. Hải Phòng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://uhd.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "18,00 – 25,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://uhd.edu.vn",
    "code": "DKT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DQB",
    "official_name": "Trường Đại Học Quảng Bình",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Quảng Trị",
    "detailed_address_and_history": "312 Lý Thường Kiệt, Phường Đồng Hới, Quảng Trị",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://qbu.edu.vn/2026/08/diem-trung-tuyen-theo-diem-thi-thpt-doi-voi-cac-nganh-dao-tao-trinh-do-dai-hoc-nam-2026-dot-1/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp thi năng khiếu"
    ],
    "cutoff_2026_summary": "15-24,2",
    "cutoff_2025_summary": "15-23,95",
    "code": "DQB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DPQ",
    "official_name": "Trường Đại Học Phạm Văn Đồng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Quảng Ngãi",
    "detailed_address_and_history": "509 Phan Đình Phùng, TP. Quảng Ngãi",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.pdu.edu.vn/thong-bao-diem-trung-tuyen-dot-1-ky-tuyen-sinh-nam-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT (lớp 10, 11, 12)",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM",
      "Xét tuyển thẳng và dự bị đại học"
    ],
    "cutoff_2026_summary": "15,00 – 22,30 (THPT 2026)",
    "cutoff_2025_summary": "15-27,25 (điểm thi tốt nghiệp). 15-27,75 (học bạ)",
    "code": "DPQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HHT",
    "official_name": "Trường Đại Học Hà Tĩnh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Hà Tĩnh",
    "detailed_address_and_history": "Số 447 đường 26/3, Đại Nài, TP. Hà Tĩnh",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://ts.htu.edu.vn/ts-dh/diem-trung-tuyen-dot-1-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 – 25,50 (THPT 2026)",
    "code": "HHT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DMT",
    "official_name": "Trường Đại học Tài Nguyên và Môi Trường Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 41A đường Phú Diễn, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hunre.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm ĐGNL ĐHQG Hà Nội (HSA)",
      "Quy đổi hoặc cộng điểm chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "15-25",
    "cutoff_2025_summary": "15-26,65 (thi tốt nghiệp). 16-27,32 (học bạ). 70-132,13 (đánh giá năng lực Đại học Quốc gia Hà Nội)",
    "code": "DMT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HCS",
    "official_name": "Học Viện Hành Chính Và Quản Trị Công (phía Nam)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 10 đường 3/2, Quận 10, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://napa.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "HCH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT",
      "Xét tuyển kết hợp ĐGNL hoặc CCQT"
    ],
    "cutoff_2026_summary": "21,50 – 24,25 (THPT 2026)",
    "code": "HCS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NHS",
    "official_name": "Trường Đại Học Ngân Hàng TPHCM (HUB)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "36 Tôn Thất Đạm, Quận 1, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hub.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Phương thức xét tuyển tổng hợp",
      "Xét chứng chỉ quốc tế / Chương trình Tinh hoa"
    ],
    "cutoff_2026_summary": "24,40 – 26,20 (THPT 2026)",
    "code": "NHS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DLX",
    "official_name": "Trường Đại Học Lao Động – Xã Hội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "43 Trần Duy Hưng, Trung Hòa, Cầu Giấy, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ulsa.edu.vn/wp-content/uploads/sites/17/2026/06/Thong-tin-tuyen-sinh-cap-nhat.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (Mã 100)",
      "Xét kết quả học tập bậc THPT (Mã 200)",
      "Xét kết quả Đánh giá năng lực / Đánh giá tư duy (Mã 402)",
      "Xét tuyển thẳng, ưu tiên xét tuyển (Mã 301)",
      "Xét kết quả học tập Dự bị đại học dân tộc (Mã 500)"
    ],
    "cutoff_2026_summary": "17,00 – 24,78 (THPT 2026)",
    "cutoff_2025_summary": "14-24,3",
    "code": "DLX",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DBL",
    "official_name": "Trường Đại Học Bạc Liêu",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Cà Mau",
    "detailed_address_and_history": "Số 178 Võ Thị Sáu, Phường 8, Cà Mau",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.blu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (Mã 100)",
      "Xét kết quả học tập THPT / Học bạ (Mã 200)",
      "Xét tuyển thẳng theo Quy chế BGD&ĐT (Mã 301)",
      "Xét kết quả Đánh giá năng lực ĐHQG TP.HCM (Mã 402)",
      "Kết hợp THPT/Học bạ với điểm thi Năng khiếu (Mã 405, 406)"
    ],
    "cutoff_2026_summary": "15-24,66",
    "cutoff_2025_summary": "15-26,99 (thi tốt nghiệp). 18-27,49 (học bạ). 200-348,85/450 (V-SAT). 550-874,67 (SPT)",
    "code": "DBL",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DQU",
    "official_name": "Trường Đại Học Quảng Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "102 Hùng Vương, Phường Tam Kỳ, TP. Đà Nẵng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://qnamuni.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (Mã 100)",
      "Xét kết quả học tập THPT / Học bạ 3 năm (Mã 200, 502)",
      "Xét tuyển thẳng theo Quy chế BGD&ĐT (Mã 301)",
      "Xét kết quả Đánh giá năng lực ĐHQG-HCM và ĐHSP Hà Nội (Mã 402)",
      "Kết hợp xét tuyển văn hóa/ĐGNL và thi Năng khiếu (Mã 405, 406, 501)"
    ],
    "cutoff_2026_summary": "15,00 – 25,04 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://qnamuni.edu.vn/",
    "code": "DQU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DLS",
    "official_name": "Trường Đại Học Lao Động – Xã Hội (Cơ sở II)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "1018 Tô Ký, Tân Chánh Hiệp, Quận 12, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ldxh.edu.vn/tuyen-sinh-dai-hoc/thong-bao-tuyen-sinh-dai-hoc-he-chinh-quy-nam-2026.html",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "DLX",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026 (Mã 100)",
      "Xét kết quả học tập bậc THPT (Mã 200)",
      "Xét kết quả Đánh giá năng lực / Đánh giá tư duy (Mã 402)",
      "Xét tuyển thẳng, ưu tiên xét tuyển (Mã 301)",
      "Xét kết quả học tập Dự bị đại học dân tộc (Mã 500)"
    ],
    "cutoff_2026_summary": "14,00 – 23,25 (THPT 2026)",
    "code": "DLS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DPY",
    "official_name": "Trường Đại Học Phú Yên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đắk Lắk",
    "detailed_address_and_history": "Số 01 Nguyễn Văn Huyên, Phường Tuy Hòa, Đắk Lắk",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.pyu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển kết hợp / quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 – 24,49 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://pyu.edu.vn",
    "code": "DPY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDP",
    "official_name": "Phân Hiệu Đại Học Đà Nẵng tại Kon Tum",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Quảng Ngãi",
    "detailed_address_and_history": "704 Phan Đình Phùng, Phường Đăk Bla, Quảng Ngãi",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://kontum.udn.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "ĐH Đà Nẵng",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng, cử tuyển và dự bị đại học",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp điểm thi/học bạ và Năng khiếu",
      "Thi tuyển môn Năng khiếu"
    ],
    "cutoff_2026_summary": "15,00 – 24,60 (THPT 2026)",
    "code": "DDP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TDH",
    "official_name": "Trường Đại Học Sư Phạm Thể Dục Thể Thao Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Phụng Châu, Chương Mỹ, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://dhspttdt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi THPT 2026 kết hợp Năng khiếu TDTT",
      "Xét học bạ THPT kết hợp Năng khiếu TDTT",
      "Thi tuyển môn Năng khiếu TDTT"
    ],
    "cutoff_2026_summary": "19,21 – 27,04 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://dhspttdt.edu.vn",
    "code": "TDH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KCC",
    "official_name": "Trường Đại học Kỹ Thuật Công Nghệ Cần Thơ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Số 256 Nguyễn Văn Cừ, Phường Cái Khế, TP. Cần Thơ",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ctuet.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (Mã 100)",
      "Xét học bạ THPT (Mã 200)",
      "Xét tuyển kết hợp 70% học bạ + 30% THPT (Mã 407)",
      "Xét điểm kỳ thi V-SAT (Mã 417)"
    ],
    "cutoff_2026_summary": "15,11 – 23,05 (THPT 2026, 22 ngành)",
    "cutoff_2025_summary": "15,00 – 23,50 (THPT 2025; đối chiếu đề án ctuet.edu.vn)",
    "code": "KCC",
    "ownership_type": "Công lập",
    "official_total_programs": 22,
    "official_program_unit": "ngành",
    "official_scheme_year": 2026,
    "official_thpt_combinations": [
      "A00",
      "A01",
      "A02",
      "A03",
      "A04",
      "B00",
      "B03",
      "B08",
      "C00",
      "C01",
      "C02",
      "C03",
      "C04",
      "C05",
      "C06",
      "C07",
      "C08",
      "D01",
      "D07",
      "D08",
      "D09",
      "D10",
      "D14",
      "D15",
      "X01",
      "X02",
      "X05",
      "X06",
      "X07",
      "X10",
      "X12",
      "X13",
      "X14",
      "X17",
      "X21",
      "X25",
      "X26",
      "X27",
      "X70",
      "X78"
    ]
  },
  {
    "institution_code": "QHQ",
    "official_name": "Trường Quốc Tế - ĐHQG Hà Nội (VNU-IS)",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà G7-G8, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://is.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết hợp chứng chỉ quốc tế",
      "Xét tuyển thẳng",
      "Xét điểm ĐGNL HSA / SAT",
      "Xét kết quả thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "19-21,25",
    "cutoff_2025_summary": "19 - 22,5 (Theo cổng ĐHQG Hà Nội)",
    "code": "QHQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KCN",
    "official_name": "Trường Đại Học Khoa Học Và Công Nghệ Hà Nội (USTH)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Tòa nhà Viện Hàn lâm KH&CN VN, 18 Hoàng Quốc Việt, Cầu Giấy, Hà Nội",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://usth.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Đánh giá năng lực USTH kết hợp phỏng vấn",
      "Xét học bạ / SAT / ACT kết hợp phỏng vấn",
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "20,00 – 24,20 (THPT 2026)",
    "code": "KCN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DCV",
    "official_name": "Trường Đại học Công nghiệp Vinh",
    "institution_status": "PRIVATE",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "Số 26 đường Nguyễn Thái Học, Lê Lợi, TP. Vinh, Nghệ An",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://iuv.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết hợp / Đánh giá năng lực - tư duy"
    ],
    "cutoff_2026_summary": "16,50 – 18,00 (THPT 2026)",
    "cutoff_2025_summary": "15-28,5 (điểm thi tốt nghiệp). 18-29 (học bạ)",
    "code": "DCV",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DVT",
    "official_name": "Đại Học Trà Vinh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "126 Nguyễn Thiện Thành, Phường Hòa Thuận, Vĩnh Long",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.tvu.edu.vn/dai-hoc-tra-vinh-cong-bo-phuong-an-tuyen-sinh-2026-tuyen-7-415-chi-tieu-qua-4-phuong-thuc/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm thi V-SAT",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "16,50 – 24,20 (THPT 2026)",
    "cutoff_2025_summary": "14-22 (điểm thi tốt nghiệp). 18-26,58 (học bạ)",
    "code": "DVT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NLS",
    "official_name": "Trường Đại Học Nông Lâm TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Khu phố 6, Linh Trung, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmuaf.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét kết hợp điểm thi THPT và chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "19-24,85 (thi tốt nghiệp), 18-28,39 (học bạ), 601-868 (V-ACT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://tuyensinh.hcmuaf.edu.vn/",
    "code": "NLS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HVC",
    "official_name": "Học viện Cán bộ TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "324 Chu Văn An, Phường 12, Bình Thạnh, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://hocviencanbo.hochiminhcity.gov.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét kết quả Đánh giá năng lực ĐHQG TP.HCM"
    ],
    "cutoff_2026_summary": "22,45 – 24,80 (THPT 2026)",
    "code": "HVC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "XDA",
    "official_name": "Trường Đại Học Xây Dựng Hà Nội (HUCE)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 55 Giải Phóng, Đồng Tâm, Hai Bà Trưng, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.huce.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "16-28",
    "cutoff_2025_summary": "20,4-27",
    "code": "XDA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SKH",
    "official_name": "Trường Đại Học Sư Phạm Kỹ Thuật Hưng Yên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Dân Tiến, Khoái Châu, Hưng Yên",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.utehy.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét kết quả thi V-SAT, HSA và TSA"
    ],
    "cutoff_2026_summary": "16-26,5",
    "cutoff_2025_summary": "15-26,7 (điểm thi)",
    "code": "SKH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MBS",
    "official_name": "Trường Đại Học Mở TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "97 Võ Văn Tần, Phường 6, Quận 3, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ou.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển chứng chỉ quốc tế",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ"
    ],
    "cutoff_2026_summary": "15,75-25,5",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://ou.edu.vn",
    "code": "MBS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "FBU",
    "official_name": "Trường Đại Học Tài Chính Ngân Hàng Hà Nội",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Tiền Phong, Mê Linh, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://fbu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (PT 100)",
      "Xét học bạ THPT (PT 200)",
      "Xét điểm Đánh giá năng lực HSA (PT 402)"
    ],
    "cutoff_2026_summary": "17-21,5",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://fbu.edu.vn",
    "code": "FBU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "GTA",
    "official_name": "Trường Đại học Công nghệ Giao thông vận tải",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "54 Triều Khúc, Thanh Xuân Nam, Thanh Xuân, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://utt.edu.vn/tuyensinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển theo kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT"
    ],
    "cutoff_2026_summary": "21,00 – 25,00 (THPT 2026)",
    "cutoff_2025_summary": "16-24,5",
    "code": "GTA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MDA",
    "official_name": "Trường Đại Học Mỏ Địa Chất",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 18 Phố Viên, Đức Thắng, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://dkxt.humg.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng HSG / KHKT",
      "Xét điểm Đánh giá tư duy / Đánh giá năng lực",
      "Xét chứng chỉ quốc tế và hồ sơ năng lực"
    ],
    "cutoff_2026_summary": "15,5-24,75",
    "cutoff_2025_summary": "15-25,5",
    "code": "MDA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDL",
    "official_name": "Trường Đại Học Điện Lực (EPU)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "235 Hoàng Quốc Việt, Cổ Nhuế 1, Bắc Từ Liêm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://epu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét kết hợp chứng chỉ tiếng Anh quốc tế và học bạ"
    ],
    "cutoff_2026_summary": "16-24,6",
    "cutoff_2025_summary": "16,5-24,75",
    "code": "DDL",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TDS",
    "official_name": "Trường Đại Học Thể Dục Thể Thao TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Khu phố 6, Linh Trung, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://ush.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi THPT kết hợp Năng khiếu TDTT",
      "Xét học bạ THPT kết hợp Năng khiếu TDTT",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "15,00 – 23,25 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://ush.edu.vn",
    "code": "TDS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DPD",
    "official_name": "Trường Đại Học Phương Đông",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 171 Trung Kính, Yên Hòa, Cầu Giấy, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://phuongdong.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "15-20 (thi tốt nghiệp) 18-22,67 (học bạ) 40-47,7/100 (TSA) 50-73,67 (HSA)",
    "cutoff_2025_summary": "15 (điểm thi) - 18 (học bạ)",
    "code": "DPD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "VLU",
    "official_name": "Trường Đại học Công nghệ kỹ thuật Vĩnh Long",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "73 Nguyễn Huệ, Phường 2, TP. Vĩnh Long",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vlute.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Sử dụng/quy đổi chứng chỉ ngoại ngữ quốc tế trong xét tuyển"
    ],
    "cutoff_2026_summary": "15,00 – 23,85 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vlute.edu.vn",
    "code": "VLU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KTD",
    "official_name": "Trường Đại Học Kiến Trúc Đà Nẵng",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "566 Núi Thành, Hòa Cường Nam, Hải Châu, Đà Nẵng",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://dau.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp năng khiếu Mỹ thuật"
    ],
    "cutoff_2026_summary": "16,5-18 (thi tốt nghiệp) 19-20 (học bạ)",
    "cutoff_2025_summary": "16-18 (điểm thi tốt nghiệp THPT). 19-20 (học bạ)",
    "code": "KTD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DQK",
    "official_name": "Trường Đại Học Kinh Doanh và Công Nghệ Hà Nội (HUBT)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 29A, Ngõ 124, Vĩnh Tuy, Hai Bà Trưng, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hubt.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển theo kết quả thi THPT / hồ sơ chính quy 2026",
      "Xét quy đổi / cộng điểm chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "16,50 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hubt.edu.vn",
    "code": "DQK",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DTK",
    "official_name": "Trường Đại Học Kỹ Thuật Công Nghiệp Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Số 666 Đường 3 Tháng 2, Tích Lương, TP. Thái Nguyên",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://admission.tnut.edu.vn/thong-bao/nganh-va-chi-tieu-tuyen-sinh-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Ưu tiên xét tuyển & quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "16-23,76",
    "cutoff_2025_summary": "16-24,5",
    "code": "DTK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "STS",
    "official_name": "Trường Đại Học Sư Phạm Thể Dục Thể Thao TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "639 Nguyễn Trãi, Phường 11, Quận 5, TP.HCM",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://upes.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết hợp thi Năng khiếu TDTT",
      "Xét tuyển thẳng / Ưu tiên xét tuyển thành tích TDTT"
    ],
    "cutoff_2026_summary": "22,30 – 23,37 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://upes.edu.vn",
    "code": "STS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "UKH",
    "official_name": "Trường Đại học Khánh Hòa",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "01 Nguyễn Chánh, Lộc Thọ, Nha Trang, Khánh Hòa",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://ukh.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (có quy đổi ngoại ngữ)",
      "Xét kết hợp chứng chỉ ngoại ngữ và cộng điểm khuyến khích"
    ],
    "cutoff_2026_summary": "15-24,73 (thi tốt nghiệp), 19,78-30 (học bạ), 503-878 (V-ACT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://ukh.edu.vn",
    "code": "UKH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DSK",
    "official_name": "Trường Đại học Sư phạm Kỹ thuật - Đại học Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "48 Cao Thắng, Thanh Bình, Hải Châu, Đà Nẵng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://ts.udn.vn/files/2026/2026_4_10_49_15_27_dsk_thong_tin_tuyen_sinh_2026_new_09.4.2026_24_ct%C4%91t.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả học tập THPT (Học bạ)",
      "Xét tuyển kết hợp / Đề án riêng",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM",
      "Xét kết quả thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "20,20 – 24,10 (THPT 2026)",
    "code": "DSK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NHB",
    "official_name": "Học Viện Ngân Hàng (Phân Viện Bắc Ninh)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Số 25 Đỗ Trọng Vỹ, Ninh Xá, TP. Bắc Ninh",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hvnh.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "NHH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (có quy đổi IELTS)",
      "Xét tuyển kết hợp Học bạ và Chứng chỉ quốc tế (PTXT 2.1)",
      "Cộng điểm khuyến khích chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "21,19 – 22,75 (THPT 2026)",
    "code": "NHB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHI",
    "official_name": "Khoa Quốc tế - Đại học Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "Số 4 Lê Lợi, Vĩnh Ninh, TP. Huế",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://hueuni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT (có quy đổi/cộng điểm IELTS)",
      "Xét học bạ kết hợp chứng chỉ quốc tế / Xét tuyển kết hợp"
    ],
    "cutoff_2026_summary": "16,50 – 23,50 (THPT 2026)",
    "code": "DHI",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "CMC",
    "official_name": "Trường Đại Học CMC",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 84 phố Duy Tân, Dịch Vọng Hậu, Cầu Giấy, Hà Nội",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://cmc-u.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng bằng chứng chỉ IELTS",
      "Xét tuyển kết hợp quy đổi chứng chỉ ngoại ngữ"
    ],
    "cutoff_2026_summary": "17,03-20,18/30 (thi tốt nghiệp THPT) 25,98-29,72/40 (học bạ) 30,17-43,11/80 (CMC Test)",
    "cutoff_2025_summary": "24-28,66/40 (theo điểm thi tốt nghiệp). 27,2-30,8 (học bạ). 46,1-54,1 (CMC test)",
    "code": "CMC",
    "ownership_type": "Tư thục",
    "extraProvinces": [
      "TP. Hồ Chí Minh"
    ]
  },
  {
    "institution_code": "NTT",
    "official_name": "Trường Đại Học Nguyễn Tất Thành",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "300A Nguyễn Tất Thành, Phường 13, Quận 4, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ntt.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp) 18-23 (học bạ) 550-650 (V-ACT) 70-85 (HSA)",
    "cutoff_2025_summary": "15-20,5 (điểm thi tốt nghiệp THPT). 18-23 (học bạ). 550-650 (điểm đánh giá năng lực Đại học Quốc gia TP HCM). 70-85 (điểm đánh giá năng lực Đại học Quốc gia TP Hà Nội)",
    "code": "NTT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHK",
    "official_name": "Trường Đại Học Kinh Tế - Đại Học Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "99 Hồ Đắc Di, An Cựu, TP. Huế",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hce.edu.vn/5-phuong-thuc-tuyen-sinh-nam-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15 - 21,5 (Theo công bố chung ĐH Huế)",
    "cutoff_2025_summary": "15-20 (điểm thi tốt nghiệp). 600-800/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "DHK",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHD",
    "official_name": "Trường Du Lịch - Đại Học Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "22 Lâm Hoằng, Vỹ Dạ, TP. Huế",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://huht.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển kết hợp quy đổi chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "19,20 – 20,50 (THPT 2026)",
    "code": "DHD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "KGH",
    "official_name": "Trường Sĩ Quan Không Quân",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "Cổng số 3 Sân bay Nha Trang, Nha Trang, Khánh Hòa",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://tsqkq.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực (ĐGNL)",
      "Sơ tuyển quân sự và sức khỏe đặc thù"
    ],
    "cutoff_2026_summary": "23,47 – 23,96 (THPT 2026)",
    "code": "KGH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "DTC",
    "official_name": "Trường Đại học Công Nghệ Thông Tin và Truyền Thông Thái Nguyên (ICTU)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Đường Z115, Xã Quyết Thắng, TP. Thái Nguyên",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ictu.edu.vn/tin-tuc/thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét điểm Đánh giá năng lực / V-SAT",
      "Xét tuyển thẳng & Ưu tiên xét tuyển",
      "Xét tuyển kết hợp chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "18-23",
    "cutoff_2025_summary": "18-23",
    "code": "DTC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HGH",
    "official_name": "Trường Sĩ Quan Phòng Hóa",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Sơn Tây, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqph.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực (ĐGNL)",
      "Sơ tuyển quân sự bắt buộc"
    ],
    "cutoff_2026_summary": "23,96 (THPT 2026)",
    "code": "HGH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "TGH",
    "official_name": "Trường Sĩ Quan Tăng - Thiết Giáp",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Phú Thọ",
    "detailed_address_and_history": "Xã Tam Dương, Phú Thọ",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqttg.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực (ĐGNL)",
      "Sơ tuyển quân sự"
    ],
    "cutoff_2026_summary": "24,05 (THPT 2026)",
    "code": "TGH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HVQ",
    "official_name": "Học Viện Quản Lý Giáo Dục",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "31 Phan Đình Giót, Phương Liệt, Thanh Xuân, Hà Nội",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://khoaquanly.naem.edu.vn/tuyen-sinh-2026-tong-hop-chi-tiet-thong-tin-tuyen-sinh-hoc-vien-quan-ly-giao-duc-nam-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL HSA / TSA / Sư phạm"
    ],
    "cutoff_2026_summary": "16-24",
    "cutoff_2025_summary": "15-25,5 (điểm thi tốt nghiệp). 18-26,4 (học bạ). 14-24,6 (điểm thi đánh giá năng lực ĐH Sư phạm Hà Nội). 53,6-91,3/150 (điểm đánh giá năng lực ĐH Quốc gia Hà Nội). 37,5-63,244 (điểm đánh giá tư ...",
    "code": "HVQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDT",
    "official_name": "Đại Học Duy Tân",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "254 Nguyễn Văn Linh, Thạc Gián, Thanh Khê, Đà Nẵng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh2026.duytan.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét kết quả thi Đánh giá năng lực",
      "Xét kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "17,50 – 23,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://duytan.edu.vn",
    "code": "DDT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DNC",
    "official_name": "Trường Đại học Nam Cần Thơ",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Số 168 Nguyễn Văn Cừ (nối dài), Phường An Bình, TP. Cần Thơ",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.nctu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (Mã 100)",
      "Xét học bạ THPT (Mã 200)",
      "Xét điểm V-SAT / ĐGNL ĐHQG-HCM (Mã 417 / 402)",
      "Xét tuyển kết hợp THPT và Học bạ (Mã 407)",
      "Xét tuyển phương thức quốc tế / chứng chỉ (Mã 411)"
    ],
    "cutoff_2026_summary": "15,00 – 22,00 (THPT 2026: Y khoa/RHM 22,0; Dược 20,0)",
    "cutoff_2025_summary": "15,00 – 22,50 (THPT 2025; Y khoa/RHM 22,5; đối chiếu nctu.edu.vn)",
    "code": "DNC",
    "ownership_type": "Tư thục",
    "official_total_programs": 49,
    "official_program_unit": "ngành ĐH",
    "official_scheme_year": 2026
  },
  {
    "institution_code": "HIU",
    "official_name": "Trường Đại Học Quốc Tế Hồng Bàng",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "215 Điện Biên Phủ, Phường 15, Bình Thạnh, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hiu.vn/xet-tuyen-dai-hoc/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét tuyển và quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp), 18-23 (học bạ), 650-718 (V-ACT)",
    "cutoff_2025_summary": "15-20,5 (điểm thi tốt nghiệp THPT). 18-22,25 (học bạ). 600-700/1200 (đánh giá năng lực Đại học Quốc gia TP HCM). 200-270/450 (V-SAT)",
    "code": "HIU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "TTU",
    "official_name": "Trường Đại học Tân Tạo",
    "institution_status": "PRIVATE",
    "verified_province_city": "Tây Ninh",
    "detailed_address_and_history": "Đại lộ Đại học Tân Tạo, Tân Đức E.City, xã Đức Hòa, Tây Ninh",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://ttu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm Đánh giá năng lực",
      "Xét kết hợp / Chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15-22",
    "cutoff_2025_summary": "15-20,5 (điểm thi tốt nghiệp THPT)",
    "code": "TTU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "TTD",
    "official_name": "Trường Đại Học Thể Dục Thể Thao Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "44 Dũng Sĩ Thanh Khê, Thanh Khê, Đà Nẵng",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://upes3.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết hợp thi Năng khiếu TDTT"
    ],
    "cutoff_2026_summary": "21,00 – 27,63 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://upes3.edu.vn",
    "code": "TTD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DCL",
    "official_name": "Trường Đại Học Cửu Long",
    "institution_status": "PRIVATE",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "Quốc Lộ 1A, Phú Quới, Long Hồ, Vĩnh Long",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.mku.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm thi V-SAT"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp), 18-24 (học bạ), 225-270 (V-SAT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://mku.edu.vn",
    "code": "DCL",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DVL",
    "official_name": "Trường Đại Học Văn Lang",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "69/68 Đặng Thùy Trâm, Phường 13, Bình Thạnh, TP.HCM",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vlu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL / ĐGTD",
      "Xét tuyển kết hợp",
      "Xét tuyển / Quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp), 18-23 (học bạ), 500-750 (V-ACT), 70-90 (HSA), 50-65 (TSA), 200-265 (V-SAT)",
    "cutoff_2025_summary": "15 - 20,5 (điểm thi tốt nghiệp THPT). 18 - 23 (học bạ). 500 - 750/1200 (điểm thi đánh giá năng lực Đại học Quốc gia TP HCM). 200 - 270/450 (V-SAT).",
    "code": "DVL",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DPC",
    "official_name": "Trường Đại Học Phan Châu Trinh",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "09 Nguyễn Gia Thiều, Phường Điện Bàn Đông, TP. Đà Nẵng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://pctu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm thi Đánh giá năng lực",
      "Xét kết hợp chứng chỉ quốc tế (IELTS)"
    ],
    "cutoff_2026_summary": "17,00 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "15-21,75 (điểm thi)",
    "code": "DPC",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "UKB",
    "official_name": "Trường Đại Học Kinh Bắc",
    "institution_status": "PRIVATE",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Phố Phúc Sơn, Phường Vũ Ninh, TP. Bắc Ninh",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ukb.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét điểm Đánh giá năng lực / Đánh giá tư duy"
    ],
    "cutoff_2026_summary": "15,00 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://ukb.edu.vn",
    "code": "UKB",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "ETU",
    "official_name": "Trường Đại Học Hòa Bình",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 8 Bùi Xuân Phái, Mỹ Đình 2, Nam Từ Liêm, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.daihochoabinh.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT và liên thông cùng nhóm ngành",
      "Xét tuyển thẳng",
      "Xét kết hợp học bạ và điểm thi năng khiếu"
    ],
    "cutoff_2026_summary": "15-22",
    "cutoff_2025_summary": "15-20,5",
    "code": "ETU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDN",
    "official_name": "Trường Đại Học Đại Nam",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Số 1 Phố Xốm, Phú Lãm, Hà Đông, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://dainam.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét điểm Đánh giá năng lực / Đánh giá tư duy (HSA)",
      "Xét kết hợp chứng chỉ quốc tế (IELTS)"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp) 18-23 (học bạ) 60-80 (HSA)",
    "cutoff_2025_summary": "15-20,5 (theo điểm thi tốt nghiệp). 18-24 (học bạ)",
    "code": "DDN",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "VTT",
    "official_name": "Trường Đại Học Võ Trường Toản",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Quốc lộ 1A, xã Thạnh Xuân, TP. Cần Thơ",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://vttu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 – 22,00 (THPT 2026, 8 ngành: Y khoa/RHM 22,0; Dược/Luật 20,0; CNTT/Kinh tế 15,0)",
    "cutoff_2025_summary": "15,00 – 22,50 (THPT 2025; đối chiếu vttu.edu.vn)",
    "code": "VTT",
    "ownership_type": "Tư thục",
    "official_total_programs": 8,
    "official_program_unit": "ngành",
    "official_scheme_year": 2026
  },
  {
    "institution_code": "DAD",
    "official_name": "Trường Đại Học Đông Á",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "33 Xô Viết Nghệ Tĩnh, Hòa Cường Nam, Hải Châu, Đà Nẵng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://donga.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét chứng chỉ ngoại ngữ quốc tế kết hợp thi THPT"
    ],
    "cutoff_2026_summary": "16,00 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://donga.edu.vn",
    "code": "DAD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "SNH",
    "official_name": "Trường Sĩ Quan Công Binh - Đại học Ngô Quyền",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "229/88/22 Tuệ Tĩnh, Phường Thủ Dầu Một, TP. Hồ Chí Minh",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqcb.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi Đánh giá năng lực (ĐHQG & Bộ Quốc phòng)",
      "Xét kết quả thi tốt nghiệp THPT",
      "Sơ tuyển Tuyển sinh quân sự bắt buộc"
    ],
    "cutoff_2026_summary": "24,00 (THPT 2026)",
    "code": "SNH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "DCH",
    "official_name": "Trường Sĩ Quan Đặc Công",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Tân Tiến, Chương Mỹ, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqdc.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi Đánh giá năng lực (ĐHQG & Bộ Quốc phòng)",
      "Xét kết quả thi tốt nghiệp THPT",
      "Sơ tuyển Tuyển sinh quân sự bắt buộc"
    ],
    "cutoff_2026_summary": "24,20 (THPT 2026)",
    "code": "DCH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HCB",
    "official_name": "Học viện Kỹ thuật và Công nghệ an ninh (Phía Bắc)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Ninh Xá, Thuận Thành, Bắc Ninh",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvktcnan.bocongan.gov.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Tuyển thẳng (Phương thức 1)",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế và bài thi Bộ Công an (Phương thức 2)",
      "Xét tuyển kết hợp điểm thi tốt nghiệp THPT và bài thi Bộ Công an (Phương thức 3)",
      "Sơ tuyển Công an nhân dân (Phía Bắc)"
    ],
    "cutoff_2026_summary": "23,50 – 25,00 đ (PT3 CAND Phía Bắc)",
    "code": "HCB",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HCN",
    "official_name": "Học viện Kỹ thuật và Công nghệ an ninh (Phía Nam)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Thủ Đức, TP.HCM",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://hvktcnan.bocongan.gov.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "HCB",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Tuyển thẳng (Phương thức 1)",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế và bài thi Bộ Công an (Phương thức 2)",
      "Xét tuyển kết hợp điểm thi tốt nghiệp THPT và bài thi Bộ Công an (Phương thức 3)",
      "Sơ tuyển Công an nhân dân (Phía Nam)"
    ],
    "cutoff_2026_summary": "18,52 (Nam) – 22,48 đ (Nữ · PT3 CAND Phía Nam)",
    "code": "HCN",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "PBH",
    "official_name": "Trường Sĩ Quan Pháo Binh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Trung Sơn Trầm, Thị xã Sơn Tây, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqpb.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển (Phương thức 1)",
      "Xét tuyển kết quả thi Đánh giá năng lực (Phương thức 2)",
      "Xét tuyển điểm thi tốt nghiệp THPT (Phương thức 3)",
      "Sơ tuyển quân sự Bộ Quốc phòng"
    ],
    "cutoff_2026_summary": "23,48 (THPT 2026)",
    "code": "PBH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "KSV",
    "official_name": "Đại học Kinh Tế TPHCM - Phân hiệu Vĩnh Long",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "Số 1B đường Nguyễn Trung Trực, Phường 8, TP. Vĩnh Long",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.ueh.edu.vn/phanhieu-vinlong",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "KSA",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng theo quy định Bộ GD&ĐT (Phương thức 1)",
      "Phương thức xét tuyển tích hợp kết hợp điểm THPT (Phương thức 2)",
      "Xét tuyển tích hợp kết hợp ĐGNL ĐHQG TP.HCM hoặc V-SAT (Phương thức 2)"
    ],
    "cutoff_2026_summary": "60,00 – 67,00 (Xét tuyển kết hợp 2026, thang 100)",
    "code": "KSV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QHD",
    "official_name": "Trường Quản Trị và Kinh Doanh - ĐHQG Hà Nội (HSB)",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Nhà B1, 144 Xuân Thủy, Cầu Giấy, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hsb.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực HSA",
      "Xét tuyển kết hợp đánh giá EQ và điểm thi THPT"
    ],
    "cutoff_2026_summary": "19-20,75",
    "cutoff_2025_summary": "19-21,5",
    "code": "QHD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VGU",
    "official_name": "Trường Đại Học Việt Đức (Vietnamese-German University)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Đường Vành đai 4, Khu phố 4, Phường Thới Hòa, TP. Hồ Chí Minh",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vgu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển bằng bài thi TestAS",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét chứng chỉ/bằng THPT quốc tế",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "18-26,01 (thi tốt nghiệp), 7,85-9,21 (học bạ)",
    "cutoff_2025_summary": "19-26,5",
    "code": "VGU",
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "TLS",
    "official_name": "Trường Đại Học Thủy Lợi (Cơ sở 2)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 2 đường Trường Sa, Phường 17, Bình Thạnh, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tlus.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "TLA",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp học bạ THPT và điều kiện ưu tiên"
    ],
    "cutoff_2026_summary": "15,00 – 21,50 (THPT 2026)",
    "code": "TLS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SDU",
    "official_name": "Trường Đại học Sao Đỏ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "Số 24 phố Thái Học 2, Phường Chu Văn An, TP. Hải Phòng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://saodo.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT 3 năm",
      "Xét điểm ĐGNL (HSA) hoặc ĐGTD (TSA)",
      "Xét tuyển kết hợp chứng chỉ quốc tế / tiêu chí khác"
    ],
    "cutoff_2026_summary": "15-26,18 (thi tốt nghiệp), 18-27,71 (học bạ), 54-102 (HSA), 38,92-62,57 (TSA)",
    "cutoff_2025_summary": "15-26,1 (điểm thi)",
    "code": "SDU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "PCS",
    "official_name": "Học viện Phòng cháy chữa cháy (phía Nam)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Xã An Phước, Long Thành, Đồng Nai (Cơ sở Phía Nam)",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://daihocpccc.bca.gov.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "PCH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng (PT1)",
      "Xét kết hợp chứng chỉ ngoại ngữ quốc tế & Bài thi ĐG Bộ Công an (PT2)",
      "Xét kết hợp điểm thi THPT & Bài thi ĐG Bộ Công an (PT3)",
      "Xét điểm thi tốt nghiệp THPT (Hệ dân sự)",
      "Xét học bạ THPT (Hệ dân sự)",
      "Sơ tuyển & Bài thi đánh giá của Bộ Công an (tại Đồng Nai / Phía Nam)"
    ],
    "cutoff_2026_summary": "15,00 (Dân sự) – 20,28 đ (Hệ CAND Phía Nam)",
    "code": "PCS",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "PCH",
    "official_name": "Học viện Phòng cháy chữa cháy và Cứu nạn cứu hộ",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "243 Khuất Duy Tiến, Thanh Xuân Bắc, Thanh Xuân, Hà Nội",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://daihocpccc.bca.gov.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng (Phương thức 1)",
      "Xét kết hợp chứng chỉ ngoại ngữ quốc tế (Phương thức 2)",
      "Xét kết hợp điểm thi THPT & Bài thi ĐG Bộ Công an (Phương thức 3)",
      "Sơ tuyển & Kỳ thi đánh giá của Bộ Công an (tại Hà Nội)"
    ],
    "cutoff_2026_summary": "15,00 (Dân sự) – 21,48 đ (Hệ CAND Phía Bắc)",
    "code": "PCH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "NLN",
    "official_name": "Phân hiệu Đại học Nông Lâm TPHCM tại Ninh Thuận",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "Xã Ninh Phước, Khánh Hòa",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://phnt.hcmuaf.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "NLS",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét kết hợp chứng chỉ tiếng Anh quốc tế"
    ],
    "cutoff_2026_summary": "16,00 – 19,75 (THPT 2026)",
    "code": "NLN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTD",
    "official_name": "Trường Đại Học Tây Đô",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Cần Thơ",
    "detailed_address_and_history": "Số 68 Trần Chiên, KV Thạnh Mỹ, Phường Cái Răng, TP. Cần Thơ",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://ts.tdu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT (Mã 100)",
      "Xét học bạ THPT (Mã 200)",
      "Xét điểm ĐGNL ĐHQG-HCM (Mã 402)",
      "Xét điểm thi V-SAT (Mã 417)",
      "Xét tuyển thẳng & kết hợp phỏng vấn/chứng chỉ"
    ],
    "cutoff_2026_summary": "15,00 – 20,00 (THPT 2026, 29 ngành; Học bạ 16,5–21,8; ĐGNL 500–600; V-SAT 225–270)",
    "cutoff_2025_summary": "16,5-21 (học bạ) - 15-19 (thi tốt nghiệp). 500-600/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM). 225-270/450 (V-SAT)",
    "code": "DTD",
    "ownership_type": "Tư thục",
    "official_total_programs": 29,
    "official_program_unit": "ngành",
    "official_scheme_year": 2026
  },
  {
    "institution_code": "DKC",
    "official_name": "Trường Đại học Công Nghệ TPHCM (HUTECH)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "475A Điện Biên Phủ, Phường 25, Bình Thạnh, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://www.hutech.edu.vn/tuyensinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét tuyển ĐGNL ĐHQG TP.HCM",
      "Xét tuyển kết quả thi V-SAT",
      "Xét tuyển chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15-22",
    "cutoff_2025_summary": "15-19",
    "code": "DKC",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDU",
    "official_name": "Trường Đại Học Đông Đô",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Tòa nhà Đông Đô, 60B Nguyễn Huy Tưởng, Thanh Xuân, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hdiu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển học bạ THPT",
      "Xét kết hợp học bạ và chứng chỉ quốc tế (PT410)"
    ],
    "cutoff_2026_summary": "15,50 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hdiu.edu.vn",
    "code": "DDU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DLH",
    "official_name": "Trường Đại Học Lạc Hồng",
    "institution_status": "PRIVATE",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Số 10 Huỳnh Văn Nghệ, Bửu Long, TP. Biên Hòa, Đồng Nai",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.lhu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết hợp / riêng theo đề án trường",
      "Xét tuyển ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "15-20 (thi tốt nghiệp) 18-24 (học bạ) 600-700 (V-ACT) 225-270 (V-SAT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://lhu.edu.vn",
    "code": "DLH",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDB",
    "official_name": "Trường Đại Học Thành Đông",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "Số 3 đường Vũ Công Đán, Phường Tứ Minh, TP. Hải Phòng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://thanhdong.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng học sinh đạt giải quốc gia, quốc tế",
      "Xét tuyển học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT"
    ],
    "cutoff_2026_summary": "15,50 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://thanhdong.edu.vn",
    "code": "DDB",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHA",
    "official_name": "Trường Đại học Luật Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "Đường Võ Văn Kiệt, An Tây, TP. Huế",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://hul.edu.vn/vi/news/detail/cac-phuong-thuc-tuyen-sinh-va-to-hop-xet-tuyen-vao-truong-dai-hoc-luat-dai-hoc-hue-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "21,75 (thi tốt nghiệp)",
    "cutoff_2025_summary": "22 (điểm thi) - 23,5 (học bạ)",
    "code": "DHA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DYD",
    "official_name": "Trường Đại Học Yersin Đà Lạt",
    "institution_status": "PRIVATE",
    "verified_province_city": "Lâm Đồng",
    "detailed_address_and_history": "Số 27 Tôn Thất Tùng, Phường 8, TP. Đà Lạt, Lâm Đồng",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://yersin.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "16,50 – 22,50 (THPT 2026)",
    "cutoff_2025_summary": "15,5-19 (điểm thi)",
    "code": "DYD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "TDD",
    "official_name": "Trường Đại học Thành Đô",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Km 15, Quốc lộ 32, Kim Chung, Hoài Đức, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.thanhdo.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét kết quả đánh giá năng lực / đánh giá tư duy"
    ],
    "cutoff_2026_summary": "16-20",
    "cutoff_2025_summary": "16-19 (thi tốt nghiệp THPT). 18-24 (học bạ)",
    "code": "TDD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DBD",
    "official_name": "Trường Đại Học Bình Dương",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "504 Đại lộ Bình Dương, Phường Phú Lợi, TP. Hồ Chí Minh",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.bdu.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển đại học chính quy Khóa 29 (nguyện vọng hệ thống)",
      "Xét tuyển các đợt bổ sung năm 2026"
    ],
    "cutoff_2026_summary": "16,00 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://bdu.edu.vn",
    "code": "DBD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DTV",
    "official_name": "Trường Đại Học Lương Thế Vinh",
    "institution_status": "PRIVATE",
    "verified_province_city": "Ninh Bình",
    "detailed_address_and_history": "Phường Lộc Hạ, Ninh Bình",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://www.ltvu.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển thí sinh tốt nghiệp trung cấp, cao đẳng, đại học"
    ],
    "cutoff_2026_summary": "15,00 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://ltvu.edu.vn",
    "code": "DTV",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "VJU",
    "official_name": "Trường Đại học Việt Nhật - ĐHQG Hà Nội",
    "institution_status": "VNU_MEMBER",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Đường Lưu Hữu Phước, Mỹ Đình 1, Nam Từ Liêm / KĐT ĐHQGHN Hòa Lạc, Hà Nội",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://vju.vnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp và quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "20-21,25",
    "cutoff_2025_summary": "20-22",
    "code": "VJU",
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "BVU",
    "official_name": "Trường Đại Học Bà Rịa – Vũng Tàu",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 80 Trương Công Định, Phường 3, TP. Hồ Chí Minh",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.bvu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm thi đánh giá năng lực",
      "Xét tuyển tổng hợp"
    ],
    "cutoff_2026_summary": "15,00 – 20,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://bvu.edu.vn",
    "code": "BVU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHN",
    "official_name": "Trường Đại Học Nghệ Thuật Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "10 Phan Chu Trinh, Vĩnh Ninh, TP. Huế",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hueuni.edu.vn/News/Detail/cac-phuong-thuc-tuyen-sinh-dai-hoc-he-chinh-quy-cua-dai-hoc-hue-nam-2026_20260226073154",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi THPT/ĐGNL kết hợp thi năng khiếu",
      "Xét học bạ THPT kết hợp thi năng khiếu",
      "Thi đánh giá năng lực năng khiếu mỹ thuật"
    ],
    "cutoff_2026_summary": "19,12-23,02 (thi tốt nghiệp)",
    "cutoff_2025_summary": "18-20,5 (điểm thi). 20,25-22,75 (học bạ)",
    "code": "DHN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MIT",
    "official_name": "Trường Đại học Công nghệ Miền Đông (MIT University)",
    "institution_status": "PRIVATE",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Quốc Lộ 1A, Khu phố Trần Hưng Đạo, Dầu Giây, Thống Nhất, Đồng Nai",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://mit.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG-HCM",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "15,50 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://mit.vn",
    "code": "MIT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "FPT",
    "official_name": "Trường Đại Học FPT",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu CNC Hòa Lạc, Km 29 Đại lộ Thăng Long, Thạch Thất, Hà Nội (và TP.HCM, Đà Nẵng, Cần Thơ, Quy Nhơn)",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://daihoc.fpt.edu.vn/tuyen-sinh/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG-HCM",
      "Xét điểm thi V-SAT"
    ],
    "cutoff_2026_summary": "19,00 – 22,00 (THPT/SchoolRank 2026)",
    "cutoff_2025_summary": "21.00 – 22.50 đ (THPT · Top50 SchoolRank)",
    "code": "FPT",
    "extraProvinces": [
      "TP. Hồ Chí Minh",
      "TP. Đà Nẵng",
      "TP. Cần Thơ",
      "Gia Lai"
    ],
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DKB",
    "official_name": "Trường Đại Học Kinh Tế Kỹ Thuật Bình Dương (BETU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "333 Thuận Giao 16, Phường Thuận Giao, TP. Hồ Chí Minh",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://ktkt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét điểm ĐGNL ĐHQG-HCM & ĐHSP Hà Nội",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "15-20",
    "cutoff_2025_summary": "14-19 (điểm thi)",
    "code": "DKB",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "UEF",
    "official_name": "Trường Đại Học Kinh Tế Tài Chính TPHCM",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "141-145 Điện Biên Phủ, Phường 15, Bình Thạnh, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://uef.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét điểm ĐGNL ĐHQG-HCM",
      "Xét điểm kỳ thi V-SAT"
    ],
    "cutoff_2026_summary": "17,50 – 19,50 (THPT 2026)",
    "code": "UEF",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "HTY",
    "official_name": "Học viện Tài chính - Phân hiệu Hưng Yên",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Xã Trưng Trắc, Văn Lâm, Hưng Yên",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://phhy.hvtc.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "HTC",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "17,07 – 21,00 (THPT 2026)",
    "code": "HTY",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TTG",
    "official_name": "Trường Đại Học Tiền Giang",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đồng Tháp",
    "detailed_address_and_history": "119 Ấp Bắc, Phường Đạo Thạnh, Đồng Tháp",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tgu.edu.vn/topic/?19966",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét kết quả học tập THPT (Học bạ)",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM / V-SAT",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "15,00 – 21,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://tgu.edu.vn",
    "code": "TTG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTE",
    "official_name": "Trường Đại học Kinh tế và Quản trị kinh doanh Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Phường Thịnh Đán, TP. Thái Nguyên",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.tueba.edu.vn/bai-viet/Thong-Tin-Tuyen-Sinh-Dai-Hoc--Chinh-Quy-Nam-2026-%28Cap-Nhat%29-146.html",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế (IELTS)"
    ],
    "cutoff_2026_summary": "17-19,5",
    "cutoff_2025_summary": "17-19,5",
    "code": "DTE",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "PVU",
    "official_name": "Trường Đại Học Dầu Khí Việt Nam (PVU)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 762 Cách Mạng Tháng Tám, Phường Long Toàn, TP. Hồ Chí Minh",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://pvu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển đại học hệ chính quy năm 2026",
      "Hệ đào tạo liên kết quốc tế 2+3 (PVU - NMT Hoa Kỳ)"
    ],
    "cutoff_2026_summary": "21,50 – 22,50 (THPT 2026)",
    "code": "PVU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DNT",
    "official_name": "Trường Đại Học Ngoại Ngữ Tin Học TPHCM (HUFLIT)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "828 Sư Vạn Hạnh, Phường 13, Quận 10, TP.HCM",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://huflit.edu.vn/vi/tin-tuc/diem-chuan-huflit-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "15-20",
    "cutoff_2025_summary": "15-17 (theo điểm thi tốt nghiệp). 18-20 (xét học bạ). 500-600/1200 (điểm thi đánh giá năng lực Đại học Quốc gia TP HCM",
    "code": "DNT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "SKV",
    "official_name": "Trường Đại Học Sư Phạm Kỹ Thuật Vinh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "Số 117 Nguyễn Viết Xuân, Hưng Dũng, TP. Vinh, Nghệ An",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://vuted.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL, ĐGTD và V-SAT"
    ],
    "cutoff_2026_summary": "17,50 – 21,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vuted.edu.vn",
    "code": "SKV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "CEA",
    "official_name": "Trường Đại học Nghệ An",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "Thành phố Vinh, Nghệ An",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://nauni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét điểm ĐGNL / Đánh giá tư duy",
      "Xét tuyển kết hợp môn năng khiếu"
    ],
    "cutoff_2026_summary": "16,00 – 23,00 (THPT 2026)",
    "code": "CEA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LNH",
    "official_name": "Trường Đại Học Lâm nghiệp (VNUF)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Thị trấn Xuân Mai, Chương Mỹ, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vnuf.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét điểm ĐGNL và Đánh giá tư duy",
      "Xét tuyển kết hợp môn năng khiếu"
    ],
    "cutoff_2026_summary": "16,00 – 20,50 (THPT 2026)",
    "code": "LNH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DVH",
    "official_name": "Trường Đại Học Văn Hiến",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "665-667-669 Điện Biên Phủ, Phường 1, Quận 3, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://vhu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển kết hợp năng khiếu",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "15,00 – 20,00 (THPT 2026)",
    "cutoff_2025_summary": "15-17 (điểm thi tốt nghiệp). 17-19,5 (học bạ). 600/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "DVH",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DQT",
    "official_name": "Trường Đại Học Quang Trung",
    "institution_status": "PRIVATE",
    "verified_province_city": "Gia Lai",
    "detailed_address_and_history": "130 Trần Hưng Đạo, Phường Quy Nhơn, Gia Lai",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://qtu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "15,00 – 17,00 (THPT 2026)",
    "cutoff_2025_summary": "13-17 (điểm thi). 18-18,5 (học bạ)",
    "code": "DQT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "HSU",
    "official_name": "Trường Đại Học Hoa Sen",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Số 8 Nguyễn Văn Tráng, Bến Thành, Quận 1, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hoasen.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng bằng chứng chỉ ngoại ngữ quốc tế",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM"
    ],
    "cutoff_2026_summary": "15-20 (thi tốt nghiệp THPT) 18-22,45 (học bạ) 600 (V-ACT) 75 (HSA)",
    "cutoff_2025_summary": "15-16 (điểm thi tốt nghiệp THPT). 18-19,45 (học bạ). 600-652/1200 (điểm đánh giá năng lực Đại học Quốc gia TP HCM). 67-73/150 (điểm đánh giá năng lực Đại học Quốc gia Hà Nội)",
    "code": "HSU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DPT",
    "official_name": "Trường Đại Học Phan Thiết",
    "institution_status": "PRIVATE",
    "verified_province_city": "Lâm Đồng",
    "detailed_address_and_history": "225 Nguyễn Thông, Phường Phú Thủy, Lâm Đồng",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ts.upt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "15,00 – 20,00 (THPT 2026)",
    "cutoff_2025_summary": "15-19 (học bạ) - 15-17 (điểm thi tốt nghiệp). 500-550/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "DPT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DVP",
    "official_name": "Trường Đại Học Trưng Vương",
    "institution_status": "PRIVATE",
    "verified_province_city": "Phú Thọ",
    "detailed_address_and_history": "Xã Tam Dương, Phú Thọ",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tvu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng",
      "Xét kết quả thi ĐGNL / ĐGTD"
    ],
    "cutoff_2026_summary": "15,00 – 20,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://tvu.edu.vn",
    "code": "DVP",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "YDD",
    "official_name": "Trường Đại Học Điều Dưỡng Nam Định",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Ninh Bình",
    "detailed_address_and_history": "257 Hàn Thuyên, Phường Vị Xuyên, Ninh Bình",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://ndun.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi ĐGNL ĐHQG Hà Nội (HSA)"
    ],
    "cutoff_2026_summary": "19,00 – 19,50 (THPT 2026)",
    "cutoff_2025_summary": "15-21 (điểm thi tốt nghiệp). 19-25 (học bạ). 58-75/150 (điểm đánh giá năng lực ĐH Quốc gia Hà Nội)",
    "code": "YDD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "THU",
    "official_name": "Trường Đại học Y khoa Tokyo Việt Nam",
    "institution_status": "PRIVATE",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Khu đô thị Ecopark, Xuân Quan, Văn Giang, Hưng Yên",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://tokyo-human.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi ĐGNL (HSA / SPT)"
    ],
    "cutoff_2026_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "cutoff_2025_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "code": "THU",
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "DCD",
    "official_name": "Trường Đại Học Công Nghệ Đồng Nai (DNTU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Đường Nguyễn Khuyến, KP5, Trảng Dài, Biên Hòa, Đồng Nai",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://dntu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng",
      "Xét kết quả thi ĐGNL ĐHQG TP.HCM"
    ],
    "cutoff_2026_summary": "15 điểm (Mức chuẩn công bố)",
    "cutoff_2025_summary": "17,33-22,8",
    "code": "DCD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "EIU",
    "official_name": "Trường Đại Học Quốc Tế Miền Đông (EIU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Đường Nam Kỳ Khởi Nghĩa, Phường Bình Dương, TP. Hồ Chí Minh",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://eiu.edu.vn/tuyen-sinh",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Quy đổi chứng chỉ quốc tế IELTS"
    ],
    "cutoff_2026_summary": "18-21",
    "cutoff_2025_summary": "15-17 (điểm thi tốt nghiệp). 18-19,5 (học bạ). 600/1200 (điểm thi đánh giá năng lực ĐH Quốc gia TP HCM)",
    "code": "EIU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDV",
    "official_name": "Viện nghiên cứu và đào tạo Việt Anh - Đại học Đà Nẵng (VNUK)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "158A Lê Lợi, Hải Châu 1, Hải Châu, Đà Nẵng",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vnuk.udn.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét điểm ĐGNL (ĐHQG TP.HCM & ĐHQG Hà Nội)",
      "Xét tuyển kết hợp chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "18,50 – 22,00 (THPT 2026)",
    "code": "DDV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TDB",
    "official_name": "Trường Đại Học Thể Dục Thể Thao Bắc Ninh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Phường Trang Hạ, Thị xã Từ Sơn, Bắc Ninh",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://upes1.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi THPT kết hợp thi năng khiếu",
      "Xét học bạ THPT kết hợp thi năng khiếu",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Thi tuyển môn năng khiếu TDTT"
    ],
    "cutoff_2026_summary": "18,37 – 27,25 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://upes1.edu.vn",
    "code": "TDB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHE",
    "official_name": "Khoa Kỹ thuật và Công nghệ - Đại học Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "01 Điện Biên Phủ, Vĩnh Ninh, TP. Huế",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hueuni.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét học bạ THPT",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế",
      "Xét điểm ĐGNL ĐHQG TP.HCM"
    ],
    "cutoff_2026_summary": "18,00 – 21,50 (THPT 2026)",
    "code": "DHE",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTB",
    "official_name": "Trường Đại Học Thái Bình",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Phường Trà Lý, Hưng Yên",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tbu.edu.vn/thong-bao-thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2026-073631.html",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển thẳng học sinh đạt giải quốc gia, quốc tế",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết quả Đánh giá năng lực ĐHQG Hà Nội (HSA)",
      "Xét tuyển kết quả Đánh giá tư duy ĐHBK Hà Nội (TSA)",
      "Xét tuyển kết quả Đánh giá năng lực ĐHSP Hà Nội (SPT)"
    ],
    "cutoff_2026_summary": "16,75 – 18,25 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://tbu.edu.vn",
    "code": "DTB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HVD",
    "official_name": "Học Viện Dân Tộc",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu đô thị Dream Town, Tây Mỗ, Nam Từ Liêm, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://vaea.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Tiếp nhận học sinh hệ dự bị đại học"
    ],
    "cutoff_2026_summary": "15.00 đ (THPT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vaea.edu.vn",
    "code": "HVD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHT",
    "official_name": "Trường Đại Học Khoa Học Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "77 Nguyễn Huệ, Phú Nhuận, TP. Huế",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.husc.edu.vn/thongbao.php?id=63",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng, ưu tiên xét tuyển (XTT)",
      "Xét tuyển kết quả thi tốt nghiệp THPT",
      "Xét kết quả học tập cấp THPT (Học bạ)",
      "Xét tuyển kết quả thi Đánh giá năng lực",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ hoặc môn Năng khiếu"
    ],
    "cutoff_2026_summary": "18,19-24,36 (thi tốt nghiệp)",
    "cutoff_2025_summary": "15,5-22 (điểm thi). 18,16-23,5 (học bạ)",
    "code": "DHT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTZ",
    "official_name": "Trường Đại Học Khoa Học Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Xã Quyết Thắng, TP. Thái Nguyên",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://tuyensinh.tnus.edu.vn/uploads/docs/2026/07/cap-nhat-thong-tin-tuyen-sinh-dai-hoc-chinh-quy-nam-2026.pdf",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi THPT 2026",
      "Xét tuyển kết quả học bạ THPT",
      "Xét tuyển thẳng theo Quy chế Bộ GD&ĐT",
      "Xét tuyển kết quả thi V-SAT trên máy tính",
      "Xét tuyển kết quả HSA và TSA",
      "Xét tuyển cử tuyển và dự bị đại học"
    ],
    "cutoff_2026_summary": "17-22,5",
    "cutoff_2025_summary": "16-20,25",
    "code": "DTZ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "HDT",
    "official_name": "Trường Đại Học Hồng Đức",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thanh Hóa",
    "detailed_address_and_history": "565 Quang Trung, Đông Vệ, TP. Thanh Hóa",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://hdu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết quả ĐGNL / ĐGTD",
      "Xét tuyển thẳng & ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "15-27,92",
    "cutoff_2025_summary": "16-28,38",
    "code": "HDT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DNU",
    "official_name": "Trường Đại Học Đồng Nai",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Số 4 Lê Quý Đôn, Tân Hiệp, TP. Biên Hòa, Đồng Nai",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://dnpu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết hợp THPT và chứng chỉ quốc tế",
      "Xét kết hợp môn năng khiếu"
    ],
    "cutoff_2026_summary": "20,3-26,04",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://dnpu.edu.vn",
    "code": "DNU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LNS",
    "official_name": "Phân hiệu Đại Học Lâm nghiệp tại Đồng Nai",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Thị trấn Trảng Bom, Trảng Bom, Đồng Nai",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vnuf2.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "LNH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT 3 năm",
      "Xét kết quả ĐGNL ĐHQG TP.HCM",
      "Xét tuyển kết hợp"
    ],
    "cutoff_2026_summary": "18,75 – 20,75 (THPT 2026)",
    "code": "LNS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTM",
    "official_name": "Trường Đại học Tài Nguyên và Môi Trường TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "236B Lê Văn Sỹ, Phường 1, Tân Bình, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.hcmunre.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết quả ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng & ưu tiên xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "16,50 – 22,00 (THPT 2026)",
    "code": "DTM",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NTU",
    "official_name": "Trường Đại Học Nguyễn Trãi",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "28A Lê Trọng Tấn, La Khê, Hà Đông, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ntu-hn.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT lớp 12",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT",
      "Xét tuyển thẳng theo đề án riêng của trường",
      "Xét kết hợp thi THPT và năng khiếu",
      "Xét kết hợp học bạ và năng khiếu"
    ],
    "cutoff_2026_summary": "15 (thi tốt nghiệp) 18 (học bạ)",
    "cutoff_2025_summary": "15-17,7 (điểm thi)",
    "code": "NTU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "CCM",
    "official_name": "Trường Đại học Công nghiệp và Thương mại Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "54 phố Triều Khúc, Thanh Xuân, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://cuit.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét học bạ THPT",
      "Xét điểm thi ĐGNL HSA ĐHQG Hà Nội",
      "Xét kết hợp / quy đổi chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "16,00 – 20,00 (THPT 2026)",
    "code": "CCM",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VUI",
    "official_name": "Trường Đại Học Công Nghiệp Việt Trì",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Phú Thọ",
    "detailed_address_and_history": "Số 9 đường Tiên Sơn, Tiên Cát, TP. Việt Trì, Phú Thọ",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vui.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm thi ĐGNL HSA hoặc ĐGTD TSA",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "15 điểm (Mức chuẩn công bố)",
    "cutoff_2025_summary": "15 (điểm thi tốt nghiệp) - 18 (học bạ)",
    "code": "VUI",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "QSP",
    "official_name": "Phân hiệu Đại học Quốc gia TPHCM tại Bến Tre",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "99A Quốc lộ 60, KP1, Phường Phú Tân, Vĩnh Long",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vnuhcm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "ĐHQG-HCM",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét điểm thi ĐGNL ĐHQG-HCM (V-ACT)",
      "Xét tuyển kết hợp học bạ và chứng chỉ ngoại ngữ"
    ],
    "cutoff_2026_summary": "17,50 (THPT 2026)",
    "code": "QSP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DHL",
    "official_name": "Trường Đại Học Nông Lâm Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "102 Phùng Hưng, Thuận Thành, TP. Huế",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.huaf.edu.vn/thong-bao-dang-ky-xet-tuyen-dai-hoc-he-chinh-quy-nam-2026/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "18-21,75 (thi tốt nghiệp)",
    "cutoff_2025_summary": "15-19,5 (điểm thi). 18-21,94 (học bạ)",
    "code": "DHL",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTQ",
    "official_name": "Khoa Quốc Tế - Đại Học Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Phường Tích Lương, TP. Thái Nguyên",
    "primary_sector": "NGON_NGU_QUOC_TE",
    "official_scheme_or_cutoff_url": "https://is.tnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét tuyển kết hợp / Quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "16,00 – 21,00 (THPT 2026)",
    "code": "DTQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "SIU",
    "official_name": "Trường Đại học Quốc Tế Sài Gòn (SIU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "8C & 16 Tống Hữu Định, Thảo Điền, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://siu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển học bạ THPT",
      "Xét tuyển điểm thi tốt nghiệp THPT",
      "Xét tuyển kết quả ĐGNL ĐHQG-HCM"
    ],
    "cutoff_2026_summary": "15,00 – 18,00 (THPT 2026)",
    "code": "SIU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DCA",
    "official_name": "Trường Đại học Intracom (tiền thân Chu Văn An)",
    "institution_status": "PRIVATE",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Khu Đại học Phố Hiến, Tiên Lữ, Hưng Yên & Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://intracom.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm ĐGNL / Đánh giá tư duy",
      "Xét tuyển kết hợp / Quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15,50 – 18,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://intracom.edu.vn",
    "code": "DCA",
    "extraProvinces": [
      "TP. Hà Nội"
    ],
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DLA",
    "official_name": "Trường Đại Học Kinh Tế Công Nghiệp Long An",
    "institution_status": "PRIVATE",
    "verified_province_city": "Tây Ninh",
    "detailed_address_and_history": "Số 934 Quốc lộ 1A, Phường Khánh Hậu, Tây Ninh",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.daihoclongan.edu.vn/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét tuyển thẳng Bộ GD&ĐT",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 – 18,56 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://lae.edu.vn",
    "code": "DLA",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DBH",
    "official_name": "Trường Đại Học Quốc Tế Bắc Hà",
    "institution_status": "PRIVATE",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Đường Nguyễn Văn Cừ, Đình Bảng, Từ Sơn, Bắc Ninh",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://biu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết hợp / Đánh giá năng lực"
    ],
    "cutoff_2026_summary": "16,50 – 18,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://biu.edu.vn",
    "code": "DBH",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "SKN",
    "official_name": "Trường Đại Học Sư Phạm Kỹ Thuật Nam Định",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Ninh Bình",
    "detailed_address_and_history": "Phù Nghĩa, Phường Lộc Hạ, Ninh Bình",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://nute.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT (6 học kỳ)",
      "Xét điểm ĐGNL (HSA, SPT) & ĐGTD (TSA)",
      "Xét tuyển thẳng Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "17,80 – 20,20 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://nute.edu.vn",
    "code": "SKN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NLG",
    "official_name": "Phân hiệu Đại học Nông Lâm TPHCM tại Gia Lai",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Gia Lai",
    "detailed_address_and_history": "Đường Trần Nhật Duật, Diên Phú, TP. Pleiku, Gia Lai",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://phgl.hcmuaf.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "NLS",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "16,00 – 21,00 (THPT 2026)",
    "code": "NLG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTN",
    "official_name": "Trường Đại Học Nông Lâm Thái Nguyên",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Xã Quyết Thắng, TP. Thái Nguyên",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.tuaf.edu.vn/cauhoithuonggap/index.php",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển Chương trình Tiên tiến Quốc tế (AEP) / Chứng chỉ IELTS"
    ],
    "cutoff_2026_summary": "17,00 – 19,00 (THPT 2026)",
    "cutoff_2025_summary": "15 điểm (Mức chuẩn công bố)",
    "code": "DTN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "UMT",
    "official_name": "Trường Đại học Quản lý và công nghệ TPHCM (UMT)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "Đường 60-CL, Khu đô thị Cát Lái, Cát Lái, TP. Thủ Đức, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://umt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm thi ĐGNL ĐHQG TP.HCM 2026",
      "Xét điểm thi V-SAT",
      "Xét tuyển trình độ tương đương / Chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "16,50 – 18,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://umt.edu.vn",
    "code": "UMT",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DCQ",
    "official_name": "Trường Đại Học Công Nghệ và Quản Lý Hữu Nghị",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Lô 1-4, Cụm tiểu thủ công nghiệp Hai Bà Trưng, Hoàng Mai, Hà Nội",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://utm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT (6 học kỳ)",
      "Xét điểm Đánh giá năng lực"
    ],
    "cutoff_2026_summary": "16,50 – 18,25 (THPT 2026)",
    "cutoff_2025_summary": "16 (điểm thi) - 20 (học bạ)",
    "code": "DCQ",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHQ",
    "official_name": "Phân Hiệu Đại Học Huế tại Quảng Trị",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Quảng Trị",
    "detailed_address_and_history": "Đường Điện Biên Phủ, TP. Đông Hà, Quảng Trị",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://quangtri.hueuni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "ĐH Huế",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng & Ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp / Chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "18,75 – 19,50 (THPT 2026)",
    "code": "DHQ",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TBD",
    "official_name": "Trường Đại Học Thái Bình Dương",
    "institution_status": "PRIVATE",
    "verified_province_city": "Khánh Hòa",
    "detailed_address_and_history": "Số 79 đường Mai Thị Dõng, Vĩnh Ngọc, Nha Trang, Khánh Hòa",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tbd.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM",
      "Xét học bạ kết hợp năng lực"
    ],
    "cutoff_2026_summary": "15-20 (thi tốt nghiệp), 5,5-8,5 (điểm xét tốt nghiệp)",
    "cutoff_2025_summary": "15-18 (thi tốt nghiệp THPT). 18 (học bạ)",
    "code": "TBD",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHV",
    "official_name": "Trường Đại học Hùng Vương TPHCM (HVUH)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "736 Nguyễn Trãi, Phường 11, Quận 5, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hvuh.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT 2026",
      "Xét học bạ THPT",
      "Xét điểm ĐGNL ĐHQG TP.HCM 2026",
      "Xét tuyển thẳng theo quy chế Bộ GD&ĐT",
      "Xét kết hợp chứng chỉ quốc tế / năng khiếu"
    ],
    "cutoff_2026_summary": "15-20 (thi tốt nghiệp) 18-22,5 (học bạ) 600-762 (V-ACT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hvuh.edu.vn",
    "code": "DHV",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DVB",
    "official_name": "Trường Đại Học Kinh tế công nghệ Thái Nguyên",
    "institution_status": "PRIVATE",
    "verified_province_city": "Thái Nguyên",
    "detailed_address_and_history": "Tân Cương, TP. Thái Nguyên",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://tectn.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "16,25 – 17,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://tectn.edu.vn",
    "code": "DVB",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DPX",
    "official_name": "Trường Đại Học Phú Xuân",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "176 Trần Phú, Phước Vĩnh, TP. Huế",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://phuxuan.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT kết hợp phỏng vấn",
      "Xét điểm ĐGNL ĐHQG Hà Nội & ĐHQG TP.HCM",
      "Xét kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "16,25 – 17,75 (THPT 2026)",
    "cutoff_2025_summary": "15 (điểm thi tốt nghiệp) - 18 (học bạ)",
    "code": "DPX",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "HPU",
    "official_name": "Trường Đại học Quản lý và Công nghệ Hải Phòng (HPU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hải Phòng",
    "detailed_address_and_history": "Số 36 Đường Dân Lập, Dư Hàng Kênh, Lê Chân, Hải Phòng",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://hpu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng"
    ],
    "cutoff_2026_summary": "15,00 – 16,00 (THPT 2026)",
    "code": "HPU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "MTU",
    "official_name": "Trường Đại Học Xây Dựng Miền Tây (MTU)",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Vĩnh Long",
    "detailed_address_and_history": "20B Phó Cơ Điều, Phường 3, TP. Vĩnh Long",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://mtu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét kết quả ĐGNL ĐHQG TP.HCM",
      "Xét kết quả thi V-SAT"
    ],
    "cutoff_2026_summary": "16,00 – 17,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://mtu.edu.vn",
    "code": "MTU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VHD",
    "official_name": "Trường Đại Học Công Nghiệp Việt - Hung",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu văn hóa Xuân Khanh, Sơn Tây, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://viu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT"
    ],
    "cutoff_2026_summary": "15,00 – 18,40 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://viu.edu.vn",
    "code": "VHD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LNA",
    "official_name": "Phân hiệu Đại học Lâm nghiệp tỉnh Gia Lai",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Gia Lai",
    "detailed_address_and_history": "Tổ 4, Phường Chi Lăng, TP. Pleiku, Gia Lai",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vnuf3.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "LNH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển kết hợp / Quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 – 16,60 (THPT 2026)",
    "code": "LNA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NHP",
    "official_name": "Học Viện Ngân Hàng (Phân Viện Phú Yên)",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Đắk Lắk",
    "detailed_address_and_history": "441 Nguyễn Huệ, Phường Tuy Hòa, Đắk Lắk",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hvnh.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "NHH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển kết hợp học bạ và Chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15,00 (THPT 2026)",
    "code": "NHP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "UFA",
    "official_name": "Trường Đại học Tài Chính - Marketing - Phân hiệu Quảng Ngãi",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Quảng Ngãi",
    "detailed_address_and_history": "Xã Tịnh Phong, Sơn Tịnh, Quảng Ngãi",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://ufm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "DMS",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM",
      "Xét điểm thi V-SAT"
    ],
    "cutoff_2026_summary": "16,00 – 20,00 (THPT 2026)",
    "code": "UFA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "GDU",
    "official_name": "Trường Đại Học Gia Định",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "185-187 Hoàng Văn Thụ, Phường 8, Phú Nhuận, TP.HCM",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://giadinh.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét học bạ THPT",
      "Xét tuyển kết hợp / Quy đổi chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "15-22 (thi tốt nghiệp) 550-700 (V-ACT) 15-20 (học bạ)",
    "cutoff_2025_summary": "15-20,5 (theo điểm thi tốt nghiệp). 16-22,5 (xét học bạ). 550-700/1200 (điểm thi đánh giá năng lực Đại học Quốc gia TP HCM",
    "code": "GDU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDM",
    "official_name": "Trường Đại Học Công Nghiệp Quảng Ninh",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Quảng Ninh",
    "detailed_address_and_history": "Xã Yên Thọ, Thị xã Đông Triều, Quảng Ninh",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://qui.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm Đánh giá năng lực / Đánh giá tư duy",
      "Xét tuyển kết hợp"
    ],
    "cutoff_2026_summary": "15 (thi tốt nghiệp), 18 (học bạ), 54 (HSA), 38,92 (TSA)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://qui.edu.vn",
    "code": "DDM",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "XDT",
    "official_name": "Trường Đại Học Xây Dựng Miền Trung",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Đắk Lắk",
    "detailed_address_and_history": "24 Nguyễn Du, Phường Tuy Hòa, Đắk Lắk",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.muce.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ"
    ],
    "cutoff_2026_summary": "16,25 – 18,25 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://muce.edu.vn",
    "code": "XDT",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DSG",
    "official_name": "Trường Đại Học Công Nghệ Sài Gòn (STU)",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "180 Cao Lỗ, Phường 4, Quận 8, TP.HCM",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://tuyensinh.stu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM",
      "Xét tuyển kết hợp học bạ và điểm thi THPT"
    ],
    "cutoff_2026_summary": "15,00 – 18,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://stu.edu.vn",
    "code": "DSG",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "XDN",
    "official_name": "Phân hiệu Đại học Xây dựng miền Trung tại Đà Nẵng",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "Đường Nam Kỳ Khởi Nghĩa, Hòa Quý, Ngũ Hành Sơn, Đà Nẵng",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://muce.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "XDT",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực ĐHQG TP.HCM",
      "Xét tuyển kết hợp thi năng khiếu"
    ],
    "cutoff_2026_summary": "18,75 – 20,75 (THPT 2026)",
    "code": "XDN",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DBG",
    "official_name": "Trường Đại học Nông Lâm Bắc Giang",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Phường Việt Yên, Bắc Ninh",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://bafu.edu.vn/tuyensinh/",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm Đánh giá năng lực"
    ],
    "cutoff_2026_summary": "15-21 (thi tốt nghiệp và SPT), 18-22,8 (học bạ)",
    "cutoff_2025_summary": "15-18,75 (điểm thi tốt nghiệp). 18-21 (học bạ)",
    "code": "DBG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TTB",
    "official_name": "Trường Đại Học Tây Bắc",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Sơn La",
    "detailed_address_and_history": "Phường Quyết Tâm, TP. Sơn La, Sơn La",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://utb.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và dự bị đại học",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét điểm ĐGNL / ĐGTD",
      "Xét tuyển kết hợp thi năng khiếu (Giáo dục Thể chất)"
    ],
    "cutoff_2026_summary": "15,00 – 26,00 (THPT 2026)",
    "cutoff_2025_summary": "15-28,09 (điểm thi tốt nghiệp). 18,9-28,29 (học bạ). 8,35-22,49 (điểm thi đánh giá năng lực ĐH Sư phạm Hà Nội)",
    "code": "TTB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TDL",
    "official_name": "Trường Đại Học Đà Lạt",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Lâm Đồng",
    "detailed_address_and_history": "01 Phù Đổng Thiên Vương, Phường 8, TP. Đà Lạt, Lâm Đồng",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://dlu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét điểm ĐGNL / V-SAT quy đổi",
      "Xét tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "16,5-24,8 (thi tốt nghiệp) 19,5-24,33 (học bạ) 545-865 (V-ACT) 59-93 (HSA)",
    "cutoff_2025_summary": "17-28,5 (điểm thi tốt nghiệp THPT). 19,5-29 (học bạ). 600-1025/1200 (điểm đánh giá năng lực Đại học Quốc gia TP HCM). 65-123/150 (điểm đánh giá năng lực Đại học Quốc gia Hà Nội)",
    "code": "TDL",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTP",
    "official_name": "Phân Hiệu Đại Học Thái Nguyên Tại Lào Cai",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Lào Cai",
    "detailed_address_and_history": "Tổ 13, Phường Bình Minh, TP. Lào Cai",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://laocai.tnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "ĐH Thái Nguyên",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển học bạ THPT",
      "Xét điểm thi V-SAT",
      "Xét tuyển thẳng và dự bị đại học"
    ],
    "cutoff_2026_summary": "16,00 – 23,75 (THPT 2026)",
    "code": "DTP",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TQU",
    "official_name": "Trường Đại học Tân Trào",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Tuyên Quang",
    "detailed_address_and_history": "Km 9, Xã Trung Môn, Yên Sơn, Tuyên Quang",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://daihoctantrao.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét kết quả thi tốt nghiệp THPT 2026",
      "Xét kết quả thi THPT các năm trước",
      "Xét tuyển học bạ THPT"
    ],
    "cutoff_2026_summary": "15-27,34",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://daihoctantrao.edu.vn",
    "code": "TQU",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "TKG",
    "official_name": "Trường Đại học Kiên Giang",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "An Giang",
    "detailed_address_and_history": "320 Quốc lộ 61, Xã Châu Thành, An Giang",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vnkgu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Quy đổi / Cộng điểm chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "15-28,55 (thi tốt nghiệp), 500-1131/1200 (thi đánh giá năng lực), 200-285 (V-SAT)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vnkgu.edu.vn",
    "code": "TKG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DVD",
    "official_name": "Trường Đại Học Văn Hóa, Thể Thao Và Du Lịch Thanh Hóa",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Thanh Hóa",
    "detailed_address_and_history": "Số 561 Quang Trung, Đông Vệ, TP. Thanh Hóa",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://dvtdt.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển kết hợp thi tuyển môn năng khiếu"
    ],
    "cutoff_2026_summary": "15,00 – 19,00 (THPT 2026)",
    "code": "DVD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DTG",
    "official_name": "Phân hiệu Đại học Thái Nguyên tại Hà Giang",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Tuyên Quang",
    "detailed_address_and_history": "Đường Nguyễn Trãi, Phường Minh Khai, Tuyên Quang",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://hagiang.tnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "parent_code": "ĐH Thái Nguyên",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét tuyển kết quả kỳ thi V-SAT",
      "Xét tuyển kết quả Đánh giá năng lực / Đánh giá tư duy",
      "Xét tuyển kết hợp điểm thi năng khiếu",
      "Xét tuyển học sinh dự bị đại học"
    ],
    "cutoff_2026_summary": "19,45 – 25,69 (THPT 2026)",
    "code": "DTG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DNB",
    "official_name": "Trường Đại Học Hoa Lư",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "Ninh Bình",
    "detailed_address_and_history": "Thôn Kỳ Vĩ, Ninh Nhất, TP. Ninh Bình",
    "primary_sector": "SU_PHAM_GIAO_DUC",
    "official_scheme_or_cutoff_url": "https://hvalu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển kết quả thi tốt nghiệp THPT 2026",
      "Xét tuyển học bạ THPT",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Quy đổi chứng chỉ ngoại ngữ quốc tế thay thế môn Tiếng Anh"
    ],
    "cutoff_2026_summary": "16-25,88",
    "cutoff_2025_summary": "16-27,07",
    "code": "DNB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "LBS",
    "official_name": "Trường Sĩ quan Lục quân 2 [Mã phía Nam - Trùng LBH]",
    "institution_status": "DUPLICATE_BRANCH_ROW",
    "verified_province_city": "Đồng Nai",
    "detailed_address_and_history": "Tam Phước, TP. Biên Hòa, Đồng Nai",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://sqlq2.edu.vn",
    "verification_status": "FLAGGED_DUPLICATE_CODE",
    "redirect_target_code": "LBH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Sơ tuyển Quân đội bắt buộc",
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét kết quả thi Đánh giá năng lực (ĐHQG & Bộ Quốc phòng)"
    ],
    "cutoff_2026_summary": "Xem trường chủ quản / tiếp nhận theo Đề án chính thức",
    "code": "LBS",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "HVA",
    "official_name": "Học Viện Âm Nhạc Huế",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Huế",
    "detailed_address_and_history": "01 Lê Lợi, Vĩnh Ninh, TP. Huế",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://hocvienamnhachue.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Xét tuyển kết hợp thi năng khiếu và Ngữ văn",
      "Thi tuyển năng khiếu âm nhạc"
    ],
    "cutoff_2026_summary": "20,00 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hocvienamnhachue.edu.vn",
    "code": "HVA",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NVH",
    "official_name": "Học Viện Âm Nhạc Quốc Gia Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "77 Hào Nam, Ô Chợ Dừa, Đống Đa, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://www.vnam.edu.vn/NewsDetail.aspx?ItemID=2044&lang=vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển thẳng",
      "Kết hợp thi tuyển năng khiếu và xét tuyển Ngữ văn",
      "Thi tuyển năng khiếu chuyên ngành"
    ],
    "cutoff_2026_summary": "23,50 – 25,20 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://www.vnam.edu.vn/NewsDetail.aspx?ItemID=2044&lang=vn",
    "code": "NVH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "NVS",
    "official_name": "Nhạc Viện TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "112 Nguyễn Du, Bến Thành, Quận 1, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://hcmcons.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Kết hợp thi tuyển năng khiếu và xét học bạ Ngữ văn",
      "Thi tuyển năng khiếu âm nhạc"
    ],
    "cutoff_2026_summary": "23,50 – 25,30 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hcmcons.vn",
    "code": "NVS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DVX",
    "official_name": "Trường Đại Học Công Nghệ Vạn Xuân",
    "institution_status": "PRIVATE",
    "verified_province_city": "Nghệ An",
    "detailed_address_and_history": "Số 103 Đại lộ Nguyễn Sinh Cung, Cửa Lò, Nghệ An",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://vxut.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét điểm thi Đánh giá năng lực",
      "Xét chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "16,25 – 17,50 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vxut.edu.vn",
    "code": "DVX",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DHH",
    "official_name": "Trường Đại Học Hà Hoa Tiên",
    "institution_status": "PRIVATE",
    "verified_province_city": "Ninh Bình",
    "detailed_address_and_history": "Km 222+600 Quốc lộ 1A, Phường Duy Tiên, Ninh Bình",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://hahoatien.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Không tuyển sinh 2026 (Đình chỉ hoạt động)",
      "Tạm dừng xét học bạ và các phương thức khác"
    ],
    "cutoff_2026_summary": "16,25 – 17,75 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hahoatien.edu.vn",
    "code": "DHH",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "MTC",
    "official_name": "Trường Đại Học Mỹ Thuật Công Nghiệp",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "360 Đê La Thành, Ô Chợ Dừa, Đống Đa, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://mythuatcongnghiep.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết hợp học bạ THPT và thi năng khiếu (Mã 406)",
      "Thi tuyển môn năng khiếu (NK1, NK2)"
    ],
    "cutoff_2026_summary": "22,2-24,05",
    "cutoff_2025_summary": "22,54-24,26",
    "code": "MTC",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MTS",
    "official_name": "Trường Đại Học Mỹ Thuật TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "05 Phan Đăng Lưu, Phường 3, Bình Thạnh, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://hcmufa.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Thi tuyển năng khiếu mỹ thuật",
      "Kết hợp thi năng khiếu và môn điều kiện Ngữ văn"
    ],
    "cutoff_2026_summary": "16,5-23",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://hcmufa.edu.vn",
    "code": "MTS",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "MTH",
    "official_name": "Trường Đại Học Mỹ Thuật Việt Nam",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "42 Yết Kiêu, Cửa Nam, Hoàn Kiếm, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://mythuatvietnam.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Kết hợp thi tuyển năng khiếu và xét tuyển Ngữ văn",
      "Thi tuyển các môn năng khiếu mỹ thuật"
    ],
    "cutoff_2026_summary": "29,13 – 32,10 (THPT & Năng khiếu 2026, thang 40)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://mythuatvietnam.edu.vn",
    "code": "MTH",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "YHT",
    "official_name": "Phân hiệu Đại học Y Hà Nội tại Thanh Hóa",
    "institution_status": "BRANCH_CAMPUS",
    "verified_province_city": "Thanh Hóa",
    "detailed_address_and_history": "Đường Quang Trung, TP. Thanh Hóa (Phân hiệu của Trường ĐH Y Hà Nội — Trụ sở chính: Số 1 Tôn Thất Tùng, Đống Đa, Hà Nội)",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://hmu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "redirect_target_code": "YHB",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết quả thi tốt nghiệp THPT",
      "Xét tuyển cộng điểm khuyến khích chứng chỉ quốc tế"
    ],
    "cutoff_2026_summary": "Xem trường chủ quản / tiếp nhận theo Đề án chính thức",
    "code": "YHT",
    "parent_code": "YHB",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "RMU",
    "official_name": "Trường Đại Học Quốc Tế RMIT Việt Nam",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "702 Nguyễn Văn Linh, Tân Hưng, Quận 7, TP.HCM (và Tòa nhà Handi Resco, Hà Nội)",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://www.rmit.edu.vn/vi/hoc-tap-tai-rmit/chuong-trinh-hoc/cu-nhan",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển học bạ THPT hoặc bằng cấp quốc tế",
      "Xét kết hợp học lực, tiếng Anh quốc tế và năng lực/Portfolio"
    ],
    "cutoff_2026_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "cutoff_2025_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "code": "RMU",
    "extraProvinces": [
      "TP. Hà Nội"
    ],
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "VIN",
    "official_name": "Trường Đại Học VinUni",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu đô thị Vinhomes Ocean Park, Gia Lâm, Hà Nội",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://vinuni.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển toàn diện hồ sơ năng lực & phỏng vấn cá nhân (A-Level, IB, SAT, học bạ THPT)",
      "Xét kết hợp chứng chỉ tiếng Anh quốc tế (IELTS >= 6.5 hoặc tương đương)"
    ],
    "cutoff_2026_summary": "Xét tuyển Hồ sơ năng lực & Phỏng vấn (học bổng 35%–100%)",
    "code": "VIN",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "SKD",
    "official_name": "Trường Đại Học Sân Khấu Điện Ảnh Hà Nội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "Khu văn hóa nghệ thuật Mai Dịch, Cầu Giấy, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://skda.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết hợp học bạ THPT và thi năng khiếu",
      "Thi tuyển các môn năng khiếu chuyên ngành"
    ],
    "cutoff_2026_summary": "21,80 – 23,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://skda.edu.vn",
    "code": "SKD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "CIV",
    "official_name": "Học viện Công giáo Việt Nam",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "25 đường số 9, Phường Bình Thọ, TP. Thủ Đức, TP.HCM",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://hocvienconggiao.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Thi tuyển sinh trực tiếp của Học viện",
      "Xét hồ sơ và đánh giá theo quy định Hội đồng khoa học"
    ],
    "cutoff_2026_summary": "Thi tuyển riêng Tăng Ni sinh / Chủng sinh theo quy chế Giáo hội",
    "cutoff_2025_summary": "Thi tuyển riêng Tăng Ni sinh / Chủng sinh theo quy chế Giáo hội",
    "code": "CIV",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "ZNH",
    "official_name": "Trường Đại học Văn hóa Nghệ thuật Quân đội",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "101 Nguyễn Chí Thanh, Láng Hạ, Đống Đa, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://vnq.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét kết hợp văn hóa và thi năng khiếu",
      "Thi tuyển môn năng khiếu chuyên ngành"
    ],
    "cutoff_2026_summary": "18,98 – 27,25 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://vnq.edu.vn",
    "code": "ZNH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "LCDF",
    "official_name": "Học viện Thiết kế và Thời trang London Hà Nội",
    "institution_status": "PRIVATE",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "98 Tô Ngọc Vân, Quảng An, Tây Hồ, Hà Nội",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://designstudies.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng hệ Cử nhân Anh quốc",
      "Xét tuyển hệ Dự bị Đại học (Foundation)",
      "Đánh giá Portfolio nghệ thuật và Phỏng vấn"
    ],
    "cutoff_2026_summary": "15,00 (THPT 2026)",
    "code": "LCDF",
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "DNV",
    "official_name": "Trường Đại học Nội vụ Hà Nội [sáp nhập HCH]",
    "institution_status": "MERGED_HISTORICAL",
    "verified_province_city": "TP. Hà Nội",
    "detailed_address_and_history": "36 Xuân La, Tây Hồ, Hà Nội (đã sáp nhập vào APAG - HCH)",
    "primary_sector": "LUAT_HANH_CHINH",
    "official_scheme_or_cutoff_url": "https://napa.vn",
    "verification_status": "FLAGGED_MERGED_HISTORICAL",
    "redirect_target_code": "HCH",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi tốt nghiệp THPT",
      "Xét học bạ THPT",
      "Xét tuyển thẳng",
      "Xét điểm Đánh giá năng lực HSA/V-ACT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ quốc tế"
    ],
    "cutoff_2026_summary": "Xem trường chủ quản / tiếp nhận theo Đề án chính thức",
    "code": "DNV",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VPH",
    "official_name": "Trường Sĩ Quan Kĩ Thuật Quân Sự - Đại Học Trần Đại Nghĩa",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "189 Nguyễn Oanh, Phường 10, Gò Vấp, TP.HCM",
    "primary_sector": "CONG_AN_QUAN_DOI",
    "official_scheme_or_cutoff_url": "https://tdnu.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển thẳng và ưu tiên xét tuyển",
      "Xét điểm Đánh giá năng lực (ĐHQG / Bộ Quốc phòng)",
      "Xét điểm thi tốt nghiệp THPT 2026"
    ],
    "cutoff_2026_summary": "17,00 – 25,46 (THPT 2026)",
    "code": "VPH",
    "ownership_type": "Công an / Quân đội"
  },
  {
    "institution_code": "DSD",
    "official_name": "Trường Đại Học Sân Khấu Điện Ảnh TPHCM",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Hồ Chí Minh",
    "detailed_address_and_history": "125 Cống Quỳnh, Nguyễn Cư Trinh, Quận 1, TP.HCM",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://skdahcm.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét kết hợp học bạ THPT và thi Năng khiếu",
      "Thi tuyển môn Năng khiếu chuyên ngành"
    ],
    "cutoff_2026_summary": "21,50 – 22,80 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://skdahcm.edu.vn",
    "code": "DSD",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "DDA",
    "official_name": "Trường Đại Học Công Nghệ Đông Á",
    "institution_status": "PRIVATE",
    "verified_province_city": "Bắc Ninh",
    "detailed_address_and_history": "Từ Sơn, Bắc Ninh & Tòa nhà Polyco, Trịnh Văn Bô, Nam Từ Liêm, Hà Nội",
    "primary_sector": "KY_THUAT_CONG_NGHE",
    "official_scheme_or_cutoff_url": "https://eaut.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét học bạ THPT",
      "Xét điểm thi tốt nghiệp THPT",
      "Xét tuyển kết hợp chứng chỉ ngoại ngữ / tiêu chí phụ",
      "Xét điểm thi Đánh giá năng lực / Đánh giá tư duy"
    ],
    "cutoff_2026_summary": "18,00 – 21,00 (THPT 2026)",
    "cutoff_2025_summary": "Đối chiếu Đề án tuyển sinh chính thức tại https://eaut.edu.vn",
    "code": "DDA",
    "extraProvinces": [
      "TP. Hà Nội"
    ],
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "BUV",
    "official_name": "Trường Đại Học Anh Quốc Việt Nam (British University Vietnam)",
    "institution_status": "PRIVATE",
    "verified_province_city": "Hưng Yên",
    "detailed_address_and_history": "Khu đô thị Ecopark, Xuân Quan, Văn Giang, Hưng Yên",
    "primary_sector": "KINH_TE_QUAN_TRI",
    "official_scheme_or_cutoff_url": "https://buv.edu.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét tuyển bằng tốt nghiệp THPT / Học bạ THPT & trình độ tiếng Anh",
      "Xét tuyển bằng chứng chỉ quốc tế (A-Level, IB, Tú tài châu Âu)",
      "Xét tuyển hồ sơ năng lực kết hợp phỏng vấn & học bổng"
    ],
    "cutoff_2026_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "cutoff_2025_summary": "Xét tuyển Hồ sơ năng lực / Học bạ & Phỏng vấn trực tiếp (Không lấy điểm chuẩn tổ hợp thi THPT)",
    "code": "BUV",
    "ownership_type": "Quốc tế"
  },
  {
    "institution_code": "BMU",
    "official_name": "Trường Đại học Y Dược Buôn Ma Thuột",
    "institution_status": "PRIVATE",
    "verified_province_city": "Đắk Lắk",
    "detailed_address_and_history": "298 Hà Huy Tập, Tân An, TP. Buôn Ma Thuột, Đắk Lắk",
    "primary_sector": "Y_DUOC_SUC_KHOE",
    "official_scheme_or_cutoff_url": "https://bmu.edu.vn/tuyen-sinh-dai-hoc-he-chinh-quy-nam-2026",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển điểm thi tốt nghiệp THPT năm 2026",
      "Xét tuyển học bạ THPT 03 năm",
      "Xét kết quả thi Đánh giá năng lực năm 2026",
      "Tuyển thẳng và ưu tiên xét tuyển"
    ],
    "cutoff_2026_summary": "18-22",
    "cutoff_2025_summary": "16-22 (điểm thi)",
    "code": "BMU",
    "ownership_type": "Tư thục"
  },
  {
    "institution_code": "DDG",
    "official_name": "Khoa Giáo dục thể chất Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "Đường Nam Kỳ Khởi Nghĩa, Hòa Quý, Ngũ Hành Sơn, Đà Nẵng",
    "primary_sector": "KIEN_TRUC_NGHE_THUAT_TDTT",
    "official_scheme_or_cutoff_url": "https://fpe.udn.vn",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "OFFICIAL_PORTAL",
    "latest_admission_methods": [
      "Xét điểm thi TN THPT kết hợp thi Năng khiếu TDTT",
      "Xét kết hợp học bạ THPT và thi Năng khiếu TDTT",
      "Xét tuyển thẳng theo Quy chế Bộ GD&ĐT"
    ],
    "cutoff_2026_summary": "26,86 (THPT 2026)",
    "code": "DDG",
    "ownership_type": "Công lập"
  },
  {
    "institution_code": "VKU",
    "official_name": "Trường Đại học Công nghệ Thông tin và Truyền thông Việt Hàn - ĐH Đà Nẵng",
    "institution_status": "ACTIVE_INDEPENDENT",
    "verified_province_city": "TP. Đà Nẵng",
    "detailed_address_and_history": "470 đường Trần Đại Nghĩa, Hoà Quý, Ngũ Hành Sơn, Đà Nẵng",
    "primary_sector": "CNTT_BAN_DAN_AI",
    "official_scheme_or_cutoff_url": "https://tuyensinh.vku.udn.vn/thong-bao/699d270922d808765d0d6ad2",
    "verification_status": "VERIFIED_OFFICIAL",
    "url_type": "SCHEME_DIRECT",
    "latest_admission_methods": [
      "Xét tuyển kết hợp Học bạ THPT và Điểm thi TN THPT",
      "Xét tuyển theo điểm thi ĐGNL ĐHQG TP.HCM 2026",
      "Xét tuyển thẳng, ưu tiên xét tuyển",
      "Ưu tiên chứng chỉ quốc tế & quy đổi tiếng Anh"
    ],
    "cutoff_2026_summary": "20-24 (tốt nghiệp) 586-722(V-ACT)",
    "cutoff_2025_summary": "18-24",
    "code": "VKU",
    "ownership_type": "Công lập"
  }
];

export const AUDITED_INSTITUTIONS_300: Institution[] = RAW_INSTITUTIONS_300.map(inst => ({
  ...inst,
  code: inst.institution_code
}));

export const INSTITUTION_CODE_ALIASES: Record<string, string> = {
  HMU: 'YHB',
  YHN: 'YHB',
  UEH: 'KSA',
  TMA: 'TMU',
  DAV: 'HQT',
  DDC: 'DDS',
  NEU: 'KHA',
  HUST: 'BKA',
  BKHN: 'BKA',
  FTU: 'NTH',
  FTU2: 'NTS',
  CTU: 'TCT',
  DUT: 'DDK',
  UIT: 'QSC',
  HCMUT: 'QSB',
  HCMUTE: 'SPK',
  HNUE: 'SPH',
  HCMUE: 'SPS',
  PTIT: 'BVH',
  UET: 'QHI',
  UMP: 'YDS',
  DHYD: 'YDS',
  HLU: 'LPH',
  ULAW: 'LPS',
  CSND: 'CSH',
  HVCS: 'CSH',
  DHCS: 'CSS',
  ANND: 'ANH',
  HVAN: 'ANH',
  DHAN: 'ANS',
  B06: 'AIS'
};

// Helper to lookup institution (resolves aliases & redirects cleanly)
export function getAuditedInstitution(code: string): Institution | undefined {
  if (!code) return undefined;
  const rawCode = code.toUpperCase().trim();
  const targetCode = INSTITUTION_CODE_ALIASES[rawCode] || rawCode;
  const found = AUDITED_INSTITUTIONS_300.find(i => i.institution_code === targetCode || i.code === targetCode);
  if (found?.redirect_target_code) {
    return AUDITED_INSTITUTIONS_300.find(i => i.institution_code === found.redirect_target_code || i.code === found.redirect_target_code) || found;
  }
  return found;
}
