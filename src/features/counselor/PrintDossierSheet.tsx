import React from 'react';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import type { FuturePanoramaReport } from '../../data/structuredAdmissionsCatalog';
import type { GeneratedUniversityRecommendation } from '../../services/geminiService';
import type { StudentGradeLevel } from '../../data/scientificGuidanceEnhancements';

const GRADE_LABEL: Record<StudentGradeLevel, string> = {
  GRADE_10: 'Lớp 10',
  GRADE_11: 'Lớp 11',
  GRADE_12: 'Lớp 12',
};

interface PrintDossierSheetProps {
  studentName: string;
  gradeLevel: StudentGradeLevel;
  dossierCode: string;
  issuedAt: string;
  hollandCode: string;
  mbtiCode: string;
  mbtiTitle?: string;
  majorName?: string;
  majorCodeTT09?: string;
  comboCode?: string;
  projectedScoreText: string;
  targetJob?: string;
  eligibleForUniversity: boolean;
  eligibilityNote: string;
  recommendedMajors: Array<{
    key: string;
    name: string;
    codeTT09: string;
    combos: string[];
    matchScore: number;
  }>;
  schoolRecs: GeneratedUniversityRecommendation[];
  panoramaReport?: FuturePanoramaReport | null;
}

/**
 * Compact 1-2 page A4 executive dossier rendered exclusively for Print / PDF export.
 */
