import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  CheckCircle2,
  ClipboardCheck,
  Download,
  HeartHandshake,
  History,
  Info,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { getAuditedInstitution } from '../../data/auditedInstitutionsData';
import {
  GRADE_LEVEL_GUIDANCE,
  WORK_VALUES_6,
  diagnoseCareerConflicts,
  resolveWorkConditionsAndPhysicalReqs,
  type StudentGradeLevel,
} from '../../data/scientificGuidanceEnhancements';
import { estimateSchoolProgramTuitionMln } from '../../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../../services/careerProspectsService';

const EPORTFOLIO_STORAGE_KEY = 'nexora_career_eportfolio_v1';
const CHECKLIST_STORAGE_KEY = 'nexora_grade_checklist_v1';

export interface EPortfolioSnapshot {
  id: string;
  savedAtIso: string;
  studentName: string;
  gradeLevel: StudentGradeLevel;
  hollandCode: string;
  mbtiType: string;
  selectedWorkValues: string[];
  majorName: string;
  comboCode: string;
  schoolName: string;
  readinessAvg: number;
  readinessScores: number[];
}

const READINESS_CRITERIA_5 = [
  'Tôi hiểu rõ sở thích, tính cách, năng lực học tập và giá trị nghề nghiệp của bản thân',
  'Tôi nắm rõ vị trí công việc cụ thể, nơi làm việc và yêu cầu thể chất – tâm lý của ngành',
  'Tôi đã đối chiếu được sự phù hợp giữa Bản thân – Kinh tế gia đình – Nhu cầu thị trường lao động',
  'Tôi đã có kế hoạch học tập rèn luyện và phương án dự phòng rõ ràng (bao gồm Cao đẳng/Liên thông)',
  'Mức độ tự tin, hết phân vân của tôi đối với định hướng ngành nghề hiện tại',
];

