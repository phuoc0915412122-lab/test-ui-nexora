import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Calculator,
  CheckCircle2,
  Database,
  ExternalLink,
  Layers,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import {
  AUDITED_FORMULAS_LIBRARY,
  AUDITED_SCORE_CONVERSIONS,
  AUDITED_SOURCE_REGISTRY,
  type SectorGroup,
} from '../../data/admissionsAuditedEngine';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import {
  CAND_INSTITUTION_CODES,
  executeAdmissionsCalculation,
  normalizeCandInstitutionCode,
  type ComprehensiveCandidateInput,
} from '../../services/admissionsCalculationEngine';
import { deepMergeScoreMap, isIntermediateDecimalDraft, roundScore2, validateScoreInput } from '../../utils/scoreUtils';
import { formatAdmissionMethod, formatFormulaDisplay } from '../../utils/formulaFormatter';
import {
  SUITE_ASPIRATIONS_STORAGE_KEY,
  SUITE_PROFILE_STORAGE_KEY,
} from '../../utils/dossierStorage';
import {
  PEDAGOGY_TITLE_REGEX,
  createEmptyCandidateProfile,
} from '../../utils/calculatorHelpers';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { ACTIVE_PRIMARY_INSTITUTION_COUNT } from '../../utils/campusDirectoryEntries';
import { PortalTable } from '../../ui/PortalTable';

type AuditedSuiteModule = 'profile' | 'calculator' | 'aspirations' | 'sources';

interface AspirationItem {
  id: string;
  order: number;
  recordId: string;
  institutionCode: string;
  institutionName: string;
  majorName: string;
  methodId: string;
  formulaId: string;
  comboCode: string;
  scaleMax: number;
  cutoff: number;
  score: number | null;
  scoreDiff: number | null;
  isCalculated: boolean;
  warnings: string[];
}

const MAX_ASPIRATIONS_TT06 = 15;