export const PrintDossierSheet: React.FC<PrintDossierSheetProps> = ({
  studentName,
  gradeLevel,
  dossierCode,
  issuedAt,
  hollandCode,
  mbtiCode,
  mbtiTitle,
  majorName,
  majorCodeTT09,
  comboCode,
  projectedScoreText,
  targetJob,
  eligibleForUniversity,
  eligibilityNote,
  recommendedMajors,
  schoolRecs,
  panoramaReport,
}) => {
  const displaySchools = schoolRecs.slice(0, 6);
  const hasOfficialCode = Boolean(majorCodeTT09 && /^\d{7}$/.test(majorCodeTT09));

  return (
    <div className="hidden print:block text-[#0F172A] text-[11pt] leading-snug space-y-4">
      {/* Executive Header */}
      <div className="border-b-2 border-[#003B7A] pb-3 flex items-start justify-between gap-4">
        <div>
          <div className="text-[9pt] font-bold uppercase tracking-widest text-[#003B7A]">
            NEXORA VIỆT NAM · CỔNG TUYỂN SINH ĐẠI HỌC {ACTIVE_SEASON_YEAR}
          </div>
          <h1 className="text-[16pt] font-extrabold text-[#0F172A] mt-0.5">
            HỒ SƠ ĐỊNH HƯỚNG NGÀNH &amp; TRƯỜNG ĐẠI HỌC
          </h1>
          <div className="text-[10pt] text-[#334155] mt-1">
            Thí sinh: <strong>{studentName || 'Thí sinh THPT'}</strong> · {GRADE_LABEL[gradeLevel]}
          </div>
        </div>
        <div className="text-right text-[9.5pt] text-[#334155] shrink-0">
          {dossierCode ? (
            <>
              <div>
                Mã hồ sơ: <strong className="font-mono text-[#003B7A]">{dossierCode}</strong>
              </div>
              {issuedAt && <div>Ngày lập: {issuedAt}</div>}
            </>
          ) : (
            <div>Bản tóm tắt hồ sơ dự kiến</div>
          )}
        </div>
      </div>

      {/* Block 1: Core Profile Summary (4 cells) */}
      <div className="border border-[#CBD5E1] grid grid-cols-4 divide-x divide-[#CBD5E1] break-inside-avoid">
        <div className="p-2.5">
          <div className="text-[8.5pt] font-bold uppercase text-[#64748B]">Holland (RIASEC)</div>
          <div className="text-[13pt] font-extrabold text-[#003B7A] mt-0.5">{hollandCode || 'Chưa chọn'}</div>
        </div>
        <div className="p-2.5">
          <div className="text-[8.5pt] font-bold uppercase text-[#64748B]">Tính cách (MBTI)</div>
          <div className="text-[13pt] font-extrabold text-[#003B7A] mt-0.5">{mbtiCode || 'Chưa chọn'}</div>
          {mbtiTitle && <div className="text-[8.5pt] text-[#475569] truncate">{mbtiTitle}</div>}
        </div>
        <div className="p-2.5">
          <div className="text-[8.5pt] font-bold uppercase text-[#64748B]">Ngành mục tiêu</div>
          <div className="text-[10.5pt] font-bold text-[#0F172A] mt-0.5">
            {majorName || 'Chưa chọn'}
            {hasOfficialCode ? ` (${majorCodeTT09})` : ''}
          </div>
          {targetJob && <div className="text-[8.5pt] text-[#475569] truncate">{targetJob}</div>}
        </div>
        <div className="p-2.5">
          <div className="text-[8.5pt] font-bold uppercase text-[#64748B]">Tổ hợp &amp; Điểm dự kiến</div>
          <div className="text-[11pt] font-extrabold text-[#003B7A] mt-0.5">
            {comboCode || 'Chưa chọn'} · {projectedScoreText || 'Chưa nhập'}
          </div>
          <div className="text-[8.5pt] text-[#334155]">
            {eligibleForUniversity ? 'Đạt ngưỡng sàn TT 06' : 'Cần lưu ý ngưỡng sàn'}
          </div>
        </div>
      </div>

      {/* Block 2: Recommended Majors */}
      {recommendedMajors.length > 0 && (
        <div className="space-y-1.5 break-inside-avoid">
          <h2 className="text-[10.5pt] font-extrabold uppercase text-[#003B7A] border-b border-[#CBD5E1] pb-1">
            1. Ngành đào tạo phù hợp đã đề xuất
          </h2>
          <table className="w-full border-collapse border border-[#CBD5E1] text-[9.5pt]">
            <thead>
              <tr className="bg-[#F1F5F9]">
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Ngành đào tạo</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Mã ngành</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Tổ hợp chính</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-right font-bold">Mức phù hợp</th>
              </tr>
            </thead>
            <tbody>
              {recommendedMajors.slice(0, 6).map((m) => (
                <tr key={m.key}>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-semibold">{m.name}</td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-mono">
                    {/^\d{7}$/.test(m.codeTT09) ? m.codeTT09 : '—'}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-mono">
                    {m.combos.slice(0, 4).join(', ')}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 text-right font-bold">{m.matchScore}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Block 3: 6 Recommended Universities */}
      {displaySchools.length > 0 && (
        <div className="space-y-1.5 break-inside-avoid">
          <h2 className="text-[10.5pt] font-extrabold uppercase text-[#003B7A] border-b border-[#CBD5E1] pb-1">
            2. Danh sách {displaySchools.length} trường Đại học gợi ý ({majorName || 'Theo hồ sơ'} · Tổ hợp {comboCode || 'đã chọn'})
          </h2>
          <table className="w-full border-collapse border border-[#CBD5E1] text-[9.5pt]">
            <thead>
              <tr className="bg-[#F1F5F9]">
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold w-24">Tầng</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Trường Đại học</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Địa điểm</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-center font-bold w-16">Tổ hợp</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-right font-bold w-24">Điểm chuẩn</th>
                <th className="border border-[#CBD5E1] px-2.5 py-1.5 text-left font-bold">Học phí</th>
              </tr>
            </thead>
            <tbody>
              {displaySchools.map((sch) => (
                <tr key={`${sch.code}-${sch.campusId || ''}`}>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-semibold">{sch.tier}</td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 font-bold">
                    [{sch.code}] {sch.name}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 whitespace-nowrap">
                    {sch.city || '—'}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 text-center font-mono">
                    {sch.appliedCombo || comboCode || '—'}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5 text-right font-bold">
                    {sch.benchmark > 0 ? sch.benchmark : 'Theo đề án'}
                  </td>
                  <td className="border border-[#CBD5E1] px-2.5 py-1.5">
                    {sch.tuitionText || `${sch.estimatedTuitionMln} tr/năm`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Block 4: Key Diagnostic Insight & Next Action */}
      {panoramaReport && (
        <div className="border border-[#CBD5E1] p-3 space-y-1.5 break-inside-avoid text-[9.5pt]">
          <div className="font-bold text-[#003B7A] uppercase">3. Nhận định tổng hợp</div>
          <p className="text-[#1E293B]">{panoramaReport.identitySection.synthesisInsight}</p>
          <p className="text-[#334155]">{panoramaReport.academicSection.examMethodAdvice}</p>
        </div>
      )}

      {/* Concise Legal Footer */}
      <div className="border-t border-[#CBD5E1] pt-2 text-[8.5pt] text-[#475569] flex items-center justify-between gap-2">
        <span>{eligibilityNote}</span>
        <span>Thông tư 06/2026/TT-BGDĐT · Nghị định 238/2025/NĐ-CP</span>
      </div>
    </div>
  );
};
