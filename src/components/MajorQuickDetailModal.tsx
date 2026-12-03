import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  GraduationCap, 
  Building2, 
  Calculator, 
  TrendingUp, 
  DollarSign, 
  BookOpen, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { sfx } from '../services/soundEffects';
import { formatFormulaDisplay, formatAdmissionMethod, formatCutoffScore } from '../utils/formulaFormatter';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';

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
  onOpenAIChat
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const modalNode = (
    <AnimatePresence>
      {isOpen && record && (
        <motion.div
          key="major-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-4 bg-black/80"
          onClick={onClose}
        >
          <motion.div
            key="major-detail-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="w-full max-w-2xl bg-[#0B0E14] border border-[#2563EB]/40 rounded-2xl shadow-2xl overflow-hidden font-sans text-xs flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-[#1E293B] bg-[#0E131E] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#60A5FA] shrink-0 mt-0.5">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs text-[#60A5FA] bg-[#2563EB]/15 px-2 py-0.5 rounded border border-[#3B82F6]/30">
                  [{record.institution_code}]
                </span>
                <span className="text-xs text-slate-200 font-medium font-mono">
                  {schoolName || record.institution_code} &middot; {record.campus_location || 'Trụ sở chính'}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-1 leading-snug">
                {record.audited_major_name}
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              sfx.playUiClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-[#182030] text-slate-200 hover:text-white hover:bg-[#25324E] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-slate-100">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-[#121722] border border-[#262838]">
              <span className="text-[11px] font-mono text-slate-200 font-bold uppercase">Điểm chuẩn:</span>
              <div className="text-lg font-bold text-[#10B981] font-mono mt-0.5">
                {formatCutoffScore(record.audited_official_cutoff, record.audited_official_scale)}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#121722] border border-[#262838]">
              <span className="text-[11px] font-mono text-slate-200 font-bold uppercase">Tổ hợp xét tuyển:</span>
              <div className="text-sm font-bold text-cyan-300 font-mono mt-0.5">
                {record.subject_combinations.join(', ')}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#121722] border border-[#262838] col-span-2 sm:col-span-1">
              <span className="text-[11px] font-mono text-slate-200 font-bold uppercase">Phương thức xét:</span>
              <div className="text-xs font-bold text-white font-mono mt-0.5">
                {formatAdmissionMethod(record.method_id)}
              </div>
            </div>
          </div>

          {/* Formula Details */}
          <div className="p-4 rounded-xl bg-[#0E131E] border border-[#262838] space-y-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
              <ShieldCheck className="w-4 h-4 text-[#3B82F6]" />
              <span>Quy Chế Tính Điểm &amp; Tiêu Chí Phụ:</span>
            </h4>
            <div className="space-y-2 text-xs font-mono text-slate-200">
              {record.formula_expression && (
                <div>
                  • <strong className="text-white">Biểu thức tính điểm:</strong>{' '}
                  <code className="text-cyan-300 font-bold px-1.5 py-0.5 bg-[#121722] rounded border border-cyan-500/20">
                    {formatFormulaDisplay(record.formula_expression)}
                  </code>
                </div>
              )}
              {record.bonus_and_priority_rule && (
                <div>
                  • <strong className="text-white">Điểm ưu tiên &amp; thưởng:</strong>{' '}
                  <span className="text-slate-100">{record.bonus_and_priority_rule}</span>
                </div>
              )}
              {record.eligibility_and_tie_breaker && (
                <div>
                  • <strong className="text-white">Điều kiện phụ:</strong>{' '}
                  <span className="text-slate-100">{record.eligibility_and_tie_breaker}</span>
                </div>
              )}
            </div>
          </div>

          {/* Career & Market Prospects */}
          {(() => {
            const prospect = resolveAuditedCareerProspects(record.audited_major_name, record.institution_code, schoolName);
            return (
              <div className="p-4 rounded-xl bg-[#0E131E] border border-[#262838] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5 font-mono">
                    <TrendingUp className="w-4 h-4 text-[#10B981]" />
                    <span>Cơ Hội Nghề Nghiệp &amp; Triển Vọng Thị Trường:</span>
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    {prospect.sectorTitle}
                  </span>
                </div>

                {/* Salary benchmark preview */}
                {prospect.salaryRange && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2.5 rounded-lg bg-[#141A26] border border-emerald-500/20 text-[11px] font-mono">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Mới ra trường (0–1 năm):</span>
                      <strong className="text-emerald-300 font-bold">{prospect.salaryRange.fresher}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Trung cấp (2–4 năm):</span>
                      <strong className="text-cyan-300 font-bold">{prospect.salaryRange.midLevel}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Chuyên gia (&gt;5 năm):</span>
                      <strong className="text-amber-300 font-bold">{prospect.salaryRange.senior}</strong>
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-slate-100">
                  {prospect.prospectSummary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#1E2536] text-[11px]">
                  <div>
                    <span className="text-emerald-400 font-bold block mb-1">🎯 Vị trí việc làm tiêu biểu:</span>
                    <ul className="space-y-1 text-slate-200">
                      {prospect.directlyRelatedJobs.map((job, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-400 shrink-0">•</span> <span>{job}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-cyan-400 font-bold block mb-1">🏢 Đơn vị tuyển dụng trọng điểm:</span>
                    <ul className="space-y-1 text-slate-200">
                      {prospect.employers.map((emp, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-cyan-400 shrink-0">•</span> <span>{emp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {prospect.keySkills && prospect.keySkills.length > 0 && (
                  <div className="pt-2 border-t border-[#1E2536] text-[11px]">
                    <span className="text-amber-400 font-bold block mb-1">⚡ Kỹ năng cốt lõi cần chuẩn bị:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {prospect.keySkills.map((skill, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-200 border border-amber-500/20 text-[10px] font-mono">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Modal Action Buttons */}
        <div className="p-4 border-t border-[#1E293B] bg-[#0E131E] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {onCalculateScore && (
              <button
                type="button"
                onClick={() => {
                  sfx.playUiClick();
                  onClose();
                  onCalculateScore(record.record_id);
                }}
                className="px-3 py-2 rounded-xl bg-[#141C2B] hover:bg-[#1E293B] text-slate-100 hover:text-white border border-[#3B82F6]/50 transition-colors font-mono flex items-center gap-1.5 cursor-pointer text-xs font-semibold"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Thử tính điểm</span>
              </button>
            )}

            {onOpenAIChat && (
              <button
                type="button"
                onClick={() => {
                  sfx.playUiClick();
                  onClose();
                  onOpenAIChat(`Tư vấn cho em chi tiết về ngành "${record.audited_major_name}" tại trường [${record.institution_code}] xét tổ hợp ${record.subject_combinations.join(', ')}`);
                }}
                className="px-3 py-2 rounded-xl bg-[#141C2B] hover:bg-[#1E293B] text-slate-100 hover:text-white border border-[#3B82F6]/50 transition-colors font-mono flex items-center gap-1.5 cursor-pointer text-xs font-semibold"
              >
                <span>Hỏi AI về ngành này</span>
              </button>
            )}
          </div>

          {onGoToSchoolWithMajor && (
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                onClose();
                onGoToSchoolWithMajor(record.institution_code, record.audited_major_name);
              }}
              className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold transition-transform active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-lg shadow-blue-600/30 text-xs font-mono ml-auto"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Xem vị trí ngành tại trường [{record.institution_code}]</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
