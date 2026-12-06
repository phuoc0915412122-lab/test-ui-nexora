import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BadgeCheck, CheckCircle2, ClipboardList, FileCheck2, PencilLine, Sparkles } from 'lucide-react';
import { HollandHexagonRadar } from '../shared/HollandHexagonRadar';
import type { RiasecCode } from '../../services/assessment/recommendationEngine';
import type { StudentGradeLevel } from '../../data/scientificGuidanceEnhancements';

export type DossierJumpStep =
  | 'step-holland'
  | 'step-personality'
  | 'step-interests'
  | 'step-scores';

const GRADE_LABEL: Record<StudentGradeLevel, string> = {
  GRADE_10: 'Lớp 10',
  GRADE_11: 'Lớp 11',
  GRADE_12: 'Lớp 12',
};

const ValueLine: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3">
    <span className="text-[10.5px] font-bold uppercase tracking-wide text-[#64748B] shrink-0">
      {label}
    </span>
    <span className="text-[11.5px] font-semibold text-[#0F172A] text-right">{value}</span>
  </div>
);

const SectionCard: React.FC<{
  num: string;
  title: string;
  onEdit: () => void;
  editLabel?: string;
  children: React.ReactNode;
}> = ({ num, title, onEdit, editLabel = 'Sửa', children }) => (
  <div className="bg-white border border-hairline rounded-[2px] p-3.5 space-y-2.5">
    <div className="flex items-center justify-between gap-2 border-b border-hairline pb-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-5 h-5 shrink-0 rounded-full bg-brand-deep text-white text-[10px] font-mono font-bold flex items-center justify-center">
          {num}
        </span>
        <h4 className="text-xs font-extrabold text-brand-deep uppercase tracking-wide truncate">
          {title}
        </h4>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-brand hover:underline cursor-pointer shrink-0"
      >
        <PencilLine className="w-3 h-3" aria-hidden="true" />
        <span>{editLabel}</span>
      </button>
    </div>
    {children}
  </div>
);

interface DossierReviewPanelProps {
  studentName: string;
  onNameChange: (value: string) => void;
  gradeLevel: StudentGradeLevel;
  onGradeChange: (value: StudentGradeLevel) => void;
  hollandCode: string;
  riasecScores: Record<RiasecCode, number>;
  mbtiCode: string;
  mbtiTitle?: string;
  mbtiPoles: string[];
  interests: string;
  strengths: string;
  weaknesses: string;
  workValues: string[];
  subjectCount: number;
  primaryComboCode: string;
  grade12ComboScore: number;
  expectedScoreInput: string;
  eligibleForUniversity: boolean;
  eligibilityNote: string;
  dossierCode: string;
  issuedAt: string;
  onIssue: () => void;
  onJump: (step: DossierJumpStep) => void;
}

