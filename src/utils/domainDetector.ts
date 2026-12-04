/**
 * Domain detection helper extracted from legacy CareerPathwayNavigator.tsx
 * Used by scripts/test_geography_flow.mjs and diagnostic search.
 */

export type IntermediateDomainType =
  | 'BUSINESS'
  | 'TECH_AI'
  | 'SPORTS'
  | 'MEDICAL'
  | 'SOCIAL_MEDIA'
  | 'ARTS_DESIGN'
  | 'CULINARY_TOURISM'
  | 'GEOGRAPHY_EARTH'
  | 'UNDECIDED'
  | 'GENERAL';

export function detectDomain(text: string): IntermediateDomainType {
  const l = (text || '').toLowerCase();

  // 0. Ưu tiên cao nhất: Người học chưa rõ sở thích / chưa biết giỏi môn gì / mất định hướng
  if (
    l.includes('chưa biết') ||
    l.includes('không biết') ||
    l.includes('mất định hướng') ||
    l.includes('hoang mang') ||
    l.includes('mông lung') ||
    l.includes('làm gì hết') ||
    l.includes('phải làm gì') ||
    l.includes('chưa rõ') ||
    l.includes('chưa biết giỏi gì') ||
    l.includes('không biết giỏi gì') ||
    l.includes('chưa biết học gì') ||
    l.includes('không biết học gì') ||
    l.includes('chưa có định hướng') ||
    l.includes('bối rối') ||
    l.includes('không có sở thích') ||
    l.includes('mù tịt')
  ) {
    return 'UNDECIDED';
  }

  // 1. Khối Địa Lý, GIS, Trắc Địa, Quy Hoạch Không Gian & Trái Đất
  if (
    l.includes('địa lý') ||
    l.includes('địa lí') ||
    l.includes('địa chất') ||
    l.includes('bản đồ') ||
    l.includes('gis') ||
    l.includes('trắc địa') ||
    l.includes('khí tượng') ||
    l.includes('viễn thám') ||
    l.includes('quy hoạch đô thị') ||
    l.includes('tài nguyên môi trường') ||
    l.includes('quản lý đất đai')
  ) {
    return 'GEOGRAPHY_EARTH';
  }

  if (
    l.includes('đá banh') ||
    l.includes('đá bóng') ||
    l.includes('bóng đá') ||
    l.includes('thể thao') ||
    l.includes('cầu thủ') ||
    l.includes('gym') ||
    l.includes('thể hình') ||
    l.includes('huấn luyện viên') ||
    l.includes('bơi lội') ||
    l.includes('vận động viên') ||
    l.includes('thể chất') ||
    l.includes('tdtt') ||
    l.includes('t00')
  ) {
    return 'SPORTS';
  }
  if (
    l.includes('y ') ||
    l.includes('y khoa') ||
    l.includes('bác sĩ') ||
    l.includes('dược') ||
    l.includes('sinh') ||
    l.includes('chữa bệnh') ||
    l.includes('nha khoa') ||
    l.includes('y tế') ||
    l.includes('b00')
  ) {
    return 'MEDICAL';
  }
  if (
    l.includes('kinh doanh') ||
    l.includes('kinh tế') ||
    l.includes('tài chính') ||
    l.includes('tiền') ||
    l.includes('đàm phán') ||
    l.includes('quản trị') ||
    l.includes('marketing') ||
    l.includes('logistics') ||
    l.includes('chứng khoán') ||
    l.includes('ngân hàng') ||
    l.includes('fdi')
  ) {
    return 'BUSINESS';
  }
  if (
    l.includes('công nghệ') ||
    l.includes('máy tính') ||
    l.includes('lập trình') ||
    l.includes('code') ||
    l.includes('ai') ||
    l.includes('phần mềm') ||
    l.includes('tin học') ||
    l.includes('bán dẫn') ||
    l.includes('vi mạch') ||
    l.includes('robot') ||
    l.includes('kỹ thuật') ||
    l.includes('a00') ||
    l.includes('a01')
  ) {
    return 'TECH_AI';
  }
  if (
    l.includes('vẽ') ||
    l.includes('kiến trúc') ||
    l.includes('thiết kế') ||
    l.includes('mỹ thuật') ||
    l.includes('đồ họa') ||
    l.includes('nội thất') ||
    l.includes('v00') ||
    l.includes('h00')
  ) {
    return 'ARTS_DESIGN';
  }
  if (
    l.includes('nấu ăn') ||
    l.includes('đầu bếp') ||
    l.includes('ẩm thực') ||
    l.includes('làm bánh') ||
    l.includes('du lịch') ||
    l.includes('khách sạn') ||
    l.includes('lữ hành') ||
    l.includes('hàng không') ||
    l.includes('phi công') ||
    l.includes('tiếp viên')
  ) {
    return 'CULINARY_TOURISM';
  }
  if (
    l.includes('viết') ||
    l.includes('văn') ||
    l.includes('báo') ||
    l.includes('truyền thông') ||
    l.includes('luật') ||
    l.includes('sử') ||
    l.includes('xã hội') ||
    l.includes('sư phạm') ||
    l.includes('c00') ||
    l.includes('d01')
  ) {
    return 'SOCIAL_MEDIA';
  }
  return 'GENERAL';
}
