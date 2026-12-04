import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  DollarSign,
  GraduationCap,
  MapPin,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  formatAdmissionMethod,
  formatCutoffScore,
  formatFormulaDisplay,
} from '../../utils/formulaFormatter';
import { resolveAuditedCareerProspects } from '../../services/careerProspectsService';

export interface MajorQuickDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: {
    record_id: string;
    institution_code: string;
    audited_major_name: string;
    audited_official_cutoff: number;
    audited_official_scale: string;
    subject_combinations: string[];
    method_id: string;
    formula_id: string;
    formula_expression?: string;
    bonus_and_priority_rule?: string;
    eligibility_and_tie_breaker?: string;
    campus_location?: string;
  } | null;
  schoolName?: string;
  onGoToSchoolWithMajor?: (schoolCode: string, majorName: string) => void;
  onCalculateScore?: (recordId: string) => void;
  onOpenAIChat?: (prompt: string) => void;
}

export const MajorQuickDetailModal: React.FC<MajorQuickDetailModalProps> = ({
  isOpen,
  onClose,
  record,
  schoolName,
  onGoToSchoolWithMajor,
  onCalculateScore,
  onOpenAIChat,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !record) return null;

  const prospects = resolveAuditedCareerProspects(record.audited_major_name, record.institution_code);

  const modalNode = (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-4 bg-[#002855]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="major-quick-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white border border-[#B8C4D0] rounded-lg shadow-xl overflow-hidden text-xs flex flex-col max-h-[90dvh]"
      >
        {/* Solid Blue Institutional Modal Header */}
        <div className="p-4 sm:p-5 bg-[#004A99] text-white flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-white/15 border border-white/30 flex items-center justify-center shrink-0 mt-0.5">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-xs bg-white text-[#004A99] px-2 py-0.5 rounded">
                  [{record.institution_code}]
                </span>
                <span className="text-xs text-[#D8EBFC] font-medium inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  {schoolName || record.institution_code} · {record.campus_location || 'Trụ sở chính'}
                </span>
              </div>
              <h3 id="major-quick-detail-title" className="text-base sm:text-lg font-bold text-white mt-1 leading-snug">
                {record.audited_major_name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết ngành"
            className="min-w-[40px] min-h-[40px] rounded-md bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-[#0F172A]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-md bg-[#EFF6FF] border border-[#93C5FD]">
              <span className="text-[11px] font-semibold text-[#475569] block">Điểm chuẩn công bố</span>
              <span className="text-lg font-extrabold font-mono text-[#004A99] tabular-nums">
                {typeof record.audited_official_cutoff === 'number' && record.audited_official_cutoff > 0
                  ? formatCutoffScore(record.audited_official_cutoff, record.audited_official_scale)
                  : 'Theo đề án'}
              </span>
            </div>
            <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#D8DDE2]">
              <span className="text-[11px] font-semibold text-[#475569] block">Phương thức xét tuyển</span>
              <span className="text-sm font-bold text-[#0F172A]">
                {formatAdmissionMethod(record.method_id)}
              </span>
            </div>
            <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#D8DDE2]">
              <span className="text-[11px] font-semibold text-[#475569] block">Tổ hợp xét tuyển</span>
              <span className="text-sm font-bold font-mono text-[#004A99]">
                {(record.subject_combinations || []).join(', ') || 'Theo phương thức'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#D8DDE2] space-y-1.5">
            <div className="font-bold text-[#004A99] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Công thức tính điểm ({record.formula_id})</span>
            </div>
            <p className="font-mono text-xs text-[#0F172A]">
              {formatFormulaDisplay(record.formula_expression)}
            </p>
            {record.bonus_and_priority_rule && (
              <p className="text-[11px] text-[#475569]">
                <strong>Quy tắc ưu tiên / cộng điểm:</strong> {record.bonus_and_priority_rule}
              </p>
            )}
            {record.eligibility_and_tie_breaker && (
              <p className="text-[11px] text-[#475569]">
                <strong>Điều kiện &amp; tiêu chí phụ:</strong> {record.eligibility_and_tie_breaker}
              </p>
            )}
          </div>

          <div className="p-3.5 rounded-md bg-white border border-[#D8DDE2] space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#004A99] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
                <span>Triển vọng nghề nghiệp ({prospects.sectorTitle})</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DCFCE7] text-[#166534] border border-[#86EFAC] text-[11px] font-bold">
                <DollarSign className="w-3 h-3" aria-hidden="true" />
                {prospects.salaryRange.fresher}
              </span>
            </div>
            <p className="text-xs text-[#334155] leading-relaxed">{prospects.prospectSummary}</p>
            <div className="flex flex-wrap gap-1.5">
              {prospects.directlyRelatedJobs.slice(0, 4).map((job) => (
                <span
                  key={job}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#93C5FD] text-[#004A99] text-[11px] font-semibold"
                >
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  {job}
                </span>
              ))}
            </div>
          </div>

          <div className="p-2.5 rounded bg-[#F8FAFC] border border-[#D8DDE2] flex items-center gap-2 text-[11px] text-[#475569]">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
            <span>Áp dụng quy chế Thông tư 06/2026/TT-BGDĐT (sàn 15,0/30,0 điểm &amp; không môn &le; 1,0đ).</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-6 py-3 bg-[#F8FAFC] border-t border-[#D8DDE2] flex flex-wrap items-center justify-end gap-2">
          {onOpenAIChat && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAIChat(`Tư vấn chi tiết ngành ${record.audited_major_name} tại trường ${record.institution_code} với tổ hợp ${(record.subject_combinations || []).join(', ')}`);
              }}
              className="px-3.5 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] text-[#004A99] font-bold text-xs cursor-pointer"
            >
              Hỏi Cố vấn AI
            </button>
          )}
          {onGoToSchoolWithMajor && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToSchoolWithMajor(record.institution_code, record.audited_major_name);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#0B66B2] bg-white hover:bg-[#EFF6FF] text-[#004A99] font-bold text-xs cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Xem hồ sơ trường</span>
            </button>
          )}
          {onCalculateScore && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onCalculateScore(record.record_id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-white font-bold text-xs cursor-pointer"
              style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tính điểm vào ngành</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
