import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Download,
  HeartHandshake,
  History,
  Info,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  Users
} from 'lucide-react';
import { getAuditedInstitution } from '../data/auditedInstitutionsData';
import {
  diagnoseCareerConflicts,
  GRADE_LEVEL_GUIDANCE,
  resolveWorkConditionsAndPhysicalReqs,
  StudentGradeLevel,
  WORK_VALUES_6
} from '../data/scientificGuidanceEnhancements';
import { estimateSchoolProgramTuitionMln } from '../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';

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
  'Mức độ tự tin, hết phân vân của tôi đối với định hướng ngành nghề hiện tại'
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
  onOpenAIChat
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
    } catch {
      // Ignore storage quota errors
    }
  }, [checklistMap]);

  const gradeGuide = GRADE_LEVEL_GUIDANCE[gradeLevel] || GRADE_LEVEL_GUIDANCE.GRADE_12;

  const schoolEntity = useMemo(() => (schoolCode ? getAuditedInstitution(schoolCode) : undefined), [schoolCode]);

  const estimatedAnnualTuitionMln = useMemo(() => {
    if (schoolEntity) {
      return estimateSchoolProgramTuitionMln(schoolEntity, '', majorName);
    }
    const lower = (majorName || '').toLowerCase();
    if (lower.includes('sư phạm') || lower.includes('công an') || lower.includes('quân đội')) return 0;
    if (lower.includes('y khoa') || lower.includes('răng hàm mặt') || lower.includes('dược')) return 52;
    return 30;
  }, [schoolEntity, majorName]);

  const prospects = useMemo(
    () => resolveAuditedCareerProspects(majorName, schoolCode || '', schoolName || ''),
    [majorName, schoolCode, schoolName]
  );

  const workConditions = useMemo(() => resolveWorkConditionsAndPhysicalReqs(majorName), [majorName]);

  const conflicts = useMemo(
    () =>
      diagnoseCareerConflicts({
        majorName,
        candidateScore30,
        targetCutoff30: referenceCutoff30,
        maxTuitionMln,
        estimatedAnnualTuitionMln,
        dominantHolland: hollandCode,
        selectedWorkValues
      }),
    [majorName, candidateScore30, referenceCutoff30, maxTuitionMln, estimatedAnnualTuitionMln, hollandCode, selectedWorkValues]
  );

  const readinessAvg = useMemo(
    () => Number((readinessScores.reduce((acc, v) => acc + v, 0) / readinessScores.length).toFixed(2)),
    [readinessScores]
  );

  const selectedWorkValueLabels = useMemo(
    () =>
      selectedWorkValues
        .map((id) => WORK_VALUES_6.find((w) => w.id === id)?.label || id)
        .filter(Boolean),
    [selectedWorkValues]
  );

  const handleToggleChecklist = (idx: number) => {
    const key = `${gradeLevel}_${idx}`;
    setChecklistMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveSnapshot = () => {
    const entry: EPortfolioSnapshot = {
      id: `${Date.now()}`,
      savedAtIso: new Date().toISOString(),
      studentName: (studentName || '').trim() || 'Học sinh THPT',
      gradeLevel,
      hollandCode: hollandCode || 'Chưa chọn',
      mbtiType: mbtiType || 'Chưa chọn',
      selectedWorkValues: selectedWorkValueLabels,
      majorName: majorName || 'Chưa chốt ngành',
      comboCode: comboCode || 'Chưa chọn',
      schoolName: schoolName || schoolCode || 'Chưa chốt trường',
      readinessAvg,
      readinessScores: [...readinessScores]
    };
    const next = [entry, ...snapshots].slice(0, 12);
    setSnapshots(next);
    try {
      localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(next));
      setPortfolioNotice('Đã lưu mốc Hồ sơ Hướng nghiệp Điện tử cục bộ trên trình duyệt.');
    } catch {
      setPortfolioNotice('Đã tạo mốc tạm trong phiên (trình duyệt giới hạn bộ nhớ cục bộ).');
    }
  };

  const handleDeleteSnapshot = (id: string) => {
    const next = snapshots.filter((s) => s.id !== id);
    setSnapshots(next);
    try {
      localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'NEXORA_CAREER_EPORTFOLIO_V1',
      snapshots
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-eportfolio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const rows = Array.isArray(parsed?.snapshots) ? parsed.snapshots : Array.isArray(parsed) ? parsed : [];
        const sanitized: EPortfolioSnapshot[] = rows
          .filter((item: any) => item && typeof item.majorName === 'string')
          .slice(0, 12)
          .map((item: any) => ({
            id: String(item.id || Date.now()),
            savedAtIso: String(item.savedAtIso || new Date().toISOString()),
            studentName: String(item.studentName || 'Học sinh THPT').slice(0, 80),
            gradeLevel:
              item.gradeLevel === 'GRADE_10' || item.gradeLevel === 'GRADE_11' || item.gradeLevel === 'GRADE_12'
                ? item.gradeLevel
                : 'GRADE_12',
            hollandCode: String(item.hollandCode || '').slice(0, 12),
            mbtiType: String(item.mbtiType || '').slice(0, 12),
            selectedWorkValues: Array.isArray(item.selectedWorkValues)
              ? item.selectedWorkValues.map((v: unknown) => String(v).slice(0, 60)).slice(0, 6)
              : [],
            majorName: String(item.majorName || '').slice(0, 120),
            comboCode: String(item.comboCode || '').slice(0, 20),
            schoolName: String(item.schoolName || '').slice(0, 140),
            readinessAvg: Number.isFinite(Number(item.readinessAvg)) ? Number(item.readinessAvg) : 3,
            readinessScores: Array.isArray(item.readinessScores)
              ? item.readinessScores.map((n: unknown) => Math.max(1, Math.min(5, Number(n) || 3))).slice(0, 5)
              : [3, 3, 3, 3, 3]
          }));
        if (sanitized.length > 0) {
          setSnapshots(sanitized);
          localStorage.setItem(EPORTFOLIO_STORAGE_KEY, JSON.stringify(sanitized));
          setPortfolioNotice(`Đã khôi phục ${sanitized.length} mốc E-Portfolio thành công.`);
        } else {
          setPortfolioNotice('Tệp JSON không có mốc E-Portfolio hợp lệ.');
        }
      } catch {
        setPortfolioNotice('Không thể đọc tệp JSON này.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const completedChecklistCount = gradeGuide.actionChecklist.filter(
    (_, idx) => Boolean(checklistMap[`${gradeLevel}_${idx}`])
  ).length;

  return (
    <section className="rounded-2xl border border-cyan-500/35 bg-[#0A0F1A] p-4 sm:p-6 space-y-5 break-inside-avoid">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-[10px] font-mono font-bold text-cyan-300">
              CHUẨN HÓA KHOA HỌC HƯỚNG NGHIỆP GDPT 2018
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-950/70 border border-blue-500/40 text-[10px] font-mono font-bold text-blue-300">
              {gradeGuide.shortLabel}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            Hóa Giải Mâu Thuẫn, Lộ Trình Khối Lớp, Góc Phụ Huynh &amp; E-Portfolio Cá Nhân
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Bổ sung 4 mảnh ghép quyết định độ chính xác khi chọn nghề: hóa giải xung đột điểm số/kinh tế, lộ trình rèn luyện theo khối lớp, bản đồng hành cùng phụ huynh và theo dõi mức độ hết &quot;phân vân&quot; qua từng học kỳ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          {onOpenPathwaysHub && (
            <button
              type="button"
              onClick={onOpenPathwaysHub}
              className="px-3 py-2 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-xs font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-amber-400" />
              <span>Xem Thị Trường &amp; Cao Đẳng/Nghề</span>
            </button>
          )}
          {onOpenAIChat && (
            <button
              type="button"
              onClick={() =>
                onOpenAIChat(
                  `Hãy tư vấn lộ trình cho học sinh ${gradeGuide.shortLabel} chọn ngành ${majorName} (Holland ${hollandCode || 'chưa rõ'}, ngân sách ${
                    maxTuitionMln ?? 'linh hoạt'
                  } triệu/năm), kể cả cách trao đổi thuyết phục cha mẹ và phương án dự phòng.`
                )
              }
              className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Nhờ AI Tư Vấn Chuyên Sâu</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Sub-navigation pills */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 print:hidden">
        {[
          {
            id: 'conflicts' as const,
            label: '1. Hóa Giải Mâu Thuẫn',
            icon: ShieldAlert,
            badge: conflicts.some((c) => c.severity === 'action') ? 'Cần lưu ý' : 'Ổn định'
          },
          {
            id: 'roadmap' as const,
            label: `2. Lộ Trình ${gradeGuide.shortLabel}`,
            icon: ClipboardCheck,
            badge: `${completedChecklistCount}/${gradeGuide.actionChecklist.length}`
          },
          {
            id: 'parent' as const,
            label: '3. Góc Phụ Huynh',
            icon: HeartHandshake,
            badge: estimatedAnnualTuitionMln === 0 ? '0đ HP' : `~${estimatedAnnualTuitionMln}tr/năm`
          },
          {
            id: 'eportfolio' as const,
            label: '4. E-Portfolio & Tự Đánh Giá',
            icon: History,
            badge: `${readinessAvg}/5.0`
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                active
                  ? 'bg-blue-600/20 border-blue-400 text-white shadow-md'
                  : 'bg-[#111726] border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                <span className="text-xs font-bold truncate">{tab.label}</span>
              </div>
              <span className="px-1.5 py-0.5 rounded bg-black/40 border border-slate-700 text-[10px] font-mono text-cyan-300 shrink-0">
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: CHẨN ĐOÁN MÂU THUẪN & YÊU CẦU THỂ CHẤT NGHỀ */}
      {activeSection === 'conflicts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {conflicts.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-xl border space-y-1.5 ${
                  item.severity === 'action'
                    ? 'bg-rose-950/20 border-rose-500/40'
                    : item.severity === 'warn'
                      ? 'bg-amber-950/20 border-amber-500/40'
                      : 'bg-emerald-950/15 border-emerald-500/35'
                }`}
              >
                <div className="flex items-center gap-2">
                  {item.severity === 'action' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : item.severity === 'warn' ? (
                    <Info className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-xs sm:text-sm font-bold text-white">{item.title}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
                <p className="text-xs text-cyan-200 leading-relaxed font-medium">{item.resolution}</p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-[#111726] border border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              <span>Đối Chiếu Đặc Thù Công Việc &amp; Thể Chất Ngành {majorName}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#0A0E17] border border-slate-800 space-y-1">
                <span className="font-bold text-slate-200 block">Đối tượng &amp; Môi trường lao động:</span>
                <p className="text-slate-300 leading-relaxed">{workConditions.workObject}</p>
                <p className="text-slate-400 leading-relaxed">{workConditions.workEnvironment}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#0A0E17] border border-slate-800 space-y-1">
                <span className="font-bold text-amber-300 block">Yêu cầu Thể chất – Tâm sinh lý &amp; Lưu ý học vụ:</span>
                <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                  {workConditions.physicalAndPsychReqs.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
                <p className="text-emerald-300/90 pt-1 text-[11px]">{workConditions.academicRetentionTip}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: LỘ TRÌNH HỌC TẬP & RÈN LUYỆN THEO KHỐI LỚP */}
      {activeSection === 'roadmap' && (
        <div className="p-4 rounded-xl bg-[#111726] border border-slate-800 space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase">{gradeGuide.badge}</span>
            <h4 className="text-sm sm:text-base font-bold text-white">{gradeGuide.title}</h4>
            <p className="text-xs text-slate-300 leading-relaxed">{gradeGuide.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {gradeGuide.focusPillars.map((pillar, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#0A0E17] border border-slate-800 text-xs text-slate-200 leading-relaxed">
                <span className="font-mono font-bold text-blue-400 block mb-1">Trọng tâm {i + 1}</span>
                {pillar}
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-blue-950/25 border border-blue-500/30 text-xs text-blue-200 leading-relaxed">
            {gradeGuide.recommendedElectivesNote}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-white">Checklist Hành Động Cá Nhân ({completedChecklistCount}/{gradeGuide.actionChecklist.length} hoàn thành):</div>
            <div className="space-y-2">
              {gradeGuide.actionChecklist.map((task, idx) => {
                const checked = Boolean(checklistMap[`${gradeLevel}_${idx}`]);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                        : 'bg-[#0A0E17] border-slate-800 text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleChecklist(idx)}
                      className="mt-0.5 accent-emerald-500 cursor-pointer"
                    />
                    <span className={checked ? 'line-through text-emerald-300/80' : ''}>{task}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: GÓC PHỤ HUYNH ĐỒNG HÀNH */}
      {activeSection === 'parent' && (
        <div className="p-4 rounded-xl bg-[#111726] border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <h4 className="text-sm sm:text-base font-bold text-white">
                Bản Tóm Tắt Dành Cho Phụ Huynh &amp; Gia Đình
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Học sinh: <strong className="text-white">{(studentName || '').trim() || 'Chưa nhập tên'}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0A0E17] border border-slate-800 space-y-1.5">
              <span className="font-bold text-cyan-300 block">1. Vì sao hướng này hợp con?</span>
              <p className="text-slate-300 leading-relaxed">
                Ngành mục tiêu <strong className="text-white">{majorName}</strong>
                {comboCode ? ` (tổ hợp ${comboCode})` : ''} phù hợp hồ sơ sở thích <strong className="text-emerald-300">{hollandCode || 'chưa chọn'}</strong>
                {mbtiType ? ` & tính cách ${mbtiType}` : ''}.
              </p>
              {selectedWorkValueLabels.length > 0 && (
                <p className="text-[11px] text-amber-200">
                  Giá trị con ưu tiên: {selectedWorkValueLabels.join(', ')}.
                </p>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#0A0E17] border border-slate-800 space-y-1.5">
              <span className="font-bold text-amber-300 block">2. Dự toán tài chính 4 năm</span>
              <p className="text-slate-300 leading-relaxed">
                {estimatedAnnualTuitionMln === 0
                  ? 'Miễn 100% học phí theo chính sách Nhà nước (Sư phạm NĐ 116 / Công an – Quân đội). Gia đình chỉ cần hỗ trợ sinh hoạt phí cơ bản.'
                  : `Học phí tham khảo tại ${schoolName || 'hệ chuẩn công lập'}: khoảng ${estimatedAnnualTuitionMln} triệu/năm (tức ~${Math.round(
                      estimatedAnnualTuitionMln / 2
                    )} triệu/học kỳ), ước tính ~${estimatedAnnualTuitionMln * 4} triệu học phí cho 4 năm chưa tính KTX & sinh hoạt.`}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0A0E17] border border-slate-800 space-y-1.5">
              <span className="font-bold text-emerald-300 block">3. Ra trường làm nghề gì, ở đâu?</span>
              <p className="text-slate-200">
                <strong>Vị trí:</strong> {prospects.directlyRelatedJobs.slice(0, 3).join('; ')}.
              </p>
              <p className="text-slate-300">
                <strong>Nơi làm việc:</strong> {prospects.employers.slice(0, 3).join(', ')}.
              </p>
              <p className="text-emerald-300 font-mono text-[11px]">
                Lương tham khảo: {prospects.salaryRange.fresher} (mới ra trường) → {prospects.salaryRange.midLevel} (sau 3 năm).
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-slate-200 space-y-1.5">
            <span className="font-bold text-emerald-300 block">3 Câu hỏi gợi ý để Cha mẹ và Con cùng trao đổi tích cực:</span>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              <li>Mức học phí từng học kỳ &amp; chi phí trọ/KTX 4 năm tới có nằm trong khả năng an toàn của gia đình không?</li>
              <li>Con thích môi trường làm việc tại thành phố lớn hay muốn quay về công tác gần gia đình/quê hương sau tốt nghiệp?</li>
              <li>Nếu điểm thi THPT biến động ngoài dự kiến, gia đình và con thống nhất phương án dự phòng (ngành tương cận / Cao đẳng thực hành liên thông) nào?</li>
            </ul>
          </div>
        </div>
      )}

      {/* SECTION 4: HỒ SƠ HƯỚNG NGHIỆP ĐIỆN TỬ (E-PORTFOLIO) & THANG TỰ ĐÁNH GIÁ */}
      {activeSection === 'eportfolio' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#111726] border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white">Phiếu Tự Đánh Giá Mức Độ Sẵn Sàng Chọn Nghề (Thang 1–5)</h4>
                <p className="text-[11px] text-slate-400">
                  Theo nghiên cứu tại THPT Cần Thơ &amp; Hà Nội, 37%–43% học sinh còn &quot;Phân vân&quot; khi chưa đánh giá đủ 5 yếu tố dưới đây.
                </p>
              </div>
              <div
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold ${
                  readinessAvg >= 4.0
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : readinessAvg >= 3.2
                      ? 'bg-blue-950/60 border-blue-500/40 text-blue-300'
                      : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                }`}
              >
                Trung bình: {readinessAvg} / 5.0
              </div>
            </div>

            <div className="space-y-2.5">
              {READINESS_CRITERIA_5.map((label, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-[#0A0E17] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-slate-200 flex-1">
                    <strong className="text-cyan-400 mr-1.5">{idx + 1}.</strong>
                    {label}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() =>
                          setReadinessScores((prev) => prev.map((v, i) => (i === idx ? score : v)))
                        }
                        className={`w-7 h-7 rounded-md font-mono font-bold text-xs border cursor-pointer transition-colors ${
                          readinessScores[idx] === score
                            ? 'bg-blue-600 border-blue-400 text-white'
                            : 'bg-[#131926] border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveSnapshot}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  <span>Lưu Mốc Học Kỳ Này Vào E-Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  disabled={snapshots.length === 0}
                  className="px-3 py-2 rounded-lg bg-[#151D2E] hover:bg-slate-800 disabled:opacity-40 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Xuất JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="px-3 py-2 rounded-lg bg-[#151D2E] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Khôi phục JSON</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </div>
              <span className="text-[11px] text-slate-400">
                Dữ liệu lưu 100% cục bộ trên máy của bạn, bảo mật riêng tư.
              </span>
            </div>

            {portfolioNotice && (
              <div className="p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200">
                {portfolioNotice}
              </div>
            )}
          </div>

          {snapshots.length > 0 && (
            <div className="p-4 rounded-xl bg-[#111726] border border-slate-800 space-y-2.5">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <History className="w-4 h-4" />
                <span>Lịch Sử Tiến Trình Định Hướng ({snapshots.length} mốc đã lưu)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {snapshots.map((snap) => (
                  <div key={snap.id} className="p-3 rounded-lg bg-[#0A0E17] border border-slate-800 flex items-start justify-between gap-2 text-xs">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/30 font-mono text-[10px]">
                          {GRADE_LEVEL_GUIDANCE[snap.gradeLevel]?.shortLabel || 'Lớp 12'}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(snap.savedAtIso).toLocaleDateString('vi-VN')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] font-bold">
                          Sẵn sàng: {snap.readinessAvg}/5
                        </span>
                      </div>
                      <div className="font-bold text-white truncate">{snap.majorName}</div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {snap.schoolName} · Tổ hợp {snap.comboCode} · Holland {snap.hollandCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSnapshot(snap.id)}
                      title="Xóa mốc này"
                      className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer shrink-0"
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
    </section>
  );
};