function readSavedSnapshots(): EPortfolioSnapshot[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EPORTFOLIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

function readChecklistState(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

interface CareerEPortfolioAndParentPanelProps {
  studentName?: string;
  gradeLevel?: StudentGradeLevel;
  selectedWorkValues?: string[];
  hollandCode: string;
  mbtiType?: string;
  majorName: string;
  comboCode?: string | null;
  candidateScore30?: number | null;
  referenceCutoff30?: number | null;
  schoolCode?: string;
  schoolName?: string;
  maxTuitionMln?: number | null;
  onOpenPathwaysHub?: () => void;
  onOpenAIChat?: (query: string) => void;
}

export const CareerEPortfolioAndParentPanel: React.FC<CareerEPortfolioAndParentPanelProps> = ({
  studentName,
  gradeLevel = 'GRADE_12',
  selectedWorkValues = [],
  hollandCode,
  mbtiType,
  majorName,
  comboCode,
  candidateScore30,
  referenceCutoff30,
  schoolCode,
  schoolName,
  maxTuitionMln,
  onOpenPathwaysHub,
  onOpenAIChat,
}) => {
  const [activeSection, setActiveSection] = useState<'conflicts' | 'roadmap' | 'parent' | 'eportfolio'>('conflicts');
  const [readinessScores, setReadinessScores] = useState<number[]>([3, 3, 3, 3, 3]);
  const [snapshots, setSnapshots] = useState<EPortfolioSnapshot[]>(() => readSavedSnapshots());
  const [checklistMap, setChecklistMap] = useState<Record<string, boolean>>(() => readChecklistState());
  const [portfolioNotice, setPortfolioNotice] = useState<string>('');
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checklistMap));
    } catch {}
  }, [checklistMap]);

  const schoolInst = useMemo(() => (schoolCode ? getAuditedInstitution(schoolCode) : undefined), [schoolCode]);
  const estimatedAnnualTuitionMln = useMemo(() => {
    if (!schoolInst) return null;
    return estimateSchoolProgramTuitionMln(schoolInst, '', majorName);
  }, [schoolInst, majorName]);

  const conflicts = useMemo(
    () =>
      diagnoseCareerConflicts({
        majorName,
        candidateScore30,
        targetCutoff30: referenceCutoff30,
        maxTuitionMln,
        estimatedAnnualTuitionMln,
        dominantHolland: hollandCode,
        selectedWorkValues,
      }),
    [majorName, candidateScore30, referenceCutoff30, maxTuitionMln, estimatedAnnualTuitionMln, hollandCode, selectedWorkValues]
  );

  const workConditions = useMemo(() => resolveWorkConditionsAndPhysicalReqs(majorName), [majorName]);
  const prospects = useMemo(() => resolveAuditedCareerProspects(majorName, schoolCode || ''), [majorName, schoolCode]);
  const gradeMeta = GRADE_LEVEL_GUIDANCE[gradeLevel];

  const readinessAvg = useMemo(
    () => Number((readinessScores.reduce((a, b) => a + b, 0) / readinessScores.length).toFixed(2)),
    [readinessScores]
  );

  const handleSaveSnapshot = () => {
    const snap: EPortfolioSnapshot = {
      id: `ep_${Date.now()}`,
      savedAtIso: new Date().toISOString(),
      studentName: studentName || 'Thí sinh THPT',
      gradeLevel,
      hollandCode: hollandCode || 'Chưa đo',
      mbtiType: mbtiType || 'Chưa đo',
      selectedWorkValues,
      majorName,
      comboCode: comboCode || 'Chưa chốt',
      schoolName: schoolName || schoolCode || 'Chưa chốt trường',
      readinessAvg,
      readinessScores: [...readinessScores],
    };
    const next = [snap, ...snapshots].slice(0, 12);
    setSnapshots(next);
    try {
      localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setPortfolioNotice('Đã lưu mốc E-Portfolio vào trình duyệt.');
    window.setTimeout(() => setPortfolioNotice(''), 2500);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      studentName: studentName || 'Thí sinh THPT',
      gradeLevel,
      hollandCode,
      mbtiType,
      majorName,
      comboCode,
      schoolName,
      readinessAvg,
      snapshots,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-eportfolio-${gradeLevel.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (Array.isArray(parsed.snapshots)) {
          setSnapshots(parsed.snapshots.slice(0, 12));
          localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(parsed.snapshots.slice(0, 12)));
          setPortfolioNotice('Đã nhập hồ sơ E-Portfolio thành công.');
        }
      } catch {
        setPortfolioNotice('File JSON không hợp lệ.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="rounded-[2px] border border-[#B8C4D0] bg-white overflow-hidden text-xs text-[#0F172A]">
      <div
        className="px-4 py-3 text-white flex flex-wrap items-center justify-between gap-2"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div className="font-extrabold uppercase tracking-wide flex items-center gap-2">
          <Users className="w-4 h-4" aria-hidden="true" />
          <span>Kiểm Chứng Mâu Thuẫn · Hồ Sơ Phụ Huynh &amp; E-Portfolio</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'conflicts', label: '1. Chẩn đoán mâu thuẫn' },
            { id: 'roadmap', label: `2. Lộ trình ${gradeMeta.shortLabel}` },
            { id: 'parent', label: '3. Đồng hành Phụ huynh' },
            { id: 'eportfolio', label: `4. E-Portfolio (${snapshots.length})` },
          ].map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id as any)}
                className={`px-2.5 py-1 rounded-[2px] text-[11px] font-bold cursor-pointer transition-colors ${
                  active ? 'bg-white text-brand-deep' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {activeSection === 'conflicts' && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {conflicts.map((item) => {
                const cls =
                  item.severity === 'action'
                    ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                    : item.severity === 'warn'
                      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]'
                      : 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]';
                return (
                  <div key={item.id} className={`p-3.5 rounded-md border space-y-1 ${cls}`}>
                    <div className="font-bold flex items-center gap-1.5">
                      {item.severity === 'action' ? (
                        <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : item.severity === 'warn' ? (
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{item.title}</span>
                    </div>
                    <p className="leading-relaxed">{item.detail}</p>
                    <p className="font-semibold">{item.resolution}</p>
                  </div>
                );
              })}
            </div>

            <div className="p-4 rounded-md bg-[#F8FAFC] border border-[#D8DDE2] space-y-2">
              <div className="font-bold text-[#004A99] flex items-center gap-1.5">
                <Info className="w-4 h-4" aria-hidden="true" />
                <span>Điều kiện lao động &amp; Yêu cầu thể chất – tâm lý ({majorName})</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <span className="font-semibold text-[#475569]">Đối tượng lao động:</span>{' '}
                  <span>{workConditions.workObject}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#475569]">Môi trường làm việc:</span>{' '}
                  <span>{workConditions.workEnvironment}</span>
                </div>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[#334155]">
                {workConditions.physicalAndPsychReqs.map((req) => (
                  <li key={req}>{req}</li>
                ))}
              </ul>
              <p className="text-[11px] font-semibold text-[#004A99]">
                Lưu ý giữ tiến độ học tập: {workConditions.academicRetentionTip}
              </p>
            </div>

            {onOpenPathwaysHub && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onOpenPathwaysHub}
                  className="px-3.5 py-2 rounded-md border border-[#0B66B2] bg-[#EFF6FF] hover:bg-[#D8EBFC] text-[#004A99] font-bold cursor-pointer"
                >
                  Xem lộ trình thay thế (Cao đẳng / Liên thông Đại học)
                </button>
              </div>
            )}
          </div>
        )}

        {activeSection === 'roadmap' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#93C5FD]">
              <div className="text-[11px] font-bold uppercase text-[#004A99]">{gradeMeta.badge}</div>
              <h4 className="text-sm font-extrabold text-[#0F172A] mt-0.5">{gradeMeta.title}</h4>
              <p className="text-[#334155] mt-1 leading-relaxed">{gradeMeta.subtitle}</p>
              <p className="text-[11px] font-semibold text-[#004A99] mt-2">{gradeMeta.recommendedElectivesNote}</p>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-[#004A99] flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                <span>Checklist hành động {gradeMeta.shortLabel}</span>
              </div>
              {gradeMeta.actionChecklist.map((item, idx) => {
                const key = `${gradeLevel}:${idx}`;
                const checked = Boolean(checklistMap[key]);
                return (
                  <label
                    key={key}
                    className={`flex items-start gap-2.5 p-2.5 rounded border cursor-pointer ${
                      checked
                        ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                        : 'bg-white border-[#D8DDE2] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setChecklistMap((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="mt-0.5 w-4 h-4 accent-[#0B66B2]"
                    />
                    <span className={checked ? 'line-through font-medium' : 'font-medium'}>{item}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {activeSection === 'parent' && (
          <div className="space-y-4">
            <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#93C5FD] space-y-2">
              <div className="font-bold text-[#004A99] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                <span>Bản Tóm Tắt Trao Đổi Cùng Cha Mẹ / Phụ Huynh</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded bg-white border border-[#D8DDE2]">
                  <div className="text-[11px] font-bold text-[#475569]">1. Ngành &amp; Tổ hợp mục tiêu</div>
                  <div className="font-bold text-[#004A99] mt-0.5">
                    {majorName} ({comboCode || 'Chưa chốt tổ hợp'})
                  </div>
                  <div className="text-[11px] text-[#475569] mt-1">
                    Hồ sơ Holland: <strong>{hollandCode || '—'}</strong> · MBTI: <strong>{mbtiType || '—'}</strong>
                  </div>
                </div>
                <div className="p-3 rounded bg-white border border-[#D8DDE2]">
                  <div className="text-[11px] font-bold text-[#475569]">2. Dự toán Học phí &amp; Việc làm</div>
                  <div className="font-bold text-[#0F172A] mt-0.5">
                    {estimatedAnnualTuitionMln !== null
                      ? `~${estimatedAnnualTuitionMln} triệu/năm tại ${schoolName || schoolCode}`
                      : 'Theo khung NĐ 238/2025/NĐ-CP'}
                  </div>
                  <div className="text-[11px] text-[#166534] font-semibold mt-1">
                    Lương khởi điểm tham khảo: {prospects.salaryRange.fresher}
                  </div>
                </div>
              </div>
              {selectedWorkValues.length > 0 && (
                <div className="pt-1 flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#475569]">Giá trị nghề nghiệp ưu tiên:</span>
                  {selectedWorkValues.map((id) => {
                    const meta = WORK_VALUES_6.find((v) => v.id === id);
                    return (
                      <span
                        key={id}
                        className="px-2 py-0.5 rounded bg-white border border-[#93C5FD] text-[#004A99] font-semibold"
                      >
                        {meta?.label || id}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {onOpenAIChat && (
              <button
                type="button"
                onClick={() =>
                  onOpenAIChat(
                    `Hãy viết bản trình bày thuyết phục phụ huynh về ngành ${majorName} (tổ hợp ${comboCode || 'phù hợp'}) với chi phí dự kiến và cơ hội việc làm.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-white font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nhờ Cố vấn AI soạn gợi ý trao đổi với Phụ huynh</span>
              </button>
            )}
          </div>
        )}

        {activeSection === 'eportfolio' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#D8DDE2] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#004A99]">
                  Thang đo Mức độ Sẵn sàng Chọn nghề (1–5 điểm)
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#004A99] text-white font-mono font-bold tabular-nums">
                  Trung bình: {readinessAvg}/5,0
                </span>
              </div>
              {READINESS_CRITERIA_5.map((label, idx) => (
                <div key={label} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span>{idx + 1}. {label}</span>
                    <span className="font-mono font-bold text-[#004A99] tabular-nums">{readinessScores[idx]}/5</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={readinessScores[idx]}
                    aria-label={label}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setReadinessScores((prev) => prev.map((s, i) => (i === idx ? val : s)));
                    }}
                    className="w-full accent-[#0B66B2]"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveSnapshot}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-white font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
              >
                <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lưu mốc E-Portfolio</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xuất JSON</span>
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0F172A] font-semibold cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nhập JSON</span>
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
              {portfolioNotice && (
                <span className="text-[#166534] font-semibold">{portfolioNotice}</span>
              )}
            </div>

            {snapshots.length > 0 && (
              <div className="space-y-2">
                <div className="font-bold text-[#004A99] flex items-center gap-1.5">
                  <History className="w-4 h-4" aria-hidden="true" />
                  <span>Các mốc đã lưu ({snapshots.length})</span>
                </div>
                <div className="space-y-1.5">
                  {snapshots.map((s) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded border border-[#D8DDE2] bg-white flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-bold text-[#004A99]">{s.majorName}</span>
                        <span className="text-[#475569]">
                          {' '}· {s.comboCode} · {s.schoolName} · Holland {s.hollandCode} · Sẵn sàng {s.readinessAvg}/5
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = snapshots.filter((x) => x.id !== s.id);
                          setSnapshots(next);
                          localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(next));
                        }}
                        aria-label="Xóa mốc này"
                        className="p-1 text-[#991B1B] hover:bg-[#FEE2E2] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
