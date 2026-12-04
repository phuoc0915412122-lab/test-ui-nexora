import React, { useState } from 'react';
import { ND238_2025_TUITION_CEILINGS_2026_2027 } from '../../data/admissionsAuditedEngine';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';

interface TuitionPageProps {
  onSelectSchool: (code: string) => void;
}

const SAMPLE_TUITIONS = [
  { schoolCode: 'SPH', schoolName: 'ĐH Sư phạm Hà Nội', major: 'Sư phạm Toán học', program: 'Chuẩn', tuitionYearMln: 0, livingCostYearMln: 45, note: 'Miễn 100% học phí + trợ cấp 3,63 tr/tháng theo Nghị định 116/2020/NĐ-CP' },
  { schoolCode: 'SPS', schoolName: 'ĐH Sư phạm TP.HCM', major: 'Sư phạm Tiếng Anh', program: 'Chuẩn', tuitionYearMln: 0, livingCostYearMln: 55, note: 'Miễn 100% học phí + trợ cấp theo NĐ 116' },
  { schoolCode: 'ANH', schoolName: 'Học viện An ninh Nhân dân', major: 'Nghiệp vụ An ninh', program: 'Công an / Quân đội', tuitionYearMln: 0, livingCostYearMln: 0, note: 'Ngân sách Nhà nước bao cấp 100% học phí và sinh hoạt phí' },
  { schoolCode: 'TCT', schoolName: 'ĐH Cần Thơ', major: 'Công nghệ thông tin', program: 'Chuẩn', tuitionYearMln: 33.4, livingCostYearMln: 38, note: 'Theo biểu học phí công bố 2026–2027 ĐH Cần Thơ' },
  { schoolCode: 'BKA', schoolName: 'ĐH Bách khoa Hà Nội', major: 'Kỹ thuật Cơ điện tử', program: 'Chuẩn', tuitionYearMln: 30, livingCostYearMln: 48, note: 'Thu theo tín chỉ (~28–35 tr/năm)' },
  { schoolCode: 'BKA', schoolName: 'ĐH Bách khoa Hà Nội', major: 'Khoa học Dữ liệu & AI', program: 'ELITECH Tiên tiến', tuitionYearMln: 65, livingCostYearMln: 48, note: 'Giảng dạy bằng tiếng Anh' },
  { schoolCode: 'QSB', schoolName: 'ĐH Bách khoa ĐHQG-HCM', major: 'Thiết kế Vi mạch', program: 'Chuẩn', tuitionYearMln: 32, livingCostYearMln: 55, note: 'ĐHQG-HCM tự chủ tài chính' },
  { schoolCode: 'KHA', schoolName: 'ĐH Kinh tế Quốc dân', major: 'Kiểm toán', program: 'Chuẩn', tuitionYearMln: 28, livingCostYearMln: 48, note: 'Khoảng 20–28 triệu/năm hệ chuẩn' },
  { schoolCode: 'NTH', schoolName: 'ĐH Ngoại thương', major: 'Kinh tế đối ngoại', program: 'Chuẩn', tuitionYearMln: 28, livingCostYearMln: 50, note: 'Cơ sở Hà Nội' },
  { schoolCode: 'UTH', schoolName: 'ĐH Giao thông Vận tải TP.HCM', major: 'Khai thác Vận tải', program: 'Chuẩn', tuitionYearMln: 20, livingCostYearMln: 50, note: 'Mức học phí công lập ưu đãi' },
  { schoolCode: 'FPT', schoolName: 'ĐH FPT', major: 'Kỹ thuật phần mềm', program: 'Tư thục', tuitionYearMln: 88, livingCostYearMln: 55, note: 'Bao gồm kỳ thực tập tại doanh nghiệp' },
];