const PriorityDecayCurveSvg: React.FC<{
  rawScore: number;
  basePriority: number;
  effectivePriority: number;
  scaleMax: number;
  isCalculated: boolean;
}> = ({ rawScore, basePriority, effectivePriority, scaleMax, isCalculated }) => {
  const threshold = scaleMax * 0.75;
  const maxP = Math.max(basePriority, 0.75);
  const w = 320;
  const h = 110;
  const padL = 34;
  const padR = 14;
  const padT = 14;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xMin = scaleMax * 0.5;
  const toX = (s: number) => {
    const clamped = Math.max(xMin, Math.min(scaleMax, s));
    return padL + ((clamped - xMin) / (scaleMax - xMin)) * plotW;
  };
  const toY = (p: number) => {
    const ratio = maxP > 0 ? Math.max(0, Math.min(1, p / maxP)) : 0;
    return padT + (1 - ratio) * plotH;
  };

  const basePOnScale =
    scaleMax === 30
      ? basePriority
      : scaleMax === 40
        ? basePriority * (4 / 3)
        : scaleMax === 100
          ? (basePriority / 3) * 10
          : scaleMax === 1200
            ? basePriority * 40
            : basePriority / 3;
  const effectiveNorm =
    basePOnScale > 0 ? Math.min(maxP, (effectivePriority / basePOnScale) * basePriority) : 0;

  const xStart = toX(xMin);
  const xKnee = toX(threshold);
  const xEnd = toX(scaleMax);
  const yTop = toY(basePriority);
  const yBot = toY(0);
  const dotX = toX(rawScore);
  const dotY = toY(effectiveNorm);

  return (
    <div className="bg-[#F8FAFC] p-3.5 rounded-[2px] border border-hairline space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-brand-deep font-bold">
          Đường cong suy giảm ưu tiên TT 06 ({threshold.toFixed(1)} → {scaleMax})
        </span>
        <span className="text-brand font-bold">
          {isCalculated ? `S = ${rawScore.toFixed(2)} → +${effectivePriority.toFixed(2)}đ` : 'Chờ nhập điểm'}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-28 overflow-visible"
        role="img"
        aria-label="Biểu đồ đường cong giảm điểm ưu tiên tuyến tính từ 75% đến 100% thang điểm"
      >
        <line x1={padL} y1={padT} x2={padL} y2={yBot} stroke="#94A3B8" strokeWidth="1" />
        <line x1={padL} y1={yBot} x2={xEnd} y2={yBot} stroke="#94A3B8" strokeWidth="1" />
        <line
          x1={xKnee}
          y1={padT}
          x2={xKnee}
          y2={yBot}
          stroke="#B45309"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <path
          d={`M ${xStart} ${yBot} L ${xStart} ${yTop} L ${xKnee} ${yTop} L ${xEnd} ${yBot} Z`}
          fill="var(--nx-accent-soft, rgba(11, 102, 178, 0.14))"
        />
        <path
          d={`M ${xStart} ${yTop} L ${xKnee} ${yTop} L ${xEnd} ${yBot}`}
          fill="none"
          stroke="var(--nx-accent-deep, #004A99)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={padL - 4} y={yTop + 3} textAnchor="end" fontSize="9" fill="#475569" className="font-mono">
          {basePriority.toFixed(2)}
        </text>
        <text x={padL - 4} y={yBot + 3} textAnchor="end" fontSize="9" fill="#475569" className="font-mono">
          0
        </text>
        <text x={xStart} y={h - 5} textAnchor="middle" fontSize="9" fill="#475569" className="font-mono">
          {xMin.toFixed(0)}
        </text>
        <text x={xKnee} y={h - 5} textAnchor="middle" fontSize="9" fill="#B45309" className="font-mono font-bold">
          {threshold.toFixed(1)}
        </text>
        <text x={xEnd} y={h - 5} textAnchor="end" fontSize="9" fill="#475569" className="font-mono">
          {scaleMax}
        </text>
        {isCalculated && (
          <g>
            <line x1={dotX} y1={dotY} x2={dotX} y2={yBot} stroke="#15803D" strokeDasharray="2 2" strokeWidth="1" />
            <circle cx={dotX} cy={dotY} r={5} fill="#15803D" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const AuditedAdmissionsSuite: React.FC = () => {
  const [activeModule, setActiveModule] = useState<AuditedSuiteModule>('calculator');
  const [showOtherLangsThpt, setShowOtherLangsThpt] = useState(false);

  const [selectedSector, setSelectedSector] = useState<SectorGroup>('CNTT_BAN_DAN_AI');
  const [profile, setProfile] = useState<ComprehensiveCandidateInput>(() => {
    const empty = createEmptyCandidateProfile();
    if (typeof window === 'undefined') return empty;
    try {
      const saved = window.localStorage.getItem(SUITE_PROFILE_STORAGE_KEY);
      if (!saved) return empty;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return empty;
      return {
        ...empty,
        ...parsed,
        thptScores: deepMergeScoreMap(empty.thptScores, parsed.thptScores),
        transcriptAvg6HK: deepMergeScoreMap(empty.transcriptAvg6HK, parsed.transcriptAvg6HK),
        sptScores: deepMergeScoreMap(empty.sptScores || {}, parsed.sptScores),
        testAs130: deepMergeScoreMap(empty.testAs130 || {}, parsed.testAs130),
      };
    } catch {
      return empty;
    }
  });

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const hasAnyError = Object.keys(errors).length > 0;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const t = window.setTimeout(() => {
      try {
        window.localStorage.setItem(SUITE_PROFILE_STORAGE_KEY, JSON.stringify(profile));
      } catch {}
    }, 300);
    return () => window.clearTimeout(t);
  }, [profile]);

  const handleClearProfile = () => {
    try {
      window.localStorage.removeItem(SUITE_PROFILE_STORAGE_KEY);
    } catch {}
    setProfile(createEmptyCandidateProfile());
    setDrafts({});
    setErrors({});
  };

  const handleValidatedScore = (
    key: string,
    raw: string,
    min: number,
    max: number,
    label: string,
    commit: (val: number | null) => void
  ) => {
    setDrafts((prev) => ({ ...prev, [key]: raw }));
    if (isIntermediateDecimalDraft(raw)) {
      setErrors((prev) => {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
      return;
    }
    const check = validateScoreInput(raw, min, max, label);
    setErrors((prev) => {
      const next = { ...prev };
      if (check.error) next[key] = check.error;
      else delete next[key];
      return next;
    });
    if (check.isEmpty) commit(null);
    else if (check.isValid && check.value !== null) commit(roundScore2(check.value));
    else commit(null);
  };

  const handleDraftBlur = (key: string) => {
    setDrafts((prev) => {
      if (!(key in prev) || errors[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Module 2: Real-time formula engine state
  const [selectedUniCode, setSelectedUniCode] = useState<string>('BKA');
  const recordsForUni = useMemo(
    () => AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === selectedUniCode),
    [selectedUniCode]
  );
  const [selectedRecordId, setSelectedRecordId] = useState<string>(
    () => AUDITED_MAJOR_METHOD_SCORING_DB.find((r) => r.institution_code === 'BKA')?.record_id || ''
  );
  const selectedRecord = useMemo(
    () => recordsForUni.find((r) => r.record_id === selectedRecordId) || recordsForUni[0] || null,
    [recordsForUni, selectedRecordId]
  );
  const [selectedComboCode, setSelectedComboCode] = useState<string>('A00');

  useEffect(() => {
    if (!selectedRecord) return;
    const combos = selectedRecord.subject_combinations || ['A00'];
    if (!combos.includes(selectedComboCode)) setSelectedComboCode(combos[0]);
  }, [selectedRecord, selectedComboCode]);

  const calcResult = useMemo(() => {
    if (!selectedRecord || hasAnyError) return null;
    return executeAdmissionsCalculation(
      selectedRecord.formula_id,
      selectedRecord.institution_code,
      profile,
      selectedRecord.audited_official_scale,
      selectedRecord.scale_max,
      selectedComboCode
    );
  }, [selectedRecord, profile, selectedComboCode, hasAnyError]);

  // Module 3: Aspirations NV1-NV15
  const [aspirations, setAspirations] = useState<AspirationItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(SUITE_ASPIRATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, MAX_ASPIRATIONS_TT06);
      }
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SUITE_ASPIRATIONS_STORAGE_KEY,
        JSON.stringify(aspirations.slice(0, MAX_ASPIRATIONS_TT06))
      );
    } catch {}
  }, [aspirations]);

  const evaluatedAspirations = useMemo(() => {
    return aspirations.map((item, idx) => {
      const order = idx + 1;
      const scaleArg =
        item.scaleMax === 10 ||
        item.scaleMax === 30 ||
        item.scaleMax === 40 ||
        item.scaleMax === 100 ||
        item.scaleMax === 1200
          ? (`THANG_${item.scaleMax}` as const)
          : 'THANG_30';
      const res = hasAnyError
        ? null
        : executeAdmissionsCalculation(
            item.formulaId,
            item.institutionCode,
            { ...profile, aspirationOrder: order },
            scaleArg,
            item.scaleMax,
            item.comboCode
          );
      const isCalc = Boolean(res && res.isCalculated && res.hasRequiredInputs);
      const score = isCalc && res ? res.officialAdmissionsScore : null;
      const diff = score !== null && item.cutoff > 0 ? Number((score - item.cutoff).toFixed(2)) : null;
      const warnings: string[] = [];
      if (CAND_INSTITUTION_CODES.has(normalizeCandInstitutionCode(item.institutionCode)) && order > 1) {
        warnings.push('Trường CAND bắt buộc đặt NV1.');
      }
      if (PEDAGOGY_TITLE_REGEX.test(item.majorName) && item.formulaId === 'F33_TEACHER_111_30') {
        warnings.push('Kiểm tra thứ tự NV Sư phạm theo quy định trường.');
      }
      return { ...item, order, score, scoreDiff: diff, isCalculated: isCalc, warnings };
    });
  }, [aspirations, profile, hasAnyError]);

  const addCurrentRecordToAspirations = () => {
    if (!selectedRecord || aspirations.length >= MAX_ASPIRATIONS_TT06) return;
    if (aspirations.some((a) => a.recordId === selectedRecord.record_id && a.comboCode === selectedComboCode)) {
      return;
    }
    const inst = AUDITED_INSTITUTIONS_300.find((u) => u.code === selectedRecord.institution_code);
    const nextItem: AspirationItem = {
      id: `${selectedRecord.record_id}_${selectedComboCode}_${Date.now()}`,
      order: aspirations.length + 1,
      recordId: selectedRecord.record_id,
      institutionCode: selectedRecord.institution_code,
      institutionName: inst?.official_name || selectedRecord.institution_code,
      majorName: selectedRecord.audited_major_name,
      methodId: selectedRecord.method_id,
      formulaId: selectedRecord.formula_id,
      comboCode: selectedComboCode,
      scaleMax: selectedRecord.scale_max || 30,
      cutoff: selectedRecord.audited_official_cutoff || 0,
      score: null,
      scoreDiff: null,
      isCalculated: false,
      warnings: [],
    };
    setAspirations((prev) => [...prev, nextItem]);
    setActiveModule('aspirations');
  };

  const thptCoreFields: Array<{ key: keyof ComprehensiveCandidateInput['thptScores']; label: string }> = [
    { key: 'math', label: 'Toán' },
    { key: 'literature', label: 'Ngữ văn' },
    { key: 'english', label: 'Tiếng Anh' },
    { key: 'physics', label: 'Vật lý' },
    { key: 'chemistry', label: 'Hóa học' },
    { key: 'biology', label: 'Sinh học' },
    { key: 'history', label: 'Lịch sử' },
    { key: 'geography', label: 'Địa lý' },
    { key: 'civics', label: 'GDKT&PL' },
    { key: 'informatics', label: 'Tin học' },
    { key: 'technology', label: 'Công nghệ' },
  ];

  const thptOtherLangs: Array<{ key: keyof ComprehensiveCandidateInput['thptScores']; label: string }> = [
    { key: 'russian', label: 'Tiếng Nga (N2)' },
    { key: 'french', label: 'Tiếng Pháp (N3)' },
    { key: 'chinese', label: 'Tiếng Trung (N4)' },
    { key: 'german', label: 'Tiếng Đức (N5)' },
    { key: 'japanese', label: 'Tiếng Nhật (N6)' },
    { key: 'korean', label: 'Tiếng Hàn (N7)' },
  ];

  return (
    <div className="space-y-5 text-xs text-[#0F172A]">
      {/* 4-Module Flat Underlined Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-hairline">
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar">
          {[
            { id: 'profile', label: '1. Hồ sơ năng lực', icon: UserCheck },
            { id: 'calculator', label: '2. Tính điểm xét tuyển & 7 ngoại ngữ', icon: Calculator },
            { id: 'aspirations', label: `3. Tối ưu Nguyện vọng 1–15 (${aspirations.length})`, icon: Layers },
            { id: 'sources', label: `4. Minh bạch ${AUDITED_FORMULAS_LIBRARY.length} công thức`, icon: Database },
          ].map((m) => {
            const Icon = m.icon;
            const active = activeModule === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModule(m.id as AuditedSuiteModule)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 font-bold whitespace-nowrap shrink-0 border-b-[3px] -mb-[2px] cursor-pointer transition-colors ${
                  active
                    ? 'border-brand text-brand-deep bg-surface-tint'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleClearProfile}
          className="mb-1.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] border border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B] font-bold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Xóa toàn bộ điểm</span>
        </button>
      </div>

      {/* MODULE 1: PROFILE INPUTS */}
      {activeModule === 'profile' && (
        <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
            <h3 className="text-sm font-extrabold uppercase text-brand-deep">
              Hồ sơ Điểm thi THPT, Học bạ, ĐGNL / ĐGTD &amp; Chứng chỉ
            </h3>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value as SectorGroup)}
              aria-label="Nhóm ngành quan tâm"
              className="px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white text-xs font-semibold"
            >
              <option value="CNTT_BAN_DAN_AI">CNTT, AI &amp; Bán dẫn</option>
              <option value="KINH_TE_QUAN_TRI">Kinh tế &amp; Quản trị</option>
              <option value="Y_DUOC_SUC_KHOE">Y Dược &amp; Sức khỏe</option>
              <option value="SU_PHAM_GIAO_DUC">Sư phạm &amp; Giáo dục</option>
              <option value="CONG_AN_QUAN_DOI">Công an &amp; Quân đội</option>
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 border border-hairline rounded-[2px] divide-x divide-y divide-hairline bg-[#F8FAFC]">
            {thptCoreFields.map((f) => {
              const k = `thpt:${f.key}`;
              const val = profile.thptScores[f.key];
              return (
                <div key={f.key} className="p-2.5">
                  <label className="block text-[11px] font-semibold text-[#475569]">{f.label}</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={drafts[k] ?? (val === null || val === undefined ? '' : String(val))}
                    onChange={(e) =>
                      handleValidatedScore(k, e.target.value, 0, 10, f.label, (v) =>
                        setProfile((prev) => ({
                          ...prev,
                          thptScores: { ...prev.thptScores, [f.key]: v },
                          transcriptAvg6HK: { ...prev.transcriptAvg6HK, [f.key]: v },
                        }))
                      )
                    }
                    onBlur={() => handleDraftBlur(k)}
                    placeholder="0–10"
                    className="w-full mt-1 px-2 py-1 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                  />
                  {errors[k] && <span className="text-[10px] text-[#991B1B]">{errors[k]}</span>}
                </div>
              );
            })}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowOtherLangsThpt((p) => !p)}
              className="text-xs font-bold text-[#0B66B2] hover:underline cursor-pointer"
            >
              {showOtherLangsThpt ? 'Ẩn 6 ngoại ngữ khác (N2–N7)' : '+ Nhập điểm 6 ngoại ngữ khác (Nga, Pháp, Trung, Đức, Nhật, Hàn)'}
            </button>
            {showOtherLangsThpt && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 mt-2">
                {thptOtherLangs.map((f) => {
                  const k = `thpt:${f.key}`;
                  const val = profile.thptScores[f.key];
                  return (
                    <div key={f.key} className="p-2 rounded border border-[#93C5FD] bg-[#EFF6FF]">
                      <label className="block text-[11px] font-semibold text-[#004A99]">{f.label}</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={drafts[k] ?? (val === null || val === undefined ? '' : String(val))}
                        onChange={(e) =>
                          handleValidatedScore(k, e.target.value, 0, 10, f.label, (v) =>
                            setProfile((prev) => ({
                              ...prev,
                              thptScores: { ...prev.thptScores, [f.key]: v },
                              transcriptAvg6HK: { ...prev.transcriptAvg6HK, [f.key]: v },
                            }))
                          )
                        }
                        onBlur={() => handleDraftBlur(k)}
                        placeholder="0–10"
                        className="w-full mt-1 px-2 py-1 rounded border border-[#CBD5E1] bg-white font-mono text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Separate Exam & Priority Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#D8DDE2]">
            <div>
              <label className="block font-semibold text-[#475569] mb-1">ĐGNL ĐHQG-HN (HSA 0–150):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['hsa'] ?? (profile.dgnlHsa150 ?? '')}
                onChange={(e) =>
                  handleValidatedScore('hsa', e.target.value, 0, 150, 'HSA', (v) =>
                    setProfile((p) => ({ ...p, dgnlHsa150: v }))
                  )
                }
                onBlur={() => handleDraftBlur('hsa')}
                placeholder="0–150"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">ĐGNL ĐHQG-HCM (0–1200):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['vact'] ?? (profile.dgnlVact1200 ?? '')}
                onChange={(e) =>
                  handleValidatedScore('vact', e.target.value, 0, 1200, 'V-ACT', (v) =>
                    setProfile((p) => ({ ...p, dgnlVact1200: v }))
                  )
                }
                onBlur={() => handleDraftBlur('vact')}
                placeholder="0–1200"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">ĐGTD Bách khoa (TSA 0–100):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['tsa'] ?? (profile.tsaBka100 ?? '')}
                onChange={(e) =>
                  handleValidatedScore('tsa', e.target.value, 0, 100, 'TSA', (v) =>
                    setProfile((p) => ({ ...p, tsaBka100: v }))
                  )
                }
                onBlur={() => handleDraftBlur('tsa')}
                placeholder="0–100"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">IELTS (0–9.0):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['ielts'] ?? (profile.ieltsScore ?? '')}
                onChange={(e) =>
                  handleValidatedScore('ielts', e.target.value, 0, 9, 'IELTS', (v) =>
                    setProfile((p) => ({ ...p, ieltsScore: v }))
                  )
                }
                onBlur={() => handleDraftBlur('ielts')}
                placeholder="0–9.0"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Bài thi BCA (0–100):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['btbca'] ?? (profile.btbca100 ?? '')}
                onChange={(e) =>
                  handleValidatedScore('btbca', e.target.value, 0, 100, 'Bài thi BCA', (v) =>
                    setProfile((p) => ({ ...p, btbca100: v }))
                  )
                }
                onBlur={() => handleDraftBlur('btbca')}
                placeholder="0–100"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Điểm cộng (0–3.0):</label>
              <input
                type="text"
                inputMode="decimal"
                value={drafts['bonus'] ?? (profile.rawIncentiveBonus ?? '')}
                onChange={(e) =>
                  handleValidatedScore('bonus', e.target.value, 0, 3, 'Điểm cộng', (v) =>
                    setProfile((p) => ({ ...p, rawIncentiveBonus: v ?? 0 }))
                  )
                }
                onBlur={() => handleDraftBlur('bonus')}
                placeholder="0–3.0"
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Khu vực ưu tiên:</label>
              <select
                value={profile.priorityRegionCode}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, priorityRegionCode: e.target.value as any }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white"
              >
                <option value="KV1">KV1 (+0.75đ)</option>
                <option value="KV2-NT">KV2-NT (+0.50đ)</option>
                <option value="KV2">KV2 (+0.25đ)</option>
                <option value="KV3">KV3 (+0.00đ)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#475569] mb-1">Đối tượng ưu tiên:</label>
              <select
                value={profile.priorityObjectCode}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, priorityObjectCode: e.target.value as any }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white"
              >
                <option value="DT_0">Không có (0.00)</option>
                <option value="DT_NHOM_1">ĐT 01–03 (UT1: +2.0đ)</option>
                <option value="DT_NHOM_2">ĐT 04–06 (UT2: +1.0đ)</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* MODULE 2: REAL-TIME FORMULA CALCULATOR */}
      {activeModule === 'calculator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-[2px] border border-hairline bg-white p-5 space-y-4">
            <h3 className="text-sm font-extrabold uppercase text-brand-deep">
              Kiểm toán Công thức Chính thức ({AUDITED_FORMULAS_LIBRARY.length} họ công thức xét tuyển)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Chọn Trường ({ACTIVE_PRIMARY_INSTITUTION_COUNT} trường &amp; phân hiệu):
                </label>
                <select
                  value={selectedUniCode}
                  onChange={(e) => {
                    const code = e.target.value;
                    setSelectedUniCode(code);
                    const first = AUDITED_MAJOR_METHOD_SCORING_DB.find(
                      (r) => r.institution_code === code
                    );
                    if (first) setSelectedRecordId(first.record_id);
                  }}
                  className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white font-semibold"
                >
                  {AUDITED_INSTITUTIONS_300.map((u) => (
                    <option key={u.code} value={u.code}>
                      [{u.code}] {u.official_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Chọn Ngành &amp; Phương thức:</label>
                <select
                  value={selectedRecord?.record_id || ''}
                  onChange={(e) => setSelectedRecordId(e.target.value)}
                  disabled={recordsForUni.length === 0}
                  className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white"
                >
                  {recordsForUni.length === 0 ? (
                    <option value="">Chưa có điểm chuẩn xác thực</option>
                  ) : (
                    recordsForUni.map((r) => (
                      <option key={r.record_id} value={r.record_id}>
                        {r.audited_major_name} · {formatAdmissionMethod(r.method_id, r.audited_official_scale, r.formula_id)}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>

            {selectedRecord && (
              <div className="p-3.5 rounded-[2px] bg-surface-tint border border-[#93C5FD] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-brand-deep">
                    Công thức áp dụng: {formatAdmissionMethod(selectedRecord.method_id, selectedRecord.audited_official_scale, selectedRecord.formula_id)}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {(selectedRecord.subject_combinations || ['A00']).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedComboCode(c)}
                        className={`px-2 py-0.5 rounded-[2px] font-mono font-bold text-[11px] cursor-pointer ${
                          selectedComboCode === c
                            ? 'bg-brand-deep text-white'
                            : 'bg-white border border-[#93C5FD] text-brand-deep'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="font-mono text-[#0F172A]">
                  {formatFormulaDisplay(selectedRecord.formula_expression)}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveModule('profile')}
                className="px-3.5 py-2 rounded-[2px] border border-brand bg-surface-tint text-brand-deep font-bold cursor-pointer"
              >
                Cập nhật bảng điểm ở Bước 1
              </button>
              <button
                type="button"
                onClick={addCurrentRecordToAspirations}
                disabled={!selectedRecord || aspirations.length >= MAX_ASPIRATIONS_TT06}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-brand text-white font-bold cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Thêm vào danh sách Nguyện vọng</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-[2px] border-2 border-brand bg-white p-5 space-y-3">
              <div className="text-center pb-3 border-b border-hairline">
                <div className="text-[11px] font-bold uppercase text-[#475569]">
                  Điểm xét tuyển chính thức
                </div>
                <div className="text-4xl font-extrabold text-brand-deep mt-1 tabular-nums">
                  {calcResult?.isCalculated ? calcResult.officialAdmissionsScore.toFixed(2) : '--'}
                </div>
                <div className="text-[11px] text-[#475569] mt-1">
                  Thang điểm {selectedRecord?.scale_max || 30}
                </div>
              </div>

              {calcResult && !calcResult.isCalculated && (
                <div className="p-2.5 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[11px]">
                  Chưa nhập đủ điểm thành phần ở Tab 1: {calcResult.missingInputs.join(', ') || 'điểm đầu vào'}.
                </div>
              )}

              {calcResult && (
                <>
                  <div className="border border-hairline rounded-[2px] bg-[#F8FAFC] divide-y divide-hairline text-xs">
                    <div className="flex justify-between px-3 py-2">
                      <span>Điểm nền ({selectedComboCode}):</span>
                      <span className="font-mono font-bold tabular-nums">
                        {calcResult.isCalculated ? calcResult.rawScore.toFixed(2) : '--'}
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span>Điểm thưởng / CCNN:</span>
                      <span className="font-mono font-bold text-[#166534] tabular-nums">
                        {calcResult.isCalculated ? `+${calcResult.bonusEffective.toFixed(2)}` : '--'}
                      </span>
                    </div>
                    <div className="flex justify-between px-3 py-2">
                      <span>Ưu tiên thực nhận (TT 06):</span>
                      <span className="font-mono font-bold text-brand-deep tabular-nums">
                        {calcResult.isCalculated ? `+${calcResult.effectivePriority.toFixed(2)}` : '--'}
                      </span>
                    </div>
                    {selectedRecord && selectedRecord.audited_official_cutoff > 0 && (
                      <div className="flex justify-between px-3 py-2 bg-surface-tint">
                        <span className="font-semibold text-brand-deep">Điểm chuẩn tham chiếu:</span>
                        <span className="font-mono font-bold text-brand-deep tabular-nums">
                          {selectedRecord.audited_official_cutoff}đ
                        </span>
                      </div>
                    )}
                  </div>
                  <PriorityDecayCurveSvg
                    rawScore={calcResult.rawScore || 0}
                    basePriority={calcResult.basePriority || 0}
                    effectivePriority={calcResult.effectivePriority || 0}
                    scaleMax={calcResult.scaleMax || 30}
                    isCalculated={Boolean(calcResult.isCalculated)}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODULE 3: ASPIRATIONS OPTIMIZER NV1-NV15 */}
      {activeModule === 'aspirations' && (
        <div className="space-y-4">
          <div className="rounded-[2px] border border-[#93C5FD] bg-surface-tint p-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-extrabold text-brand-deep uppercase">
                Sắp xếp &amp; Kiểm tra Thứ tự Nguyện vọng (Tối đa {MAX_ASPIRATIONS_TT06} NV theo TT 06/2026)
              </h3>
              <p className="text-[11px] text-[#334155]">
                Hệ thống tự động cảnh báo nếu trường CAND không đặt ở NV1 hoặc thí sinh chưa đủ điều kiện.
              </p>
            </div>
          </div>

          {evaluatedAspirations.length === 0 ? (
            <div className="p-6 rounded-[2px] border border-hairline bg-white text-center space-y-2">
              <div className="font-bold text-[#0F172A]">Chưa có nguyện vọng nào trong danh sách</div>
              <p className="text-[#475569]">
                Chọn trường và ngành ở Tab &ldquo;2. Tính điểm xét tuyển&rdquo; rồi nhấn &ldquo;Thêm vào danh sách Nguyện vọng&rdquo;.
              </p>
            </div>
          ) : (
            <PortalTable title={`DANH SÁCH NGUYỆN VỌNG ĐÃ CHỌN (${evaluatedAspirations.length}/${MAX_ASPIRATIONS_TT06})`}>
              <thead>
                <tr>
                  <th>Nguyện vọng</th>
                  <th>Trường &amp; Ngành</th>
                  <th>Tổ hợp</th>
                  <th className="text-right">Điểm của bạn</th>
                  <th className="text-right">Điểm chuẩn</th>
                  <th>Trạng thái</th>
                  <th className="text-right">Điều chỉnh</th>
                </tr>
              </thead>
              <tbody>
                {evaluatedAspirations.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="font-mono font-extrabold text-[#004A99]">NV{item.order}</td>
                    <td>
                      <div className="font-bold text-[#0F172A]">
                        [{item.institutionCode}] {item.majorName}
                      </div>
                      <div className="text-[11px] text-[#475569]">{item.institutionName}</div>
                      {item.warnings.map((w) => (
                        <div key={w} className="text-[11px] font-bold text-[#991B1B] mt-0.5 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </td>
                    <td className="font-mono font-bold text-[#004A99]">{item.comboCode}</td>
                    <td className="text-right font-mono font-bold tabular-nums">
                      {item.isCalculated && item.score !== null ? item.score.toFixed(2) : '--'}
                    </td>
                    <td className="text-right font-mono tabular-nums">
                      {item.cutoff > 0 ? item.cutoff : 'Theo đề án'}
                    </td>
                    <td>
                      {item.scoreDiff !== null ? (
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${
                            item.scoreDiff >= 0
                              ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]'
                              : 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]'
                          }`}
                        >
                          {item.scoreDiff >= 0 ? `Vượt +${item.scoreDiff}` : `Thiếu ${item.scoreDiff}`}
                        </span>
                      ) : (
                        <span className="text-[#475569]">Chờ điểm</span>
                      )}
                    </td>
                    <td className="text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          setAspirations((prev) => {
                            const next = [...prev];
                            [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                            return next;
                          });
                        }}
                        aria-label="Đưa lên"
                        className="p-1 rounded border border-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === evaluatedAspirations.length - 1}
                        onClick={() => {
                          setAspirations((prev) => {
                            const next = [...prev];
                            [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                            return next;
                          });
                        }}
                        aria-label="Đưa xuống"
                        className="p-1 rounded border border-[#CBD5E1] disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setAspirations((prev) => prev.filter((x) => x.id !== item.id))}
                        aria-label="Xóa nguyện vọng"
                        className="p-1 rounded border border-[#FCA5A5] text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </PortalTable>
          )}
        </div>
      )}

      {/* MODULE 4: TRANSPARENCY & 36 FORMULAS */}
      {activeModule === 'sources' && (
        <div className="space-y-4">
          <div className="rounded-[2px] border border-[#93C5FD] bg-surface-tint p-4 flex items-center gap-2 text-brand-deep font-bold">
            <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              Thư viện {AUDITED_FORMULAS_LIBRARY.length} Công thức xét tuyển, {AUDITED_SCORE_CONVERSIONS.length} Quy tắc quy đổi &amp; {AUDITED_SOURCE_REGISTRY.length} Văn bản pháp lý {ACTIVE_SEASON_YEAR}
            </span>
          </div>

          <PortalTable title="THƯ VIỆN 36 HỌ CÔNG THỨC XÉT TUYỂN CHÍNH QUY">
            <thead>
              <tr>
                <th>Mã CT</th>
                <th>Tên công thức</th>
                <th>Biểu thức toán học</th>
                <th>Thang điểm</th>
              </tr>
            </thead>
            <tbody>
              {AUDITED_FORMULAS_LIBRARY.map((f) => (
                <tr key={f.formula_id}>
                  <td className="font-mono font-bold text-[#004A99] whitespace-nowrap">{f.formula_id}</td>
                  <td className="font-semibold text-[#0F172A]">{f.formula_name}</td>
                  <td className="font-mono text-[11px] text-[#334155]">{formatFormulaDisplay(f.formula_math)}</td>
                  <td className="whitespace-nowrap font-mono">{f.final_official_scale}</td>
                </tr>
              ))}
            </tbody>
          </PortalTable>

          <PortalTable title="VĂN BẢN PHÁP LÝ NỀN TẢNG">
            <thead>
              <tr>
                <th>Mã</th>
                <th>Cơ quan ban hành</th>
                <th>Tên văn bản</th>
                <th>Liên kết</th>
              </tr>
            </thead>
            <tbody>
              {AUDITED_SOURCE_REGISTRY.slice(0, 12).map((s) => (
                <tr key={s.source_id}>
                  <td className="font-mono font-bold text-[#004A99]">{s.source_id}</td>
                  <td>{s.issuing_organization}</td>
                  <td className="font-semibold">{s.document_title}</td>
                  <td>
                    <a
                      href={s.direct_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0B66B2] font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {s.direct_url.includes('danh-sach-cac-co-so-giao-duc')
                          ? 'Danh bạ Bộ GD&ĐT'
                          : classifyAdmissionsLink(s.direct_url).label}
                      </span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </PortalTable>
        </div>
      )}
    </div>
  );
};
