import { Institution, MajorMethodScoringRecord, SectorGroup } from './admissionsAuditedEngine';
import { InstitutionEnrichedPolicy } from './institutionPolicies300';
import { getCampusesForInstitution, type CampusProfileEntry } from './campusNetworkCatalog';
import { estimateSchoolProgramTuitionMln } from '../services/careerCatalog';
import { normalizeProgramKey } from '../utils/schoolProgramStats';
import { formatSectorName } from '../utils/admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from '../utils/tuitionProfileResolver';

export interface ReasonToChooseItem {
  title: string;
  detail: string;
  badge?: string;
}

export interface CampusLifeFactItem {
  title: string;
  detail: string;
  tag?: string;
}

export interface CampusLifeYoutubeChannel {
  channelName: string;
  channelUrl: string;
  verifiedOfficial: boolean;
  description: string;
}

export interface CampusLifeYoutubeLink {
  title: string;
  url: string;
  channelOrQuery: string;
  summary: string;
  isOfficialChannel?: boolean;
}

export interface PerMajorSemesterTuitionRow {
  programKey: string;
  majorCode: string;
  majorName: string;
  programTrack: string;
  annualMln: number;
  semesterEstimate: string;
  billingCycle: string;
  studyChallengeNote: string;
}

export interface SchoolCampusLifeProfile {
  institutionCode: string;
  isFlagshipVerified: boolean;
  summaryBanner: string;
  officialPortalUrl: string;
  tuitionPortalUrl?: string;
  officialChannel: CampusLifeYoutubeChannel | null;
  youtubeLinks: CampusLifeYoutubeLink[];
  campusLifeHighlights: CampusLifeFactItem[];
  examsAndChallenges: CampusLifeFactItem[];
  semesterBillingOverview: string;
  livingCostHint: string;
  reasonsToChoose: ReasonToChooseItem[];
}

interface FlagshipCampusLifeSeed {
  summaryBanner: string;
  tuitionPortalUrl?: string;
  officialChannel: CampusLifeYoutubeChannel;
  campusLifeHighlights: CampusLifeFactItem[];
  examsAndChallenges: CampusLifeFactItem[];
  semesterBillingOverview: string;
  livingCostHint: string;
  reasonsToChoose?: ReasonToChooseItem[];
}

