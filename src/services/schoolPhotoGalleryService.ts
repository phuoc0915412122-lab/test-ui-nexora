/**
 * Dịch vụ tải kho ảnh 10 ảnh/trường (300 trường + phân hiệu đa cơ sở)
 * bằng dynamic chunk để không làm tăng kích thước bundle khởi động.
 */

export type SchoolPhotoSourceType = 'wikimedia' | 'official_edu' | 'curated_campus' | 'svg_fallback';

export interface SchoolPhotoSlide {
  url: string;
  sourceType: SchoolPhotoSourceType;
  caption: string;
  attribution: string;
  aspect: string;
}

interface SchoolPhotoGalleriesManifest {
  version: number;
  generatedAt: string;
  slidesPerSchool: number;
  totalSchools: number;
  totalCampusOverrides: number;
  schools: Record<string, SchoolPhotoSlide[]>;
  campusOverrides?: Record<string, SchoolPhotoSlide[]>;
}

const FALLBACK_ASPECTS = [
  'Khuôn viên chính',
  'Cổng trường & tòa nhà điều hành',
  'Khu giảng đường & phòng học',
  'Thư viện & không gian tự học',
  'Phòng thực hành & thí nghiệm',
  'Ký túc xá & khu nội trú',
  'Hoạt động sinh viên & CLB',
  'Hội trường & sự kiện học thuật',
  'Cảnh quan & không gian xanh',
  'Toàn cảnh cơ sở đào tạo',
];

let manifestPromise: Promise<SchoolPhotoGalleriesManifest | null> | null = null;

async function getGalleryManifest(): Promise<SchoolPhotoGalleriesManifest | null> {
  if (!manifestPromise) {
    manifestPromise = import('../data/schoolPhotoGalleries.json')
      .then((mod) => (mod.default || mod) as unknown as SchoolPhotoGalleriesManifest)
      .catch(() => null);
  }
  return manifestPromise;
}

function escapeXml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Tạo ảnh vector SVG kiến trúc dự phòng mang đúng mã trường/phân hiệu
 * (sử dụng khi mất mạng hoặc ảnh gốc bị chặn hotlink).
 */
export function buildCampusFallbackSvgDataUri(
  code: string,
  schoolName: string,
  province: string,
  caption: string,
  slideIndex: number,
  isLight = false
): string {
  const safeCode = escapeXml(code || 'UNIV');
  const safeName = escapeXml((schoolName || 'Cơ sở Giáo dục Đại học').slice(0, 44));
  const safeProvince = escapeXml(province || 'Việt Nam');
  const safeCaption = escapeXml((caption || FALLBACK_ASPECTS[slideIndex % FALLBACK_ASPECTS.length]).slice(0, 54));

  const bg1 = isLight ? '#EFF6FF' : '#002855';
  const bg2 = isLight ? '#DBEAFE' : '#003B7A';
  const stroke = isLight ? '#004A99' : '#93C5FD';
  const ink = isLight ? '#0F172A' : '#FFFFFF';
  const muted = isLight ? '#475569' : '#D8EBFC';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 540" width="800" height="540">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="540" fill="url(#g)"/>
  <g fill="none" stroke="${stroke}" stroke-opacity="0.22" stroke-width="1.5">
    <path d="M0 410 H800"/>
    <path d="M120 410 V190 H300 V410"/>
    <path d="M300 410 V140 H500 V410"/>
    <path d="M500 410 V215 H680 V410"/>
    <path d="M360 140 L400 96 L440 140"/>
    <rect x="160" y="230" width="40" height="50"/>
    <rect x="220" y="230" width="40" height="50"/>
    <rect x="345" y="185" width="45" height="60"/>
    <rect x="410" y="185" width="45" height="60"/>
    <rect x="540" y="250" width="40" height="45"/>
    <rect x="600" y="250" width="40" height="45"/>
  </g>
  <rect x="48" y="48" width="132" height="36" rx="8" fill="${stroke}" fill-opacity="0.18" stroke="${stroke}" stroke-opacity="0.55"/>
  <text x="114" y="72" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="${ink}">${safeCode}</text>
  <text x="400" y="325" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="${ink}">${safeName}</text>
  <text x="400" y="358" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="600" fill="${muted}">${safeProvince} · Tư liệu kiến trúc số ${slideIndex + 1}/10</text>
  <text x="400" y="468" text-anchor="middle" font-family="sans-serif" font-size="14" fill="${muted}">${safeCaption}</text>
</svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function buildFallbackSlides(
  code: string,
  schoolName: string,
  province: string,
  isLight = false
): SchoolPhotoSlide[] {
  return FALLBACK_ASPECTS.map((label, idx) => {
    const caption = `${label} — ${schoolName}`;
    return {
      url: buildCampusFallbackSvgDataUri(code, schoolName, province, caption, idx, isLight),
      sourceType: 'svg_fallback',
      caption,
      attribution: 'Thẻ tư liệu cơ sở Nexora',
      aspect: `slot_${idx}`,
    };
  });
}

export async function loadSchoolPhotoGallery(
  schoolCode: string,
  campusId?: string | null,
  _schoolName = '',
  _province = ''
): Promise<SchoolPhotoSlide[]> {
  const manifest = await getGalleryManifest();
  if (!manifest) {
    return [];
  }

  if (campusId && manifest.campusOverrides && Object.prototype.hasOwnProperty.call(manifest.campusOverrides, campusId)) {
    const overrideSlides = manifest.campusOverrides[campusId];
    return Array.isArray(overrideSlides)
      ? overrideSlides.filter((s) => s && s.sourceType !== 'svg_fallback')
      : [];
  }

  const normalized = String(schoolCode || '').toUpperCase().trim();
  const schoolSlides = manifest.schools?.[normalized];
  if (Array.isArray(schoolSlides) && schoolSlides.length > 0) {
    return schoolSlides.filter((s) => s && s.sourceType !== 'svg_fallback');
  }

  return [];
}