export const TuitionPage: React.FC<TuitionPageProps> = ({ onSelectSchool }) => {
  const [budgetMax, setBudgetMax] = useState<number>(60);
  const filtered = SAMPLE_TUITIONS.filter((t) => t.tuitionYearMln <= budgetMax);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 text-xs text-[#0F172A]">
      <SectionHeader
        as="h1"
        title={`TRA CỨU HỌC PHÍ ĐẠI HỌC & KHUNG TRẦN NĐ 238/2025 (${ACTIVE_SEASON_YEAR})`}
        subtitle="Tách bạch học phí chính thức theo Nghị định 238/2025/NĐ-CP, chính sách miễn học phí Sư phạm (NĐ 116) và sinh hoạt phí địa phương."
      />

      <div className="rounded-[2px] border border-brand-tint bg-surface-tint p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-sm text-brand-deep">
            Ngân sách học phí tối đa gia đình dự kiến:
          </span>
          <span className="px-3 py-1 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-sm tabular-nums">
            {budgetMax} Triệu VNĐ / năm
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={budgetMax}
          aria-label="Ngân sách học phí tối đa"
          onChange={(e) => setBudgetMax(parseInt(e.target.value, 10))}
          className="w-full accent-brand"
        />
        <div className="flex justify-between text-[11px] text-[#475569] font-semibold">
          <span>0 tr (Miễn phí / Bao cấp)</span>
          <span>35 tr (Công lập chuẩn)</span>
          <span>70 tr (Hệ tiên tiến)</span>
          <span>100 tr+</span>
        </div>
      </div>

      <PortalTable title={`MỨC HỌC PHÍ THAM CHIẾU PHÙ HỢP NGÂN SÁCH <= ${budgetMax} TRIỆU/NĂM (${filtered.length} MẪU)`}>
        <thead>
          <tr>
            <th>Mã trường</th>
            <th>Trường &amp; Ngành</th>
            <th>Hệ</th>
            <th className="text-right">Học phí / năm</th>
            <th className="text-right">Sinh hoạt phí / năm</th>
            <th>Ghi chú chính sách</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((item, idx) => (
            <tr key={`${item.schoolCode}-${idx}`}>
              <td>
                <button
                  type="button"
                  onClick={() => onSelectSchool(item.schoolCode)}
                  className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer"
                >
                  {item.schoolCode}
                </button>
              </td>
              <td>
                <div className="font-bold text-[#0F172A]">{item.schoolName}</div>
                <div className="text-[11px] text-[#475569]">{item.major}</div>
              </td>
              <td>{item.program}</td>
              <td className="text-right font-mono font-extrabold text-brand-deep tabular-nums whitespace-nowrap">
                {item.tuitionYearMln === 0 ? 'MIỄN 100%' : `${item.tuitionYearMln} tr/năm`}
              </td>
              <td className="text-right font-mono tabular-nums whitespace-nowrap">
                {item.livingCostYearMln === 0 ? 'Bao cấp' : `~${item.livingCostYearMln} tr`}
              </td>
              <td className="text-[11px] text-[#334155]">{item.note}</td>
            </tr>
          ))}
        </tbody>
      </PortalTable>

      <PortalTable title="KHUNG TRẦN HỌC PHÍ 8 KHỐI NGÀNH ĐÀO TẠO THEO NGHỊ ĐỊNH 238/2025/NĐ-CP">
        <thead>
          <tr>
            <th>Khối ngành đào tạo</th>
            <th className="text-right">Trần chưa tự chủ (2026–2027)</th>
            <th className="text-right">Trần tự chủ mức 1</th>
            <th className="text-right">Trần tự chủ mức 2</th>
          </tr>
        </thead>
        <tbody>
          {ND238_2025_TUITION_CEILINGS_2026_2027.map((c: any, idx: number) => (
            <tr key={c.sector_code || idx}>
              <td className="font-semibold text-[#0F172A]">{c.sector_name_vi || c.sectorName || c.sector_code}</td>
              <td className="text-right font-mono font-bold text-brand-deep tabular-nums">
                {c.non_autonomous_ceiling_mln ?? c.nonAutonomousMln ?? '—'} tr
              </td>
              <td className="text-right font-mono tabular-nums">
                {c.autonomous_tier1_mln ?? c.autonomousTier1Mln ?? '—'} tr
              </td>
              <td className="text-right font-mono tabular-nums">
                {c.autonomous_tier2_mln ?? c.autonomousTier2Mln ?? '—'} tr
              </td>
            </tr>
          ))}
        </tbody>
      </PortalTable>
    </div>
  );
};