const FLAGSHIP_CAMPUS_LIFE_PROFILES: Record<string, FlagshipCampusLifeSeed> = {
  BKA: {
    summaryBanner:
      'Khuôn viên trung tâm Giải Phóng (~26 ha), hơn 80 CLB học thuật–kỹ thuật (BK-Maker, Sinh viên nghiên cứu khoa học) và nhịp học kỹ thuật cường độ cao.',
    tuitionPortalUrl: 'https://ts.hust.edu.vn',
    officialChannel: {
      channelName: 'HUST - Bách khoa Hà Nội',
      channelUrl: 'https://www.youtube.com/@hust-bachkhoahanoi7719',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Đại học Bách khoa Hà Nội (campus tour, tư vấn tuyển sinh, đời sống sinh viên Bách khoa).'
    },
    campusLifeHighlights: [
      {
        title: 'Ký túc xá & khuôn viên "Thành phố thu nhỏ"',
        detail: 'KTX ngay cạnh khu giảng đường với 10+ nhà B, thư viện Tạ Quang Bửu 10 tầng, sân vận động Bách khoa, bể bơi và ngõ Tự Do nổi tiếng đồ ăn sinh viên giá hợp lý.',
        tag: 'Đời sống'
      },
      {
        title: 'Hệ sinh thái CLB học thuật & Robocon',
        detail: 'Mạnh về CLB lập trình, điện tử, AI, IoT, đội tuyển Robocon, SVNCKH và các sự kiện truyền thống như BK Career Fair, Ngày hội Tân sinh viên.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Bộ môn Đại cương & Tích phân/Đại số/Vật lý đại cương',
        detail: 'Năm 1–2 nặng Toán cao cấp (Giải tích I–III, Đại số), Vật lý đại cương I–III với thi giữa kỳ + cuối kỳ chuẩn hóa; nhiều môn tỷ lệ qua lần 1 đòi hỏi tự học cao.',
        tag: 'Áp lực học tập'
      },
      {
        title: 'Cảnh báo học vụ & chuẩn ngoại ngữ TOEIC/IELTS',
        detail: 'Áp dụng cảnh báo học vụ theo mức tín chỉ tích lũy/CPA từng kỳ (mức 1, 2, 3); sinh viên cần đạt chuẩn đầu ra tiếng Anh theo quy định từng khóa trước khi xét tốt nghiệp.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu theo từng học kỳ (2 kỳ chính/năm) căn cứ số tín chỉ đăng ký thực tế. Chương trình chuẩn khoảng 28–40 triệu/năm (~14–20 triệu/kỳ); ELITECH/tiên tiến từ 35–68 triệu/năm (~17,5–34 triệu/kỳ).',
    livingCostHint: 'Khuôn viên Bách Khoa Hà Nội (Hai Bà Trưng): chi phí trọ hoặc KTX khoảng 4,0 – 6,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Đại học kỹ thuật – công nghệ đầu ngành cả nước', detail: '77 chương trình đào tạo (PA 2027) từ Kỹ thuật cơ khí, Điện – Tự động hóa, CNTT, AI đến Thiết kế vi mạch bán dẫn.', badge: 'Trọng điểm' },
      { title: 'Tổ chức kỳ thi Đánh giá tư duy (TSA)', detail: 'Chủ trì kỳ thi TSA thang 100 được hơn 40 trường ĐH công nhận, đa dạng cơ hội xét tuyển bên cạnh 8 tổ hợp THPT.', badge: 'TSA & THPT' },
      { title: 'Hệ thống phòng thí nghiệm & viện nghiên cứu chuẩn quốc tế', detail: 'Thư viện Tạ Quang Bửu 10 tầng, trung tâm BK-Maker và hợp tác R&D với Samsung, Viettel, Bosch, Mitsubishi.', badge: 'Nghiên cứu' },
      { title: 'Chương trình ELITECH, PFIEV & Việt–Nhật', detail: 'Đào tạo kỹ sư chất lượng cao giảng dạy bằng tiếng Anh/Pháp/Nhật với cơ hội chuyển tiếp và thực tập nước ngoài.', badge: 'Quốc tế' },
      { title: 'Học bổng Trần Đại Nghĩa & hỗ trợ tài chính rộng mở', detail: 'Quỹ học bổng khuyến khích học tập, học bổng doanh nghiệp và mạng lưới cựu sinh viên Bách khoa hỗ trợ việc làm.', badge: 'Học bổng' },
    ]
  },
  KHA: {
    summaryBanner:
      'Tòa nhà Thế kỷ A2 hiện đại tại Trần Đại Nghĩa, môi trường năng động với hàng loạt cuộc thi học thuật kinh tế – tài chính tầm quốc gia.',
    tuitionPortalUrl: 'https://tuyensinh.neu.edu.vn',
    officialChannel: {
      channelName: 'NEU TV',
      channelUrl: 'https://www.youtube.com/@neutv1788',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Đại học Kinh tế Quốc dân về đời sống sinh viên, NEU Concert và review ngành học.'
    },
    campusLifeHighlights: [
      {
        title: 'Tòa nhà Thế kỷ A2 & Thư viện thông minh Phạm Văn Đồng',
        detail: 'Hệ thống phòng học điều hòa, thư viện nhiều tầng mở cửa linh hoạt mùa thi, khuôn viên Bách – Kinh – Xây sầm uất quán cà phê học bài.',
        tag: 'Cơ sở vật chất'
      },
      {
        title: 'Văn hóa CLB & sự kiện quy mô lớn',
        detail: 'Hơn 40 CLB từ chứng khoán (SCUE), marketing (MGC), kiểm toán, khởi nghiệp tới NEU Youth Festival thu hút hàng vạn sinh viên.',
        tag: 'Hoạt động'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Cạnh tranh điểm GPA, học bổng và thực tập từ năm 2–3',
        detail: 'Áp lực đồng trang lứa rất cao: phần lớn sinh viên đi làm thêm/thực tập sớm, thi giữa kỳ thuyết trình nhóm dày đặc kết hợp bài thi tự luận/trắc nghiệm cuối kỳ.',
        tag: 'Thử thách'
      },
      {
        title: 'Chuẩn đầu ra tiếng Anh & Tin học quốc tế',
        detail: 'Nhiều chương trình Tiên tiến/POHE giảng dạy hoàn toàn bằng tiếng Anh; yêu cầu chứng chỉ IELTS/TOEFL/TOEIC theo chuẩn của Đại học Kinh tế Quốc dân.',
        tag: 'Đầu ra'
      }
    ],
    semesterBillingOverview:
      'Thu theo 2 học kỳ chính/năm theo số tín chỉ đăng ký. Hệ chuẩn năm học 2026–2027 khoảng 20–28 triệu/năm (~10–14 triệu/kỳ); các ngành CLC/POHE/tiếng Anh khoảng 41–68 triệu/năm (~20,5–34 triệu/kỳ).',
    livingCostHint: 'Khu Trần Đại Nghĩa – Giải Phóng – Trường Chinh: khoảng 4,5 – 7,0 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Đại học trọng điểm về Kinh tế, Tài chính & Quản trị', detail: 'Đầu tàu đào tạo Kinh tế, Kiểm toán, Kế toán, Marketing, Khoa học dữ liệu & Fintech tại Việt Nam.', badge: 'Top đầu' },
      { title: 'Cơ sở vật chất hiện đại tại Tòa nhà Thế kỷ A2', detail: 'Giảng đường thông minh, thư viện số Phạm Văn Đồng và khuôn viên trung tâm kết nối khối Bách – Kinh – Xây.', badge: 'Hạ tầng' },
      { title: 'Chương trình Tiên tiến, POHE & Định hướng ứng dụng', detail: 'Giáo trình chuyển giao từ các đại học Mỹ/Anh, giảng dạy hoàn toàn bằng tiếng Anh và thực tập sớm từ năm 3.', badge: 'POHE / CLC' },
      { title: 'Quy đổi IELTS & chứng chỉ quốc tế linh hoạt', detail: 'Chấp nhận xét kết hợp IELTS, SAT/ACT, HSA/TSA với bảng quy đổi điểm minh bạch.', badge: 'Xét kết hợp' },
      { title: 'Mạng lưới 40+ CLB & kết nối Big4 / Ngân hàng', detail: 'Sinh viên tiếp cận sớm tuyển dụng thực tập tại PwC, Deloitte, EY, KPMG, Vietcombank, BIDV.', badge: 'Nghề nghiệp' },
    ]
  },
  NTH: {
    summaryBanner:
      'Môi trường cởi mở, quốc tế hóa cao ở Phố Chùa Láng với cộng đồng sinh viên năng động, đa tài và văn hóa CLB hàng đầu cả nước.',
    tuitionPortalUrl: 'https://tuyensinh.ftu.edu.vn',
    officialChannel: {
      channelName: 'FTU Marketing & Communication',
      channelUrl: 'https://www.youtube.com/@foreigntradeuniversityvietnam',
      verifiedOfficial: true,
      description: 'Kênh truyền thông chính thức của Trường ĐH Ngoại thương (FTU).'
    },
    campusLifeHighlights: [
      {
        title: 'Hơn 45 CLB chuyên môn, truyền thông và nghệ thuật',
        detail: 'Từ MC, Kinh doanh (TEC), Chứng khoán (SIC), Tiếng Anh (EC) đến nghệ thuật biểu diễn; văn hóa "work hard, play hard" đặc trưng của FTUers.',
        tag: 'CLB'
      },
      {
        title: 'Cơ hội trao đổi quốc tế & cuộc thi case study',
        detail: 'Thường xuyên tổ chức các giải Business Case, Logistics, đàm phán thương mại và liên kết học bổng trao đổi sinh viên quốc tế.',
        tag: 'Quốc tế hóa'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Áp lực tiếng Anh học thuật & chạy deadline teamwork',
        detail: 'Môi trường cạnh tranh cực cao, nhiều môn chuyên ngành giảng dạy và thuyết trình 100% tiếng Anh; sinh viên thường cân bằng giữa điểm GPA cao và hoạt động ngoại khóa.',
        tag: 'Thử thách'
      },
      {
        title: 'Kiểm soát đạo văn & chuẩn học thuật',
        detail: 'Bài tiểu luận, báo cáo nhóm và khóa luận tốt nghiệp kiểm tra tỷ lệ trùng lặp rất chặt chẽ cùng yêu cầu cao về ngoại ngữ thứ nhất/thứ hai.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm (có học kỳ hè tự chọn). Chương trình tiêu chuẩn khoảng 25–28 triệu/năm (~12,5–14 triệu/kỳ); Chất lượng cao/Định hướng nghề nghiệp quốc tế khoảng 48–52 triệu/năm (~24–26 triệu/kỳ); Tiên tiến ~75–85 triệu/năm (~37,5–42,5 triệu/kỳ).',
    livingCostHint: 'Khu Chùa Láng – Nguyễn Chí Thanh – Cầu Giấy: khoảng 4,5 – 7,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Thương hiệu hàng đầu về Kinh tế đối ngoại & Kinh doanh quốc tế', detail: 'Điểm chuẩn nhóm đầu cả nước với 3 cơ sở tại Hà Nội, TP.HCM (NTS) và Quảng Ninh.', badge: '3 cơ sở' },
      { title: 'Môi trường quốc tế hóa & đa ngôn ngữ', detail: 'Đào tạo chuyên sâu bằng tiếng Anh, Nhật, Pháp, Trung kết hợp học bổng trao đổi sinh viên quốc tế.', badge: 'Quốc tế' },
      { title: 'Hệ sinh thái 45+ CLB & các cuộc thi Business Case', detail: 'Môi trường rèn luyện kỹ năng thuyết trình, đàm phán thương mại, Logistics và phân tích tài chính.', badge: 'CLB' },
      { title: 'Học phí hệ chuẩn công lập hợp lý', detail: 'Chương trình chuẩn giữ ở mức ~25–28 triệu/năm bên cạnh các hệ CLC và Tiên tiến.', badge: 'Minh bạch' },
      { title: 'Tỷ lệ sinh viên có việc làm đúng chuyên ngành cao', detail: 'Cộng đồng cựu sinh viên FTU rộng khắp tại các tập đoàn đa quốc gia, ngân hàng và xuất nhập khẩu.', badge: 'Việc làm' },
    ]
  },
  YHB: {
    summaryBanner:
      'Ngôi trường y khoa lâu đời tại số 1 Tôn Thất Tùng với nhịp học lâm sàng bệnh viện, trực đêm và cường độ thi cử khắt khe bậc nhất.',
    tuitionPortalUrl: 'https://hmu.edu.vn',
    officialChannel: {
      channelName: 'Hanoi Medical University',
      channelUrl: 'https://www.youtube.com/@HanoiMedicalUniversity',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Y Hà Nội.'
    },
    campusLifeHighlights: [
      {
        title: 'Gắn liền bệnh viện thực hành lớn tuyến trung ương',
        detail: 'Ngay đối diện Bệnh viện ĐH Y Hà Nội và tiếp cận Bạch Mai, Việt Đức, Nhi TW, Phụ sản TW; đời sống gắn với áo blouse, đội sinh viên tình nguyện và CLB Y khoa.',
        tag: 'Lâm sàng'
      },
      {
        title: 'KTX khu Tôn Thất Tùng & cộng đồng đoàn kết',
        detail: 'KTX ngay trong khuôn viên trường thuận tiện đi lại khi đi trực sớm, cộng đồng sinh viên khóa trên hỗ trợ ôn thi và chia sẻ tài liệu rất gắn bó.',
        tag: 'KTX'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi OSCE/chạy trạm, vấn đáp và lịch trực lâm sàng dày đặc',
        detail: 'Từ năm 3 đi lâm sàng sáng tại bệnh viện, chiều học lý thuyết, tối trực bệnh phòng; hệ thống thi chạy trạm thực hành, vấn đáp bệnh án và thi tốt nghiệp nhiều phần.',
        tag: 'Bài kiểm tra'
      },
      {
        title: 'Thời gian đào tạo dài & thi Bác sĩ nội trú',
        detail: 'Ngành Y khoa 6 năm liên tục, kiến thức giải phẫu – sinh lý – bệnh học khổng lồ và kỳ thi Nội trú cạnh tranh rất gắt gao.',
        tag: 'Thử thách'
      }
    ],
    semesterBillingOverview:
      'Thu theo 2 học kỳ chính/năm theo biểu mức ĐH Y Hà Nội: Tâm lý học/CTXH ~19,1 triệu/năm (~9,5 tr/kỳ); Điều dưỡng/KTYH/Dinh dưỡng ~31–42 triệu/năm; Y khoa ~55,2–62,2 triệu/năm; Răng - Hàm - Mặt ~80 triệu/năm.',
    livingCostHint: 'Khu Tôn Thất Tùng – Chùa Bộc – Phương Mai: khoảng 4,0 – 6,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Trường Y khoa truyền thống lâu đời nhất Việt Nam', detail: 'Hơn 120 năm lịch sử đào tạo bác sĩ, chuyên gia y tế đầu ngành và Bác sĩ nội trú.', badge: 'Đầu ngành' },
      { title: 'Thực hành tại các bệnh viện tuyến trung ương', detail: 'Trực tiếp lâm sàng tại Bệnh viện ĐH Y Hà Nội, Bạch Mai, Việt Đức, Nhi TW và Phụ sản TW.', badge: 'Lâm sàng' },
      { title: 'Có Phân hiệu Thanh Hóa (YHT) mở rộng chỉ tiêu', detail: 'Thí sinh có thêm lựa chọn học chương trình chuẩn ĐH Y Hà Nội tại Thanh Hóa với điểm chuẩn nhẹ hơn 1–1,5đ.', badge: '2 cơ sở' },
      { title: 'Đa dạng ngành Sức khỏe & Tâm lý – Điều dưỡng', detail: 'Từ Y khoa, RHM (6 năm) đến Điều dưỡng, KTYH, Dinh dưỡng, Y tế công cộng và Tâm lý học.', badge: 'Đa ngành Y' },
      { title: 'Đội ngũ giảng viên đầu ngành & cộng đồng sinh viên gắn kết', detail: 'Giáo sư, bác sĩ đầu ngành trực tiếp giảng dạy lý thuyết và hướng dẫn thực hành bệnh phòng.', badge: 'Chất lượng' },
    ]
  },
  QHI: {
    summaryBanner:
      'Cái nôi đào tạo CNTT, AI và Vi mạch bán dẫn của ĐHQGHN tại khu Xuân Thủy & Hòa Lạc, mạnh về nghiên cứu khoa học và lập trình thi đấu.',
    tuitionPortalUrl: 'https://tuyensinh.uet.vnu.edu.vn',
    officialChannel: {
      channelName: 'VNU-UET',
      channelUrl: 'https://www.youtube.com/@vnu-uet',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Công nghệ - ĐHQGHN.'
    },
    campusLifeHighlights: [
      {
        title: 'Học tập kết hợp Xuân Thủy (Cầu Giấy) & cơ sở Hòa Lạc',
        detail: 'Sinh viên năm nhất học nhiều môn đại cương/quốc phòng tại khu đô thị ĐHQGHN Hòa Lạc xanh mát, sau đó học chuyên ngành và phòng lab tại Xuân Thủy.',
        tag: 'Cơ sở học'
      },
      {
        title: 'Văn hóa lập trình ICPC, Hackathon & CLB công nghệ',
        detail: 'Nhiều đội tuyển Olympic Tin học, ICPC quốc tế, CLB S-Tech, CLB Công nghệ xanh và các buổi seminar với kỹ sư công nghệ lớn.',
        tag: 'Học thuật'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Đồ án lập trình nặng & Toán – Xác suất thống kê nâng cao',
        detail: 'Các môn Cấu trúc dữ liệu & Giải thuật, Hệ điều hành, Học máy, Thiết kế vi mạch yêu cầu bài tập lớn code/lab dày đặc; thi vấn đáp sản phẩm và kiểm tra máy.',
        tag: 'Đồ án & Thi'
      },
      {
        title: 'Di chuyển Hòa Lạc – Xuân Thủy & chuẩn tiếng Anh B2',
        detail: 'Cần sắp xếp lịch học/xe buýt hợp lý giữa hai cơ sở giai đoạn đầu và hoàn thành chuẩn tiếng Anh theo quy định của ĐHQGHN.',
        tag: 'Thích nghi'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo tín chỉ hoặc định mức năm học (~10 tháng). Các ngành CNTT/AI/Bán dẫn công lập chuẩn khoảng 32–40 triệu/năm (~16–20 triệu/kỳ).',
    livingCostHint: 'Khu Cầu Giấy / KTX Mỹ Đình / KTX Hòa Lạc: khoảng 3,5 – 6,5 triệu đồng/tháng.'
  },
  SPH: {
    summaryBanner:
      'Trường trọng điểm quốc gia về Sư phạm tại Xuân Thủy, giàu truyền thống nghiên cứu giáo dục và miễn học phí + hỗ trợ sinh hoạt phí theo Nghị định 116.',
    tuitionPortalUrl: 'https://tuyensinh.hnue.edu.vn',
    officialChannel: {
      channelName: 'Trường Đại học Sư phạm Hà Nội',
      channelUrl: 'https://www.youtube.com/@TruongaihocSuphamHaNoiHNUE',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Sư phạm Hà Nội (HNUE).'
    },
    campusLifeHighlights: [
      {
        title: 'KTX ngay trong trường & khu "chợ Nhà Xanh" sầm uất',
        detail: 'Khuôn viên nhiều cây xanh tại 136 Xuân Thủy, có bảo tàng, sân thể thao và các hoạt động nghiệp vụ sư phạm, văn nghệ truyền thống đặc sắc.',
        tag: 'Đời sống'
      },
      {
        title: 'Chính sách Nghị định 116/2020/NĐ-CP',
        detail: 'Sinh viên ngành Sư phạm được miễn 100% học phí và nhận hỗ trợ sinh hoạt phí 3,63 triệu đồng/tháng nếu đăng ký theo diện NĐ 116.',
        tag: 'Hỗ trợ'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Rèn luyện nghiệp vụ sư phạm & kiến tập/thực tập tại trường phổ thông',
        detail: 'Ngoài kiến thức chuyên sâu môn học, sinh viên phải vượt qua các học phần rèn luyện nghiệp vụ sư phạm (giảng thử, soạn giáo án GDPT 2018).',
        tag: 'Thực hành'
      },
      {
        title: 'Cam kết bồi hoàn NĐ 116 & các kỳ thi đánh giá chuyên môn gắt',
        detail: 'Phải giữ tiến độ học tập đúng hạn và công tác trong ngành giáo dục theo thời gian cam kết sau khi tốt nghiệp nếu nhận hỗ trợ NĐ 116.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Ngành Sư phạm: 0 đ (miễn học phí + hỗ trợ 3,63 triệu/tháng theo NĐ 116). Các ngành ngoài sư phạm (Tâm lý học, CNTT, Việt Nam học...) đóng theo 2 học kỳ/năm khoảng 15–20 triệu/năm (~7,5–10 triệu/kỳ).',
    livingCostHint: 'KTX ĐH Sư phạm hoặc trọ Cầu Giấy: khoảng 3,5 – 5,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Miễn 100% học phí & hỗ trợ 3,63 tr/tháng (NĐ 116)', detail: 'Sinh viên các ngành Sư phạm theo chỉ tiêu đặt hàng được Nhà nước hỗ trợ toàn bộ học phí và sinh hoạt phí.', badge: '0 đ học phí' },
      { title: 'Trường trọng điểm quốc gia đào tạo giáo viên & SPT', detail: 'Chủ trì kỳ thi Đánh giá năng lực SPT theo chương trình GDPT 2018 với 2 cơ sở Hà Nội & Hà Nam (Ninh Bình).', badge: 'SPT & THPT' },
      { title: 'Mạnh cả khoa học cơ bản, tâm lý & công nghệ giáo dục', detail: 'Đào tạo song song Sư phạm các môn văn hóa, Giáo dục đặc biệt, Tâm lý học và CNTT.', badge: 'Đa lĩnh vực' },
      { title: 'Thực tập sư phạm tại hệ thống trường phổ thông chất lượng cao', detail: 'Kết nối trực tiếp với Trường THPT Chuyên ĐHSP và hệ thống trường phổ thông đối tác.', badge: 'Thực hành' },
      { title: 'Chi phí sinh hoạt & KTX khu Cầu Giấy tiết kiệm', detail: 'Ký túc xá ngay trong khuôn viên 136 Xuân Thủy thuận tiện di chuyển và sinh hoạt.', badge: 'KTX tiện lợi' },
    ]
  },
  QSB: {
    summaryBanner:
      'Đại học kỹ thuật đầu tàu phía Nam với 2 cơ sở (Lý Thường Kiệt Q.10 & Dĩ An Làng Đại học Thủ Đức), nổi tiếng giảng đường nghiêm túc và phong trào nghiên cứu.',
    tuitionPortalUrl: 'https://hcmut.edu.vn',
    officialChannel: {
      channelName: 'Trường ĐH Bách khoa ĐHQG-HCM',
      channelUrl: 'https://www.youtube.com/@truongdhbachkhoa',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Bách khoa - ĐHQG TP.HCM.'
    },
    campusLifeHighlights: [
      {
        title: 'Làng Đại học Thủ Đức & Cơ sở Lý Thường Kiệt rợp bóng cây',
        detail: 'Sinh viên năm 1–2 học nhiều tại cơ sở Dĩ An sát KTX ĐHQG-HCM (khu A/B rộng lớn, xe buýt kết nối thuận tiện); năm 3–4 về cơ sở 1 quận 10 làm đồ án lab.',
        tag: 'Khuôn viên'
      },
      {
        title: 'Hội trại Bách khoa & CLB kỹ thuật ứng dụng',
        detail: 'Hoạt động OISP Camp, Mùa Hè Xanh Bách khoa, CLB Khởi nghiệp BK, đội đua xe tiết kiệm nhiên liệu và các cuộc thi kỹ thuật lớn.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi giữa kỳ & cuối kỳ tập trung theo thang điểm khắt khe',
        detail: 'Điểm giữa kỳ và bài tập lớn chiếm 30–50%; các môn Vật lý, Giải tích, Cơ lý thuyết và Đồ án môn học yêu cầu làm việc nhóm nghiêm túc, chấm vấn đáp thẳng thắn.',
        tag: 'Thi cử'
      },
      {
        title: 'Chuẩn IELTS/TOEIC cho chương trình chuẩn và dạy bằng tiếng Anh',
        detail: 'Rất nhiều ngành dạy học 100% bằng tiếng Anh (CLC/Tiên tiến) đòi hỏi nộp chứng chỉ tiếng Anh đầu vào hoặc hoàn tất Pre-University trước học kỳ chính.',
        tag: 'Ngoại ngữ'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm (~15 tuần/kỳ). Chương trình tiêu chuẩn khoảng 30–32 triệu/năm (~15–16 triệu/kỳ); Chương trình giảng dạy bằng tiếng Anh/Tiên tiến khoảng 80–88 triệu/năm (~40–44 triệu/kỳ).',
    livingCostHint: 'KTX ĐHQG-HCM khu A/B rất tiết kiệm (1–1,5 triệu phòng + sinh hoạt tổng ~3,5–5,5 triệu/tháng).',
    reasonsToChoose: [
      { title: 'Trường kỹ thuật đầu tàu phía Nam thuộc ĐHQG-HCM', detail: 'Đào tạo mũi nhọn Thiết kế vi mạch bán dẫn, Cơ điện tử, CNTT, Kỹ thuật hóa học, Xây dựng và Logistics.', badge: 'ĐHQG-HCM' },
      { title: 'Phương thức xét tuyển tổng hợp thang 100 minh bạch', detail: 'Kết hợp 70% V-ACT + 20% THPT + 10% Học bạ giúp thí sinh phát huy toàn diện năng lực học tập.', badge: 'Tổng hợp 100' },
      { title: '2 cơ sở Lý Thường Kiệt (Q.10) & Làng ĐH Thủ Đức', detail: 'Hưởng trọn hạ tầng KTX ĐHQG-HCM và tuyến Metro số 1 kết nối trung tâm TP.HCM.', badge: '2 cơ sở' },
      { title: 'Chương trình PFIEV, Tiên tiến & Giảng dạy tiếng Anh', detail: 'Liên kết chặt chẽ với doanh nghiệp FDI (Intel, Bosch, Renesas, Schneider) và chuyển tiếp quốc tế.', badge: 'Quốc tế' },
      { title: 'Học phí hệ đại trà công lập ổn định (~28–34 tr/năm)', detail: 'Mức phí công lập hợp lý với nhiều gói học bổng tài năng và hỗ trợ sinh viên kỹ thuật.', badge: 'Công lập' },
    ]
  },
  QSC: {
    summaryBanner:
      'Thành viên chuyên sâu CNTT – An toàn thông tin – Vi mạch của ĐHQG-HCM tại khu đô thị Linh Trung (Thủ Đức), tỷ lệ gắn kết doanh nghiệp phần mềm cao.',
    tuitionPortalUrl: 'https://tuyensinh.uit.edu.vn',
    officialChannel: {
      channelName: 'UIT TV',
      channelUrl: 'https://www.youtube.com/@UITTV',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Công nghệ Thông tin - ĐHQG TP.HCM.'
    },
    campusLifeHighlights: [
      {
        title: 'Sống tại Làng Đại học Thủ Đức, gần KTX Khu B & tuyến Metro số 1',
        detail: 'Môi trường trẻ trung, toàn diện với không gian làm việc nhóm (UIT Study Space), CLB An toàn thông tin (Wanna.W1n), CLB Game/AI.',
        tag: 'Làng ĐH'
      },
      {
        title: 'Văn hóa Hackathon & kết nối tuyển dụng sớm',
        detail: 'UIT Career Day, cuộc thi lập trình Thuật toán, CTF An toàn thông tin giúp sinh viên cọ xát thực tế với VNG, Bosch, FPT, Viettel từ năm 2–3.',
        tag: 'Nghề nghiệp'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thực hành code trên máy, đồ án môn học & kiểm tra đạo code',
        detail: 'Hầu hết môn chuyên ngành chấm trực tiếp mã nguồn trên hệ thống WeCode/Moodle và vấn đáp 1-1 với giảng viên; trễ deadline hoặc copy code bị xử lý nặng.',
        tag: 'Đồ án'
      },
      {
        title: 'Khối lượng tự học công nghệ mới liên tục',
        detail: 'Kiến thức CNTT cập nhật rất nhanh; sinh viên vừa phải đáp ứng GPA trên lớp vừa tự học framework/làm portfolio thực tập.',
        tag: 'Thử thách'
      }
    ],
    semesterBillingOverview:
      'Thu theo 2 học kỳ chính/năm. Hệ chuẩn khoảng 33–38 triệu/năm (~16,5–19 triệu/kỳ); Tài năng/Chất lượng cao tiếng Anh từ 50–70 triệu/năm (~25–35 triệu/kỳ).',
    livingCostHint: 'KTX ĐHQG Thủ Đức + sinh hoạt: khoảng 3,5 – 5,5 triệu đồng/tháng.'
  },
  KSA: {
    summaryBanner:
      'Đại học Đa ngành bền vững hàng đầu phía Nam với nhiều cơ sở trung tâm Q.3, Q.10, Nguyễn Văn Linh (Bình Chánh) và phân hiệu Vĩnh Long.',
    tuitionPortalUrl: 'https://tuyensinh.ueh.edu.vn',
    officialChannel: {
      channelName: 'UEH Channel',
      channelUrl: 'https://www.youtube.com/@UEHChannel',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Đại học Kinh tế TP. Hồ Chí Minh (UEH).'
    },
    campusLifeHighlights: [
      {
        title: 'Campus hiện đại kiểu quốc tế tại cơ sở B (Q.10) & cơ sở N (Bình Chánh)',
        detail: 'Cơ sở Nguyễn Văn Linh (khu N) rộng rãi chuẩn xanh bền vững với thư viện thông minh, UEH English Zone và không gian sinh hoạt CLB sôi nổi.',
        tag: 'Cơ sở học'
      },
      {
        title: 'Hệ sinh thái 30+ CLB & hoạt động định hướng nghề nghiệp',
        detail: 'Mạnh về Marketing (Margroup), Tài chính – Chứng khoán (SCUE/SFR), Nhân sự, Logistics cùng nhiều diễn đàn kinh tế quốc tế.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Đánh giá quá trình 40–50% qua bài nhóm, case study & LMS',
        detail: 'Lịch học kết hợp blended learning trên LMS, deadline bài tập nhóm nối tiếp trước kỳ thi kết thúc học phần trắc nghiệm/tự luận trên máy.',
        tag: 'Đánh giá'
      },
      {
        title: 'Chuẩn đầu ra tiếng Anh & Tin học IC3/MOS',
        detail: 'Các chương trình tiếng Anh toàn phần/bán phần yêu cầu khả năng thuyết trình, viết luận kinh tế bằng tiếng Anh và thi chuẩn đầu ra trước khi tốt nghiệp.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu học phí theo tín chỉ từng học kỳ (2 học kỳ chính/năm; khoảng 1,0–1,3 triệu/tín chỉ hệ chuẩn). Trung bình 32–42 triệu/năm (~16–21 triệu/kỳ); CLC tiếng Anh từ 50–65 triệu/năm (~25–32,5 triệu/kỳ).',
    livingCostHint: 'Khu Q.10/Q.3 hoặc khu Nam Sài Gòn – Bình Chánh: khoảng 4,5 – 7,5 triệu đồng/tháng.'
  },
  YDS: {
    summaryBanner:
      'Trung tâm đào tạo y dược lớn nhất phía Nam tại Hồng Bàng (Q.5), nổi bật với mô hình giảng dạy gắn thực hành bệnh viện tuyến cuối TP.HCM.',
    tuitionPortalUrl: 'https://ump.edu.vn',
    officialChannel: {
      channelName: 'Đại học Y Dược TP. Hồ Chí Minh',
      channelUrl: 'https://www.youtube.com/@DaiHocYDuocThanhPhoHoChiMinh',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Đại học Y Dược TP. Hồ Chí Minh (UMP).'
    },
    campusLifeHighlights: [
      {
        title: 'Thực tập lâm sàng tại hệ thống bệnh viện tuyến cuối TP.HCM',
        detail: 'Gắn liền Bệnh viện ĐH Y Dược, Chợ Rẫy, Từ Dũ, Nhi Đồng 1, Hùng Vương... giúp sinh viên cọ xát mặt bệnh thực tế rất phong phú.',
        tag: 'Bệnh viện'
      },
      {
        title: 'Đời sống sinh viên khu Q.5 & phong trào CLB Y khoa',
        detail: 'Nhiều đội hình khám bệnh thiện nguyện, CLB nghiên cứu khoa học Y Dược, cộng đồng sinh viên KTX Ngô Quyền giàu tinh thần tương trợ.',
        tag: 'Cộng đồng'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi chạy trạm OSCE, thi thực hành phòng lab & kiểm tra trực gác',
        detail: 'Lượng kiến thức dược lý, giải phẫu, bệnh lý đồ sộ; thi thực hành trên mô hình và bệnh nhân chuẩn đòi hỏi phản xạ chính xác.',
        tag: 'Thi cử'
      },
      {
        title: 'Cường độ học – trực – thi kéo dài 5 đến 6 năm',
        detail: 'Ngành Y khoa và Răng Hàm Mặt có lịch đi viện từ sáng sớm và kỳ thi tốt nghiệp / nội trú có tính sàng lọc rất cao.',
        tag: 'Áp lực'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm. Năm học gần đây: Y khoa ~84,7 triệu/năm (~42,35 triệu/kỳ); Răng Hàm Mặt ~84,7 triệu/năm; Dược học ~60,5 triệu/năm (~30,25 triệu/kỳ); Điều dưỡng/Kỹ thuật Y học ~46 triệu/năm (~23 triệu/kỳ).',
    livingCostHint: 'Khu Quận 5 – Quận 10 – Quận 11: khoảng 4,5 – 7,5 triệu đồng/tháng.'
  },
  FPT: {
    summaryBanner:
      'Môi trường campus xanh như resort tại Hòa Lạc, TP.HCM, Đà Nẵng, Quy Nhơn, Cần Thơ; nổi bật với mô hình học 3 học kỳ/năm, tiếng Anh 100% giáo trình và học kỳ thực tập OJT.',
    tuitionPortalUrl: 'https://daihoc.fpt.edu.vn',
    officialChannel: {
      channelName: 'Trường Đại học FPT',
      channelUrl: 'https://www.youtube.com/@FPTUniversityChannel-1',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học FPT.'
    },
    campusLifeHighlights: [
      {
        title: 'Campus xanh, KTX tiện nghi, Võ Vovinam & Nhạc cụ dân tộc',
        detail: 'Sinh viên bắt buộc học Vovinam và 1 nhạc cụ dân tộc (đàn bầu, sáo trúc, đàn tranh...); nhiều CLB nghệ thuật, thể thao, esports rất sôi động.',
        tag: 'Bản sắc FPTU'
      },
      {
        title: 'Học kỳ tiếng Anh chuẩn bị (LUK) & kỳ thực tập doanh nghiệp OJT',
        detail: '1 tháng quân sự tập trung, chương trình Little UK giao tiếp 100% tiếng Anh và học kỳ 6 đi làm thực tế (On-the-Job Training) tại doanh nghiệp.',
        tag: 'Thực chiến'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Điểm danh nghiêm 80% & phần mềm thi bảo mật EOS',
        detail: 'Cấm thi nếu nghỉ quá 20% số buổi; bài thi Practical Exam (PE) và Final Exam (FE) thực hiện trên trình duyệt khóa EOS kiểm soát chặt.',
        tag: 'Quy chế chặt'
      },
      {
        title: 'Nhịp 3 học kỳ/năm (Spring – Summer – Fall) quay vòng nhanh',
        detail: 'Mỗi học kỳ chỉ khoảng 10–14 tuần nên tiến độ học liên tục; thi trượt phải học lại với học phí môn học lại tính riêng.',
        tag: 'Nhịp độ'
      }
    ],
    semesterBillingOverview:
      'Khác đa số trường công, ĐH FPT chia 9 học kỳ chuyên ngành (3 kỳ/năm) + các mức tiếng Anh dự bị. Tại Hà Nội/TP.HCM ~28,7–33,6 triệu/kỳ; Phân hiệu Cần Thơ (39 chuyên ngành) áp dụng ưu đãi giảm 30% ĐBSCL còn 15,48–25,06 triệu/kỳ (~46,4–75,2 triệu/năm).',
    livingCostHint: 'KTX ngay trong campus (đặc biệt Hòa Lạc / Thủ Đức / Đà Nẵng / Cần Thơ): khoảng 3,2 – 7,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Trải nghiệm thực tập doanh nghiệp OJT 100% từ năm 3', detail: 'Sinh viên đi làm thực tế 4–8 tháng tại doanh nghiệp trong và ngoài nước (Nhật, Đức, Singapore...) trước khi tốt nghiệp.', badge: 'Thực chiến OJT' },
      { title: 'Giáo trình chuẩn quốc tế & 100% tiếng Anh (LUK)', detail: 'Học kỳ tiếng Anh chuẩn bị Little UK kết hợp giáo trình cập nhật liên tục từ ACM, IEEE và đối tác công nghệ.', badge: 'Quốc tế hóa' },
      { title: '5 campus hiện đại & ưu đãi 30% học phí vùng', detail: 'Có mặt tại Hà Nội, TP.HCM, Đà Nẵng, Cần Thơ và Quy Nhơn; riêng Cần Thơ & Đà Nẵng ưu đãi giảm 30% học phí (~46,4–75,2 tr/năm).', badge: '5 cơ sở' },
      { title: 'Lộ trình 3 năm (9 kỳ chuyên ngành) tiết kiệm thời gian', detail: 'Mô hình 3 học kỳ/năm giúp sinh viên ra trường sớm, nắm bắt cơ hội việc làm AI, Vi mạch bán dẫn, KTPM, Kinh doanh số.', badge: '3 năm · 9 kỳ' },
      { title: 'Bản sắc Võ Vovinam, nhạc cụ dân tộc & kỹ năng mềm', detail: 'Phát triển toàn diện thể chất, tinh thần kỷ luật và khả năng thích nghi đa văn hóa.', badge: 'Bản sắc FPTU' },
    ]
  },
  TCT: {
    summaryBanner:
      'Đại học trọng điểm vùng Đồng bằng sông Cửu Long với 4 địa điểm đào tạo (Khu II đường 3/2, Khu I đường 30/4, Cơ sở Hòa An & Khu Sóc Trăng) cùng 127 mã xét tuyển đa ngành.',
    tuitionPortalUrl: 'https://tuyensinh.ctu.edu.vn',
    officialChannel: {
      channelName: 'Can Tho University',
      channelUrl: 'https://www.youtube.com/@CTUDHCT',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Đại học Cần Thơ (CTU).'
    },
    campusLifeHighlights: [
      {
        title: 'Khu II 87 ha (Ninh Kiều), Khu I, CS Hòa An & Khu Sóc Trăng + KTX A & B',
        detail: 'Không gian thoáng đãng, Hội trường Rùa biểu tượng, thư viện Trung tâm Learning Resource Center đạt chuẩn khu vực và KTX sức chứa lớn ngay trong khuôn viên.',
        tag: 'Khuôn viên'
      },
      {
        title: 'Văn hóa sinh viên miền Tây nghĩa tình & chi phí rất hợp lý',
        detail: 'KTX sức chứa hàng nghìn sinh viên với chi phí tiết kiệm; nhiều hội đồng hương, CLB học thuật công nghệ – nông nghiệp – kinh tế – sư phạm.',
        tag: 'Đời sống'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Đánh giá quá trình + thi học phần chuẩn tín chỉ & thực hành lab/đồng ruộng',
        detail: 'Các khối Kỹ thuật – CNTT – Nông nghiệp – Thủy sản có thời lượng thực hành thí nghiệm, thực tập nông trại và đồ án tốt nghiệp thực tế cao.',
        tag: 'Thực hành'
      },
      {
        title: 'Chuẩn ngoại ngữ B1/IELTS theo từng hệ',
        detail: 'Sinh viên cần hoàn thành học phần Anh văn căn bản/chứng chỉ B1 trước khi xét công nhận tốt nghiệp.',
        tag: 'Đầu ra'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo biểu mức chính thức 2026–2027 (27,38 – 44,00 triệu/năm): Sư phạm định mức 27,38 tr (miễn 100% NĐ 116); Hệ đại trà 28,63–33,40 triệu/năm (~14,3–16,7 tr/kỳ); CTCLC/CTTT 44,00 triệu/năm (~22,0 tr/kỳ).',
    livingCostHint: 'Thành phố Cần Thơ chi phí cực kỳ dễ chịu: khoảng 2,5 – 4,5 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Đại học trọng điểm quốc gia vùng Đồng bằng sông Cửu Long', detail: '127 mã ngành xét tuyển đa lĩnh vực: CNTT, Kỹ thuật, Kinh tế, Luật, Nông nghiệp CNC, Thủy sản & Sư phạm.', badge: '127 mã ngành' },
      { title: '4 cơ sở đào tạo thuận lợi tại Ninh Kiều, Hòa An & Sóc Trăng', detail: 'Khu II 87 ha với Learning Resource Center, KTX A–B sức chứa lớn cùng các mã ngành phân hiệu hậu tố H và S.', badge: '4 cơ sở' },
      { title: 'Học phí công lập minh bạch 27,38–44 tr/năm (SP miễn NĐ 116)', detail: 'Biểu phí 2026–2027 hợp lý kết hợp chi phí sinh hoạt tại TP. Cần Thơ chỉ ~2,5–4,5 tr/tháng.', badge: 'Tiết kiệm' },
      { title: 'Tổ chức kỳ thi riêng V-SAT & xét đa phương thức', detail: 'Chấp nhận điểm THPT, V-SAT (thi nhiều đợt trên máy tính tại CTU), học bạ và chứng chỉ ngoại ngữ.', badge: 'V-SAT CTU' },
      { title: 'Nghiên cứu ứng dụng gắn kinh tế – nông nghiệp ĐBSCL', detail: 'Đội ngũ giảng viên uy tín, hợp tác quốc tế mạnh về thích ứng biến đổi khí hậu, thủy sản và chuyển đổi số.', badge: 'Nghiên cứu' },
    ]
  },
  YCT: {
    summaryBanner:
      'Trung tâm đào tạo Y Dược trọng điểm vùng ĐBSCL tại Số 179 Nguyễn Văn Cừ (Phường Tân An, TP. Cần Thơ) với 15 ngành sức khỏe gắn Bệnh viện Trường ĐH Y Dược Cần Thơ.',
    tuitionPortalUrl: 'https://tuyensinh.ctump.edu.vn/',
    officialChannel: {
      channelName: 'CTUMP Official',
      channelUrl: 'https://www.youtube.com/results?search_query=Dai+hoc+Y+Duoc+Can+Tho',
      verifiedOfficial: false,
      description: 'Kênh thông tin tuyển sinh và đời sống sinh viên Trường ĐH Y Dược Cần Thơ.'
    },
    campusLifeHighlights: [
      {
        title: 'KTX sinh viên Y Dược Cần Thơ & Bệnh viện thực hành ngay khuôn viên',
        detail: 'Sinh viên thực hành lâm sàng tại Bệnh viện Trường ĐH Y Dược Cần Thơ và Bệnh viện Đa khoa Trung ương Cần Thơ cùng nhiều bệnh viện tuyến ĐBSCL.',
        tag: 'Lâm sàng'
      },
      {
        title: 'CLB Thầy thuốc trẻ & hoạt động khám bệnh thiện nguyện ĐBSCL',
        detail: 'Nổi bật với phong trào Mùa Hè Xanh y tế vùng sông nước, CLB Kỹ năng tiền lâm sàng và nghiên cứu khoa học Y Dược.',
        tag: 'Hoạt động'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi chạy trạm OSCE, thực hành giải phẫu – dược lý & trực bệnh viện',
        detail: 'Từ năm 3 đi lâm sàng buổi sáng và trực gác theo lịch tua bệnh viện; kiểm tra tay nghề thực hành và thi cuối kỳ chuẩn hóa.',
        tag: 'Thi cử'
      },
      {
        title: 'Ngưỡng sàn Bộ GD&ĐT & chuẩn ngoại ngữ y khoa',
        detail: 'Các ngành Y khoa, Răng - Hàm - Mặt, Dược học có ngưỡng điểm đầu vào nghiêm ngặt và lộ trình học 5–6 năm.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo biểu mức 2026–2027 (50,14 – 71,05 triệu/năm): Điều dưỡng/Hộ sinh/KTYH/YTCC ~50,14–55,00 tr/năm; Dược học ~62,00 tr/năm; Y khoa & Răng - Hàm - Mặt ~65,00–71,05 tr/năm.',
    livingCostHint: 'Khu Nguyễn Văn Cừ – Tân An (TP. Cần Thơ): khoảng 3,0 – 4,8 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Trung tâm đào tạo Y Dược công lập hàng đầu vùng ĐBSCL', detail: '15 ngành sức khỏe từ Y khoa, Răng - Hàm - Mặt, Dược học đến Y học cổ truyền, Điều dưỡng và Kỹ thuật y học.', badge: '15 ngành Y' },
      { title: 'Bệnh viện Trường ĐH Y Dược Cần Thơ ngay trong khuôn viên', detail: 'Thực hành lâm sàng tại bệnh viện trường, BVĐK Trung ương Cần Thơ và hệ thống bệnh viện khu vực ĐBSCL.', badge: 'Bệnh viện' },
      { title: 'Xét tuyển cả kết quả kỳ thi V-SAT & điểm thi THPT', detail: 'Mở rộng cơ hội cho thí sinh khu vực ĐBSCL và cả nước với ngưỡng sàn chuẩn Bộ GD&ĐT.', badge: 'THPT & V-SAT' },
      { title: 'Chi phí sinh hoạt dễ chịu tại trung tâm Ninh Kiều – Tân An', detail: 'KTX trong trường và chi phí ăn ở ~3,0–4,8 tr/tháng giúp giảm gánh nặng tài chính trong 5–6 năm học.', badge: 'Cần Thơ' },
      { title: 'Nhu cầu nhân lực bác sĩ – dược sĩ vùng ĐBSCL luôn cao', detail: 'Cơ hội công tác rộng mở tại các bệnh viện tuyến tỉnh, trung ương và phòng khám khu vực phía Nam.', badge: 'Việc làm cao' },
    ]
  },
  KCC: {
    summaryBanner:
      'Trường công lập chuyên sâu Kỹ thuật – Công nghệ – Logistics tại Số 256 Nguyễn Văn Cừ (Phường Cái Khế, TP. Cần Thơ) với 22 ngành và học phí tiết kiệm hàng đầu khu vực.',
    tuitionPortalUrl: 'https://ctuet.edu.vn',
    officialChannel: {
      channelName: 'CTUET Media',
      channelUrl: 'https://www.youtube.com/results?search_query=Dai+hoc+Ky+thuat+Cong+nghe+Can+Tho',
      verifiedOfficial: false,
      description: 'Video giới thiệu ngành học và đời sống sinh viên CTUET.'
    },
    campusLifeHighlights: [
      {
        title: 'Vị trí trung tâm Cái Khế & khu giảng đường kết hợp xưởng thực hành',
        detail: 'Thuận tiện đi lại trên trục Nguyễn Văn Cừ, gần các KTX sinh viên Cần Thơ và khu doanh nghiệp công nghiệp – logistics ĐBSCL.',
        tag: 'Vị trí'
      },
      {
        title: 'Môi trường kỹ thuật thực hành & học phí thấp dễ tiếp cận',
        detail: 'Định hướng ứng dụng cao ở các ngành CNTT, Logistics, Tự động hóa, Công nghệ thực phẩm và Ngôn ngữ Anh/Luật.',
        tag: 'Thực hành'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Đồ án môn học kỹ thuật & thực tập doanh nghiệp năm 3–4',
        detail: 'Sinh viên thực hành tại phòng lab/xưởng cơ điện tử, tự động hóa và bảo vệ đồ án tốt nghiệp ứng dụng.',
        tag: 'Đồ án'
      },
      {
        title: 'Chuẩn đầu ra tin học và tiếng Anh B1',
        detail: 'Đáp ứng chuẩn đầu ra ngoại ngữ và hoàn thành đủ tín chỉ thực hành trước khi tốt nghiệp.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu theo tín chỉ từng học kỳ (trung bình ~583–660 nghìn/tín chỉ): khoảng 16,1 – 17,2 triệu/năm (~8,06 – 8,58 triệu/HK1) theo biểu phí chính thức CTUET.',
    livingCostHint: 'Khu Cái Khế – Ninh Kiều (TP. Cần Thơ): khoảng 2,5 – 4,2 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Học phí công lập thấp hàng đầu khu vực (16,1–17,2 tr/năm)', detail: 'Đơn giá 620–660 nghìn/tín chỉ giúp sinh viên dễ tiếp cận các ngành kỹ thuật và công nghệ.', badge: 'Tiết kiệm nhất' },
      { title: '22 ngành kỹ thuật – công nghệ – logistics ứng dụng', detail: 'Tập trung CNTT, Khoa học dữ liệu, Tự động hóa, Cơ điện tử, Công nghệ thực phẩm và Logistics ĐBSCL.', badge: '22 ngành' },
      { title: 'Vị trí trung tâm trục Nguyễn Văn Cừ (Cái Khế, Cần Thơ)', detail: 'Thuận tiện kết nối KTX, thư viện thành phố và các khu công nghiệp – cảng logistics khu vực.', badge: 'Trung tâm' },
      { title: 'Đào tạo gắn xưởng thực hành & doanh nghiệp', detail: 'Tăng thời lượng lab/xưởng kỹ thuật và thực tập năm 3–4 tại các nhà máy chế biến, tự động hóa.', badge: 'Thực hành' },
      { title: 'Điểm chuẩn vừa sức (15,0–24,5đ) & xét học bạ/V-ACT/V-SAT', detail: 'Phù hợp học sinh khá giỏi muốn theo đuổi khối kỹ thuật công lập tại Cần Thơ.', badge: 'Đa phương thức' },
    ]
  },
  DNC: {
    summaryBanner:
      'Đại học tư thục đa ngành lớn tại Số 168 Nguyễn Văn Cừ nối dài (Phường An Bình, TP. Cần Thơ) với 49 ngành ĐH, bệnh viện thực hành DNC và khu KTX hiện đại.',
    tuitionPortalUrl: 'https://nctu.edu.vn',
    officialChannel: {
      channelName: 'Nam Can Tho University',
      channelUrl: 'https://www.youtube.com/results?search_query=Dai+hoc+Nam+Can+Tho',
      verifiedOfficial: false,
      description: 'Kênh thông tin sinh viên và cơ sở vật chất ĐH Nam Cần Thơ (DNC).'
    },
    campusLifeHighlights: [
      {
        title: 'Campus hiện đại 49 ngành, Bệnh viện ĐH Nam Cần Thơ & KTX nội trú',
        detail: 'Có bệnh viện thực hành ngay khuôn viên, viện nghiên cứu ô tô DNC, hồ bơi, sân thể thao và khu KTX tiện nghi cho sinh viên các tỉnh.',
        tag: 'KTX & Cơ sở'
      },
      {
        title: 'Chú trọng thực tập sớm tại doanh nghiệp & bệnh viện',
        detail: 'Sinh viên Y khoa, RHM, Dược, Kỹ thuật ô tô và Kinh tế được bố trí thực hành tại hệ sinh thái đối tác của trường.',
        tag: 'Thực hành'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Chuẩn đầu vào khối Sức khỏe (Y khoa/RHM/Dược) theo quy định Bộ GD&ĐT',
        detail: 'Đòi hỏi đạt ngưỡng điểm sàn Bộ GD&ĐT và học tập thực hành lâm sàng chặt chẽ đối với khối Y Dược.',
        tag: 'Quy chế'
      },
      {
        title: 'Kỷ luật chuyên cần & tín chỉ thực hành doanh nghiệp',
        detail: 'Kiểm tra điểm danh định kỳ và đánh giá quá trình song song bài thi hết học phần.',
        tag: 'Đánh giá'
      }
    ],
    semesterBillingOverview:
      'Trường tư thục thu theo học kỳ/tín chỉ: khối Kinh tế – Kỹ thuật – Luật khoảng 32–42 triệu/năm (~16–21 tr/kỳ); Dược học khoảng 55–65 triệu/năm; Y khoa & Răng - Hàm - Mặt khoảng 80–98 triệu/năm.',
    livingCostHint: 'KTX ĐH Nam Cần Thơ hoặc trọ khu An Bình (TP. Cần Thơ): khoảng 2,8 – 4,8 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Quy mô 49 ngành đa lĩnh vực & Bệnh viện ĐH Nam Cần Thơ', detail: 'Có bệnh viện thực hành đa khoa 300+ giường ngay trong khuôn viên phục vụ khối Y khoa, RHM, Dược.', badge: '49 ngành' },
      { title: 'Viện nghiên cứu – thực hành ô tô DNC & xưởng kỹ thuật', detail: 'Đầu tư đồng bộ thiết bị thực hành ô tô, cơ khí, CNTT và khách sạn – du lịch ngay tại trường.', badge: 'Cơ sở hiện đại' },
      { title: 'KTX nội trú tiện nghi & hồ bơi – khu thể thao liên hợp', detail: 'Phục vụ hàng nghìn sinh viên nội trú từ các tỉnh ĐBSCL với môi trường sinh hoạt an toàn.', badge: 'KTX nội trú' },
      { title: 'Chương trình giảng dạy tiếng Anh & liên kết quốc tế', detail: 'Có các lớp Y khoa và Kinh doanh giảng dạy tăng cường tiếng Anh phục vụ hội nhập.', badge: 'Quốc tế' },
      { title: 'Nhiều chính sách học bổng đầu vào & hỗ trợ sinh viên', detail: 'Xét tuyển linh hoạt THPT, học bạ, ĐGNL và V-SAT với quỹ học bổng khuyến khích hàng năm.', badge: 'Học bổng' },
    ]
  },
  DTD: {
    summaryBanner:
      'Đại học tư thục đa ngành tại Số 68 Trần Chiên, KV Thạnh Mỹ (Phường Cái Răng, TP. Cần Thơ) đào tạo 29 ngành từ Dược, Điều dưỡng đến Kinh tế, Du lịch và CNTT.',
    tuitionPortalUrl: 'https://tdu.edu.vn',
    officialChannel: {
      channelName: 'Tay Do University',
      channelUrl: 'https://www.youtube.com/results?search_query=Dai+hoc+Tay+Do+Can+Tho',
      verifiedOfficial: false,
      description: 'Thông tin tuyển sinh và đời sống sinh viên ĐH Tây Đô.'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên Cái Răng thoáng mát & học bổng đầu vào đến 13 triệu',
        detail: 'Nhiều chính sách học bổng cho thí sinh địa phương, trường THPT kết nghĩa và con em chính sách tại ĐBSCL.',
        tag: 'Học bổng'
      },
      {
        title: 'Hoạt động CLB Du lịch, Dược học & Thiện nguyện miền Tây',
        detail: 'Không khí sinh viên gần gũi, dễ hòa nhập cho thí sinh các tỉnh ĐBSCL.',
        tag: 'Đời sống'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thực hành phòng thí nghiệm Dược/Điều dưỡng & kiến tập du lịch',
        detail: 'Sinh viên Dược học, Điều dưỡng, Thú y và Du lịch phải hoàn thành đủ giờ lab và thực tập cơ sở.',
        tag: 'Thực hành'
      },
      {
        title: 'Đảm bảo ngưỡng sàn khối Sức khỏe & tiến độ tín chỉ',
        detail: 'Ngành Dược học, Điều dưỡng và Dinh dưỡng tuân thủ ngưỡng đảm bảo chất lượng đầu vào của Bộ GD&ĐT.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Trường tư thục thu theo tín chỉ từng học kỳ: khối Kinh tế – CNTT – Luật – Du lịch khoảng 24–32 triệu/năm (~12–16 tr/kỳ); Điều dưỡng/Dinh dưỡng 36–44 triệu/năm; Dược học 48–58 triệu/năm.',
    livingCostHint: 'Khu Cái Răng (TP. Cần Thơ): chi phí trọ và sinh hoạt dễ chịu ~2,5 – 4,2 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: '29 ngành ứng dụng trọng tâm tại khu vực Cái Răng, Cần Thơ', detail: 'Thế mạnh về Dược học, Điều dưỡng, Thú y, Du lịch – Lữ hành, CNTT và Quản trị kinh doanh.', badge: '29 ngành' },
      { title: 'Học phí tư thục dễ tiếp cận (~24–32 tr/năm khối Kinh tế–CNTT)', detail: 'Mức phí phù hợp với gia đình tại ĐBSCL, chia đóng linh hoạt theo từng học kỳ tín chỉ.', badge: 'Hợp lý' },
      { title: 'Học bổng đầu vào từ 1,3 – 13 triệu đồng cho tân sinh viên', detail: 'Ưu đãi cho học sinh THPT kết nghĩa, thí sinh điểm cao và con em gia đình chính sách vùng ĐBSCL.', badge: 'Học bổng' },
      { title: 'Hệ thống phòng thực hành Dược – Điều dưỡng & Thú y chuyên biệt', detail: 'Chú trọng giờ thực hành lab, kiến tập nhà thuốc, bệnh viện và doanh nghiệp du lịch.', badge: 'Thực hành' },
      { title: 'Môi trường gần gũi, dễ hòa nhập cho sinh viên miền Tây', detail: 'Quy mô lớp vừa phải, giảng viên theo sát tiến độ học tập và chuẩn đầu ra.', badge: 'Gắn kết' },
    ]
  },
  VTT: {
    summaryBanner:
      'Trường ĐH tư thục tại Quốc lộ 1A (xã Thạnh Xuân, TP. Cần Thơ) nổi bật với 8 ngành đào tạo trọng tâm: Y khoa, Răng - Hàm - Mặt, Dược học, Luật, CNTT và Kinh tế.',
    tuitionPortalUrl: 'https://vttu.edu.vn',
    officialChannel: {
      channelName: 'Vo Truong Toan University',
      channelUrl: 'https://www.youtube.com/results?search_query=Dai+hoc+Vo+Truong+Toan',
      verifiedOfficial: false,
      description: 'Thông tin campus và ngành học Trường ĐH Võ Trường Toản.'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên kiến trúc lâu đài đặc trưng & KTX nội trú trên Quốc lộ 1A',
        detail: 'Khuôn viên rộng lớn dọc Quốc lộ 1A (xã Thạnh Xuân, TP. Cần Thơ) có KTX ngay trong trường, thư viện và bệnh viện thực hành.',
        tag: 'KTX & Khuôn viên'
      },
      {
        title: 'Tập trung 8 ngành mũi nhọn với quy mô lớp gắn kết',
        detail: 'Sinh viên Y Dược, Luật và Kinh tế có môi trường học tập yên tĩnh, tập trung thực hành chuyên môn.',
        tag: 'Đào tạo'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi thực hành lâm sàng Y – RHM – Dược & chuẩn đầu ra nghiêm ngặt',
        detail: 'Khối Y khoa, Răng - Hàm - Mặt, Dược học học tập trung nhiều học phần thực hành bệnh viện và thí nghiệm hóa – dược.',
        tag: 'Lâm sàng'
      },
      {
        title: 'Cân đối học phí khối Y Dược tư thục theo từng học kỳ',
        detail: 'Học phí chênh lệch lớn giữa khối Luật/Kinh tế (~12,1 tr/năm) và Y/RHM (~64,6 tr/năm).',
        tag: 'Tài chính'
      }
    ],
    semesterBillingOverview:
      'Trường tư thục công bố theo học kỳ (12,1 – 64,6 triệu/năm): Luật/Kinh tế/CNTT từ 6,05 tr/HK (~12,1–22 tr/năm); Dược học 22,3 tr/HK (~44,6 tr/năm); Y khoa & Răng - Hàm - Mặt 32,3 tr/HK (~64,6 tr/năm).',
    livingCostHint: 'KTX ngay trong khuôn viên Thạnh Xuân (TP. Cần Thơ): khoảng 2,4 – 4,0 triệu đồng/tháng.',
    reasonsToChoose: [
      { title: 'Tập trung 8 ngành mũi nhọn Y – Dược – Luật – Kinh tế – CNTT', detail: 'Chuyên sâu vào Y khoa, Răng - Hàm - Mặt, Dược học, Luật, CNTT và Quản trị kinh doanh.', badge: '8 ngành cốt lõi' },
      { title: 'Học phí Y khoa (~64,6 tr) & Luật/Kinh tế (~12,1 tr) cạnh tranh', detail: 'Công bố rõ ràng theo từng học kỳ, thấp hơn đáng kể mặt bằng Y khoa tư thục tại TP.HCM.', badge: 'Minh bạch' },
      { title: 'Khuôn viên rộng lớn dọc Quốc lộ 1A (Thạnh Xuân, Cần Thơ)', detail: 'Kiến trúc châu Âu nổi bật, có KTX nội trú, thư viện và bệnh viện thực hành ngay tại trường.', badge: 'Campus rộng' },
      { title: 'Môi trường học tập yên tĩnh, tập trung chuyên môn', detail: 'Giảm áp lực di chuyển và tiết kiệm chi phí trọ (~2,4–4,0 tr/tháng) tại cửa ngõ Cần Thơ.', badge: 'Tiết kiệm' },
      { title: 'Tuân thủ chuẩn đầu vào khối Sức khỏe của Bộ GD&ĐT', detail: 'Đảm bảo chất lượng đào tạo thực hành lâm sàng, dược lý và thi kiểm tra chuyên môn chặt chẽ.', badge: 'Chuẩn Bộ' },
    ]
  },
  DDK: {
    summaryBanner:
      'Trường kỹ thuật trọng điểm miền Trung tại Liên Chiểu (Đà Nẵng), nổi bật với môi trường học thực chất, đồ án kỹ thuật và nhịp sống thành phố biển.',
    tuitionPortalUrl: 'https://dut.udn.vn',
    officialChannel: {
      channelName: 'DUT Media',
      channelUrl: 'https://www.youtube.com/@DUTMedia',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Bách khoa - ĐH Đà Nẵng.'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên Liên Chiểu gần biển Nguyễn Tất Thành & KTX tập trung',
        detail: 'Khí hậu thoáng mát, giá cả sinh hoạt tại Đà Nẵng thấp hơn nhiều so với Hà Nội và TP.HCM; nhiều khu tự học và nhà xưởng thực hành cơ khí – điện – xây dựng.',
        tag: 'Môi trường'
      },
      {
        title: 'Phong trào SVNCKH & BK-DUT Innovation',
        detail: 'Sinh viên gắn bó chặt chẽ qua các CLB kỹ thuật, đội xe mô hình, CLB IT, Kiến trúc và ngày hội việc làm với khu công nghệ cao Đà Nẵng.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Áp lực đồ án thiết kế & các môn cơ sở ngành kỹ thuật',
        detail: 'Sinh viên Cơ khí, Xây dựng, Điện – Điện tử, Kiến trúc làm đồ án liên tục và bảo vệ trước hội đồng giảng viên đòi hỏi bản vẽ/mô phỏng chính xác.',
        tag: 'Đồ án'
      },
      {
        title: 'Yêu cầu thực tập tốt nghiệp & ngoại ngữ',
        detail: 'Hệ PFIEV (Việt – Pháp) và CLC yêu cầu cao về tiếng Pháp/tiếng Anh kỹ thuật và khối lượng môn Toán – Lý nâng cao.',
        tag: 'Chuyên sâu'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo số tín chỉ đăng ký. Hệ đại trà công lập khoảng 24–29 triệu/năm (~12–14,5 triệu/kỳ); CLC và PFIEV khoảng 36–46 triệu/năm (~18–23 triệu/kỳ).',
    livingCostHint: 'Khu Hòa Khánh – Liên Chiểu (Đà Nẵng): khoảng 3,0 – 5,0 triệu đồng/tháng.'
  },
  BVH: {
    summaryBanner:
      'Học viện trọng điểm về ICT và Truyền thông tại Hà Đông (Hà Nội) và Quận 9 (TP.HCM), nổi bật với CLB An toàn thông tin & IT PTIT.',
    tuitionPortalUrl: 'https://tuyensinh.ptit.edu.vn',
    officialChannel: {
      channelName: 'PChannels (PTIT)',
      channelUrl: 'https://www.youtube.com/@PChannels',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Học viện Công nghệ Bưu chính Viễn thông.'
    },
    campusLifeHighlights: [
      {
        title: 'Cơ sở Km10 Nguyễn Trãi (Hà Đông) & Thủ Đức (TP.HCM)',
        detail: 'Giao thông cực kỳ thuận lợi nhờ tuyến đường sắt trên cao Cát Linh – Hà Đông đi ngang cổng trường; KTX trong trường và khu dân cư Mộ Lao sầm uất.',
        tag: 'Vị trí'
      },
      {
        title: 'CLB IT PTIT, ISP (An toàn thông tin) & Multimedia S-PTIT',
        detail: 'Các CLB hỗ trợ tân sinh viên ôn C/C++, Cấu trúc dữ liệu, CTF rất hiệu quả cùng các dự án truyền thông đa phương tiện sáng tạo.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi vấn đáp lập trình & bài thi tập trung cuối kỳ chặt chẽ',
        detail: 'Các môn Nhập môn lập trình, Lập trình hướng đối tượng, Mạng máy tính kiểm tra kỹ năng viết code thực tế và bảo vệ bài tập lớn nhóm.',
        tag: 'Thi cử'
      },
      {
        title: 'Chú ý tín chỉ học lại & chuẩn tiếng Anh',
        detail: 'Một số ngành có học phí tín chỉ CLC hoặc tiếng Anh cao hơn đại trà; nếu nợ môn cần sắp xếp đăng ký học lại kịp thời để tránh chậm tiến độ.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo tín chỉ. Hệ chuẩn khoảng 29–34 triệu/năm (~14,5–17 triệu/kỳ); chương trình Chất lượng cao CNTT khoảng 45–55 triệu/năm (~22,5–27,5 triệu/kỳ).',
    livingCostHint: 'Khu Hà Đông / Phùng Khoang (HN) hoặc Làng ĐH Thủ Đức (TP.HCM): khoảng 3,5 – 6,0 triệu đồng/tháng.'
  },
  LPH: {
    summaryBanner:
      'Ngôi trường đào tạo luật lớn nhất cả nước trên phố Nguyễn Chí Thanh (Hà Nội), nổi bật với truyền thống phiên tòa giả định (Moot Court) và kỹ năng tranh tụng.',
    tuitionPortalUrl: 'https://hlu.edu.vn',
    officialChannel: {
      channelName: 'Trường Đại học Luật Hà Nội',
      channelUrl: 'https://www.youtube.com/@truongaihocluathanoi2901',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Luật Hà Nội (HLU).'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên trung tâm Đống Đa & tòa nhà A hiện đại',
        detail: 'Nằm tại 87 Nguyễn Chí Thanh với thư viện luật học đồ sộ, phòng diễn án thực hành (Moot Court) và KTX ngay gần trường.',
        tag: 'Cơ sở'
      },
      {
        title: 'Văn hóa Moot Court & CLB Nghiên cứu Pháp luật',
        detail: 'Sinh viên thường xuyên tham gia các cuộc thi phiên tòa giả định quốc tế (Jessup, Vis Moot), tư vấn pháp lý cộng đồng và các hoạt động văn hóa sôi nổi.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thi vấn đáp luật & bài kiểm tra bán trắc nghiệm – tự luận giải tình huống',
        detail: 'Đọc văn bản quy phạm pháp luật, án lệ khối lượng rất lớn; nhiều học phần chuyên ngành thi vấn đáp 1-1 đòi hỏi lập luận chặt chẽ theo điều khoản luật.',
        tag: 'Thi cử'
      },
      {
        title: 'Đòi hỏi kỹ năng ngoại ngữ pháp lý cho hệ CLC & liên kết',
        detail: 'Các lớp Chất lượng cao học 20–30% môn bằng tiếng Anh và thực hiện nhiều bài thảo luận tuần (seminar) tính điểm chuyên cần.',
        tag: 'Thử thách'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo lộ trình công lập. Hệ chuẩn khoảng 24–28 triệu/năm (~12–14 triệu/kỳ); Chất lượng cao khoảng 48–52 triệu/năm (~24–26 triệu/kỳ).',
    livingCostHint: 'Khu Nguyễn Chí Thanh – Láng Hạ – Chùa Láng: khoảng 4,5 – 7,0 triệu đồng/tháng.'
  },
  HTC: {
    summaryBanner:
      'Cái nôi Tài chính – Kế toán – Kiểm toán tại Bắc Từ Liêm (Hà Nội), nổi bật với phong trào CLB nghề nghiệp và môi trường sinh viên gắn kết, chi phí dễ chịu.',
    tuitionPortalUrl: 'https://tuyensinh.hvtc.edu.vn',
    officialChannel: {
      channelName: 'AOF Official',
      channelUrl: 'https://www.youtube.com/@hvtcofficial',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Học viện Tài chính (AOF).'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên Đức Thắng xanh mát & KTX giá rẻ',
        detail: 'Khu vực Bắc Từ Liêm yên tĩnh, chi phí trọ và ăn uống tiết kiệm hơn nội đô; đang mở rộng thêm cơ sở mới khang trang tại Hòa Lạc / Cổ Nhuế.',
        tag: 'Đời sống'
      },
      {
        title: 'CLB Tài chính trẻ, Kế toán – Kiểm toán Big4 & Festival AOF',
        detail: 'Các cuộc thi Giám đốc Tài chính tương lai (CFO), Chinh phục đỉnh cao nghề nghiệp Kế toán – Kiểm toán kết nối trực tiếp với Big4 và ngân hàng lớn.',
        tag: 'Nghề nghiệp'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Môn Tài chính doanh nghiệp, Kế toán tài chính & thi cuối kỳ tự luận',
        detail: 'Nhiều bài tập tính toán chuẩn mực kế toán VAS/IFRS, lập báo cáo tài chính và thi kết thúc học phần tự luận kết hợp trắc nghiệm yêu cầu độ chính xác tuyệt đối.',
        tag: 'Bài kiểm tra'
      },
      {
        title: 'Chuẩn bị chứng chỉ nghề nghiệp & tiếng Anh',
        detail: 'Sinh viên thường ôn thêm ACCA, CFA hoặc TOEIC/IELTS từ năm 3 để cạnh tranh suất thực tập Big4, ngân hàng.',
        tag: 'Định hướng'
      }
    ],
    semesterBillingOverview:
      'Thu theo 2 học kỳ chính/năm. Chương trình chuẩn khoảng 25–28 triệu/năm (~12,5–14 triệu/kỳ); Chương trình Chất lượng cao khoảng 48–52 triệu/năm (~24–26 triệu/kỳ).',
    livingCostHint: 'Khu Cổ Nhuế – Đức Thắng – Đông Ngạc: khoảng 3,2 – 5,5 triệu đồng/tháng.'
  },
  TMU: {
    summaryBanner:
      'Khuôn viên sầm uất tại 79 Hồ Tùng Mậu (Cầu Giấy), mạnh về Thương mại điện tử, Marketing, Logistics và chuỗi hoạt động CLB trẻ trung.',
    tuitionPortalUrl: 'https://tuyensinh.tmu.edu.vn',
    officialChannel: {
      channelName: 'Thuongmai University Official',
      channelUrl: 'https://www.youtube.com/@ThuongmaiUniversityOfficial',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Thương mại (TMU).'
    },
    campusLifeHighlights: [
      {
        title: 'Vị trí Cầu Giấy thuận tiện Metro Nhổn – Ga Hà Nội',
        detail: 'Nằm ngay tuyến tàu điện Nhổn – Cầu Giấy và bến xe Mỹ Đình, có KTX sinh viên, sân bóng nhân tạo và thư viện mới khang trang.',
        tag: 'Vị trí'
      },
      {
        title: 'Sôi nổi hoạt động Thương mại điện tử, Marketing & Tình nguyện',
        detail: 'Nhiều CLB chuyên môn về TMĐT, Khởi nghiệp, Kế toán, Du lịch; văn hóa sinh viên thân thiện và năng động.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Thuyết trình thảo luận nhóm bắt buộc (chiếm 30–40% điểm thành phần)',
        detail: 'Mỗi học phần thường có 2–3 vòng thảo luận nhóm trước lớp và chấm chéo trước khi thi hết môn.',
        tag: 'Học tập'
      },
      {
        title: 'Quy chế kiểm tra chống gian lận & chuẩn đầu ra TOEIC/IC3',
        detail: 'Quản lý điểm danh điện tử nghiêm túc, quy định chuẩn đầu ra ngoại ngữ và tin học rõ ràng cho từng khóa.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm theo tín chỉ. Chương trình chuẩn khoảng 24–27 triệu/năm (~12–13,5 triệu/kỳ); Chương trình Chất lượng cao / Định hướng nghề nghiệp quốc tế khoảng 36–49 triệu/năm (~18–24,5 triệu/kỳ).',
    livingCostHint: 'Khu Hồ Tùng Mậu – Mai Dịch – Mỹ Đình: khoảng 3,8 – 6,5 triệu đồng/tháng.'
  },
  DTT: {
    summaryBanner:
      'Khuôn viên đẳng cấp quốc tế tại Quận 7 (TP.HCM) với thư viện truyền cảm hứng 24/7, sân vận động chuẩn FIFA và kỷ luật sinh viên đặc trưng.',
    tuitionPortalUrl: 'https://admission.tdtu.edu.vn',
    officialChannel: {
      channelName: 'Ton Duc Thang University',
      channelUrl: 'https://www.youtube.com/@TDTUChannel',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường Đại học Tôn Đức Thắng (TDTU).'
    },
    campusLifeHighlights: [
      {
        title: 'Thư viện Truyền cảm hứng & Cơ sở Tân Phong xanh – sạch tuyệt đối',
        detail: 'Thư viện mở cửa tối đa phục vụ học tập, KTX tiện nghi ngay trong khuôn viên, sân vận động – nhà thi đấu đa năng hiện đại bậc nhất TP.HCM.',
        tag: 'Cơ sở vật chất'
      },
      {
        title: 'Văn hóa "3 nội dung đạo đức" & trang phục chuẩn mực',
        detail: 'Quy định mang áo dài (nữ) theo ngày cố định, xếp hàng văn minh, tuyệt đối không rác thải nhựa trong khuôn viên tạo môi trường học tập cực kỳ gọn gàng.',
        tag: 'Bản sắc TDTU'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Chuẩn tiếng Anh đầu vào – đầu ra (IELTS 5.0–5.5+) & tin học MOS cao',
        detail: 'Sinh viên chưa đủ chuẩn tiếng Anh phải hoàn thành lộ trình Anh văn dự bị theo từng bậc trước khi học môn chuyên ngành.',
        tag: 'Ngoại ngữ'
      },
      {
        title: 'Kỷ luật chuyên cần nghiêm & tập huấn doanh nghiệp sớm',
        detail: 'Điểm danh quét thẻ từ/hệ thống nghiêm túc; vắng quá tỷ lệ quy định bị cấm thi ngay, không có ngoại lệ.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview:
      'Thu theo 2 học kỳ chính/năm căn cứ tín chỉ đăng ký thực tế. Chương trình tiêu chuẩn khoảng 27–37 triệu/năm (~13,5–18,5 triệu/kỳ); Chương trình chất lượng cao / tiếng Anh hoàn toàn khoảng 50–70 triệu/năm (~25–35 triệu/kỳ).',
    livingCostHint: 'Khu Tân Phong Quận 7 – Nhà Bè (hoặc KTX TDTU): khoảng 4,5 – 7,0 triệu đồng/tháng.'
  },
  QST: {
    summaryBanner:
      'Trường trọng điểm nghiên cứu khoa học cơ bản & công nghệ lõi phía Nam, học tại cả Nguyễn Văn Cừ (Q.5) và Linh Trung (Thủ Đức).',
    tuitionPortalUrl: 'https://tuyensinh.hcmus.edu.vn',
    officialChannel: {
      channelName: 'VNUHCM-University of Science',
      channelUrl: 'https://www.youtube.com/@vnuhcmus',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường ĐH Khoa học Tự nhiên - ĐHQG TP.HCM.'
    },
    campusLifeHighlights: [
      {
        title: 'Hai không gian Q.5 đậm chất khoa học & Linh Trung xanh rộng',
        detail: 'Năm 1–2 trải nghiệm cuộc sống Làng Đại học Thủ Đức; năm 3–4 học chuyên ngành và làm thí nghiệm tại cơ sở Nguyễn Văn Cừ (Q.5).',
        tag: 'Khuôn viên'
      },
      {
        title: 'Môi trường NCKH, CLB học thuật Toán – Lý – Hóa – Sinh – CNTT',
        detail: 'Truyền thống mạnh về Olympic Toán, Vật lý, Tin học, Hóa học, Sinh học và các nhóm nghiên cứu công nghệ cao.',
        tag: 'Học thuật'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Môn cơ sở Toán – Lý – Hóa sâu và phòng thí nghiệm khắt khe',
        detail: 'Các ngành Khoa học dữ liệu, CNTT, Công nghệ sinh học, Vật lý/Hóa học có giờ thực hành phòng lab kéo dài và thi cuối kỳ tự luận đòi hỏi hiểu bản chất lý thuyết.',
        tag: 'Thi & Lab'
      },
      {
        title: 'Áp lực tự nghiên cứu bài báo/đồ án tốt nghiệp',
        detail: 'Giảng viên yêu cầu cao về tính trung thực khoa học, phân tích số liệu thí nghiệm và khả năng đọc tài liệu chuyên ngành tiếng Anh.',
        tag: 'Nghiên cứu'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm. Hệ chuẩn khoảng 26–36 triệu/năm (~13–18 triệu/kỳ); CLC / Tiên tiến (như CNTT Tiên tiến, Khoa học Dữ liệu) khoảng 45–60 triệu/năm (~22,5–30 triệu/kỳ).',
    livingCostHint: 'KTX ĐHQG (năm 1–2) ~3,5–5,0 triệu/tháng; trọ Q.5 (năm 3–4) ~4,5–7,0 triệu/tháng.'
  },
  QSK: {
    summaryBanner:
      'Thành viên chuyên Kinh tế – Luật – Quản trị của ĐHQG-HCM tại TP. Thủ Đức, nổi bật với các chương trình cử nhân tài năng và hoạt động Moot Court, Tài chính.',
    tuitionPortalUrl: 'https://tuyensinh.uel.edu.vn',
    officialChannel: {
      channelName: 'UEL Media',
      channelUrl: 'https://www.youtube.com/@UELChannel',
      verifiedOfficial: true,
      description: 'Kênh YouTube chính thức của Trường ĐH Kinh tế - Luật - ĐHQG TP.HCM.'
    },
    campusLifeHighlights: [
      {
        title: 'Khuôn viên khang trang ngay Quốc lộ 1A (Linh Xuân, Thủ Đức)',
        detail: 'Sát Làng Đại học, hưởng trọn tiện ích KTX ĐHQG-HCM, thư viện mở rộng và các câu lạc bộ luật, kinh doanh, truyền thông trẻ trung.',
        tag: 'Làng ĐH'
      },
      {
        title: 'Đa dạng hoạt động giao lưu Luật – Kinh tế',
        detail: 'Các cuộc thi Phiên tòa giả định UEL, Olympic Kinh tế học, FinTech Challenge giúp sinh viên gắn kết lý thuyết và thực tiễn pháp lý – kinh doanh.',
        tag: 'CLB'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Kết hợp tư duy phân tích kinh tế và lập luận văn bản luật',
        detail: 'Sinh viên các ngành Luật Kinh tế, Thương mại quốc tế, Tài chính – Ngân hàng làm nhiều tiểu luận tình huống thực tế và kiểm tra vấn đáp.',
        tag: 'Đánh giá'
      },
      {
        title: 'Chuẩn đầu ra tiếng Anh & tin học thống kê',
        detail: 'Hệ Chất lượng cao dạy phần lớn hoặc toàn phần bằng tiếng Anh; yêu cầu cao về phân tích dữ liệu (SPSS/R/Python) cho khối kinh tế.',
        tag: 'Đầu ra'
      }
    ],
    semesterBillingOverview:
      'Thu 2 học kỳ chính/năm. Hệ chuẩn khoảng 27,5–31 triệu/năm (~13,75–15,5 triệu/kỳ); Chương trình giảng dạy bằng tiếng Anh/CLC khoảng 55–65 triệu/năm (~27,5–32,5 triệu/kỳ).',
    livingCostHint: 'KTX ĐHQG Thủ Đức hoặc khu Linh Xuân: khoảng 3,5 – 5,8 triệu đồng/tháng.'
  }
};

function buildYoutubeSearchLinks(school: Institution): CampusLifeYoutubeLink[] {
  const shortName = school.official_name.trim();
  const qTour = encodeURIComponent(`${shortName} campus tour review cuộc sống sinh viên`);
  const qFee = encodeURIComponent(`${shortName} review học phí thi cử sinh viên`);
  const qVlog = encodeURIComponent(`một ngày sinh viên ${shortName} vlog`);

  return [
    {
      title: `Tìm video Review & Campus Tour ${shortName}`,
      url: `https://www.youtube.com/results?search_query=${qTour}`,
      channelOrQuery: 'Tìm kiếm YouTube trực tiếp',
      summary: 'Mở danh sách video mới nhất từ kênh trường, sinh viên review KTX, giảng đường và đời sống hàng ngày.'
    },
    {
      title: `Tìm Vlog "Một ngày sinh viên ${shortName}"`,
      url: `https://www.youtube.com/results?search_query=${qVlog}`,
      channelOrQuery: 'Vlog sinh viên thực tế',
      summary: 'Xem góc nhìn thực tế về lịch học, giờ nghỉ trưa, CLB và áp lực thi cử từ chính sinh viên đang học.'
    },
    {
      title: `Video chia sẻ Học phí, Tín chỉ & Môn khó tại ${shortName}`,
      url: `https://www.youtube.com/results?search_query=${qFee}`,
      channelOrQuery: 'Kinh nghiệm ôn thi & học phí',
      summary: 'Tìm video tổng hợp kinh nghiệm đăng ký tín chỉ, vượt qua các môn đại cương khó và chi tiêu sinh hoạt.'
    }
  ];
}

function getSectorTemplate(sector: SectorGroup, school: Institution, policy?: InstitutionEnrichedPolicy | null): {
  summaryBanner: string;
  campusLifeHighlights: CampusLifeFactItem[];
  examsAndChallenges: CampusLifeFactItem[];
  semesterBillingOverview: string;
  livingCostHint: string;
} {
  const province = school.verified_province_city || 'địa phương';
  const nameLower = school.official_name.toLowerCase();
  const isPrivate =
    school.institution_status === 'PRIVATE' ||
    school.ownership_type === 'Tư thục' ||
    (school.ownership_type === 'Quốc tế' && school.institution_status !== 'VNU_MEMBER') ||
    nameLower.includes('fpt') ||
    nameLower.includes('vinuni') ||
    nameLower.includes('fulbright') ||
    nameLower.includes('rmit') ||
    nameLower.includes('văn lang') ||
    nameLower.includes('hutech') ||
    nameLower.includes('hoa sen') ||
    nameLower.includes('nguyễn tất thành') ||
    nameLower.includes('hồng bàng') ||
    nameLower.includes('phenikaa') ||
    nameLower.includes('đại nam') ||
    nameLower.includes('duy tân') ||
    nameLower.includes('công nghệ đông á') ||
    nameLower.includes('lạc hồng') ||
    nameLower.includes('bình dương') ||
    nameLower.includes('cửu long') ||
    nameLower.includes('kinh doanh và công nghệ') ||
    nameLower.includes('thăng long');

  if (sector === 'CONG_AN_QUAN_DOI' || school.ownership_type === 'Công an / Quân đội') {
    return {
      summaryBanner: `Môi trường đào tạo kỷ luật đặc thù (${province}) ăn ở tập trung 100% tại doanh trại/ký túc xá nội trú, rèn luyện thể lực – điều lệnh song song chuyên môn.`,
      campusLifeHighlights: [
        {
          title: 'Sinh hoạt điều lệnh nội trú 100%',
          detail: 'Học viên ở tập trung tại đơn vị, lịch sinh hoạt đúng giờ từ báo thức sáng, thể dục, lên giảng đường đến tự học tối và sinh hoạt chính trị.',
          tag: 'Nội trú'
        },
        {
          title: 'Được cấp quân trang, ăn ở & phụ cấp hàng tháng',
          detail: 'Không phải lo chi phí thuê trọ hay học phí đại học; toàn bộ điều kiện sinh hoạt và rèn luyện được Nhà nước bảo đảm theo chế độ học viên.',
          tag: 'Chế độ'
        }
      ],
      examsAndChallenges: [
        {
          title: 'Rèn luyện thể lực, điều lệnh & chính trị nghiêm ngặt',
          detail: 'Ngoài các bài kiểm tra chuyên ngành (Luật, Trinh sát, Kỹ thuật, Vũ khí...), học viên phải đạt chuẩn kiểm tra thể lực định kỳ, bắn súng và võ thuật.',
          tag: 'Kỷ luật & Thể lực'
        },
        {
          title: 'Quản lý thời gian & xa gia đình giai đoạn đầu',
          detail: 'Tân học viên năm nhất trải qua khóa huấn luyện đầu khóa cường độ cao tại đơn vị huấn luyện trước khi về học chuyên ngành chính thức.',
          tag: 'Thích nghi'
        }
      ],
      semesterBillingOverview:
        '0 đồng học phí cho cả 2 học kỳ mỗi năm (học viên hệ chính quy được Nhà nước đài thọ học phí, ăn ở, quân trang và hưởng sinh hoạt phí theo quy định Bộ Công an / Bộ Quốc phòng; nếu đào tạo hệ dân sự tại một số trường sẽ có thông báo học phí riêng).',
      livingCostHint: 'Học viên nội trú được đảm bảo chỗ ở & bữa ăn tại trường; chỉ cần chi phí cá nhân rất nhỏ.'
    };
  }

  if (sector === 'Y_DUOC_SUC_KHOE') {
    return {
      summaryBanner: `Đào tạo khối Sức khỏe tại ${province} với mô hình kết hợp giảng đường tiền lâm sàng và thực tập trực tiếp tại bệnh viện đa khoa/chuyên khoa.`,
      campusLifeHighlights: [
        {
          title: 'Đời sống gắn liền phòng lab tiền lâm sàng & bệnh viện thực hành',
          detail: 'Từ năm 3 trở đi sinh viên luân chuyển qua nhiều khoa bệnh viện vào buổi sáng, học lý thuyết buổi chiều và trực lâm sàng buổi tối.',
          tag: 'Lâm sàng'
        },
        {
          title: 'CLB tình nguyện khám bệnh & cộng đồng Y – Dược gắn bó',
          detail: 'Hoạt động hiến máu, CLB kỹ năng lâm sàng, nghiên cứu khoa học sinh viên y dược giúp rèn tay nghề và giải tỏa căng thẳng mùa thi.',
          tag: 'Hoạt động'
        }
      ],
      examsAndChallenges: [
        {
          title: 'Thi chạy trạm (OSCE), vấn đáp bệnh án & lượng kiến thức khổng lồ',
          detail: 'Các học phần Giải phẫu, Sinh lý, Dược lý, Bệnh học kiểm tra cả lý thuyết trắc nghiệm lẫn thực hành chạy trạm trên mô hình/bệnh nhân.',
          tag: 'Kiểm tra'
        },
        {
          title: 'Áp lực lịch trực đêm & thời gian học kéo dài (5–6 năm)',
          detail: 'Đòi hỏi sức khỏe bền bỉ, kỷ luật giờ giấc cao khi đi bệnh viện và kế hoạch ôn thi chứng chỉ hành nghề/bác sĩ nội trú sau tốt nghiệp.',
          tag: 'Thử thách'
        }
      ],
      semesterBillingOverview:
        school.code === 'YQH' || nameLower.includes('quân y') || nameLower.includes('công an')
          ? 'Miễn 100% học phí hệ đào tạo Quân sự + cấp quân trang, ăn ở & phụ cấp hàng tháng theo chế độ Bộ Quốc phòng (hệ Dân sự nếu mở thu theo khung trường công lập Y Dược).'
          : isPrivate
            ? 'Thu 2 học kỳ/năm (hoặc 3 kỳ tùy trường tư). Khối Y khoa/Răng Hàm Mặt tư thục thường cao từ 60–180 triệu/năm (~30–90 triệu/kỳ); Dược/Điều dưỡng khoảng 32–55 triệu/năm (~16–27,5 triệu/kỳ).'
            : 'Thu 2 học kỳ chính/năm theo tín chỉ. Trường công lập khối sức khỏe thường từ 21–56 triệu/năm (~10,5–28 triệu/kỳ) tùy Y khoa, Dược học hay Điều dưỡng.',
      livingCostHint: `Chi phí trọ và sinh hoạt gần khu bệnh viện tại ${province}: khoảng 3,2 – 6,5 triệu đồng/tháng.`
    };
  }

  if (sector === 'SU_PHAM_GIAO_DUC') {
    return {
      summaryBanner: `Môi trường đào tạo Sư phạm & Giáo dục tại ${province}, nổi bật với chính sách Nghị định 116 miễn học phí + hỗ trợ 3,63 triệu/tháng cho ngành Sư phạm.`,
      campusLifeHighlights: [
        {
          title: 'Không khí học đường chuẩn mực & phong trào nghiệp vụ sư phạm',
          detail: 'Nổi bật với các hội thi Nghiệp vụ Sư phạm, CLB Gia sư, CLB Ngôn ngữ, Mùa Hè Xanh dạy học vùng cao và KTX sinh viên thân thiện.',
          tag: 'Đời sống'
        },
        {
          title: 'Chế độ hỗ trợ tài chính Nghị định 116/2020/NĐ-CP',
          detail: 'Sinh viên thuộc chỉ tiêu Sư phạm được miễn học phí toàn khóa và nhận sinh hoạt phí 3,63 triệu đồng/tháng nếu đăng ký cam kết phục vụ ngành giáo dục.',
          tag: 'Hỗ trợ'
        }
      ],
      examsAndChallenges: [
        {
          title: 'Học phần giảng thử, soạn giáo án & thực tập sư phạm tại trường phổ thông',
          detail: 'Điểm đánh giá không chỉ dựa vào bài thi viết mà còn qua tiết dạy mẫu, tác phong đứng lớp và xử lý tình huống sư phạm thực tế.',
          tag: 'Nghiệp vụ'
        },
        {
          title: 'Giữ vững tiến độ học tập đúng hạn & điều kiện cam kết NĐ 116',
          detail: 'Nếu bỏ học giữa chừng hoặc không công tác trong ngành giáo dục đủ thời gian theo quy định NĐ 116 sẽ phải hoàn trả kinh phí hỗ trợ.',
          tag: 'Quy chế'
        }
      ],
      semesterBillingOverview:
        'Các ngành Sư phạm được miễn 100% học phí (0 đ/kỳ) theo NĐ 116; các ngành cử nhân ngoài sư phạm đóng theo 2 học kỳ chính/năm khoảng 15–22 triệu/năm (~7,5–11 triệu/kỳ).',
      livingCostHint: `Chi phí sinh hoạt tại ${province}: khoảng 2,8 – 5,0 triệu đồng/tháng (rất dễ cân đối nếu nhận hỗ trợ NĐ 116).`
    };
  }

  if (sector === 'CNTT_BAN_DAN_AI' || sector === 'KY_THUAT_CONG_NGHE') {
    return {
      summaryBanner: `Đào tạo Kỹ thuật – Công nghệ tại ${province}, chú trọng phòng thí nghiệm/xưởng thực hành, đồ án môn học và các cuộc thi lập trình – sáng tạo kỹ thuật.`,
      campusLifeHighlights: [
        {
          title: 'Không gian Lab, Xưởng thực hành & CLB Công nghệ',
          detail: 'Sinh viên gắn bó với các CLB IT, Robotics, Cơ điện tử, Thiết kế mạch và ngày hội việc làm với doanh nghiệp sản xuất – phần mềm.',
          tag: 'Thực hành'
        },
        {
          title: 'Nhịp học thực chiến hướng dự án nhóm',
          detail: 'Từ năm 2–3 sinh viên bắt đầu làm đồ án liên môn, tham gia các cuộc thi Hackathon, Robocon hoặc nghiên cứu khoa học cùng giảng viên.',
          tag: 'Dự án'
        }
      ],
      examsAndChallenges: [
        {
          title: 'Các môn Toán – Lý đại cương & Đồ án chuyên ngành liên hoàn',
          detail: 'Khối kỹ thuật có tỷ lệ rớt môn năm nhất ở Giải tích, Đại số, Vật lý/Cơ kỹ thuật nếu lơ là; năm trên thi vấn đáp mã nguồn, mạch điện hoặc bản vẽ CAD/CAM.',
          tag: 'Môn khó'
        },
        {
          title: 'Chuẩn ngoại ngữ đầu ra & kỷ luật chống sao chép bài tập/code',
          detail: 'Bài tập lớn chấm qua kiểm tra tự động và hỏi đáp trực tiếp; đòi hỏi khả năng đọc tài liệu kỹ thuật tiếng Anh từ sớm.',
          tag: 'Quy chế'
        }
      ],
      semesterBillingOverview: isPrivate
        ? 'Thu theo học kỳ (2–3 kỳ/năm tùy trường). Khối Công nghệ – Kỹ thuật trường tư thường từ 32–95 triệu/năm (~16–32 triệu/kỳ tùy số kỳ và hệ).'
        : 'Thu 2 học kỳ chính/năm theo tín chỉ. Trường công lập khối Kỹ thuật – CNTT khoảng 18–40 triệu/năm (~9–20 triệu/kỳ) cho hệ chuẩn; CLC/Tiên tiến từ 38–75 triệu/năm (~19–37,5 triệu/kỳ).',
      livingCostHint: `Chi phí KTX/trọ và sinh hoạt tại ${province}: khoảng 3,2 – 6,2 triệu đồng/tháng.`
    };
  }

  const baseDesc = isPrivate
    ? 'Thu học phí theo từng học kỳ căn cứ số tín chỉ đăng ký (phổ biến 28–65 triệu/năm, tức ~14–32,5 triệu/kỳ chuẩn).'
    : 'Thu theo 2 học kỳ chính/năm (15–18 tín chỉ/kỳ) theo khung Nghị định 238/2025/NĐ-CP (~16–35 triệu/năm, tức ~8–17,5 triệu/kỳ hệ chuẩn).';

  return {
    summaryBanner: `Môi trường học thuật năng động tại ${province}, cân bằng giữa lý thuyết nền tảng, thảo luận tình huống thực tế và mạng lưới CLB sinh viên.`,
    campusLifeHighlights: [
      {
        title: 'Hoạt động CLB chuyên ngành & kỹ năng mềm',
        detail: 'Sinh viên có nhiều CLB học thuật (Kinh doanh, Luật, Ngoại ngữ, Truyền thông), hoạt động Đoàn – Hội và các cuộc thi giải case doanh nghiệp.',
        tag: 'CLB'
      },
      {
        title: 'Kết nối thực tập & hội thảo nghề nghiệp',
        detail: 'Thường xuyên có tọa đàm cùng cựu sinh viên, ngày hội tuyển dụng và chương trình thực tập tại doanh nghiệp/cơ quan địa phương.',
        tag: 'Nghề nghiệp'
      }
    ],
    examsAndChallenges: [
      {
        title: 'Đánh giá quá trình 30–50% & kỳ thi cuối kỳ nghiêm ngặt',
        detail: 'Điểm thành phần bao gồm chuyên cần, thuyết trình nhóm, bài tập giữa kỳ và bài thi hết môn (trắc nghiệm trên máy, tự luận hoặc vấn đáp).',
        tag: 'Đánh giá'
      },
      {
        title: 'Chuẩn đầu ra Ngoại ngữ, Tin học & kỷ luật học vụ',
        detail: 'Sinh viên cần tích lũy đủ số tín chỉ, giữ điểm trung bình tích lũy tránh cảnh báo học vụ và hoàn tất chứng chỉ ngoại ngữ trước khi xét tốt nghiệp.',
        tag: 'Quy chế'
      }
    ],
    semesterBillingOverview: baseDesc,
    livingCostHint: `Chi phí sinh hoạt ước tính tại ${province}: khoảng 3,2 – 6,2 triệu đồng/tháng tùy hình thức KTX hay thuê trọ.`
  };
}

function buildFactualReasonsToChoose(
  school: Institution,
  policy?: InstitutionEnrichedPolicy | null
): ReasonToChooseItem[] {
  const sectorLabel = formatSectorName(school.primary_sector);
  const province = school.verified_province_city || 'Việt Nam';
  const extraProvs = Array.isArray(school.extraProvinces) && school.extraProvinces.length > 0
    ? ` (mở rộng tại ${school.extraProvinces.join(', ')})`
    : '';
  const ownershipText = school.ownership_type || 'Công lập';
  const tuitionProfile = getVerifiedSchoolTuitionProfile(school);
  const methodsCount = school.latest_admission_methods?.length || 1;
  const methodsText = school.latest_admission_methods?.slice(0, 3).join(', ') || 'THPT, Học bạ, ĐGNL';

  const certDetail = policy?.language_cert_policy
    ? policy.language_cert_policy.notes ||
      (policy.language_cert_policy.accepts_ielts
        ? 'Chấp nhận quy đổi hoặc cộng điểm ưu tiên đối với chứng chỉ ngoại ngữ quốc tế (IELTS/TOEFL) theo đề án chính thức.'
        : 'Áp dụng quy chuẩn ngoại ngữ đầu ra và quy chế xét tuyển theo đề án chính thức của trường.')
    : 'Áp dụng quy chế quy đổi và ưu tiên xét tuyển chứng chỉ ngoại ngữ theo đề án tuyển sinh chính thức.';

  const scholarshipDetail =
    policy?.scholarships && policy.scholarships.length > 0
      ? policy.scholarships
          .slice(0, 2)
          .map((s) => `${s.name}${s.value_summary ? ` (${s.value_summary})` : ''}`)
          .join('; ')
      : school.primary_sector === 'SU_PHAM_GIAO_DUC' || school.primary_sector === 'CONG_AN_QUAN_DOI'
        ? 'Hưởng chính sách miễn học phí và hỗ trợ sinh hoạt phí theo Nghị định 116 / quy chế bao cấp của Nhà nước.'
        : 'Hệ thống học bổng khuyến khích học tập, học bổng tân sinh viên thủ khoa và hỗ trợ sinh viên vượt khó theo từng học kỳ.';

  return [
    {
      title: `Trụ cột đào tạo nhóm ngành ${sectorLabel}`,
      detail: `${school.official_name} (${ownershipText}) định vị thế mạnh trọng tâm ở lĩnh vực ${sectorLabel} với mã trường ${school.institution_code || school.code}.`,
      badge: 'Định vị cốt lõi'
    },
    {
      title: `Vị trí đào tạo tại ${province}${extraProvs ? ' & đa cơ sở' : ''}`,
      detail: `Trụ sở chính đặt tại ${province}${extraProvs}, thuận lợi kết nối hệ sinh thái thực tập, bệnh viện/doanh nghiệp và nguồn nhân lực vùng.`,
      badge: 'Địa bàn & Cơ sở'
    },
    {
      title: `Khung học phí: ${tuitionProfile.shortRange}`,
      detail: `${tuitionProfile.standardDesc}. ${scholarshipDetail}`,
      badge: 'Tài chính & Học bổng'
    },
    {
      title: `${methodsCount} phương thức xét tuyển linh hoạt`,
      detail: `Thí sinh có thể dự tuyển qua ${methodsText}, giảm rủi ro dồn toàn bộ cơ hội vào một kỳ thi duy nhất.`,
      badge: 'Cơ hội trúng tuyển'
    },
    {
      title: 'Chính sách ngoại ngữ & đầu ra nghề nghiệp',
      detail: certDetail,
      badge: 'Chuẩn đầu ra'
    }
  ];
}

export function buildSchoolCampusLifeProfile(
  school: Institution,
  policy?: InstitutionEnrichedPolicy | null
): SchoolCampusLifeProfile {
  const code = String(school.institution_code || school.code || '').toUpperCase();
  const flagship = FLAGSHIP_CAMPUS_LIFE_PROFILES[code];
  const officialPortalUrl =
    school.official_scheme_or_cutoff_url ||
    policy?.source_url ||
    `https://www.google.com/search?q=${encodeURIComponent(school.official_name + ' trang chủ chính thức')}`;

  const baseSearchLinks = buildYoutubeSearchLinks(school);
  const factualReasons = buildFactualReasonsToChoose(school, policy);

  if (flagship) {
    const channelEntry: CampusLifeYoutubeLink = {
      title: `Kênh YouTube chính thức: ${flagship.officialChannel.channelName}`,
      url: flagship.officialChannel.channelUrl,
      channelOrQuery: 'Kênh chính thức của trường',
      summary: flagship.officialChannel.description,
      isOfficialChannel: true
    };
    return {
      institutionCode: code,
      isFlagshipVerified: true,
      summaryBanner: flagship.summaryBanner,
      officialPortalUrl,
      tuitionPortalUrl: flagship.tuitionPortalUrl || officialPortalUrl,
      officialChannel: flagship.officialChannel,
      youtubeLinks: [channelEntry, ...baseSearchLinks],
      campusLifeHighlights: flagship.campusLifeHighlights,
      examsAndChallenges: flagship.examsAndChallenges,
      semesterBillingOverview: flagship.semesterBillingOverview,
      livingCostHint: flagship.livingCostHint,
      reasonsToChoose: flagship.reasonsToChoose && flagship.reasonsToChoose.length > 0
        ? flagship.reasonsToChoose
        : factualReasons
    };
  }

  const sectorTemplate = getSectorTemplate(school.primary_sector, school, policy);
  return {
    institutionCode: code,
    isFlagshipVerified: false,
    summaryBanner: sectorTemplate.summaryBanner,
    officialPortalUrl,
    tuitionPortalUrl: school.official_scheme_or_cutoff_url || officialPortalUrl,
    officialChannel: null,
    youtubeLinks: baseSearchLinks,
    campusLifeHighlights: sectorTemplate.campusLifeHighlights,
    examsAndChallenges: sectorTemplate.examsAndChallenges,
    semesterBillingOverview: sectorTemplate.semesterBillingOverview,
    livingCostHint: sectorTemplate.livingCostHint,
    reasonsToChoose: factualReasons
  };
}

function getProgramTrackLabel(majorName: string, sector: SectorGroup): string {
  const lower = majorName.toLowerCase();
  if (sector === 'CONG_AN_QUAN_DOI') return 'Hệ Sĩ quan / Nghiệp vụ CA–QĐ';
  if (lower.includes('sư phạm') || lower.includes('giáo dục mầm non') || lower.includes('giáo dục tiểu học')) {
    return 'Sư phạm (NĐ 116)';
  }
  if (lower.includes('tiên tiến') || lower.includes('elitech')) return 'Chương trình Tiên tiến';
  if (lower.includes('chất lượng cao') || lower.includes('clc') || lower.includes('tài năng')) return 'Chất lượng cao / Tài năng';
  if (lower.includes('liên kết') || lower.includes('quốc tế') || lower.includes('tiếng anh')) {
    return 'Giảng dạy TA / Quốc tế';
  }
  return 'Chương trình chuẩn';
}

function getChallengeNoteForMajor(majorName: string, sector: SectorGroup): string {
  const lower = majorName.toLowerCase();
  if (sector === 'CONG_AN_QUAN_DOI') return 'Rèn thể lực, điều lệnh & kỷ luật nội trú 100%';
  if (lower.includes('y khoa') || lower.includes('răng hàm mặt') || lower.includes('dược') || lower.includes('điều dưỡng')) {
    return 'Thi chạy trạm OSCE, trực bệnh viện & lý thuyết dày';
  }
  if (lower.includes('sư phạm') || lower.includes('giáo dục')) {
    return 'Giảng thử sư phạm, kiến tập – thực tập trường phổ thông';
  }
  if (lower.includes('công nghệ thông tin') || lower.includes('khoa học máy tính') || lower.includes('trí tuệ nhân tạo') || lower.includes('an toàn thông tin')) {
    return 'Lab code hàng tuần, đồ án phần mềm & thi vấn đáp';
  }
  if (lower.includes('luật')) return 'Thi vấn đáp điều luật, viết lập luận & Moot Court';
  if (lower.includes('kiến trúc') || lower.includes('thiết kế') || lower.includes('mỹ thuật')) {
    return 'Đồ án studio thức đêm, chấm bảo vệ bản vẽ/mô hình';
  }
  if (lower.includes('kế toán') || lower.includes('kiểm toán') || lower.includes('quản trị') || lower.includes('kinh tế') || lower.includes('tài chính')) {
    return 'Thuyết trình nhóm case study, chuẩn ngoại ngữ & phân tích tài chính';
  }
  if (sector === 'KY_THUAT_CONG_NGHE') return 'Toán–Lý đại cương nặng, đồ án thiết kế & thực hành xưởng';
  if (sector === 'KINH_TE_QUAN_TRI') return 'Thuyết trình nhóm case study & chuẩn ngoại ngữ';
  return 'Đánh giá quá trình + thi cuối kỳ tín chỉ & chuẩn đầu ra';
}

export function buildPerMajorSemesterTuitionRows(
  school: Institution,
  schoolRecords: MajorMethodScoringRecord[],
  campusFocus?: CampusProfileEntry | null
): PerMajorSemesterTuitionRow[] {
  const code = String(school.institution_code || school.code || '').toUpperCase();
  const seenKeys = new Set<string>();
  const rows: PerMajorSemesterTuitionRow[] = [];
  const primaryCampus = getCampusesForInstitution(code).find((c) => c.isPrimary);
  const hasCampusMid =
    campusFocus && typeof campusFocus.tuitionMidpointMln === 'number' && campusFocus.tuitionMidpointMln > 0;
  const campusRatio =
    hasCampusMid && primaryCampus && primaryCampus.tuitionMidpointMln > 0
      ? campusFocus!.tuitionMidpointMln / primaryCampus.tuitionMidpointMln
      : 1;

  for (const rec of schoolRecords) {
    const cleanName = String(rec.audited_major_name || '')
      .replace(/\s*(?:-|—)\s*(?:xét|xt|đánh giá|đgnl|đgtd|tsa|hsa|v-act|spt|kết hợp|chứng chỉ|học bạ).*$/i, '')
      .trim();
    const programKey = normalizeProgramKey(cleanName || rec.program_id);
    if (!programKey || seenKeys.has(programKey)) continue;
    seenKeys.add(programKey);

    const isFpt = code === 'FPT';
    const isMilitaryOrPolice =
      school.primary_sector === 'CONG_AN_QUAN_DOI' ||
      school.ownership_type === 'Công an / Quân đội';
    const isPedagogyMajor =
      /^(sư phạm|giáo dục mầm non|giáo dục tiểu học|giáo dục đặc biệt|giáo dục công dân|giáo dục thể chất|giáo dục quốc phòng)/i.test(
        cleanName
      );

    const strippedCode = String(rec.program_id || '').replace(new RegExp(`^${code}_+`), '');
    let annualMln = estimateSchoolProgramTuitionMln(school, strippedCode, cleanName);
    if (annualMln > 0 && hasCampusMid) {
      if (isFpt) {
        annualMln = campusFocus!.tuitionMidpointMln;
      } else if (!campusFocus!.isPrimary && campusRatio > 0 && campusRatio !== 1) {
        annualMln = Number((annualMln * campusRatio).toFixed(1));
      }
    }
    if (isMilitaryOrPolice || isPedagogyMajor) {
      annualMln = 0;
    }

    let semesterEstimate = '';
    let billingCycle = '2 học kỳ chính/năm (thu theo tín chỉ)';

    if (annualMln === 0) {
      semesterEstimate = isMilitaryOrPolice
        ? '0 đ/kỳ (Nhà nước đài thọ)'
        : '0 đ/kỳ (Miễn HP theo NĐ 116)';
      billingCycle = isMilitaryOrPolice
        ? 'Bao gồm ăn ở nội trú & phụ cấp'
        : 'Hỗ trợ thêm 3,63 triệu/tháng (diện NĐ 116)';
    } else if (isFpt) {
      const perTerm = Math.round((annualMln / 3) * 10) / 10;
      semesterEstimate = `~${perTerm.toFixed(1).replace('.0', '')} triệu/kỳ (x3 kỳ/năm)`;
      billingCycle = '3 học kỳ/năm (9 kỳ chuyên ngành)';
    } else {
      const halfLow = Math.max(1, Math.round((annualMln * 0.46) * 10) / 10);
      const halfHigh = Math.max(halfLow, Math.round((annualMln * 0.54) * 10) / 10);
      semesterEstimate =
        halfLow === halfHigh
          ? `~${halfLow.toFixed(1).replace('.0', '')} triệu/kỳ`
          : `~${halfLow.toFixed(1).replace('.0', '')} – ${halfHigh.toFixed(1).replace('.0', '')} triệu/kỳ`;
    }

    rows.push({
      programKey,
      majorCode: String(rec.program_id || '—').replace(new RegExp(`^${code}_+`), ''),
      majorName: cleanName || rec.audited_major_name,
      programTrack: getProgramTrackLabel(cleanName, school.primary_sector),
      annualMln,
      semesterEstimate,
      billingCycle,
      studyChallengeNote: getChallengeNoteForMajor(cleanName, school.primary_sector)
    });
  }

  return rows.sort((a, b) => a.majorName.localeCompare(b.majorName, 'vi'));
}