export const DossierReviewPanel: React.FC<DossierReviewPanelProps> = ({
  studentName,
  onNameChange,
  gradeLevel,
  onGradeChange,
  hollandCode,
  riasecScores,
  mbtiCode,
  mbtiTitle,
  mbtiPoles,
  interests,
  strengths,
  weaknesses,
  workValues,
  subjectCount,
  primaryComboCode,
  grade12ComboScore,
  expectedScoreInput,
  eligibleForUniversity,
  eligibilityNote,
  dossierCode,
  issuedAt,
  onIssue,
  onJump,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const issued = Boolean(dossierCode);
  const missing: Array<{ label: string; step: DossierJumpStep }> = [];
  if (!hollandCode) missing.push({ label: 'Mật mã Holland', step: 'step-holland' });
  if (!mbtiCode) missing.push({ label: 'Nhóm tính cách MBTI', step: 'step-personality' });
  if (!interests.trim() && workValues.length === 0) {
    missing.push({ label: 'Sở thích & giá trị nghề', step: 'step-interests' });
  }
  if (subjectCount === 0) missing.push({ label: 'Điểm học bạ / năng khiếu', step: 'step-scores' });

  const spring = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 24 };

  return (
    <div className="space-y-4">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[2px] border border-brand-tint bg-surface-tint p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand">
              <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tổng hợp 4 phần đã khai báo</span>
            </div>
            <h3 className="mt-1 text-base font-extrabold text-brand-deep">
              Kiểm tra lại hồ sơ trước khi cấp
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-[#475569]">
              Mọi dữ liệu đang lưu trên máy bạn. Chỉ sau khi bấm xác nhận, hệ thống mới cấp mã hồ sơ
              và mở phần chẩn đoán ngành – tổ hợp – trường.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border border-brand-tint bg-white text-[10.5px] font-bold text-brand-deep">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
            {4 - missing.length}/4 phần có dữ liệu
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="block">
            <span className="block text-[10.5px] font-bold uppercase tracking-wide text-[#64748B] mb-1">
              Họ và tên trên hồ sơ
            </span>
            <input
              type="text"
              value={studentName}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              className="w-full px-3 py-2 rounded-[2px] border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
            />
          </label>
          <label className="block">
            <span className="block text-[10.5px] font-bold uppercase tracking-wide text-[#64748B] mb-1">
              Khối lớp hiện tại
            </span>
            <select
              value={gradeLevel}
              onChange={(event) => onGradeChange(event.target.value as StudentGradeLevel)}
              className="w-full px-3 py-2 rounded-[2px] border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
            >
              <option value="GRADE_10">{GRADE_LABEL.GRADE_10}</option>
              <option value="GRADE_11">{GRADE_LABEL.GRADE_11}</option>
              <option value="GRADE_12">{GRADE_LABEL.GRADE_12}</option>
            </select>
          </label>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <SectionCard num="01" title="Lục giác Holland" onEdit={() => onJump('step-holland')}>
          {hollandCode ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-sm">
                  {hollandCode}
                </span>
                <span className="text-[11px] text-[#475569]">3 trục nổi trội theo thứ tự</span>
              </div>
              <HollandHexagonRadar scores={riasecScores} compact className="border-0 p-0" />
            </div>
          ) : (
            <p className="text-[11.5px] text-[#64748B]">Chưa khai báo — mở bước 1 để kéo lục giác.</p>
          )}
        </SectionCard>

        <SectionCard num="02" title="Nhóm tính cách MBTI" onEdit={() => onJump('step-personality')}>
          {mbtiCode ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-sm">
                  {mbtiCode}
                </span>
                {mbtiTitle && (
                  <span className="text-[11.5px] font-bold text-[#0F172A]">{mbtiTitle}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {mbtiPoles.map((pole) => (
                  <span
                    key={pole}
                    className="px-2 py-0.5 rounded-[2px] border border-brand-tint bg-surface-tint text-[10.5px] font-semibold text-brand-deep"
                  >
                    {pole}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-[11.5px] text-[#64748B]">
              Chưa khai báo — chọn 4 trục, làm 12 câu hoặc chọn nhanh 16 nhóm.
            </p>
          )}
        </SectionCard>

        <SectionCard num="03" title="Sở thích & giá trị nghề" onEdit={() => onJump('step-interests')}>
          <div className="space-y-1.5">
            {interests.trim() ? <ValueLine label="Sở thích" value={interests} /> : null}
            {strengths.trim() ? <ValueLine label="Thế mạnh" value={strengths} /> : null}
            {weaknesses.trim() ? <ValueLine label="Cần lưu ý" value={weaknesses} /> : null}
            {!interests.trim() && !strengths.trim() && !weaknesses.trim() && (
              <p className="text-[11.5px] text-[#64748B]">Chưa khai báo sở thích nghề nghiệp.</p>
            )}
            <div className="pt-1">
              <div className="text-[10.5px] font-bold uppercase tracking-wide text-[#64748B] mb-1">
                Giá trị nghề ưu tiên
              </div>
              {workValues.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {workValues.map((value) => (
                    <span
                      key={value}
                      className="px-2 py-0.5 rounded-[2px] bg-[#F1F5F9] border border-hairline text-[10.5px] font-semibold text-[#0F172A]"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11.5px] text-[#64748B]">Chưa chọn giá trị nghề nào.</p>
              )}
            </div>
          </div>
        </SectionCard>

        <SectionCard num="04" title="Điểm học bạ & dự kiến" onEdit={() => onJump('step-scores')}>
          <div className="space-y-1.5">
            <ValueLine label="Số môn đã nhập" value={subjectCount > 0 ? `${subjectCount} môn` : 'Chưa nhập'} />
            {subjectCount > 0 && (
              <ValueLine
                label="Tổ hợp mạnh nhất"
                value={`${primaryComboCode} · ${grade12ComboScore}đ`}
              />
            )}
            <ValueLine
              label="Điểm dự kiến"
              value={expectedScoreInput.trim() ? `${expectedScoreInput}đ` : 'Chưa nhập'}
            />
            <div className="pt-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border text-[10.5px] font-bold ${
                  eligibleForUniversity
                    ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]'
                    : 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]'
                }`}
              >
                <ShieldLine eligible={eligibleForUniversity} />
                {eligibleForUniversity ? 'Đủ ngưỡng xét tuyển ĐH' : 'Cần lộ trình dự phòng'}
              </span>
              <p className="mt-1 text-[10.5px] leading-relaxed text-[#64748B]">{eligibilityNote}</p>
            </div>
          </div>
        </SectionCard>
      </div>

      {missing.length > 0 && (
        <div className="rounded-[2px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-[#475569]">
            Còn thiếu: <strong className="text-[#0F172A]">{missing.map((item) => item.label).join(' · ')}</strong>{' '}
            — vẫn có thể cấp hồ sơ và bổ sung sau.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missing.map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => onJump(item.step)}
                className="px-2 py-1 rounded-[2px] border border-[#CBD5E1] bg-white text-[10.5px] font-bold text-brand-deep cursor-pointer hover:bg-surface-tint"
              >
                Bổ sung →
              </button>
            ))}
          </div>
        </div>
      )}

      {issued ? (
        <motion.div
          key={dossierCode}
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={spring}
          className="rounded-[2px] border-2 border-brand bg-white p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="nx-stamp w-11 h-11 shrink-0 rounded-full bg-[#DCFCE7] border-2 border-[#16A34A] flex items-center justify-center text-[#166534]">
                <BadgeCheck className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#166534]">Hồ sơ đã được cấp</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[#475569]">
                  <span className="font-mono font-bold text-brand-deep">{dossierCode}</span>
                  <span>· Cấp ngày {issuedAt}</span>
                  <span>· {GRADE_LABEL[gradeLevel]}</span>
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-[#166534]">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              Sẵn sàng chẩn đoán
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#475569]">
            Mã hồ sơ được lưu cùng dữ liệu trên máy. Phần chẩn đoán ngành – tổ hợp – trường ở bên
            dưới đã mở; kết quả AI chỉ được tạo khi bạn bấm nút phân tích.
          </p>
        </motion.div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-hairline bg-white p-4">
          <p className="text-[11px] text-[#475569] max-w-xl">
            Xác nhận để cấp mã hồ sơ và mở phần chẩn đoán. Bạn vẫn có thể quay lại sửa bất kỳ phần nào
            sau đó.
          </p>
          <motion.button
            type="button"
            onClick={onIssue}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] bg-brand-deep text-white text-xs font-bold cursor-pointer hover:opacity-95"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Xác nhận &amp; cấp hồ sơ</span>
            <span className="font-mono" aria-hidden="true">→</span>
          </motion.button>
        </div>
      )}
    </div>
  );
};

const ShieldLine: React.FC<{ eligible: boolean }> = ({ eligible }) => (
  <span aria-hidden="true" className="font-mono">
    {eligible ? '✓' : '!'}
  </span>
);
