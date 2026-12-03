import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface UniversityCrestSpec {
  code: string;
  label: string;
  motif: 'gear' | 'torch' | 'lotus' | 'caduceus' | 'compass' | 'book' | 'scales' | 'hex' | 'shield' | 'bridge';
}

const FLAGSHIP_UNIVERSITY_CRESTS: UniversityCrestSpec[] = [
  { code: 'BKA', label: 'ĐH Bách khoa HN', motif: 'gear' },
  { code: 'QHI', label: 'ĐHQG Hà Nội', motif: 'torch' },
  { code: 'TCT', label: 'ĐH Cần Thơ', motif: 'lotus' },
  { code: 'KHA', label: 'ĐH Kinh tế QD', motif: 'compass' },
  { code: 'NTH', label: 'ĐH Ngoại thương', motif: 'bridge' },
  { code: 'YHB', label: 'ĐH Y Hà Nội', motif: 'caduceus' },
  { code: 'YDS', label: 'ĐH Y Dược TP.HCM', motif: 'caduceus' },
  { code: 'FPT', label: 'ĐH FPT', motif: 'hex' },
  { code: 'QSB', label: 'ĐH Bách khoa TP.HCM', motif: 'gear' },
  { code: 'QST', label: 'ĐH KHTN TP.HCM', motif: 'compass' },
  { code: 'SPH', label: 'ĐH Sư phạm HN', motif: 'book' },
  { code: 'LPH', label: 'ĐH Luật Hà Nội', motif: 'scales' },
  { code: 'BVH', label: 'HV CNBCVT', motif: 'hex' },
  { code: 'KSA', label: 'ĐH Kinh tế TP.HCM', motif: 'torch' },
  { code: 'DDK', label: 'ĐH Bách khoa ĐN', motif: 'bridge' },
  { code: 'DHY', label: 'ĐH Y Dược Huế', motif: 'caduceus' },
  { code: 'ANH', label: 'HV An ninh ND', motif: 'shield' },
  { code: 'KQH', label: 'HV KT Quân sự', motif: 'shield' },
  { code: 'HTC', label: 'HV Tài chính', motif: 'book' },
  { code: 'QSA', label: 'ĐH An Giang', motif: 'lotus' },
];

const CrestGlyph: React.FC<{ motif: UniversityCrestSpec['motif']; code: string }> = ({ motif, code }) => {
  return (
    <div className="shrink-0 flex flex-col items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-white/15 bg-white/[0.04] px-2 py-2 select-none">
      <svg
        viewBox="0 0 64 64"
        className="w-11 h-11 sm:w-12 sm:h-12 text-white"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M32 6 L52 14 V31 C52 44 43 53 32 58 C21 53 12 44 12 31 V14 Z" />
        {motif === 'gear' && (
          <>
            <circle cx="32" cy="31" r="8" />
            <path d="M32 19 V23 M32 39 V43 M20 31 H24 M40 31 H44 M23.5 22.5 L26.5 25.5 M37.5 36.5 L40.5 39.5 M40.5 22.5 L37.5 25.5 M26.5 36.5 L23.5 39.5" />
          </>
        )}
        {motif === 'torch' && (
          <>
            <path d="M32 16 C36 20 37 24 32 28 C27 24 28 20 32 16 Z" />
            <path d="M27 30 H37 L34 45 H30 Z" />
          </>
        )}
        {motif === 'lotus' && (
          <>
            <path d="M32 18 C36 24 36 33 32 39 C28 33 28 24 32 18 Z" />
            <path d="M22 25 C26 26 29 31 30 39 C24 38 20 32 22 25 Z" />
            <path d="M42 25 C38 26 35 31 34 39 C40 38 44 32 42 25 Z" />
          </>
        )}
        {motif === 'caduceus' && (
          <>
            <path d="M32 17 V46" />
            <path d="M23 23 C28 20 36 20 41 23" />
            <path d="M26 28 C30 31 34 31 38 28 C34 35 30 35 26 38" />
          </>
        )}
        {motif === 'compass' && (
          <>
            <circle cx="32" cy="32" r="10" />
            <polygon points="32,22 35,32 32,42 29,32" />
          </>
        )}
        {motif === 'book' && (
          <>
            <path d="M20 23 H31 V42 H20 Z" />
            <path d="M33 23 H44 V42 H33 Z" />
          </>
        )}
        {motif === 'scales' && (
          <>
            <path d="M32 19 V44 M24 44 H40 M21 25 H43" />
            <path d="M21 25 L18 34 H24 Z M43 25 L40 34 H46 Z" />
          </>
        )}
        {motif === 'hex' && (
          <>
            <polygon points="32,18 43,24.5 43,37.5 32,44 21,37.5 21,24.5" />
            <circle cx="32" cy="31" r="4" />
          </>
        )}
        {motif === 'shield' && (
          <>
            <polygon points="32,19 35,27 43,27 36.5,32 39,40 32,35 25,40 27.5,32 21,27 29,27" />
          </>
        )}
        {motif === 'bridge' && (
          <>
            <circle cx="32" cy="31" r="10" />
            <ellipse cx="32" cy="31" rx="4.5" ry="10" />
            <path d="M22 31 H42" />
          </>
        )}
      </svg>
      <span className="mt-1 text-[10px] font-mono font-bold tracking-widest text-white/85">
        {code}
      </span>
    </div>
  );
};

