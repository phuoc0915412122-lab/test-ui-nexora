/**
 * Ảnh khuôn viên dùng cho dải "Trường nổi bật & Cần Thơ" ở trang chủ.
 * Ảnh được tải sẵn vào public/images/campuses để không phụ thuộc hotlink.
 * Trường chưa có ảnh chính thức sẽ hiển thị thẻ chữ (không dùng ảnh của trường khác).
 */
export interface FeaturedCampus {
  code: string;
  name: string;
  shortName: string;
  city: 'Hà Nội' | 'Cần Thơ';
  tag: string;
  image: string | null;
  imageCredit: string;
}

export const FEATURED_CAMPUSES: FeaturedCampus[] = [
  {
    code: 'BKA',
    name: 'Đại học Bách khoa Hà Nội',
    shortName: 'Bách khoa Hà Nội',
    city: 'Hà Nội',
    tag: 'Kỹ thuật · công nghệ đầu ngành',
    image: '/images/campuses/bka-hust.jpg',
    imageCredit: 'Wikimedia Commons',
  },
  {
    code: 'KHA',
    name: 'Đại học Kinh tế Quốc dân',
    shortName: 'Kinh tế Quốc dân',
    city: 'Hà Nội',
    tag: 'Kinh tế · quản trị · tài chính',
    image: '/images/campuses/neu-building.jpg',
    imageCredit: 'Wikimedia Commons',
  },
  {
    code: 'NTH',
    name: 'Trường Đại học Ngoại thương',
    shortName: 'Ngoại thương',
    city: 'Hà Nội',
    tag: 'Kinh doanh quốc tế',
    image: '/images/campuses/ftu-gate.jpg',
    imageCredit: 'Wikimedia Commons',
  },
  {
    code: 'TCT',
    name: 'Đại học Cần Thơ',
    shortName: 'Đại học Cần Thơ',
    city: 'Cần Thơ',
    tag: 'Đại học trọng điểm ĐBSCL',
    image: '/images/campuses/ctu-campus.jpg',
    imageCredit: 'Wikimedia Commons',
  },
  {
    code: 'DNC',
    name: 'Trường Đại học Nam Cần Thơ',
    shortName: 'Nam Cần Thơ',
    city: 'Cần Thơ',
    tag: 'Cơ sở Ninh Kiều',
    image: '/images/campuses/dnc-campus.jpg',
    imageCredit: 'nctu.edu.vn',
  },
  {
    code: 'YCT',
    name: 'Trường Đại học Y Dược Cần Thơ',
    shortName: 'Y Dược Cần Thơ',
    city: 'Cần Thơ',
    tag: 'Y khoa · Dược học',
    image: null,
    imageCredit: 'Chưa có ảnh chính thức',
  },
];

export const FEATURED_CAMPUS_CODES = FEATURED_CAMPUSES.map((c) => c.code);
