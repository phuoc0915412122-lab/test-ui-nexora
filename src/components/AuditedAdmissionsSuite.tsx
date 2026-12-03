import React, { useState, useMemo, useEffect } from 'react';
import { motion, useSpring, useReducedMotion } from 'motion/react';
import { 
  Calculator, 
  ShieldCheck, 
  Search, 
  Building2, 
  BookOpen, 
  AlertTriangle, 
  CheckCircle2, 
  ExternalLink, 
  Sliders, 
  Layers, 
  Plus, 
  ArrowUp, 
  ArrowDown, 
  Trash2, 
  ChevronRight, 
  FileText,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Target,
  Clock
} from 'lucide-react';
import { 
  AUDITED_INSTITUTIONS_300 
} from '../data/auditedInstitutionsData';
import { 
  AUDITED_MAJOR_METHOD_SCORING_DB 
} from '../data/auditedMajorScoringDatabase';
import { 
  AUDITED_FORMULAS_LIBRARY,
  AUDITED_SCORE_CONVERSIONS,
  AUDITED_ELIGIBILITY_RULES,
  AUDITED_SOURCE_REGISTRY,
  SectorGroup,
  Institution,
  MajorMethodScoringRecord
} from '../data/admissionsAuditedEngine';
import { 
  ComprehensiveCandidateInput,
  executeAdmissionsCalculation,
  EngineScoringBreakdown,
  CAND_INSTITUTION_CODES
} from '../services/admissionsCalculationEngine';
import { formatFormulaDisplay } from '../utils/formulaFormatter';
import { sfx } from '../services/soundEffects';
import { useTheme } from '../context/ThemeContext';
import {
  validateScoreInput,
  roundScore2,
  deepMergeScoreMap
} from '../utils/scoreUtils';

export type AuditedSuiteModule = 'profile' | 'calculator' | 'optimizer' | 'provenance';

const SECTOR_LABELS: Record<SectorGroup, { label: string; icon: string }> = {
  KINH_TE_QUAN_TRI: { label: 'Kinh tế - Quản trị', icon: '💼' },
  CNTT_BAN_DAN_AI: { label: 'CNTT - Bán dẫn - AI', icon: '💻' },
  KY_THUAT_CONG_NGHE: { label: 'Kỹ thuật - Công nghệ', icon: '⚙️' },
  Y_DUOC_SUC_KHOE: { label: 'Y Dược - Sức khỏe', icon: '🩺' },
  SU_PHAM_GIAO_DUC: { label: 'Sư phạm - Giáo dục', icon: '🎓' },
  LUAT_HANH_CHINH: { label: 'Luật - Hành chính', icon: '⚖️' },
  NGON_NGU_QUOC_TE: { label: 'Ngôn ngữ - Quốc tế', icon: '🌐' },
  CONG_AN_QUAN_DOI: { label: 'Công an - Quân đội', icon: '🛡️' },
  KIEN_TRUC_NGHE_THUAT_TDTT: { label: 'Kiến trúc - Nghệ thuật - TDTT', icon: '🎨' }
};

interface UserAspirationItem {
  id: string;
  order: number;
  record: MajorMethodScoringRecord;
  institution: Institution;
  calculatedScore: number | null;
  scaleMax: number;
  cutoff: number | null;
  safetyTier: 'SAFE' | 'COMPETITIVE' | 'RISKY' | 'UNVERIFIED';
  scoreDiff: number | null;
  isCalculated: boolean;
  warnings: string[];
}

const SUITE_PROFILE_STORAGE_KEY = 'AUDITED_CANDIDATE_PROFILE_2026';
const SUITE_ASPIRATIONS_STORAGE_KEY = 'AUDITED_ASPIRATIONS_2027';
const MAX_ASPIRATIONS_TT06 = 15;
const PEDAGOGY_TITLE_REGEX = /sư phạm|giáo dục mầm non|giáo dục tiểu học|giáo dục thể chất|giáo dục đặc biệt|giáo dục công dân|giáo dục quốc phòng/i;

const AnimatedScoreOdometer: React.FC<{ value: number; isCalculated: boolean; decimals?: number }> = ({
  value,
  isCalculated,
  decimals = 2
}) => {
  const prefersReduced = useReducedMotion();
  const spring = useSpring(isCalculated ? value : 0, { stiffness: 180, damping: 24, mass: 0.6 });
  const [display, setDisplay] = useState<string>(isCalculated ? value.toFixed(decimals) : '--');

  useEffect(() => {
    if (!isCalculated) {
      setDisplay('--');
      return;
    }
    if (prefersReduced) {
      setDisplay(value.toFixed(decimals));
      return;
    }
    spring.set(value);
  }, [value, isCalculated, decimals, prefersReduced, spring]);

  useEffect(() => {
    if (!isCalculated || prefersReduced) return;
    return spring.on('change', (latest) => {
      setDisplay(Number(latest).toFixed(decimals));
    });
  }, [spring, isCalculated, decimals, prefersReduced]);

  return <span className="tabular-nums">{display}</span>;
};