export const HeroUniversityBanner: React.FC = () => {
  const { accentColor } = useTheme();
  const topRow = FLAGSHIP_UNIVERSITY_CRESTS.slice(0, 10);
  const bottomRow = FLAGSHIP_UNIVERSITY_CRESTS.slice(10, 20);

  return (
    <section
      aria-label="NEXORA - Cổng tra cứu tuyển sinh đại học Việt Nam"
      className="nx-official-hero relative w-full overflow-hidden rounded-2xl border border-[#143B66] shadow-md"
      style={{
        borderBottomColor: accentColor,
        borderBottomWidth: '3px',
      }}
    >
      {/* Subtle drifting university crest mosaic backdrop (GPU translate3d only) */}
      <div
        className="pointer-events-none select-none overflow-hidden py-4 sm:py-5 space-y-3 opacity-[0.17]"
        aria-hidden="true"
      >
        <div className="nx-crest-track gap-3 sm:gap-4">
          {[...topRow, ...topRow].map((item, idx) => (
            <CrestGlyph key={`row1-${item.code}-${idx}`} motif={item.motif} code={item.code} />
          ))}
        </div>
        <div className="nx-crest-track nx-crest-track--slow gap-3 sm:gap-4">
          {[...bottomRow, ...bottomRow].map((item, idx) => (
            <CrestGlyph key={`row2-${item.code}-${idx}`} motif={item.motif} code={item.code} />
          ))}
        </div>
      </div>

      {/* Focused radial navy vignette behind central hero lockup */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 78% at 50% 50%, rgba(6, 24, 44, 0.90) 0%, rgba(6, 24, 44, 0.65) 55%, rgba(11, 42, 74, 0.38) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Centered Bold Brand Lockup + Crisp Horizontal White Line */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <h1 className="nx-hero-title font-sans font-extrabold text-3xl sm:text-5xl md:text-[3.25rem] tracking-[0.14em] text-white leading-none drop-shadow-sm">
          NEXORA
        </h1>
        <div
          className="mt-3 sm:mt-3.5 h-[3.5px] w-[68%] max-w-4xl rounded-full bg-white shadow-xs"
          aria-hidden="true"
        />
        <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm font-sans font-medium text-white/90 tracking-wide max-w-xl">
          Cổng Tra Cứu Tuyển Sinh Đại Học &amp; Chương Trình Đào Tạo Việt Nam
        </p>
      </div>
    </section>
  );
};