const PriorityDecayCurveSvg: React.FC<{
  rawScore: number;
  basePriority: number;
  effectivePriority: number;
  scaleMax: number;
  isCalculated: boolean;
}> = ({ rawScore, basePriority, effectivePriority, scaleMax, isCalculated }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';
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

  const basePOnScale = scaleMax === 30 ? basePriority : scaleMax === 40 ? basePriority * (4 / 3) : scaleMax === 100 ? (basePriority / 3) * 10 : scaleMax === 1200 ? basePriority * 40 : basePriority / 3;
  const effectiveNorm = basePOnScale > 0 ? Math.min(maxP, (effectivePriority / basePOnScale) * basePriority) : 0;

  const xStart = toX(xMin);
  const xKnee = toX(threshold);
  const xEnd = toX(scaleMax);
  const yTop = toY(basePriority);
  const yBot = toY(0);
  const dotX = toX(rawScore);
  const dotY = toY(effectiveNorm);

  const axisStroke = isLight ? '#8C7A64' : '#52525b';
  const labelFill = isLight ? '#5C4F42' : '#94a3b8';
  const kneeColor = isLight ? '#B45309' : '#f59e0b';
  const curveStroke = isLight ? '#1E3A5F' : '#3b82f6';
  const curveAreaFill = isLight ? 'rgba(30, 58, 95, 0.12)' : 'rgba(59, 130, 246, 0.14)';
  const dotFill = isLight ? '#15803D' : '#10b981';

  return (
    <div className="bg-[#121217] p-3.5 rounded-xl border border-[#262630] space-y-1.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="text-zinc-300 font-bold">Biểu đồ suy giảm ưu tiên TT 06 ({threshold.toFixed(1)} → {scaleMax})</span>
        <span className="text-amber-400">
          {isCalculated ? `S = ${rawScore.toFixed(2)} → +${effectivePriority.toFixed(2)}đ` : 'Chờ nhập điểm'}
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28 overflow-visible" role="img" aria-label="Biểu đồ đường cong giảm điểm ưu tiên tuyến tính từ 75% đến 100% thang điểm">
        {/* Axes */}
        <line x1={padL} y1={padT} x2={padL} y2={yBot} stroke={axisStroke} strokeWidth="1" />
        <line x1={padL} y1={yBot} x2={xEnd} y2={yBot} stroke={axisStroke} strokeWidth="1" />
        {/* 75% Threshold guide */}
        <line x1={xKnee} y1={padT} x2={xKnee} y2={yBot} stroke={kneeColor} strokeDasharray="3 3" strokeWidth="1" opacity="0.85" />
        {/* Area under decay curve */}
        <path
          d={`M ${xStart} ${yBot} L ${xStart} ${yTop} L ${xKnee} ${yTop} L ${xEnd} ${yBot} Z`}
          fill={curveAreaFill}
        />
        {/* Plateau + linear decay curve */}
        <path
          d={`M ${xStart} ${yTop} L ${xKnee} ${yTop} L ${xEnd} ${yBot}`}
          fill="none"
          stroke={curveStroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Axis labels */}
        <text x={padL - 4} y={yTop + 3} textAnchor="end" fontSize="9" fill={labelFill} className="font-mono">
          {basePriority.toFixed(2)}
        </text>
        <text x={padL - 4} y={yBot + 3} textAnchor="end" fontSize="9" fill={labelFill} className="font-mono">0</text>
        <text x={xStart} y={h - 5} textAnchor="middle" fontSize="9" fill={labelFill} className="font-mono">{xMin.toFixed(0)}</text>
        <text x={xKnee} y={h - 5} textAnchor="middle" fontSize="9" fill={kneeColor} className="font-mono font-bold">{threshold.toFixed(1)}</text>
        <text x={xEnd} y={h - 5} textAnchor="end" fontSize="9" fill={labelFill} className="font-mono">{scaleMax}</text>
        {/* Active point */}
        {isCalculated && (
          <g>
            <line x1={dotX} y1={dotY} x2={dotX} y2={yBot} stroke={dotFill} strokeDasharray="2 2" strokeWidth="1" />
            <motion.circle
              cx={dotX}
              cy={dotY}
              r={5}
              fill={dotFill}
              stroke="#ffffff"
              strokeWidth="2"
              initial={false}
              animate={{ cx: dotX, cy: dotY }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            />
          </g>
        )}
      </svg>
    </div>
  );
};

function createEmptyCandidateProfile(): ComprehensiveCandidateInput {
  return {
    thptScores: {
      math: null,
      physics: null,
      chemistry: null,
      biology: null,
      literature: null,
      english: null,
      russian: null,
      french: null,
      chinese: null,
      german: null,
      japanese: null,
      korean: null,
      history: null,
      geography: null,
      civics: null,
      informatics: null,
      technology: null
    },
    transcriptAvg6HK: {
      math: null,
      physics: null,
      chemistry: null,
      biology: null,
      literature: null,
      english: null,
      russian: null,
      french: null,
      chinese: null,
      german: null,
      japanese: null,
      korean: null,
      history: null,
      geography: null,
      civics: null,
      informatics: null,
      technology: null,
      overall10: null,
      overall11: null,
      overall12: null
    },
    dgnlHsa150: null,
    dgnlVact1200: null,
    tsaBka100: null,
    sptScores: {
      math: null,
      literature: null,
      english: null,
      physics: null,
      chemistry: null
    },
    btbca100: null,
    testAs130: {
      coreTest: null,
      subjectModule: null
    },
    satScore1600: null,
    ieltsScore: null,
    toeflIbtScore: null,
    hskLevel: null,
    priorityRegionCode: 'KV3',
    priorityObjectCode: 'DT_0',
    rawIncentiveBonus: 0,
    aspirationOrder: 1,
    graduationYear: 2027,
    admissionYear: 2027,
    gender: 'NAM',
    candRegion: 'BAC',
    passedCandPreliminary: true
  };
}

export const AuditedAdmissionsSuite: React.FC = () => {
  const [activeModule, setActiveModule] = useState<AuditedSuiteModule>('calculator');
  const [showOtherLangsThpt, setShowOtherLangsThpt] = useState(false);
  const [showOtherLangsHb, setShowOtherLangsHb] = useState(false);

  // ===========================================================================
  // MODULE 1: COMPREHENSIVE CANDIDATE PROFILE STATE
  // ===========================================================================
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
        sptScores: deepMergeScoreMap(empty.sptScores ?? {}, parsed.sptScores),
        testAs130: deepMergeScoreMap(empty.testAs130 ?? {}, parsed.testAs130),
      };
    } catch {
      return empty;
    }
  });

  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});
  const [inputErrors, setInputErrors] = useState<Record<string, string>>({});
  const hasValidationErrors = Object.keys(inputErrors).length > 0;

  // Auto-save profile to localStorage (300ms debounce, deep-merge nested thptScores & transcriptAvg6HK)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(SUITE_PROFILE_STORAGE_KEY);
        const existing = raw ? JSON.parse(raw) : {};
        const safeExisting = existing && typeof existing === 'object' ? existing : {};
        const merged = {
          ...safeExisting,
          ...profile,
          thptScores: deepMergeScoreMap(safeExisting.thptScores || {}, profile.thptScores),
          transcriptAvg6HK: deepMergeScoreMap(safeExisting.transcriptAvg6HK || {}, profile.transcriptAvg6HK),
          sptScores: deepMergeScoreMap(safeExisting.sptScores || {}, profile.sptScores),
          testAs130: deepMergeScoreMap(safeExisting.testAs130 || {}, profile.testAs130),
        };
        window.localStorage.setItem(SUITE_PROFILE_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // ignore storage errors
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [profile]);

  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleSaveProfile = () => {
    try {
      window.localStorage.setItem(SUITE_PROFILE_STORAGE_KEY, JSON.stringify(profile));
      setSaveStatus('Đã lưu hồ sơ thành công vào bộ nhớ trình duyệt!');
      sfx.play('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch {
      setSaveStatus('Lỗi lưu trữ cục bộ');
    }
  };

  const handleClearScores = () => {
    try {
      window.localStorage.removeItem(SUITE_PROFILE_STORAGE_KEY);
    } catch {}
    setProfile(createEmptyCandidateProfile());
    setDraftInputs({});
    setInputErrors({});
    sfx.play('click');
    setSaveStatus('Đã xóa toàn bộ điểm số!');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleResetProfile = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ điểm số đã nhập để bắt đầu lại không?')) {
      handleClearScores();
    }
  };

  // ===========================================================================
  // MODULE 2: INTERACTIVE CALCULATOR SELECTION STATE
  // ===========================================================================
  const [selectedUniCode, setSelectedUniCode] = useState<string>('BKA');
  const [selectedRecordId, setSelectedRecordId] = useState<string>('BKA_IT1_PT100');
  const [selectedComboCode, setSelectedComboCode] = useState<string>('A00');
  const [uniSearchQuery, setUniSearchQuery] = useState<string>('');
  const [manualCandEnabled, setManualCandEnabled] = useState<boolean>(false);
  const [showSeparateExamsPanel, setShowSeparateExamsPanel] = useState<boolean>(false);
  const [aspirationNotice, setAspirationNotice] = useState<string | null>(null);

  // ===========================================================================
  // MODULE 3: ASPIRATION OPTIMIZER LIST STATE (persisted in localStorage, capped at 15 NV)
  // ===========================================================================
  const [aspirations, setAspirations] = useState<string[]>(() => {
    const defaultList = [
      'BKA_IT1_PT100',
      'KHA_7340120_PT100',
      'QSC_7480101_PT100',
      'SPS_7140101_PT100'
    ];
    if (typeof window === 'undefined') return defaultList;
    try {
      const saved = window.localStorage.getItem(SUITE_ASPIRATIONS_STORAGE_KEY);
      if (!saved) return defaultList;
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.every((x) => typeof x === 'string')) {
        return parsed.slice(0, MAX_ASPIRATIONS_TT06);
      }
      return defaultList;
    } catch {
      return defaultList;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SUITE_ASPIRATIONS_STORAGE_KEY, JSON.stringify(aspirations.slice(0, MAX_ASPIRATIONS_TT06)));
    } catch {
      // ignore storage quota errors
    }
  }, [aspirations]);

  // ===========================================================================
  // MODULE 4: AUDIT REGISTRY ACTIVE TAB
  // ===========================================================================
  const [registryTab, setRegistryTab] = useState<'institutions' | 'formulas' | 'conversions' | 'sources' | 'eligibility'>('institutions');
  const [registrySearch, setRegistrySearch] = useState<string>('');

  const isCandTargetActive = useMemo(() => {
    if (manualCandEnabled) return true;
    if (CAND_INSTITUTION_CODES.has(selectedUniCode)) return true;
    return aspirations.some((recId) => CAND_INSTITUTION_CODES.has(String(recId || '').split('_')[0]));
  }, [manualCandEnabled, selectedUniCode, aspirations]);

  // ---------------------------------------------------------------------------
  // FILTERED INSTITUTIONS
  // ---------------------------------------------------------------------------
  const filteredInstitutions = useMemo(() => {
    return AUDITED_INSTITUTIONS_300.filter(inst => {
      if (uniSearchQuery.trim()) {
        const q = uniSearchQuery.toLowerCase().trim();
        const matchCode = inst.institution_code.toLowerCase().includes(q);
        const matchName = inst.official_name.toLowerCase().includes(q);
        const matchCity = inst.verified_province_city.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchCity) return false;
      }
      return true;
    });
  }, [uniSearchQuery]);

  const currentInstitution = useMemo(() => {
    return AUDITED_INSTITUTIONS_300.find(i => i.institution_code === selectedUniCode) || AUDITED_INSTITUTIONS_300[0];
  }, [selectedUniCode]);

  // Majors available for the selected institution (no synthetic cutoff fallback)
  const availableMajorRecords = useMemo(() => {
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => r.institution_code === selectedUniCode);
  }, [selectedUniCode]);

  const activeRecord = useMemo(() => {
    if (availableMajorRecords.length === 0) return null;
    return availableMajorRecords.find(r => r.record_id === selectedRecordId) || availableMajorRecords[0];
  }, [availableMajorRecords, selectedRecordId]);

  // Keep selectedComboCode synced with available subject_combinations on activeRecord
  useEffect(() => {
    const combos = activeRecord?.subject_combinations || [];
    if (combos.length > 0 && !combos.includes(selectedComboCode)) {
      setSelectedComboCode(combos[0]);
    }
  }, [activeRecord, selectedComboCode]);

  const activeFormula = useMemo(() => {
    if (!activeRecord) return null;
    const direct = AUDITED_FORMULAS_LIBRARY.find(f => f.formula_id === activeRecord.formula_id);
    if (direct) return direct;
    const fallbackAliasMap: Record<string, string> = {
      F07_MATH_DOUBLE_30: 'F02_THPT_W2_30',
      F02_THANG_40: 'F05_THPT_W2_40',
      F11_TSA_100: 'F25_BKA_TSA_100',
      F05_IELTS_COMBO_30: 'F19_NEU_CCNN_THPT_30'
    };
    const mappedId = fallbackAliasMap[activeRecord.formula_id];
    if (mappedId) {
      return AUDITED_FORMULAS_LIBRARY.find(f => f.formula_id === mappedId) || AUDITED_FORMULAS_LIBRARY[0];
    }
    return AUDITED_FORMULAS_LIBRARY[0];
  }, [activeRecord]);

  // ---------------------------------------------------------------------------
  // REAL-TIME CALCULATION BREAKDOWN
  // ---------------------------------------------------------------------------
  const calculationResult: EngineScoringBreakdown | null = useMemo(() => {
    if (!activeRecord || hasValidationErrors) return null;
    const activeCombo = (activeRecord.subject_combinations || []).includes(selectedComboCode)
      ? selectedComboCode
      : (activeRecord.subject_combinations?.[0] || 'A00');
    return executeAdmissionsCalculation(
      activeRecord.formula_id,
      selectedUniCode,
      { ...profile, majorNameHint: activeRecord.audited_major_name },
      activeRecord.audited_official_scale,
      activeRecord.scale_max,
      activeCombo
    );
  }, [activeRecord, selectedUniCode, selectedComboCode, profile, hasValidationErrors]);

  // ---------------------------------------------------------------------------
  // ASPIRATION OPTIMIZER LIST CALCULATION
  // ---------------------------------------------------------------------------
  const aspirationEvaluations: UserAspirationItem[] = useMemo(() => {
    if (hasValidationErrors) return [];
    const mapped: UserAspirationItem[] = [];
    aspirations.slice(0, MAX_ASPIRATIONS_TT06).forEach((recId, idx) => {
      const order = idx + 1;
      const rec = AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.record_id === recId);
      const inst = rec ? AUDITED_INSTITUTIONS_300.find(i => i.institution_code === rec.institution_code) : undefined;
      if (!rec || !inst) return;

      const res = executeAdmissionsCalculation(
        rec.formula_id,
        rec.institution_code,
        { ...profile, aspirationOrder: order, majorNameHint: rec.audited_major_name },
        rec.audited_official_scale,
        rec.scale_max,
        rec.subject_combinations?.[0] || 'A00'
      );

      const hasVerifiedCutoff = typeof rec.audited_official_cutoff === 'number' && rec.audited_official_cutoff > 0;
      const isCalculated = Boolean(res.isCalculated && res.hasRequiredInputs);
      const scoreDiff = hasVerifiedCutoff && isCalculated
        ? Number((res.officialAdmissionsScore - rec.audited_official_cutoff).toFixed(2))
        : null;
      // Scale-proportional safety tiers (equivalent to +1.0 / -0.5 on scale 30)
      const safeThreshold = Number((res.scaleMax * (1.0 / 30)).toFixed(2));
      const riskyThreshold = Number((-res.scaleMax * (0.5 / 30)).toFixed(2));
      let safetyTier: 'SAFE' | 'COMPETITIVE' | 'RISKY' | 'UNVERIFIED' = 'UNVERIFIED';
      if (scoreDiff !== null) {
        if (scoreDiff >= safeThreshold) safetyTier = 'SAFE';
        else if (scoreDiff < riskyThreshold) safetyTier = 'RISKY';
        else safetyTier = 'COMPETITIVE';
      }

      const warnings: string[] = [];
      const pushUniqueWarning = (msg: string) => {
        if (!warnings.includes(msg)) warnings.push(msg);
      };
      if (!isCalculated && res.missingInputs.length > 0) {
        pushUniqueWarning(`Chưa nhập đủ điểm cho phương thức này: ${res.missingInputs.join(', ')}`);
      }
      if (rec.formula_id === 'F33_TEACHER_111_30' || PEDAGOGY_TITLE_REGEX.test(rec.audited_major_name)) {
        if (order > 5) {
          pushUniqueWarning(`VI PHẠM TT 06/2026: Nhóm ngành Sư phạm / Giáo dục bắt buộc đặt từ NV1 đến NV5 (hiện tại là NV${order}).`);
        }
      }
      if (inst.institution_status === 'MERGED_HISTORICAL' || inst.institution_code === 'DNV' || inst.institution_code === 'LBS') {
        pushUniqueWarning(`MÃ TRƯỜNG LỊCH SỬ: ${inst.official_name} (${inst.institution_code}) đã chuyển giao/sáp nhập. Thí sinh cần đăng ký theo mã mới: ${inst.redirect_target_code || 'HCH'}.`);
      }
      // Surface ALL engine failureReasons (CAND NV1, CAND region, preliminary screening, paralysis, general floor, MOET floor)
      for (const reason of res.eligibilityStatus.failureReasons) {
        pushUniqueWarning(reason);
      }

      mapped.push({
        id: `${rec.record_id}_${order}`,
        order,
        record: rec,
        institution: inst,
        calculatedScore: isCalculated ? res.officialAdmissionsScore : null,
        scaleMax: res.scaleMax,
        cutoff: hasVerifiedCutoff ? rec.audited_official_cutoff : null,
        safetyTier,
        scoreDiff,
        isCalculated,
        warnings
      });
    });
    return mapped;
  }, [aspirations, profile, hasValidationErrors]);

  const moveAspiration = (index: number, direction: 'UP' | 'DOWN') => {
    sfx.play('click');
    const newIdx = direction === 'UP' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= aspirations.length) return;
    const nextList = [...aspirations];
    const temp = nextList[index];
    nextList[index] = nextList[newIdx];
    nextList[newIdx] = temp;
    setAspirations(nextList);
  };

  const removeAspiration = (index: number) => {
    sfx.play('click');
    setAspirationNotice(null);
    setAspirations(aspirations.filter((_, i) => i !== index));
  };

  const addCurrentToAspirations = () => {
    if (!activeRecord) return;
    if (aspirations.includes(activeRecord.record_id)) {
      setAspirationNotice('Ngành này đã có trong danh sách nguyện vọng của bạn.');
      setTimeout(() => setAspirationNotice(null), 3000);
      return;
    }
    if (aspirations.length >= MAX_ASPIRATIONS_TT06) {
      setAspirationNotice('Đạt trần tối đa 15 nguyện vọng theo Thông tư 06/2026/TT-BGDĐT — hãy xóa bớt trước khi thêm mới.');
      return;
    }
    sfx.play('success');
    setAspirationNotice(null);
    setAspirations([...aspirations, activeRecord.record_id]);
  };

  const renderValidatedInput = (
    fieldKey: string,
    numericVal: number | null | undefined,
    min: number,
    max: number,
    label: string,
    placeholder: string,
    onCommit: (val: number | null) => void,
    inputClassName: string
  ) => {
    const displayVal =
      draftInputs[fieldKey] !== undefined
        ? draftInputs[fieldKey]
        : (numericVal === null || numericVal === undefined ? '' : String(numericVal));
    const errMsg = inputErrors[fieldKey];

    return (
      <div>
        <input
          type="text"
          inputMode="decimal"
          value={displayVal}
          placeholder={placeholder}
          onChange={(e) => {
            const raw = e.target.value;
            setDraftInputs(prev => ({ ...prev, [fieldKey]: raw }));
            const check = validateScoreInput(raw, min, max, label);
            setInputErrors(prev => {
              const next = { ...prev };
              if (check.error) next[fieldKey] = check.error;
              else delete next[fieldKey];
              return next;
            });
            if (check.isEmpty) {
              onCommit(null);
            } else if (check.isValid && check.value !== null) {
              onCommit(roundScore2(check.value));
            } else {
              onCommit(null);
            }
          }}
          onBlur={() => {
            if (!errMsg) {
              setDraftInputs(prev => {
                const next = { ...prev };
                delete next[fieldKey];
                return next;
              });
            }
          }}
          className={`${inputClassName} ${errMsg ? '!border-rose-500 ring-1 ring-rose-500/60' : ''}`}
        />
        {errMsg && (
          <div className="text-[10px] text-rose-400 mt-1 font-medium leading-tight">{errMsg}</div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* =======================================================================
          TOP ARCHITECTURAL HERO & 4-MODULE SELECTOR
          ======================================================================= */}
      <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 text-xs font-mono font-bold tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/30 rounded-full flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                AUDITED ADMISSIONS ENGINE 2026
              </span>
              <span className="px-3 py-1 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                36 HỌ CÔNG THỨC • 39 QUY TẮC QUY ĐỔI • 300 TRƯỜNG
              </span>
              <span className="px-3 py-1 text-xs font-mono text-zinc-400 bg-zinc-800 border border-zinc-700 rounded-full">
                TT 06/2026/TT-BGDĐT
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif-luxury font-bold text-white tracking-tight">
              Kiến Trúc Máy Tính Điểm & Đối Soát Tuyển Sinh Đại Học 2026
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Tích hợp toàn bộ dữ liệu kiểm toán từ sổ tính chuẩn, triệt để loại bỏ công thức gộp sai lệch. Tự động áp dụng trần điểm cộng, chống nhân đôi chứng chỉ ngoại ngữ và hàm suy giảm ưu tiên tuyến tính từ 75% thang điểm.
            </p>
          </div>

          <div className="flex items-center gap-3 self-stretch md:self-auto shrink-0">
            <button
              onClick={() => {
                sfx.play('click');
                setActiveModule('calculator');
              }}
              className="flex-1 md:flex-initial min-h-[44px] px-5 py-3 text-xs font-bold tracking-wider uppercase whitespace-nowrap shrink-0 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Calculator className="w-4 h-4 shrink-0" />
              <span>Tính Điểm Ngay</span>
            </button>
          </div>
        </div>

        {/* 4 Connected Modules Segmented Navigation with Shared-Element layoutId underline */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-8 pt-6 border-t border-[#262630]">
          {[
            { id: 'profile', label: '1. Hồ Sơ Năng Lực', desc: '11 môn, 6HK, ĐGNL, CCNN', icon: Sliders },
            { id: 'calculator', label: '2. Máy Tính Thời Gian Thực', desc: '40 công thức, giải trình bước', icon: Calculator },
            { id: 'optimizer', label: '3. Tối Ưu Nguyện Vọng', desc: 'NV1-NV15, 3 vùng, cảnh báo TT06', icon: Layers },
            { id: 'provenance', label: '4. Minh Bạch Nguồn Gốc', desc: 'Đề án gốc, 9 bảng kiểm toán', icon: BookOpen }
          ].map(m => {
            const Icon = m.icon;
            const isActive = activeModule === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  sfx.play('click');
                  setActiveModule(m.id as AuditedSuiteModule);
                }}
                className={`relative p-3.5 rounded-xl text-left transition-all cursor-pointer border ${
                  isActive 
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-md shadow-blue-600/10' 
                    : 'bg-[#121217] border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-[#1c1c24]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                  <span className="font-bold text-xs">{m.label}</span>
                </div>
                <div className="text-[11px] text-zinc-500 mt-1 truncate">{m.desc}</div>
                {isActive && (
                  <motion.div
                    layoutId="audited-suite-active-tab-bar"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-blue-500"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =======================================================================
          MODULE 1: CAREER & CANDIDATE PROFILE BUILDER
          ======================================================================= */}
      {activeModule === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Sector Group Selector */}
          <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  <span>Định Hướng Nhóm Ngành Trọng Điểm (Sector Group)</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Kết nối trực tiếp cột Sector_Group trong 03_Major_Program_Registry & 02_Institution_Registry
                </p>
              </div>
              <span className="text-xs font-mono text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/30">
                {SECTOR_LABELS[selectedSector].label}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {(Object.keys(SECTOR_LABELS) as SectorGroup[]).map(key => {
                const item = SECTOR_LABELS[key];
                const isSelected = selectedSector === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      sfx.play('click');
                      setSelectedSector(key);
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-500 font-bold shadow-md shadow-blue-600/30'
                        : 'bg-[#121217] border-[#262630] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <div className="text-lg mb-1">{item.icon}</div>
                    <div className="truncate">{item.label}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comprehensive Score Input Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1: Điểm 11 môn thi THPT */}
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-5 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Điểm 11 Môn Thi Tốt Nghiệp THPT (Thang 10)
                </h4>
                <span className="text-[11px] text-zinc-400">Dùng cho các phương thức PT100, K01, CAND, Sư phạm...</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { key: 'math', label: 'Toán học' },
                  { key: 'physics', label: 'Vật lý' },
                  { key: 'chemistry', label: 'Hóa học' },
                  { key: 'biology', label: 'Sinh học' },
                  { key: 'literature', label: 'Ngữ văn' },
                  { key: 'english', label: 'Tiếng Anh' },
                  { key: 'informatics', label: 'Tin học' },
                  { key: 'technology', label: 'Công nghệ' },
                  { key: 'history', label: 'Lịch sử' },
                  { key: 'geography', label: 'Địa lý' },
                  { key: 'civics', label: 'GDCD' },
                ].map(item => (
                  <div key={item.key} className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">{item.label}</div>
                    {renderValidatedInput(
                      `thpt:${item.key}`,
                      profile.thptScores[item.key as keyof typeof profile.thptScores],
                      0,
                      10,
                      item.label,
                      '0 - 10',
                      (val) => setProfile(prev => ({
                        ...prev,
                        thptScores: { ...prev.thptScores, [item.key]: val }
                      })),
                      'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                    )}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#262630] bg-[#121217] p-2.5 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowOtherLangsThpt((prev) => !prev)}
                  className="w-full flex items-center justify-between text-[11px] font-bold text-cyan-300 cursor-pointer"
                >
                  <span>Ngoại ngữ khác (Trung, Nhật, Hàn, Pháp, Nga, Đức)</span>
                  <span>{showOtherLangsThpt ? 'Thu gọn ▲' : 'Mở rộng 6 môn ▼'}</span>
                </button>
                {showOtherLangsThpt && (
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    {[
                      { key: 'chinese', label: 'Tiếng Trung (N4)' },
                      { key: 'japanese', label: 'Tiếng Nhật (N6)' },
                      { key: 'korean', label: 'Tiếng Hàn (N7)' },
                      { key: 'french', label: 'Tiếng Pháp (N3)' },
                      { key: 'russian', label: 'Tiếng Nga (N2)' },
                      { key: 'german', label: 'Tiếng Đức (N5)' },
                    ].map((item) => (
                      <div key={item.key} className="bg-[#16161D] p-2 rounded-lg border border-[#262630]">
                        <div className="text-zinc-400 text-[10px] mb-1">{item.label}</div>
                        {renderValidatedInput(
                          `thpt:${item.key}`,
                          profile.thptScores[item.key as keyof typeof profile.thptScores],
                          0,
                          10,
                          item.label,
                          '0 - 10',
                          (val) => setProfile(prev => ({
                            ...prev,
                            thptScores: { ...prev.thptScores, [item.key]: val }
                          })),
                          'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: Điểm Học bạ 6 Học kỳ & Đánh giá năng lực */}
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-5 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Học Bạ 6 Kỳ &amp; Kỳ Thi ĐGNL / ĐGTD 2027
                </h4>
                <span className="text-[11px] text-zinc-400">Dùng cho UEH Thang 100, VGU HB10, QSB, HUST TSA</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-[#121217] p-3 rounded-xl border border-[#262630] space-y-2">
                  <div className="font-bold text-zinc-300">Điểm TBC Học Bạ Theo Lớp</div>
                  <div className="grid grid-cols-3 gap-2 items-end">
                    <div>
                      <div className="text-[11px] text-zinc-400 mb-1">Lớp 10 (TB)</div>
                      {renderValidatedInput(
                        'hb:overall10',
                        profile.transcriptAvg6HK.overall10,
                        0,
                        10,
                        'TB Lớp 10',
                        '0 - 10',
                        (val) => setProfile(prev => ({
                          ...prev,
                          transcriptAvg6HK: { ...prev.transcriptAvg6HK, overall10: val }
                        })),
                        'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-400 mb-1">Lớp 11 (TB)</div>
                      {renderValidatedInput(
                        'hb:overall11',
                        profile.transcriptAvg6HK.overall11,
                        0,
                        10,
                        'TB Lớp 11',
                        '0 - 10',
                        (val) => setProfile(prev => ({
                          ...prev,
                          transcriptAvg6HK: { ...prev.transcriptAvg6HK, overall11: val }
                        })),
                        'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] text-zinc-400 mb-1">Lớp 12 (TB)</div>
                      {renderValidatedInput(
                        'hb:overall12',
                        profile.transcriptAvg6HK.overall12,
                        0,
                        10,
                        'TB Lớp 12',
                        '0 - 10',
                        (val) => setProfile(prev => ({
                          ...prev,
                          transcriptAvg6HK: { ...prev.transcriptAvg6HK, overall12: val }
                        })),
                        'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                      )}
                    </div>
                  </div>
                </div>

                <div className="bg-[#121217] rounded-xl border border-[#262630] p-2.5 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowSeparateExamsPanel((prev) => !prev)}
                    aria-expanded={showSeparateExamsPanel}
                    className="w-full flex items-center justify-between gap-2 text-left text-xs font-bold text-zinc-200 hover:text-white cursor-pointer"
                  >
                    <span>Kỳ thi riêng, Học bạ môn &amp; Năng khiếu (HSA / V-ACT / TSA / XTTN / SPT / V-SAT)</span>
                    {showSeparateExamsPanel ? <ChevronUp className="w-4 h-4 text-zinc-400" /> : <ChevronDown className="w-4 h-4 text-zinc-400" />}
                  </button>

                  <div className="nx-accordion-grid" data-open={showSeparateExamsPanel ? 'true' : 'false'}>
                    <div className="nx-accordion-inner">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end pt-1">
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">HSA ĐHQGHN (max 150)</div>
                          {renderValidatedInput(
                            'exam:hsa',
                            profile.dgnlHsa150,
                            0,
                            150,
                            'HSA ĐHQGHN',
                            '0 - 150',
                            (val) => setProfile(prev => ({ ...prev, dgnlHsa150: val })),
                            'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                          )}
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">V-ACT ĐHQG-HCM (max 1200)</div>
                          {renderValidatedInput(
                            'exam:vact',
                            profile.dgnlVact1200,
                            0,
                            1200,
                            'V-ACT ĐHQG-HCM',
                            '0 - 1200',
                            (val) => setProfile(prev => ({ ...prev, dgnlVact1200: val })),
                            'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                          )}
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">TSA Bách Khoa (max 100)</div>
                          {renderValidatedInput(
                            'exam:tsa',
                            profile.tsaBka100,
                            0,
                            100,
                            'TSA Bách Khoa',
                            '0 - 100',
                            (val) => setProfile(prev => ({ ...prev, tsaBka100: val })),
                            'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                          )}
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">XTTN Bách Khoa (max 100)</div>
                          {renderValidatedInput(
                            'exam:xttn',
                            profile.xttnScore100,
                            0,
                            100,
                            'XTTN Bách Khoa',
                            '0 - 100',
                            (val) => setProfile(prev => ({ ...prev, xttnScore100: val })),
                            'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                          )}
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">V-SAT (thang 30)</div>
                          {renderValidatedInput(
                            'exam:vsat',
                            profile.vsatScore30,
                            0,
                            30,
                            'V-SAT',
                            '0 - 30',
                            (val) => setProfile(prev => ({ ...prev, vsatScore30: val })),
                            'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                          )}
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">SPT Toán / Văn / Anh (0–10)</div>
                          <div className="grid grid-cols-3 gap-1">
                            {(['math', 'literature', 'english'] as const).map((k) => (
                              <div key={k}>
                                {renderValidatedInput(
                                  `spt:${k}`,
                                  profile.sptScores?.[k],
                                  0,
                                  10,
                                  `SPT ${k}`,
                                  k === 'math' ? 'Toán' : k === 'literature' ? 'Văn' : 'Anh',
                                  (val) => setProfile(prev => ({
                                    ...prev,
                                    sptScores: { ...(prev.sptScores || {}), [k]: val }
                                  })),
                                  'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">TestAS VGU (Core / Module, 0–130)</div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {renderValidatedInput(
                              'testas:core',
                              profile.testAs130?.coreTest,
                              0,
                              130,
                              'TestAS Core',
                              'Core',
                              (val) => setProfile(prev => ({ ...prev, testAs130: { ...(prev.testAs130 || {}), coreTest: val } })),
                              'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                            )}
                            {renderValidatedInput(
                              'testas:subject',
                              profile.testAs130?.subjectModule,
                              0,
                              130,
                              'TestAS Module',
                              'Module',
                              (val) => setProfile(prev => ({ ...prev, testAs130: { ...(prev.testAs130 || {}), subjectModule: val } })),
                              'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                            )}
                          </div>
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630]">
                          <div className="text-zinc-400 text-[11px] mb-1">Năng khiếu Vẽ / NT / TDTT (0–10)</div>
                          <div className="grid grid-cols-3 gap-1">
                            {renderValidatedInput(
                              'apt:art',
                              profile.artDrawing10,
                              0,
                              10,
                              'NK Vẽ',
                              'Vẽ',
                              (val) => setProfile(prev => ({ ...prev, artDrawing10: val })),
                              'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                            )}
                            {renderValidatedInput(
                              'apt:perf',
                              profile.performanceArt10,
                              0,
                              10,
                              'NK Nghệ thuật',
                              'NT',
                              (val) => setProfile(prev => ({ ...prev, performanceArt10: val })),
                              'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                            )}
                            {renderValidatedInput(
                              'apt:sports',
                              profile.sports10,
                              0,
                              10,
                              'NK TDTT',
                              'TDTT',
                              (val) => setProfile(prev => ({ ...prev, sports10: val })),
                              'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                            )}
                          </div>
                        </div>
                        <div className="bg-[#16161D] p-2.5 rounded-lg border border-[#262630] sm:col-span-2 space-y-2">
                          <div className="text-zinc-400 text-[11px]">Học bạ 6HK theo môn (cho PT200 / F28 / F29 / F30)</div>
                          <div className="grid grid-cols-3 gap-1.5">
                            {([
                              { key: 'math', label: 'Toán' },
                              { key: 'physics', label: 'Lý' },
                              { key: 'chemistry', label: 'Hóa' },
                              { key: 'biology', label: 'Sinh' },
                              { key: 'literature', label: 'Văn' },
                              { key: 'english', label: 'Anh' },
                            ] as const).map((sub) => (
                              <div key={sub.key}>
                                {renderValidatedInput(
                                  `hb:${sub.key}`,
                                  profile.transcriptAvg6HK[sub.key],
                                  0,
                                  10,
                                  `HB ${sub.label}`,
                                  sub.label,
                                  (val) => setProfile(prev => ({
                                    ...prev,
                                    transcriptAvg6HK: { ...prev.transcriptAvg6HK, [sub.key]: val }
                                  })),
                                  'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                                )}
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowOtherLangsHb((prev) => !prev)}
                            className="w-full flex items-center justify-between text-[11px] font-bold text-cyan-300 pt-1 cursor-pointer"
                          >
                            <span>Ngoại ngữ khác (Trung, Nhật, Hàn, Pháp, Nga, Đức)</span>
                            <span>{showOtherLangsHb ? 'Thu gọn ▲' : 'Mở rộng 6 môn ▼'}</span>
                          </button>
                          {showOtherLangsHb && (
                            <div className="grid grid-cols-3 gap-1.5">
                              {([
                                { key: 'chinese', label: 'Trung' },
                                { key: 'japanese', label: 'Nhật' },
                                { key: 'korean', label: 'Hàn' },
                                { key: 'french', label: 'Pháp' },
                                { key: 'russian', label: 'Nga' },
                                { key: 'german', label: 'Đức' },
                              ] as const).map((sub) => (
                                <div key={sub.key}>
                                  {renderValidatedInput(
                                    `hb:${sub.key}`,
                                    profile.transcriptAvg6HK[sub.key],
                                    0,
                                    10,
                                    `HB Tiếng ${sub.label}`,
                                    `HB ${sub.label}`,
                                    (val) => setProfile(prev => ({
                                      ...prev,
                                      transcriptAvg6HK: { ...prev.transcriptAvg6HK, [sub.key]: val }
                                    })),
                                    'w-full bg-[#1c1c24] border border-[#333344] rounded px-1.5 py-1 text-xs font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {isCandTargetActive && (
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-blue-500/30">
                    <div className="text-blue-300 text-[11px] font-semibold mb-1">Bài thi Bộ Công an (max 100)</div>
                    {renderValidatedInput(
                      'exam:btbca',
                      profile.btbca100,
                      0,
                      100,
                      'Bài thi Bộ Công an',
                      '0 - 100',
                      (val) => setProfile(prev => ({ ...prev, btbca100: val })),
                      'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Chứng chỉ & Điểm Ưu tiên theo Thông tư 06/2026 */}
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-5 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Chứng Chỉ Quốc Tế & Điểm Ưu Tiên (TT 06)
                </h4>
                <span className="text-[11px] text-zinc-400">Kiểm soát trần điểm cộng & chống nhân đôi CCNN</span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">Điểm IELTS (e.g. 7.0)</div>
                    <select
                      value={profile.ieltsScore ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setProfile({ ...profile, ieltsScore: !val ? null : val });
                      }}
                      className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="0">Không có</option>
                      <option value="4.0">IELTS 4.0 (CAND PT3)</option>
                      <option value="4.5">IELTS 4.5</option>
                      <option value="5.0">IELTS 5.0</option>
                      <option value="5.5">IELTS 5.5</option>
                      <option value="6.0">IELTS 6.0</option>
                      <option value="6.5">IELTS 6.5</option>
                      <option value="7.0">IELTS 7.0</option>
                      <option value="7.5">IELTS 7.5</option>
                      <option value="8.0">IELTS 8.0</option>
                      <option value="8.5">IELTS 8.5+</option>
                    </select>
                  </div>
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">SAT (max 1600)</div>
                    {renderValidatedInput(
                      'exam:sat',
                      profile.satScore1600,
                      0,
                      1600,
                      'SAT',
                      '0 - 1600',
                      (val) => setProfile(prev => ({ ...prev, satScore1600: val })),
                      'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">Khu Vực Ưu Tiên</div>
                    <select
                      value={profile.priorityRegionCode}
                      onChange={(e) => setProfile({ ...profile, priorityRegionCode: e.target.value as any })}
                      className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="KV1">KV1 (+0.75đ)</option>
                      <option value="KV2-NT">KV2-NT (+0.50đ)</option>
                      <option value="KV2">KV2 (+0.25đ)</option>
                      <option value="KV3">KV3 (0.00đ)</option>
                    </select>
                  </div>
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">Đối Tượng Ưu Tiên</div>
                    <select
                      value={profile.priorityObjectCode}
                      onChange={(e) => setProfile({ ...profile, priorityObjectCode: e.target.value as any })}
                      className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="DT_0">Không (+0.0đ)</option>
                      <option value="DT_NHOM_1">UT1 — ĐT 01–03 (+2.0đ)</option>
                      <option value="DT_NHOM_2">UT2 — ĐT 04–06 (+1.0đ)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">Điểm Khuyến Khích Thô</div>
                    {renderValidatedInput(
                      'bonus:rawIncentiveBonus',
                      profile.rawIncentiveBonus,
                      0,
                      5,
                      'Điểm khuyến khích thô',
                      '0 - 5',
                      (val) => setProfile(prev => ({ ...prev, rawIncentiveBonus: val ?? 0 })),
                      'w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-blue-500'
                    )}
                    <div className="text-[11px] text-zinc-500 mt-1">Trần tối đa 3.0đ/30</div>
                  </div>
                  <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630]">
                    <div className="text-zinc-400 text-[11px] mb-1">Năm Tốt Nghiệp THPT</div>
                    <select
                      value={profile.graduationYear}
                      onChange={(e) => setProfile({ ...profile, graduationYear: parseInt(e.target.value, 10) })}
                      className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value={2027}>2027 (Năm tuyển sinh · Hưởng KV)</option>
                      <option value={2026}>2026 (Hưởng ưu tiên KV)</option>
                      <option value={2025}>2025 (Mất ưu tiên KV năm 2027)</option>
                      <option value={2024}>2024 (Mất ưu tiên KV)</option>
                    </select>
                    <div className="text-[11px] text-amber-500/80 mt-1">&gt; 1 năm mất KV theo TT06</div>
                  </div>
                </div>

                {/* CAND Gender / Region / Preliminary Screening */}
                <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630] space-y-2">
                  <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-300 font-semibold cursor-pointer">
                    <span>Đăng ký xét tuyển khối Công an (CAND)</span>
                    <input
                      type="checkbox"
                      checked={isCandTargetActive}
                      onChange={(e) => setManualCandEnabled(e.target.checked)}
                      className="w-3.5 h-3.5 accent-blue-500"
                    />
                  </label>
                  {isCandTargetActive ? (
                    <div className="space-y-2 pt-1.5 border-t border-[#262630]">
                      <div className="text-blue-300 text-[11px] font-bold">Thông tin Sơ tuyển &amp; Phân vùng CAND</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-end">
                        <select
                          value={profile.gender || 'NAM'}
                          onChange={(e) => setProfile({ ...profile, gender: e.target.value as 'NAM' | 'NU' })}
                          className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="NAM">Giới tính: Nam</option>
                          <option value="NU">Giới tính: Nữ</option>
                        </select>
                        <select
                          value={profile.candRegion || 'BAC'}
                          onChange={(e) => setProfile({ ...profile, candRegion: e.target.value as 'BAC' | 'NAM' })}
                          className="w-full bg-[#1c1c24] border border-[#333344] rounded px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
                        >
                          <option value="BAC">Phía Bắc (Huế trở ra)</option>
                          <option value="NAM">Phía Nam (Đà Nẵng trở vào)</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 text-[11px] text-zinc-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={profile.passedCandPreliminary !== false}
                          onChange={(e) => setProfile({ ...profile, passedCandPreliminary: e.target.checked })}
                          className="w-3.5 h-3.5 accent-emerald-500"
                        />
                        <span>Đạt Sơ tuyển Bộ Công an &amp; đặt NV1 CAND</span>
                      </label>
                    </div>
                  ) : (
                    <p className="text-[11px] text-zinc-500">
                      Bật tùy chọn này hoặc chọn trường khối CAND để nhập phân vùng &amp; Bài thi Bộ Công an.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {hasValidationErrors && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 space-y-1">
              <div className="font-bold">⚠️ Phát hiện giá trị điểm không hợp lệ — hệ thống đã chặn tính điểm cho đến khi sửa:</div>
              <ul className="list-disc pl-5 space-y-0.5">
                {Object.entries(inputErrors).slice(0, 5).map(([k, msg]) => (
                  <li key={k}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#262630]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={hasValidationErrors}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
              >
                <Save className="w-4 h-4" />
                Lưu Hồ Sơ
              </button>
              <button
                type="button"
                onClick={handleResetProfile}
                className="px-3.5 py-2 bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-rose-500/40 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Xóa điểm
              </button>
              {saveStatus && (
                <span className="text-xs text-emerald-400 font-mono flex items-center gap-1 animate-pulse">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {saveStatus}
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={hasValidationErrors}
              onClick={() => {
                if (hasValidationErrors) return;
                sfx.play('success');
                setActiveModule('calculator');
              }}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-600/20"
            >
              Chuyển Sang Máy Tính Điểm
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* =======================================================================
          MODULE 2: INTERACTIVE CALCULATOR (SHEET 13 REPLICATION)
          ======================================================================= */}
      {activeModule === 'calculator' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* University & Program Picker Toolbar */}
          <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-400" />
                  Chọn Trường &amp; Ngành Xét Tuyển Năm {profile.admissionYear || 2027}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tự động ánh xạ 1 trong 36 họ công thức chuẩn và bảng quy đổi riêng của từng trường
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Tìm mã hoặc tên trường (BKA, KHA, QSB...)"
                  value={uniSearchQuery}
                  onChange={(e) => setUniSearchQuery(e.target.value)}
                  className="w-full bg-[#121217] border border-[#262630] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Quick School Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <span className="text-xs font-mono text-zinc-400 whitespace-nowrap">Trường tiêu biểu:</span>
              {[
                { code: 'BKA', name: 'ĐH Bách Khoa Hà Nội' },
                { code: 'KHA', name: 'ĐH Kinh Tế Quốc Dân' },
                { code: 'NTH', name: 'ĐH Ngoại Thương' },
                { code: 'QSB', name: 'ĐH Bách Khoa ĐHQG-HCM' },
                { code: 'QSC', name: 'ĐH CNTT ĐHQG-HCM' },
                { code: 'KSA', name: 'ĐH Kinh Tế TP.HCM' },
                { code: 'VGU', name: 'ĐH Việt Đức' },
                { code: 'GTS', name: 'ĐH Giao Thông Vận Tải' },
                { code: 'SPS', name: 'ĐH Sư Phạm Hà Nội' },
                { code: 'YDS', name: 'ĐH Y Dược TP.HCM' },
                { code: 'CSH', name: 'Học Viện Cảnh Sát Nhân Dân' },
              ].map(s => (
                <button
                  key={s.code}
                  onClick={() => {
                    sfx.play('click');
                    setSelectedUniCode(s.code);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all cursor-pointer border ${
                    selectedUniCode === s.code 
                      ? 'bg-blue-600 text-white border-blue-500 font-bold' 
                      : 'bg-[#121217] text-zinc-400 border-[#262630] hover:text-white'
                  }`}
                >
                  {s.code} • {s.name.split(' ').slice(0, 3).join(' ')}
                </button>
              ))}
            </div>

            {/* University & Major Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 items-end">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  1. Cơ sở giáo dục đại học (02_Institution_Registry):
                </label>
                <select
                  value={selectedUniCode}
                  onChange={(e) => {
                    sfx.play('click');
                    setSelectedUniCode(e.target.value);
                  }}
                  className="w-full min-h-[42px] bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {filteredInstitutions.map(u => (
                    <option key={u.institution_code} value={u.institution_code}>
                      [{u.institution_code}] {u.official_name} — {u.verified_province_city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5">
                  2. Ngành & Phương thức xét tuyển (05_Major_Method_Scoring):
                </label>
                <select
                  value={selectedRecordId}
                  onChange={(e) => {
                    sfx.play('click');
                    setSelectedRecordId(e.target.value);
                  }}
                  className="w-full min-h-[42px] bg-[#121217] border border-[#262630] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                >
                  {availableMajorRecords.length === 0 ? (
                    <option value="">Chưa có dữ liệu ngành / điểm chuẩn xác thực cho cơ sở này</option>
                  ) : (
                    availableMajorRecords.map(r => (
                      <option key={r.record_id} value={r.record_id}>
                        {r.audited_major_name} ({r.method_id}) — Điểm chuẩn: {typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 0 ? `${r.audited_official_cutoff} / Thang ${r.scale_max}` : 'Chưa có điểm chuẩn xác thực'}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
          </div>

          {hasValidationErrors && (
            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between gap-3">
              <span>⚠️ Có lỗi nhập điểm vượt biên trong Hồ Sơ Năng Lực — vui lòng quay lại sửa trước khi tính điểm.</span>
              <button
                type="button"
                onClick={() => setActiveModule('profile')}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer shrink-0"
              >
                Mở Hồ Sơ Năng Lực
              </button>
            </div>
          )}

          {!activeRecord || !activeFormula ? (
            <div className="bg-[#16161D] border border-amber-500/30 rounded-2xl p-6 text-center space-y-2">
              <div className="text-sm font-bold text-amber-300">Chưa có điểm chuẩn xác thực cho cơ sở này</div>
              <p className="text-xs text-zinc-400">
                Cơ sở {currentInstitution.official_name} ({currentInstitution.institution_code}) hiện chưa có bản ghi ngành/phương thức riêng trong dữ liệu kiểm toán (không dùng điểm chuẩn giả định).
              </p>
            </div>
          ) : (
          <>
          {/* ACTIVE RECORD & FORMULA METADATA BANNER */}
          <div className="bg-[#16161D] border border-blue-500/30 rounded-2xl p-6 relative overflow-hidden">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/40">
                    {activeFormula.formula_id}
                  </span>
                  <span className="text-xs text-zinc-400 font-mono">
                    Họ: {activeFormula.formula_family}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Thang điểm gốc: {activeRecord.audited_official_scale} (Max: {activeRecord.scale_max})
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white">
                  {activeRecord.audited_major_name} — {currentInstitution.official_name}
                </h4>
                <div className="text-xs text-blue-300 font-mono bg-blue-950/40 border border-blue-800/40 px-3 py-1.5 rounded-lg inline-block">
                  Công thức toán: <strong className="text-white">{formatFormulaDisplay(activeFormula.formula_math)}</strong>
                </div>
                {Array.isArray(activeRecord.subject_combinations) && activeRecord.subject_combinations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2">
                    <span className="text-[11px] font-mono text-zinc-400 mr-1">Chọn tổ hợp môn xét tuyển:</span>
                    {activeRecord.subject_combinations.map((combo) => {
                      const isPicked = selectedComboCode === combo;
                      return (
                        <button
                          key={combo}
                          type="button"
                          onClick={() => {
                            sfx.play('click');
                            setSelectedComboCode(combo);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                            isPicked
                              ? 'bg-blue-600 text-white border-blue-400 shadow-sm'
                              : 'bg-[#121217] text-zinc-300 border-[#262630] hover:border-blue-500/50 hover:text-white'
                          }`}
                        >
                          {combo}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={addCurrentToAspirations}
                  disabled={aspirations.length >= MAX_ASPIRATIONS_TT06 && !aspirations.includes(activeRecord.record_id)}
                  className="min-h-[42px] px-4 py-2 bg-[#2563EB] hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap flex items-center gap-2 cursor-pointer shadow-md shadow-blue-600/30"
                >
                  <Plus className="w-4 h-4" />
                  Thêm Vào Nguyện Vọng ({aspirations.length}/{MAX_ASPIRATIONS_TT06})
                </button>
                <a
                  href={currentInstitution.official_scheme_or_cutoff_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-[#121217] border border-[#262630] hover:border-zinc-500 text-zinc-300 rounded-xl text-xs flex items-center gap-1.5"
                  title="Xem Đề án tuyển sinh gốc"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* REAL-TIME CALCULATION AUDIT BREAKDOWN */}
          {calculationResult && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Step-by-Step Mathematical Computation */}
            <div className="lg:col-span-2 bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[#262630] pb-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-blue-400" />
                  Bảng Giải Trình Từng Bước Tính Điểm (Admissions Scoring Engine)
                </h4>
                <span className="text-xs font-mono text-zinc-400">
                  Năm tuyển sinh: {profile.admissionYear || 2027}
                </span>
              </div>

              {!calculationResult.isCalculated && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold">Chưa nhập điểm cho phương thức này ({activeRecord.method_id})</div>
                    <div className="text-amber-300/80 mt-0.5">Còn thiếu: {calculationResult.missingInputs.join(', ') || 'điểm đầu vào tương ứng'}.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('profile')}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-bold cursor-pointer shrink-0"
                  >
                    Nhập điểm ngay
                  </button>
                </div>
              )}

              {/* 4 Key Calculation Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#121217] p-3.5 rounded-xl border border-[#262630]">
                  <div className="text-[11px] text-zinc-400">1. Điểm thô (Raw)</div>
                  <div className="text-xl font-mono font-bold text-white mt-1">
                    {calculationResult.isCalculated ? calculationResult.rawScore.toFixed(2) : '--'}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">Chưa ưu tiên/thưởng</div>
                </div>

                <div className="bg-[#121217] p-3.5 rounded-xl border border-[#262630]">
                  <div className="text-[11px] text-zinc-400">2. Điểm cộng hiệu lực</div>
                  <div className="text-xl font-mono font-bold text-emerald-400 mt-1">
                    {calculationResult.isCalculated ? `+${calculationResult.bonusEffective.toFixed(2)}` : '--'}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">
                    {calculationResult.isCcnnBonusLocked 
                      ? 'Khóa (Đã quy đổi CCNN)' 
                      : `Trần: max ${(calculationResult.scaleMax * 0.1).toFixed(1)}đ`}
                  </div>
                </div>

                <div className="bg-[#121217] p-3.5 rounded-xl border border-[#262630]">
                  <div className="text-[11px] text-zinc-400">3. Điểm ưu tiên hiệu lực</div>
                  <div className="text-xl font-mono font-bold text-amber-400 mt-1">
                    {calculationResult.isCalculated ? `+${calculationResult.effectivePriority.toFixed(3)}` : '--'}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-1">
                    {calculationResult.isPriorityReduced 
                      ? 'Đã giảm tuyến tính từ 75%' 
                      : `Gốc: ${calculationResult.basePriority.toFixed(2)}đ`}
                  </div>
                </div>

                <div className="bg-[#121217] p-3.5 rounded-xl border border-blue-500/40 bg-blue-950/20">
                  <div className="text-[11px] text-blue-300 font-bold">4. ĐIỂM XÉT TUYỂN</div>
                  <div className="text-2xl font-mono font-black text-white mt-1">
                    <AnimatedScoreOdometer
                      value={calculationResult.officialAdmissionsScore}
                      isCalculated={calculationResult.isCalculated}
                    />
                  </div>
                  <div className="text-[11px] text-blue-400/80 mt-1 font-mono">
                    / Thang {calculationResult.scaleMax}
                  </div>
                </div>
              </div>

              {/* Live SVG 22.5 -> 30 (75% -> 100%) Priority Decay Curve */}
              <PriorityDecayCurveSvg
                rawScore={calculationResult.rawScore}
                basePriority={calculationResult.basePriority}
                effectivePriority={calculationResult.effectivePriority}
                scaleMax={calculationResult.scaleMax}
                isCalculated={calculationResult.isCalculated}
              />

              {/* Mathematical Formula Walkthrough */}
              <div className="bg-[#121217] p-4 rounded-xl border border-[#262630] space-y-3">
                <div className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Chi tiết cơ chế tính toán & Quy chuẩn pháp lý:
                </div>

                <div className="space-y-2 text-xs text-zinc-400 font-mono">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Hàm công thức áp dụng: <strong className="text-zinc-200">{activeFormula.formula_name}</strong></span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Quy tắc trần điểm cộng (riêng biệt): <span className="text-zinc-300">Điểm thưởng hiệu lực = min({(calculationResult.scaleMax * 0.1).toFixed(1)}, điểm thưởng thô) = {calculationResult.isCalculated ? `+${calculationResult.bonusEffective.toFixed(2)}` : '--'} điểm</span></span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Hàm giảm ưu tiên Thông tư 06 (tính theo điểm gốc S): {calculationResult.isCalculated ? (calculationResult.isPriorityReduced ? (
                      <span className="text-amber-400">
                        Điểm gốc S = {calculationResult.rawScore.toFixed(2)} (≥ {(calculationResult.scaleMax * 0.75).toFixed(1)}đ) → Giảm ưu tiên: [({calculationResult.scaleMax} − S) / {(calculationResult.scaleMax * 0.25).toFixed(1)}] × {(calculationResult.basePriority * (calculationResult.scaleMax / 30)).toFixed(2)} = +{calculationResult.effectivePriority.toFixed(3)} điểm
                      </span>
                    ) : (
                      <span className="text-emerald-400">
                        Điểm gốc S = {calculationResult.rawScore.toFixed(2)} (&lt; {(calculationResult.scaleMax * 0.75).toFixed(1)}đ) → Hưởng trọn 100% ưu tiên gốc = +{calculationResult.effectivePriority.toFixed(2)} điểm
                      </span>
                    )) : <span className="text-zinc-500">Chưa đủ dữ liệu điểm đầu vào</span>}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>Chỉ số phân tích chuẩn hóa 100 (Analytical Normalized 100): <strong className="text-blue-400">{calculationResult.isCalculated ? `${calculationResult.analyticalNormalized100.toFixed(2)} / 100` : '--'}</strong> (dùng đối chiếu tương quan giữa các phương thức xét tuyển khác nhau).</span>
                  </div>
                </div>

                {calculationResult.notes.length > 0 && (
                  <div className="pt-2 border-t border-[#262630]/60 space-y-1">
                    {calculationResult.notes.map((note, i) => (
                      <div key={i} className="text-[11px] text-zinc-400 italic">
                        ℹ️ {note}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Prerequisites & Floor Check Card */}
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Kiểm Tra Điều Kiện Tiên Quyết & Điểm Sàn
                </h4>
                <span className="text-[11px] text-zinc-400">12_Eligibility_TieBreakers & Thông tư 06</span>
              </div>

              <div className="space-y-3 text-xs">
                {/* Paralysis check — never show green ĐẠT before required scores are entered */}
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  !calculationResult.isCalculated
                    ? 'bg-[#121217] border-[#262630] text-zinc-300'
                    : calculationResult.eligibilityStatus.passedParalysisCheck
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}>
                  {!calculationResult.isCalculated ? (
                    <Clock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  ) : calculationResult.eligibilityStatus.passedParalysisCheck ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">Kiểm tra điểm liệt (&gt; 1.00đ)</div>
                    <div className="text-[11px] opacity-80">
                      {!calculationResult.isCalculated
                        ? 'Chờ nhập đủ điểm các môn tổ hợp để kiểm tra điểm liệt.'
                        : calculationResult.eligibilityStatus.passedParalysisCheck 
                          ? 'ĐẠT: Không có môn nào trong tổ hợp xét tuyển <= 1.00 điểm.'
                          : 'VI PHẠM: Thí sinh có môn thi <= 1.00 điểm bị loại trực tiếp.'}
                    </div>
                  </div>
                </div>

                {/* General MOET Floor check */}
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  !calculationResult.isCalculated
                    ? 'bg-[#121217] border-[#262630] text-zinc-300'
                    : calculationResult.eligibilityStatus.passedGeneralFloorCheck
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}>
                  {!calculationResult.isCalculated ? (
                    <Clock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  ) : calculationResult.eligibilityStatus.passedGeneralFloorCheck ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">Ngưỡng nguồn tuyển chung (&gt;= 15.00/30)</div>
                    <div className="text-[11px] opacity-80">
                      {!calculationResult.isCalculated
                        ? 'Chờ nhập đủ điểm để đối chiếu ngưỡng nguồn tuyển chung.'
                        : calculationResult.eligibilityStatus.passedGeneralFloorCheck 
                          ? 'ĐẠT: Thỏa mãn ngưỡng nguồn tuyển chung Bộ GD&ĐT (TT 06/2026).'
                          : 'VI PHẠM: Tổng 3 môn dưới 15.00 điểm, không đủ điều kiện xét tuyển đại học.'}
                    </div>
                  </div>
                </div>

                {/* MOET Health / Education floor */}
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  !calculationResult.isCalculated
                    ? 'bg-[#121217] border-[#262630] text-zinc-300'
                    : calculationResult.eligibilityStatus.passedMoetSpecialFloor
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                }`}>
                  {!calculationResult.isCalculated ? (
                    <Clock className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                  ) : calculationResult.eligibilityStatus.passedMoetSpecialFloor ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">Sàn Y Dược & Sư Phạm Bộ GD&ĐT (2026)</div>
                    <div className="text-[11px] opacity-80">
                      {!calculationResult.isCalculated
                        ? (calculationResult.eligibilityStatus.moetSpecialFloorValue
                            ? `Sàn 2026 yêu cầu điểm thô KV3 >= ${calculationResult.eligibilityStatus.moetSpecialFloorValue} — chờ nhập điểm.`
                            : 'Chờ nhập điểm để đối chiếu ngưỡng đầu vào.')
                        : calculationResult.eligibilityStatus.moetSpecialFloorValue 
                          ? `Yêu cầu sàn (điểm thô KV3): >= ${calculationResult.eligibilityStatus.moetSpecialFloorValue} điểm. Thí sinh: ${calculationResult.eligibilityStatus.passedMoetSpecialFloor ? 'ĐẠT' : 'CHƯA ĐẠT'}`
                          : 'Ngành này áp dụng ngưỡng đảm bảo chất lượng thông thường của Nhà trường.'}
                    </div>
                  </div>
                </div>

                {/* Score vs Cutoff Safety Card + Animated Cutoff Benchmark Gauge */}
                <div className="bg-[#121217] p-4 rounded-xl border border-[#262630] space-y-2.5">
                  <div className="text-zinc-400 text-xs flex justify-between">
                    <span>Điểm chuẩn đề án 2026:</span>
                    <strong className="text-white font-mono">
                      {typeof activeRecord.audited_official_cutoff === 'number' && activeRecord.audited_official_cutoff > 0
                        ? `${activeRecord.audited_official_cutoff} / ${activeRecord.scale_max}`
                        : 'Chưa có điểm chuẩn xác thực'}
                    </strong>
                  </div>
                  <div className="text-zinc-400 text-xs flex justify-between">
                    <span>Điểm xét tuyển của bạn:</span>
                    <strong className="text-blue-400 font-mono">
                      {calculationResult.isCalculated ? `${calculationResult.officialAdmissionsScore.toFixed(2)} / ${calculationResult.scaleMax}` : '--'}
                    </strong>
                  </div>
                  {typeof activeRecord.audited_official_cutoff === 'number' && activeRecord.audited_official_cutoff > 0 && (
                    <div className="space-y-1 pt-1">
                      <div className="relative h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{
                            width: calculationResult.isCalculated
                              ? `${Math.min(100, Math.max(0, (calculationResult.officialAdmissionsScore / calculationResult.scaleMax) * 100))}%`
                              : '0%'
                          }}
                          transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                          className={`h-full rounded-full ${
                            !calculationResult.isCalculated
                              ? 'bg-zinc-600'
                              : calculationResult.officialAdmissionsScore >= activeRecord.audited_official_cutoff + calculationResult.scaleMax * (1 / 30)
                                ? 'bg-emerald-500'
                                : calculationResult.officialAdmissionsScore >= activeRecord.audited_official_cutoff - calculationResult.scaleMax * (0.5 / 30)
                                  ? 'bg-amber-400'
                                  : 'bg-rose-500'
                          }`}
                        />
                        <div
                          title={`Mốc điểm chuẩn ${activeRecord.audited_official_cutoff}`}
                          style={{
                            left: `${Math.min(99, Math.max(1, (activeRecord.audited_official_cutoff / calculationResult.scaleMax) * 100))}%`
                          }}
                          className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)]"
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                        <span>0</span>
                        <span>Vạch trắng = Điểm chuẩn ({activeRecord.audited_official_cutoff})</span>
                        <span>{calculationResult.scaleMax}</span>
                      </div>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#262630] flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-300">Chênh lệch:</span>
                    {(() => {
                      if (typeof activeRecord.audited_official_cutoff !== 'number' || activeRecord.audited_official_cutoff <= 0) {
                        return (
                          <span className="px-2.5 py-1 text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-lg">
                            Chưa có điểm chuẩn xác thực
                          </span>
                        );
                      }
                      if (!calculationResult.isCalculated) {
                        return (
                          <span className="px-2.5 py-1 text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-lg">
                            Chưa nhập đủ điểm
                          </span>
                        );
                      }
                      const scoreDiff = calculationResult.officialAdmissionsScore - activeRecord.audited_official_cutoff;
                      const safeMargin = calculationResult.scaleMax * (1.0 / 30);
                      const riskyMargin = -calculationResult.scaleMax * (0.5 / 30);
                      if (scoreDiff >= safeMargin) {
                        return (
                          <span className="px-2.5 py-1 text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-lg">
                            +{scoreDiff.toFixed(2)}đ • VÙNG AN TOÀN
                          </span>
                        );
                      } else if (scoreDiff >= riskyMargin) {
                        return (
                          <span className="px-2.5 py-1 text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg">
                            {scoreDiff >= 0 ? `+${scoreDiff.toFixed(2)}` : scoreDiff.toFixed(2)}đ • VÙNG CẠNH TRANH
                          </span>
                        );
                      } else {
                        return (
                          <span className="px-2.5 py-1 text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-lg">
                            {scoreDiff.toFixed(2)}đ • VÙNG THÁCH THỨC
                          </span>
                        );
                      }
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}
          </>
          )}
        </motion.div>
      )}

      {/* =======================================================================
          MODULE 3: SMART PREFERENCE OPTIMIZER & WARNING SYSTEM
          ======================================================================= */}
      {activeModule === 'optimizer' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-blue-400" />
                  Chiến Lược Tối Ưu Hóa Nguyện Vọng (NV1 - NV15)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tự động phân 3 tầng an toàn và kiểm tra pháp lý Thông tư 06/2026/TT-BGDĐT
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-400">
                  Tổng số nguyện vọng: <strong className="text-white">{aspirationEvaluations.length}/{MAX_ASPIRATIONS_TT06}</strong>
                </span>
                <button
                  onClick={addCurrentToAspirations}
                  disabled={aspirations.length >= MAX_ASPIRATIONS_TT06}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm ngành đang chọn
                </button>
              </div>
            </div>
            {aspirationNotice && (
              <div role="status" className="mt-3 p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-xs text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{aspirationNotice}</span>
              </div>
            )}

            {/* 3 Safety Tiers Legend */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-[#262630]">
              <div className="bg-emerald-950/20 border border-emerald-500/30 p-2.5 rounded-xl flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-emerald-300 font-bold">Vùng An Toàn:</span>
                <span className="text-zinc-400 text-[11px]">&gt;= Điểm chuẩn + 1.0đ</span>
              </div>
              <div className="bg-amber-950/20 border border-amber-500/30 p-2.5 rounded-xl flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="text-amber-300 font-bold">Vùng Cạnh Tranh:</span>
                <span className="text-zinc-400 text-[11px]">-0.5đ đến +1.0đ</span>
              </div>
              <div className="bg-rose-950/20 border border-rose-500/30 p-2.5 rounded-xl flex items-center gap-2 text-xs">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="text-rose-300 font-bold">Vùng Rủi Ro:</span>
                <span className="text-zinc-400 text-[11px]">&lt; Điểm chuẩn - 0.5đ</span>
              </div>
            </div>
          </div>

          {/* Aspirations Ordered List */}
          <div className="space-y-3">
            {aspirationEvaluations.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                className={`bg-[#16161D] border rounded-2xl p-4 sm:p-5 transition-all ${
                  item.safetyTier === 'SAFE'
                    ? 'border-emerald-500/40 bg-emerald-950/10'
                    : item.safetyTier === 'COMPETITIVE'
                    ? 'border-blue-500/40 bg-blue-950/10'
                    : item.safetyTier === 'RISKY'
                    ? 'border-rose-500/40 bg-rose-950/10'
                    : 'border-[#262630]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Left: Order badge & info */}
                  <div className="flex items-start sm:items-center gap-3.5">
                    <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 shadow-md">
                      NV{item.order}
                    </span>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {item.record.audited_major_name}
                        </span>
                        <span className="text-xs font-mono text-zinc-400">
                          [{item.institution.institution_code}] {item.institution.official_name}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-300 border border-zinc-700">
                          {item.record.formula_id}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-400 font-mono">
                        <span>Điểm của bạn: <strong className="text-white">{item.calculatedScore !== null ? item.calculatedScore.toFixed(2) : '--'}</strong></span>
                        <span>•</span>
                        <span>Điểm chuẩn: <strong className="text-zinc-300">{item.cutoff !== null ? item.cutoff : 'Chưa có điểm chuẩn xác thực'}</strong></span>
                        <span>•</span>
                        <span>Chênh lệch: <strong className={item.scoreDiff === null ? 'text-zinc-400' : item.scoreDiff >= 0 ? 'text-emerald-400' : 'text-rose-400'}>{item.scoreDiff === null ? '--' : (item.scoreDiff > 0 ? `+${item.scoreDiff}đ` : `${item.scoreDiff}đ`)}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Tier Badge & Reorder actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {item.safetyTier === 'SAFE' && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        AN TOÀN
                      </span>
                    )}
                    {item.safetyTier === 'COMPETITIVE' && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                        VỪA SỨC
                      </span>
                    )}
                    {item.safetyTier === 'RISKY' && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        THÁCH THỨC
                      </span>
                    )}
                    {item.safetyTier === 'UNVERIFIED' && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {item.isCalculated ? 'Chưa có điểm chuẩn xác thực' : 'Chưa nhập đủ điểm'}
                      </span>
                    )}

                    <div className="flex items-center gap-1 border-l border-[#262630] pl-2">
                      <button
                        onClick={() => moveAspiration(index, 'UP')}
                        disabled={index === 0}
                        className="p-1.5 rounded-lg bg-[#121217] border border-[#262630] text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Đẩy lên NV ưu tiên cao hơn"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveAspiration(index, 'DOWN')}
                        disabled={index === aspirationEvaluations.length - 1}
                        className="p-1.5 rounded-lg bg-[#121217] border border-[#262630] text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer"
                        title="Hạ xuống NV ưu tiên thấp hơn"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeAspiration(index)}
                        className="p-1.5 rounded-lg bg-[#121217] border border-[#262630] text-rose-400 hover:bg-rose-950/40 cursor-pointer ml-1"
                        title="Xóa nguyện vọng"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Real-time Legal Warning Box */}
                {item.warnings.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#262630]/60 space-y-1">
                    {item.warnings.map((w, wIdx) => (
                      <div key={wIdx} className="text-xs text-amber-300 bg-amber-950/30 border border-amber-500/30 px-3 py-1.5 rounded-lg flex items-center gap-2">
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* =======================================================================
          MODULE 4: DATA PROVENANCE & AUDIT REGISTRY
          ======================================================================= */}
      {activeModule === 'provenance' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  Sổ Kiểm Toán Dữ Liệu Tuyển Sinh 2026 (Audit Registry)
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Tra cứu trực tiếp 9 bảng chuẩn: CSDL 300 trường, 36 họ công thức, 39 bảng quy đổi và văn bản pháp lý
                </p>
              </div>

              {/* Sub-tab Navigation */}
              <div className="flex items-center gap-1.5 bg-[#121217] p-1 rounded-xl border border-[#262630] overflow-x-auto">
                {[
                  { id: 'institutions', label: '300 Trường' },
                  { id: 'formulas', label: `${AUDITED_FORMULAS_LIBRARY.length} Công Thức` },
                  { id: 'conversions', label: '39 Quy Đổi' },
                  { id: 'sources', label: 'Văn Bản Pháp Lý' },
                  { id: 'eligibility', label: 'Điểm Sàn & Liệt' }
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      sfx.play('click');
                      setRegistryTab(t.id as any);
                    }}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      registryTab === t.id
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sub-tab 1: Institutions */}
          {registryTab === 'institutions' && (
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#262630] flex items-center justify-between gap-4">
                <span className="text-xs font-mono text-zinc-400">
                  Hiển thị <strong>{AUDITED_INSTITUTIONS_300.length}</strong> trường đại học & học viện đã kiểm toán
                </span>
                <input
                  type="text"
                  placeholder="Lọc theo tên, mã, tỉnh..."
                  value={registrySearch}
                  onChange={(e) => setRegistrySearch(e.target.value)}
                  className="bg-[#121217] border border-[#262630] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 w-64"
                />
              </div>

              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#121217] border-b border-[#262630] text-zinc-400 uppercase font-mono text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Mã Trường</th>
                      <th className="py-3 px-4">Tên Chính Thức</th>
                      <th className="py-3 px-4">Tỉnh / Thành</th>
                      <th className="py-3 px-4">Nhóm Ngành Trọng Điểm</th>
                      <th className="py-3 px-4">Trạng Thái Kiểm Toán</th>
                      <th className="py-3 px-4 text-right">Đề Án Gốc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262630]/60">
                    {AUDITED_INSTITUTIONS_300
                      .filter(i => {
                        if (!registrySearch.trim()) return true;
                        const q = registrySearch.toLowerCase();
                        return i.institution_code.toLowerCase().includes(q) ||
                               i.official_name.toLowerCase().includes(q) ||
                               i.verified_province_city.toLowerCase().includes(q);
                      })
                      .map(u => (
                        <tr key={u.institution_code} className="hover:bg-[#1c1c24] transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-blue-400">{u.institution_code}</td>
                          <td className="py-3 px-4 text-white font-medium">{u.official_name}</td>
                          <td className="py-3 px-4 text-zinc-400">{u.verified_province_city}</td>
                          <td className="py-3 px-4 text-zinc-400">{SECTOR_LABELS[u.primary_sector]?.label || u.primary_sector}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              u.verification_status === 'VERIFIED_OFFICIAL'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : u.verification_status === 'MERGED_HISTORICAL'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            }`}>
                              {u.verification_status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <a
                              href={u.official_scheme_or_cutoff_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 font-mono inline-flex items-center gap-1"
                            >
                              <span>Xem</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-tab 2: 36 Formulas */}
          {registryTab === 'formulas' && (
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#262630]">
                <span className="text-xs font-mono text-zinc-400">
                  Thư viện <strong>{AUDITED_FORMULAS_LIBRARY.length}</strong> họ công thức toán học F01 - F36 (06_Formula_Library)
                </span>
              </div>

              <div className="divide-y divide-[#262630]/60 max-h-[500px] overflow-y-auto">
                {AUDITED_FORMULAS_LIBRARY.map(f => (
                  <div key={f.formula_id} className="p-4 hover:bg-[#1c1c24] transition-colors space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          {f.formula_id}
                        </span>
                        <strong className="text-white text-sm">{f.formula_name}</strong>
                      </div>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        Thang điểm: {f.final_official_scale}
                      </span>
                    </div>

                    <div className="bg-[#121217] p-2.5 rounded-lg border border-[#262630] text-xs font-mono text-emerald-400">
                      f(x) = {formatFormulaDisplay(f.formula_math)}
                    </div>

                    <div className="text-xs text-zinc-400 flex items-start gap-2">
                      <span className="text-zinc-500">Ví dụ chuẩn hóa:</span>
                      <span className="text-zinc-300">{f.worked_example}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sub-tab 3: 39 Score Conversions */}
          {registryTab === 'conversions' && (
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-[#262630]">
                <span className="text-xs font-mono text-zinc-400">
                  Bảng quy đổi chứng chỉ quốc tế & ĐGNL theo từng trường (09_Score_Conversions)
                </span>
              </div>

              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#121217] border-b border-[#262630] text-zinc-400 uppercase font-mono text-[11px]">
                    <tr>
                      <th className="py-3 px-4">Mã Quy Đổi</th>
                      <th className="py-3 px-4">Mã Trường</th>
                      <th className="py-3 px-4">Chứng Chỉ / ĐGNL</th>
                      <th className="py-3 px-4">Ngưỡng Điểm Thô</th>
                      <th className="py-3 px-4">Thang Quy Đổi</th>
                      <th className="py-3 px-4 font-mono">Điểm Quy Đổi</th>
                      <th className="py-3 px-4">Ghi Chú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#262630]/60 font-mono">
                    {AUDITED_SCORE_CONVERSIONS.map(c => (
                      <tr key={c.conv_id} className="hover:bg-[#1c1c24] transition-colors">
                        <td className="py-3 px-4 text-blue-400 font-bold">{c.conv_id}</td>
                        <td className="py-3 px-4 text-white">{c.institution_code}</td>
                        <td className="py-3 px-4 text-emerald-400">{c.certificate_or_test}</td>
                        <td className="py-3 px-4 text-zinc-300">{c.raw_score_range}</td>
                        <td className="py-3 px-4 text-zinc-400">Thang {c.target_scale}</td>
                        <td className="py-3 px-4 text-amber-400 font-bold">{c.converted_score}</td>
                        <td className="py-3 px-4 text-zinc-400 text-[11px] font-sans">{c.applicable_scope}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Sub-tab 4: Sources */}
          {registryTab === 'sources' && (
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-400" />
                  Sổ Bộ Nguồn Văn Bản Pháp Lý Tuyển Sinh 2026 (14_Source_Register)
                </h4>
              </div>

              <div className="space-y-3">
                {AUDITED_SOURCE_REGISTRY.map(s => (
                  <div key={s.source_id} className="bg-[#121217] p-4 rounded-xl border border-[#262630] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-400">
                          {s.tier}
                        </span>
                        <strong className="text-white text-sm">{s.document_title}</strong>
                      </div>
                      <span className="text-xs text-zinc-400 font-mono">Ban hành: {s.publication_date}</span>
                    </div>

                    <div className="text-xs text-zinc-300">
                      Cơ quan ban hành: <strong>{s.issuing_organization}</strong>
                    </div>

                    <div className="text-xs text-zinc-400 italic">
                      Minh chứng dữ liệu: &quot;{s.exact_evidence_supported}&quot;
                    </div>

                    <div className="pt-2">
                      <a
                        href={s.direct_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                      >
                        <span>{s.direct_url}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Sub-tab 5: Eligibility & Tie-breakers */}
          {registryTab === 'eligibility' && (
            <div className="bg-[#16161D] border border-[#262630] rounded-2xl p-6 space-y-4">
              <div className="border-b border-[#262630] pb-3">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Quy Tắc Điểm Sàn, Điểm Liệt & Tiêu Chí Phụ (12_Eligibility_TieBreakers)
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {AUDITED_ELIGIBILITY_RULES.map(r => (
                  <div key={r.rule_id} className="bg-[#121217] p-4 rounded-xl border border-[#262630] space-y-2">
                    <div className="flex items-center justify-between">
                      <strong className="text-white text-sm">{r.rule_title}</strong>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                        {r.scope}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-400">
                      Phạm vi áp dụng: <span className="text-zinc-200">{r.target_programs}</span>
                    </div>
                    <div className="text-xs text-emerald-400 bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-500/20">
                      Điều kiện tiên quyết: {r.prerequisite_condition}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Tiêu chí phụ: {r.tie_breaker_rule}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};
