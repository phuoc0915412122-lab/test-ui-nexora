import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sfx } from '../services/soundEffects';
import {
  calculateEffectivePriority,
  calculateBasePriority30
} from '../services/admissionsCalculationEngine';
import {
  parseVietnameseScore,
  validateScoreInput,
  roundScore2,
  deepMergeScoreMap
} from '../utils/scoreUtils';
import { getTuitionContext, linkAndRankMajorsWithDossier, COMBINATION_SUBJECTS_MAP } from '../services/counselorBackend';
import { evaluateMoetEligibility } from '../utils/moetEligibility.js';
import {
  requestGeminiDossierDiagnosis,
  requestGeminiUniversityRecommendations,
  requestDeepSeekFullPanoramaReport,
  getStoredDeepSeekKey,
  type GeminiDiagnosisResponse,
  type GeneratedUniversityRecommendation
} from '../services/geminiService';
import {
  Loader2, Sparkles, Hexagon, WifiOff, RotateCcw, Briefcase, ChevronDown, ChevronUp,
  MapPin, Calculator, Building2, ExternalLink, AlertTriangle, BarChart3, SkipForward,
  Scale, ClipboardList, Target, Zap, CheckCircle2, Palette, Trash2
} from 'lucide-react';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { findCampusProfileById } from '../data/campusNetworkCatalog';
import {
  MBTI_PROFILES_CATALOG,
  MBTI_DICHOTOMY_AXES,
  MBTI_ASSESSMENT_QUESTIONS_12,
  evaluateMbtiAssessment,
  SEMESTER_LABELS,
  CULTURAL_SUBJECTS_META,
  createEmptySemesterGradebook,
  analyzeSemesterGradebook,
  buildStructuredFuturePanorama,
  type SemesterGradebook,
  type SemesterKey,
  type FuturePanoramaReport
} from '../data/structuredAdmissionsCatalog';
import { FuturePanoramaReportView } from './FuturePanoramaReportView';
import {
  FIVE_STEP_CAREER_PROCESS,
  GRADE_LEVEL_GUIDANCE,
  WORK_VALUES_6,
  type StudentGradeLevel
} from '../data/scientificGuidanceEnhancements';

import seedData from '../data/seed_data.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { getRegionFromProvinceCity, normalizeProvinceKey } from '../services/unifiedSearchEngine';
import {
  CAREER_CATALOG,
  getMajorAdmissionRecords,
  getSectorTuitionBenchmark,
  getTargetJobsForMajor,
  normalizeRecordCutoffToScale30,
  estimateSchoolProgramTuitionMln,
  resolveCatalogMajorByKey,
  getSelectableMajorKey
} from '../services/careerCatalog';
import { MajorPixelReveal } from './MajorPixelReveal';
import { ExpandableText } from './ExpandableText';
import { SchoolDetailHero } from './SchoolDetailHero';
import { useTheme } from '../context/ThemeContext';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { getEnrichedPolicyByCode } from '../data/institutionPolicies300';
import { buildSchoolCampusLifeProfile } from '../data/schoolCampusLifeProfiles';
import { summarizeSchoolPrograms } from '../utils/schoolProgramStats';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { RiasecAssessment } from './RiasecAssessment';
import { HollandHexagonRadar, formatCanonicalHollandCode } from './HollandHexagonRadar';
import {
  RIASEC_CODES,
  RIASEC_PROFILE_NOTICE,
  hasRiasecProfileVariation,
  createRiasecProfileFromNormalizedScores,
  type RiasecProfile,
  type RiasecCode
} from '../services/assessment/recommendationEngine';

const STUDENT_DOSSIER_STORAGE_KEY = 'nexora_student_dossier_v2';

function loadSavedStudentDossier(): Record<string, any> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

// Metadata for 6 Holland RIASEC Dimensions
const RIASEC_DIMENSIONS_META: Array<{
  key: RiasecCode;
  label: string;
  name: string;
  desc: string;
  color: string;
  borderColor: string;
}> = [
  {
    key: 'R',
    label: 'R - Thực tế (Realistic)',
    name: 'Thực tế',
    desc: 'Kỹ thuật, cơ khí, vận hành máy móc, ngoài trời',
    color: 'text-orange-400',
    borderColor: 'border-orange-500/40'
  },
  {
    key: 'I',
    label: 'I - Nghiên cứu (Investigative)',
    name: 'Nghiên cứu',
    desc: 'Khoa học, tư duy logic, phân tích dữ liệu',
    color: 'text-blue-400',
    borderColor: 'border-blue-500/40'
  },
  {
    key: 'A',
    label: 'A - Nghệ thuật (Artistic)',
    name: 'Nghệ thuật',
    desc: 'Sáng tác, thiết kế, thẩm mỹ, tự do đổi mới',
    color: 'text-pink-400',
    borderColor: 'border-pink-500/40'
  },
  {
    key: 'S',
    label: 'S - Xã hội (Social)',
    name: 'Xã hội',
    desc: 'Giảng dạy, tư vấn, giúp đỡ, cộng đồng',
    color: 'text-emerald-400',
    borderColor: 'border-emerald-500/40'
  },
  {
    key: 'E',
    label: 'E - Quản lý (Enterprising)',
    name: 'Quản lý',
    desc: 'Kinh doanh, lãnh đạo, thuyết phục, khởi nghiệp',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/40'
  },
  {
    key: 'C',
    label: 'C - Nghiệp vụ (Conventional)',
    name: 'Nghiệp vụ',
    desc: 'Quy củ, kế toán, dữ liệu chi tiết, hồ sơ tổ chức',
    color: 'text-cyan-400',
    borderColor: 'border-cyan-500/40'
  }
];

export type ScientificTabKey = 'tab-major' | 'tab-combo' | 'tab-university' | 'tab-domino';

export interface AIGeneratedMajorRecommendation {
  id: string;
  name: string;
  codeTT09: string;
  reason: string;
  advantages: string[];
  considerations: string[];
  suitableCombos?: string[];
  matchScore?: number;
  matchTier?: 'Khuyến nghị hàng đầu' | 'Tiềm năng cao' | 'Phù hợp tốt';
  riasecMatch?: number;
  academicMatch?: number;
}

export interface Scientific4TabPortalProps {
  onSelectSchool?: (schoolCode: string) => void;
  onNavigateToCombos?: () => void;
  onNavigateToPathways?: () => void;
  onOpenAIChat?: (prompt?: string) => void;
}

// Aptitude subjects list metadata
const APTITUDE_SUBJECTS_METADATA = [
  { key: 'apt_hinhHoa', label: 'Hình họa (chì/than)', category: 'Mỹ thuật', combos: ['H00', 'H01'] },
  { key: 'apt_trangTri', label: 'Trang trí / Bố cục màu', category: 'Mỹ thuật', combos: ['H00', 'H02'] },
  { key: 'apt_veMyThuat', label: 'Vẽ mỹ thuật (tượng/KT)', category: 'Kiến trúc', combos: ['V00', 'V01'] },
  { key: 'apt_thamAm', label: 'Thẩm âm và Tiết tấu', category: 'Âm nhạc', combos: ['N00'] },
  { key: 'apt_thanhNhac', label: 'Thanh nhạc / Biểu diễn', category: 'Âm nhạc', combos: ['N00', 'N01'] },
  { key: 'apt_theThao', label: 'Năng khiếu Thể thao (chạy/bật xa)', category: 'Thể chất', combos: ['T00', 'T01'] },
  { key: 'apt_mamNon', label: 'Năng khiếu Mầm non (kể chuyện/hát)', category: 'Sư phạm', combos: ['M00', 'M01'] },
  { key: 'apt_baoChi', label: 'Năng khiếu Báo chí / Tự luận', category: 'Báo chí', combos: ['R00'] },
  { key: 'apt_dienXuat', label: 'Năng khiếu Sân khấu / Diễn xuất 1 (Hình thể & Biểu cảm)', category: 'Sân khấu & Múa', combos: ['S00', 'S01'] },
  { key: 'apt_dienXuat2', label: 'Năng khiếu Sân khấu / Điện ảnh 2 (Ứng xử & Tình huống)', category: 'Sân khấu & Múa', combos: ['S00'] }
];

interface LiveSchoolResearchResult {
  institutionCode: string;
  institutionName: string;
  provider: string;
  model: string;
  admissionsYear: string;
  admissionsSummary: string;
  admissionMethods: Array<{ name: string; detail: string; sourceUrl?: string }>;
  cutoffFacts: Array<{
    programName: string;
    admissionsYear: string;
    method: string;
    combination: string;
    score: string;
    scale: string;
    note: string;
    sourceUrl?: string;
  }>;
  tuitionFacts: Array<{
    programName: string;
    academicYear: string;
    amount: string;
    unit: string;
    note: string;
    sourceUrl?: string;
  }>;
  scholarships: Array<{ name: string; detail: string; academicYear: string; status: string; sourceUrl?: string }>;
  verificationNotes: string[];
  sources: Array<{ title: string; url: string }>;
  checkedAt: string;
}


export const Scientific4TabPortal: React.FC<Scientific4TabPortalProps> = ({
  onSelectSchool,
  onNavigateToCombos,
  onNavigateToPathways,
  onOpenAIChat
}) => {
  // Navigation: 4 procedural steps
  const [activeTab, setActiveTab] = useState<ScientificTabKey>('tab-major');
  const activeSelectionRef = useRef<HTMLElement | null>(null);
  const selectedSchoolDetailsRef = useRef<HTMLDivElement | null>(null);

  // =========================================================================
  // STEP 1 STATE: MAJOR DETERMINATION
  // =========================================================================
  const [hasMajorChoice, setHasMajorChoice] = useState<'YES' | 'NO' | null>('NO');
  const [selectedMajorCode, setSelectedMajorCode] = useState<string | null>(null);
  const [hasAnalyzedMajor, setHasAnalyzedMajor] = useState(false);
  const [isAnalyzingWithGemini, setIsAnalyzingWithGemini] = useState(false);
  const [geminiDiagnosis, setGeminiDiagnosis] = useState<GeminiDiagnosisResponse | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [schoolMatchFilter, setSchoolMatchFilter] = useState<'ALL' | 'MATCHED'>('ALL');
  const [showSuggestedSchools, setShowSuggestedSchools] = useState(false);
  const [showAllSchools, setShowAllSchools] = useState(false);
  const [isAnalyzingSchoolsWithAI, setIsAnalyzingSchoolsWithAI] = useState(false);
  const [aiGeneratedSchools, setAiGeneratedSchools] = useState<GeneratedUniversityRecommendation[]>([]);
  const [hasGeneratedSchools, setHasGeneratedSchools] = useState(false);
  const [aiSchoolSummary, setAiSchoolSummary] = useState<string | null>(null);

  const { isLightSurface: isLight } = useTheme();
  const [savedSchoolCodesLocal, setSavedSchoolCodesLocal] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('UNIROOT_SAVED_SCHOOLS');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const onSavedSync = () => {
      try {
        const raw = window.localStorage.getItem('UNIROOT_SAVED_SCHOOLS');
        if (raw) setSavedSchoolCodesLocal(JSON.parse(raw));
      } catch {}
    };
    window.addEventListener('nexora_sync_saved_schools', onSavedSync);
    window.addEventListener('storage', onSavedSync);
    return () => {
      window.removeEventListener('nexora_sync_saved_schools', onSavedSync);
      window.removeEventListener('storage', onSavedSync);
    };
  }, []);

  const syncSavedSchoolAction = (code: string, mode: 'toggle' | 'add') => {
    const canonical = AUDITED_INSTITUTIONS_300.find(
      (u) => u.code === code || u.institution_code === code
    )?.code || code;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('nexora_sync_saved_schools', { detail: { code: canonical, mode } })
      );
    }
    setSavedSchoolCodesLocal((prev) => {
      if (mode === 'add') return prev.includes(canonical) ? prev : [...prev, canonical];
      return prev.includes(canonical) ? prev.filter((c) => c !== canonical) : [...prev, canonical];
    });
  };

  const savedDossier = useMemo(() => loadSavedStudentDossier(), []);

  // Step 1: Clean initial state for real students (persisted automatically in localStorage)
  const [scores, setScores] = useState<Record<string, number | ''>>(() =>
    deepMergeScoreMap(
      {
        math: '',
        literature: '',
        english: '',
        russian: '',
        french: '',
        chinese: '',
        german: '',
        japanese: '',
        korean: '',
        physics: '',
        chemistry: '',
        biology: '',
        history: '',
        geography: '',
        informatics: '',
        economicLegal: '',
        technology: ''
      },
      savedDossier?.scores
    )
  );

  // Aptitude Scores (Optional for Arts / Sports)
  const [aptitudeScores, setAptitudeScores] = useState<Record<string, number | ''>>(() =>
    savedDossier?.aptitudeScores || {
      apt_hinhHoa: '',
      apt_trangTri: '',
      apt_veMyThuat: '',
      apt_thamAm: '',
      apt_thanhNhac: '',
      apt_theThao: '',
      apt_mamNon: '',
      apt_baoChi: '',
      apt_dienXuat: '',
      apt_dienXuat2: ''
    }
  );

  // RIASEC States (Start clean for student self-assessment or slider input)
  const [riasecScores, setRiasecScores] = useState<Record<RiasecCode, number | ''>>(() =>
    savedDossier?.riasecScores || { R: '', I: '', A: '', S: '', E: '', C: '' }
  );
  const [riasecProfile, setRiasecProfile] = useState<RiasecProfile | null>(() => {
    const s = savedDossier?.riasecScores;
    if (s && Object.values(s).some((v) => typeof v === 'number' && v > 0)) {
      return createRiasecProfileFromNormalizedScores({
        R: Number(s.R) || 0,
        I: Number(s.I) || 0,
        A: Number(s.A) || 0,
        S: Number(s.S) || 0,
        E: Number(s.E) || 0,
        C: Number(s.C) || 0
      });
    }
    return null;
  });
  const [riasecMode, setRiasecMode] = useState<'survey' | 'sliders'>('survey');
  const [riasecPartialProgress, setRiasecPartialProgress] = useState<{ answeredCount: number; totalCount: number; isComplete: boolean }>({
    answeredCount: 0,
    totalCount: 60,
    isComplete: false
  });
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );
  const [showHollandPurposeInfo, setShowHollandPurposeInfo] = useState(false);

  const [careerInterests, setCareerInterests] = useState<string>(() => savedDossier?.careerInterests || '');
  const [careerStrengths, setCareerStrengths] = useState<string>(() => savedDossier?.careerStrengths || '');
  const [careerWeaknesses, setCareerWeaknesses] = useState<string>(() => savedDossier?.careerWeaknesses || '');
  const [studentGradeLevel, setStudentGradeLevel] = useState<StudentGradeLevel>('GRADE_12');
  const [selectedWorkValues, setSelectedWorkValues] = useState<string[]>([]);
  const [showFiveStepGuide, setShowFiveStepGuide] = useState<boolean>(false);
  const [studentName, setStudentName] = useState<string>('');
  const [mbtiType, setMbtiType] = useState<string>('');
  const [mbtiAxesDraft, setMbtiAxesDraft] = useState<[string, string, string, string]>(['', '', '', '']);
  const [mbtiInputMode, setMbtiInputMode] = useState<'axes' | 'quiz' | 'select'>('quiz');
  const [mbtiQuizAnswers, setMbtiQuizAnswers] = useState<Record<number, 'A' | 'B'>>({});
  const [electiveSubjects, setElectiveSubjects] = useState<[string, string]>(() =>
    Array.isArray(savedDossier?.electiveSubjects) && savedDossier.electiveSubjects.length === 2
      ? [String(savedDossier.electiveSubjects[0]), String(savedDossier.electiveSubjects[1])]
      : ['physics', 'english']
  );
  const [scoreInputMode, setScoreInputMode] = useState<'6semesters' | 'single'>(() =>
    savedDossier?.scoreInputMode === '6semesters' ? '6semesters' : 'single'
  );
  const [semesterGradebook, setSemesterGradebook] = useState<SemesterGradebook>(() => {
    const empty = createEmptySemesterGradebook();
    return savedDossier?.semesterGradebook && typeof savedDossier.semesterGradebook === 'object'
      ? (deepMergeScoreMap(empty as Record<string, any>, savedDossier.semesterGradebook) as SemesterGradebook)
      : empty;
  });
  const [gradebookDrafts, setGradebookDrafts] = useState<Record<string, string>>({});
  const [singleScoreDrafts, setSingleScoreDrafts] = useState<Record<string, string>>({});
  const [aptitudeScoreDrafts, setAptitudeScoreDrafts] = useState<Record<string, string>>({});
  const [scoreValidationErrors, setScoreValidationErrors] = useState<Record<string, string>>({});
  const [selectedRegions, setSelectedRegions] = useState<Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>>([]);
  const [selectedLocationFilter, setSelectedLocationFilter] = useState<string>('ALL');
  const [panoramaReport, setPanoramaReport] = useState<FuturePanoramaReport | null>(null);
  const [isGeneratingPanorama, setIsGeneratingPanorama] = useState(false);
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [aiGeneratedMajors, setAiGeneratedMajors] = useState<AIGeneratedMajorRecommendation[]>([]);
  const [majorRevealWave, setMajorRevealWave] = useState<number>(0);
  const [diagnosisUsedRealAI, setDiagnosisUsedRealAI] = useState(false);
  const [schoolsUsedRealAI, setSchoolsUsedRealAI] = useState(false);
  type Step1NodeKey =
    | 'holland-pick'
    | 'holland-input'
    | 'mbti-pick'
    | 'mbti-input'
    | 'traits-input'
    | 'scores-pick'
    | 'scores-input'
    | 'diagnose-card';
  const [step1Node, _setStep1Node] = useState<Step1NodeKey>('holland-pick');
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [showAllSubjects, setShowAllSubjects] = useState<boolean>(false);
  const [showOtherLanguagesPortal, setShowOtherLanguagesPortal] = useState<boolean>(false);
  const [schoolRevealWave, setSchoolRevealWave] = useState<number>(0);
  const [expandedMajorKeys, setExpandedMajorKeys] = useState<Record<string, boolean>>({});
  const setStep1Node = (next: Step1NodeKey) => {
    const rank = (node: Step1NodeKey) =>
      node === 'holland-pick' || node === 'holland-input'
        ? 1
        : node === 'mbti-pick' || node === 'mbti-input' || node === 'traits-input'
        ? 2
        : node === 'scores-pick' || node === 'scores-input'
        ? 3
        : 4;
    setStepDirection(rank(next) >= rank(step1Node) ? 1 : -1);
    _setStep1Node(next);
  };
  const [step1Phase, setStep1Phase] = useState<'holland' | 'profile'>('holland');

  // =========================================================================
  // STEP 2 STATE: COMBINATION SELECTION (Locked to Step 1 Major)
  // =========================================================================
  const [selectedComboCode, setSelectedComboCode] = useState<string | null>(null);
  const [expectedScoreInput, setExpectedScoreInput] = useState<string>(() =>
    typeof savedDossier?.expectedScoreInput === 'string' ? savedDossier.expectedScoreInput : ''
  );

  // =========================================================================
  // STEP 3 STATE: UNIVERSITY STRATIFICATION (Requires Tuition Budget & Region)
  // =========================================================================
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string | null>(null);
  const [selectedCampusId, setSelectedCampusId] = useState<string | null>(null);
  const [visibleSchoolLimit, setVisibleSchoolLimit] = useState<number>(9);
  const [schoolTierFilter, setSchoolTierFilter] = useState<'ALL' | 'BUDGET_OK' | 'An toàn' | 'Vừa sức' | 'Mơ ước'>('ALL');
  const [schoolSortMode, setSchoolSortMode] = useState<'cutoff_desc' | 'fit' | 'tuition_asc'>('cutoff_desc');
  const [liveSchoolResearch, setLiveSchoolResearch] = useState<LiveSchoolResearchResult | null>(null);
  const [liveSchoolResearchLoading, setLiveSchoolResearchLoading] = useState(false);
  const [liveSchoolResearchError, setLiveSchoolResearchError] = useState('');
  const [liveSchoolResearchRefresh, setLiveSchoolResearchRefresh] = useState(0);
  const liveSchoolResearchCache = useRef(new Map<string, LiveSchoolResearchResult>());
  const forceNextSchoolResearchRef = useRef(false);
  const [maxTuition, setMaxTuition] = useState<number | null>(null);
  const [targetRegionFilter, setTargetRegionFilter] = useState<'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>('ALL');
  const [priorityRegion, setPriorityRegion] = useState<'KV1' | 'KV2-NT' | 'KV2' | 'KV3'>('KV3');
  const [priorityObject, setPriorityObject] = useState<'DT_0' | 'DT_NHOM_1' | 'DT_NHOM_2'>('DT_0');

  // =========================================================================
  // STEP 4 STATE: JOB TARGET & DOMINO EFFECT
  // =========================================================================
  const [targetJob, setTargetJob] = useState<string>('');

  const triggerBackWithShutter = (label: string, action: () => void) => {
    sfx.playUiClick();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nexora_shutter_back', { detail: { label, action } }));
      return;
    }
    action();
  };

  const handleSelectMajor = (code: string, nextTab: ScientificTabKey = 'tab-combo') => {
    setSelectedMajorCode(code);
    setSelectedComboCode(null);
    setSelectedSchoolCode(null);
    setSelectedCampusId(null);
    setVisibleSchoolLimit(9);
    setSchoolTierFilter('ALL');
    setSchoolSortMode('cutoff_desc');
    setPanoramaReport(null);
    setAiGeneratedSchools([]);
    setHasGeneratedSchools(false);
    setShowSuggestedSchools(false);
    setMajorSearchQuery('');
    setTargetJob('');
    setExpectedScoreInput('');
    setActiveTab(nextTab);
  };

  useEffect(() => {
    setSelectedSchoolCode(null);
    setSelectedCampusId(null);
  }, [scores, aptitudeScores, expectedScoreInput]);

  const prevTabRef = useRef<ScientificTabKey>(activeTab);
  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      activeSelectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeTab]);

  const prevStep1NodeRef = useRef<Step1NodeKey>(step1Node);
  useEffect(() => {
    if (prevStep1NodeRef.current !== step1Node) {
      prevStep1NodeRef.current = step1Node;
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [step1Node]);

  // Listen to visual novel guide choice events
  useEffect(() => {
    const handleGuideChoice = (e: Event) => {
      const customEvent = e as CustomEvent<{ action: 'test' | 'explore' }>;
      if (customEvent.detail?.action === 'test') {
        setHasMajorChoice('NO');
        setStep1Phase('holland');
        setActiveTab('tab-major');
      } else if (customEvent.detail?.action === 'explore') {
        setHasMajorChoice('YES');
        setStep1Phase('profile');
        if (onNavigateToCombos) {
          onNavigateToCombos();
        } else {
          setActiveTab('tab-combo');
        }
      }
    };

    window.addEventListener('nexora_guide_select', handleGuideChoice);
    return () => {
      window.removeEventListener('nexora_guide_select', handleGuideChoice);
    };
  }, [onNavigateToCombos]);

  // Priority score calculation under TT 06/2026
  const basePriority = useMemo(() => {
    return calculateBasePriority30(priorityRegion, priorityObject, 2026, 2026);
  }, [priorityRegion, priorityObject]);

  // Keep the catalog for matching and later steps; do not render the full catalog here.
  const catalog = CAREER_CATALOG;

  // Current chosen major object (resolved deterministically by unique ID, official 7-digit code, or exact name)
  const currentMajor = useMemo(() => {
    if (!selectedMajorCode) return null;
    const fromCatalog = resolveCatalogMajorByKey(selectedMajorCode, catalog);
    if (fromCatalog) return fromCatalog;

    const cleanKey = selectedMajorCode.trim();
    const isOfficial7 = /^\d{7}$/.test(cleanKey);
    const fold = (v: string) =>
      String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
    const normKey = fold(cleanKey);

    const fromAI = aiGeneratedMajors.find((m) =>
      m.id === cleanKey ||
      fold(m.name) === normKey ||
      (isOfficial7 && m.codeTT09 === cleanKey)
    );
    if (fromAI) {
      const prospect = resolveAuditedCareerProspects(fromAI.name, 'NX_PORTAL');
      const hasRealCode = /^\d{7}$/.test(String(fromAI.codeTT09 || ''));
      return {
        id: getSelectableMajorKey(fromAI) || 'AI-MAJOR',
        codeTT09: hasRealCode ? fromAI.codeTT09 : 'Đang cập nhật',
        name: fromAI.name,
        sector: 'NGANH_KHAC',
        isOfficialCode: hasRealCode,
        admissionsCombos: fromAI.suitableCombos && fromAI.suitableCombos.length > 0 ? fromAI.suitableCombos : ['A00', 'A01', 'D01'],
        targetJobs: prospect.directlyRelatedJobs.length > 0
          ? prospect.directlyRelatedJobs
          : ['Chuyên viên theo chuyên ngành đào tạo'],
        institutionCodes: [],
        programCount: 1,
        admissionRecordCount: 1
      } as any;
    }
    return null;
  }, [catalog, selectedMajorCode, aiGeneratedMajors]);

  const selectedCampusProfile = useMemo(
    () => findCampusProfileById(selectedCampusId || undefined),
    [selectedCampusId]
  );

  // Current chosen university object (respecting distinct campus selection when available)
  const currentSchool = useMemo(() => {
    if (!selectedSchoolCode) return null;
    const fromAI = aiGeneratedSchools.find(s =>
      selectedCampusId ? s.campusId === selectedCampusId : s.code === selectedSchoolCode
    );
    const fromAudited = AUDITED_INSTITUTIONS_300.find(i => i.institution_code === selectedSchoolCode);
    const base = fromAudited
      ? { ...fromAudited }
      : (() => {
          const fromAnchor = (seedData.anchorInstitutions as any[])?.find(i => i.code === selectedSchoolCode);
          if (fromAnchor) return { ...fromAnchor, institution_code: fromAnchor.code, official_name: fromAnchor.name };
          if (fromAI) return { institution_code: fromAI.code, official_name: fromAI.name, name: fromAI.name, verified_province_city: fromAI.city } as any;
          return null;
        })();
    if (!base) return null;
    if (selectedCampusProfile) {
      return {
        ...base,
        official_name: selectedCampusProfile.displayName,
        verified_province_city: selectedCampusProfile.province,
        detailed_address_and_history: selectedCampusProfile.address,
        campusId: selectedCampusProfile.campusId,
        branchBadge: selectedCampusProfile.branchBadge,
        campusTuitionText: selectedCampusProfile.tuitionText,
        campusTuitionMidpointMln: selectedCampusProfile.tuitionMidpointMln,
        campusTuitionNote: selectedCampusProfile.tuitionNote
      } as any;
    }
    return fromAI
      ? {
          ...base,
          campusId: fromAI.campusId,
          branchBadge: fromAI.branchBadge,
          campusTuitionText: fromAI.tuitionText,
          campusTuitionMidpointMln: fromAI.estimatedTuitionMln
        }
      : base;
  }, [selectedSchoolCode, selectedCampusId, selectedCampusProfile, aiGeneratedSchools]);

  useEffect(() => {
    // Start the school-specific lookup as soon as a school is selected, so
    // the user can review tuition, cutoffs, admissions methods, and scholarships
    // before continuing to the final dossier.
    if (activeTab !== 'tab-university' && activeTab !== 'tab-domino') return;
    if (!currentSchool?.institution_code) {
      setLiveSchoolResearch(null);
      setLiveSchoolResearchError('');
      setLiveSchoolResearchLoading(false);
      return;
    }

    const institutionCode = currentSchool.institution_code;
    const majorName = currentMajor?.name || '';
    const comboCode = selectedComboCode || '';
    const cacheKey = `${institutionCode}:${selectedCampusId || 'MAIN'}:${majorName.toLocaleLowerCase('vi')}:${comboCode}`;
    const cached = liveSchoolResearchCache.current.get(cacheKey);
    if (cached && !forceNextSchoolResearchRef.current) {
      setLiveSchoolResearch(cached);
      setLiveSchoolResearchError('');
      setLiveSchoolResearchLoading(false);
      return;
    }

    const controller = new AbortController();
    let didTimeout = false;
    const timeoutId = typeof window !== 'undefined'
      ? window.setTimeout(() => {
          didTimeout = true;
          controller.abort();
        }, 12000)
      : null;
    const forceRefresh = forceNextSchoolResearchRef.current;
    forceNextSchoolResearchRef.current = false;
    setLiveSchoolResearch(null);
    setLiveSchoolResearchError('');
    setLiveSchoolResearchLoading(true);

    const clientDsKey = getStoredDeepSeekKey();
    const requestHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (clientDsKey) {
      requestHeaders['x-deepseek-api-key'] = clientDsKey;
    }

    fetch('/api/admissions/research-school-profile', {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({ institutionCode, campusId: selectedCampusId || undefined, majorName, comboCode, forceRefresh }),
      signal: controller.signal
    })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok || !payload?.success || !payload?.data) {
          throw new Error(payload?.error || 'Chưa lấy được thông tin từ nguồn chính thức.');
        }
        return payload.data as LiveSchoolResearchResult;
      })
      .then((result) => {
        liveSchoolResearchCache.current.set(cacheKey, result);
        setLiveSchoolResearch(result);
      })
      .catch((error: any) => {
        if (error?.name === 'AbortError') {
          if (didTimeout) {
            setLiveSchoolResearchError('Tra cứu trực tuyến quá thời gian chờ (12 giây). Hệ thống đang hiển thị dữ liệu đã kiểm toán từ CSDL 300 trường — bạn có thể bấm thử lại.');
          }
          return;
        }
        setLiveSchoolResearchError(error?.message || 'Tra cứu đang gián đoạn. Vui lòng thử lại sau.');
      })
      .finally(() => {
        if (timeoutId !== null && typeof window !== 'undefined') window.clearTimeout(timeoutId);
        if (!controller.signal.aborted || didTimeout) setLiveSchoolResearchLoading(false);
      });

    return () => {
      if (timeoutId !== null && typeof window !== 'undefined') window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    activeTab,
    currentSchool?.institution_code,
    selectedCampusId,
    currentMajor?.name,
    selectedComboCode,
    liveSchoolResearchRefresh
  ]);

  const careerProfileText = [careerInterests, careerStrengths].filter(Boolean).join(' ').trim();
  const profileKeywords = useMemo(() => {
    const stopWords = new Set(['thích', 'muốn', 'mình', 'ngành', 'nghề', 'làm', 'giỏi', 'học', 'em', 'tôi']);
    return [...new Set(careerProfileText.toLocaleLowerCase('vi')
      .split(/\s+/)
      .map((word) => word.replace(/^[^a-zA-ZÀ-ỹ]+|[^a-zA-ZÀ-ỹ]+$/g, ''))
      .filter((word) => word.length >= 4 && !stopWords.has(word)))];
  }, [careerProfileText]);
  const profileDiagnosis = useMemo(() => ({ recommendedKeywords: profileKeywords }), [profileKeywords]);

  // Handle profile from 60-question survey
  const handleRiasecSurveyProfileChange = (profile: RiasecProfile | null) => {
    setRiasecProfile(profile);
    if (profile) {
      setRiasecScores({
        R: Math.round(profile.scores.R),
        I: Math.round(profile.scores.I),
        A: Math.round(profile.scores.A),
        S: Math.round(profile.scores.S),
        E: Math.round(profile.scores.E),
        C: Math.round(profile.scores.C)
      });
      setHasAnalyzedMajor(false);
    }
  };

  const normalizedRiasecScores = useMemo<Record<RiasecCode, number>>(
    () => ({
      R: typeof riasecScores.R === 'number' && Number.isFinite(riasecScores.R) ? Math.max(0, Math.min(100, Math.round(riasecScores.R))) : 0,
      I: typeof riasecScores.I === 'number' && Number.isFinite(riasecScores.I) ? Math.max(0, Math.min(100, Math.round(riasecScores.I))) : 0,
      A: typeof riasecScores.A === 'number' && Number.isFinite(riasecScores.A) ? Math.max(0, Math.min(100, Math.round(riasecScores.A))) : 0,
      S: typeof riasecScores.S === 'number' && Number.isFinite(riasecScores.S) ? Math.max(0, Math.min(100, Math.round(riasecScores.S))) : 0,
      E: typeof riasecScores.E === 'number' && Number.isFinite(riasecScores.E) ? Math.max(0, Math.min(100, Math.round(riasecScores.E))) : 0,
      C: typeof riasecScores.C === 'number' && Number.isFinite(riasecScores.C) ? Math.max(0, Math.min(100, Math.round(riasecScores.C))) : 0,
    }),
    [riasecScores]
  );

  // Compute canonical 3-letter Holland code (descending score, R -> I -> A -> S -> E -> C tie-break)
  const dominantRiasec = useMemo(() => {
    const scoresSource: Record<RiasecCode, number> =
      riasecProfile && hasRiasecProfileVariation(riasecProfile)
        ? {
            R: riasecProfile.scores.R,
            I: riasecProfile.scores.I,
            A: riasecProfile.scores.A,
            S: riasecProfile.scores.S,
            E: riasecProfile.scores.E,
            C: riasecProfile.scores.C,
          }
        : normalizedRiasecScores;

    const positiveCount = Object.values(scoresSource).filter((v) => v > 0).length;
    if (!riasecProfile && positiveCount < 2) return null;
    if (riasecProfile && !hasRiasecProfileVariation(riasecProfile) && positiveCount < 2) return null;
    const code = formatCanonicalHollandCode(scoresSource, 3);
    return code || null;
  }, [riasecProfile, normalizedRiasecScores]);

  // Theo dõi trạng thái mạng & đồng bộ bản nháp 4 trục MBTI (không mặc định giả 'ESFJ')
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (mbtiType.length === 4) {
      setMbtiAxesDraft([mbtiType[0], mbtiType[1], mbtiType[2], mbtiType[3]]);
    }
  }, [mbtiType]);

  // Active Effective RIASEC Profile
  const effectiveRiasecProfile = useMemo(() => {
    if (riasecProfile && hasRiasecProfileVariation(riasecProfile)) {
      return riasecProfile;
    }
    const normalized: Record<RiasecCode, number> = {
      R: typeof riasecScores.R === 'number' ? riasecScores.R : 0,
      I: typeof riasecScores.I === 'number' ? riasecScores.I : 0,
      A: typeof riasecScores.A === 'number' ? riasecScores.A : 0,
      S: typeof riasecScores.S === 'number' ? riasecScores.S : 0,
      E: typeof riasecScores.E === 'number' ? riasecScores.E : 0,
      C: typeof riasecScores.C === 'number' ? riasecScores.C : 0,
    };
    const hasAnyPositive = Object.values(normalized).some((v) => v > 0);
    if (hasAnyPositive) {
      return createRiasecProfileFromNormalizedScores(normalized);
    }
    return null;
  }, [riasecProfile, riasecScores]);

  // Presets for quick experimentation
  const handleApplyRiasecPreset = (preset: 'STEM' | 'BUSINESS' | 'CREATIVE' | 'SOCIAL') => {
    sfx.playUiClick();
    let scoresMap: Record<RiasecCode, number>;
    if (preset === 'STEM') {
      scoresMap = { R: 85, I: 95, A: 40, S: 35, E: 45, C: 75 };
    } else if (preset === 'BUSINESS') {
      scoresMap = { R: 30, I: 55, A: 45, S: 75, E: 95, C: 80 };
    } else if (preset === 'CREATIVE') {
      scoresMap = { R: 35, I: 60, A: 95, S: 70, E: 50, C: 30 };
    } else {
      scoresMap = { R: 25, I: 50, A: 65, S: 95, E: 60, C: 45 };
    }
    setRiasecScores(scoresMap);
    const prof = createRiasecProfileFromNormalizedScores(scoresMap);
    setRiasecProfile(prof);
    setHasAnalyzedMajor(false);
  };

  // Search majors directly in Step 1 (accent-tolerant & relevance ranked)
  const filteredSearchedMajors = useMemo(() => {
    const foldVi = (val: string) =>
      val.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().trim();
    const rawQuery = majorSearchQuery.trim().toLocaleLowerCase('vi');
    const normQuery = foldVi(rawQuery);
    if (!normQuery) return [];

    return catalog
      .filter((m) =>
        m.name.toLocaleLowerCase('vi').includes(rawQuery) ||
        foldVi(m.name).includes(normQuery) ||
        m.codeTT09.includes(rawQuery) ||
        (m.codeTT74 && m.codeTT74.includes(rawQuery))
      )
      .sort((a, b) => {
        const aName = foldVi(a.name);
        const bName = foldVi(b.name);
        const rankOf = (m: typeof a, folded: string) => {
          if (m.codeTT09 === normQuery) return 0;
          if (folded === normQuery) return 1;
          if (folded.startsWith(normQuery) && !folded.includes('(')) return 2;
          if (folded.startsWith(normQuery)) return 3;
          if (!folded.includes('(')) return 4;
          return 5;
        };
        const rA = rankOf(a, aName);
        const rB = rankOf(b, bName);
        if (rA !== rB) return rA - rB;
        return (b.institutionCodes?.length || 0) - (a.institutionCodes?.length || 0) || a.name.localeCompare(b.name, 'vi');
      })
      .slice(0, 15);
  }, [catalog, majorSearchQuery]);

  const hasCareerProfile = Boolean(
    effectiveRiasecProfile ||
    Object.values(riasecScores).some((s) => typeof s === 'number' && s > 0) ||
    careerInterests.trim().length > 0 ||
    careerStrengths.trim().length > 0 ||
    careerWeaknesses.trim().length > 0 ||
    Object.values(scores).some((score) => score !== '') ||
    Object.values(aptitudeScores).some((score) => score !== '')
  );

  // Auto-save scores & dossier to localStorage (300ms debounce, deep-merge nested maps)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        const existingRaw = window.localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        const safeExisting = existing && typeof existing === 'object' ? existing : {};

        const mergedScores = deepMergeScoreMap(safeExisting.scores || {}, scores);
        const mergedAptitude = deepMergeScoreMap(safeExisting.aptitudeScores || {}, aptitudeScores);
        const mergedGradebook = deepMergeScoreMap(safeExisting.semesterGradebook || {}, semesterGradebook as Record<string, any>);
        const mergedThptScores = deepMergeScoreMap(safeExisting.thptScores || {}, scores);
        const mergedTranscriptAvg = deepMergeScoreMap(
          safeExisting.transcriptAvg6HK || {},
          Object.fromEntries(
            Object.entries(mergedGradebook).map(([subjKey, rec]: [string, any]) => {
              const vals = SEMESTER_LABELS.map((s) => rec?.[s.key]).filter((v) => typeof v === 'number' && Number.isFinite(v));
              const avg = vals.length > 0 ? Number((vals.reduce((a: number, b: number) => a + b, 0) / vals.length).toFixed(2)) : '';
              return [subjKey, avg];
            })
          )
        );

        const nextPayload = {
          ...safeExisting,
          scores: mergedScores,
          thptScores: mergedThptScores,
          aptitudeScores: mergedAptitude,
          semesterGradebook: mergedGradebook,
          transcriptAvg6HK: mergedTranscriptAvg,
          electiveSubjects,
          scoreInputMode,
          expectedScoreInput,
          selectedMajorCode,
          selectedMajorName: currentMajor?.name || '',
          selectedComboCode,
          riasecScores,
          careerInterests,
          careerStrengths,
          careerWeaknesses,
        };
        window.localStorage.setItem(STUDENT_DOSSIER_STORAGE_KEY, JSON.stringify(nextPayload));
      } catch {}
    }, 300);
    return () => window.clearTimeout(timer);
  }, [
    scores,
    aptitudeScores,
    semesterGradebook,
    electiveSubjects,
    scoreInputMode,
    expectedScoreInput,
    selectedMajorCode,
    currentMajor?.name,
    selectedComboCode,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
  ]);

  // Compute gradebook analysis matching the active score input mode (6-semester vs quick single column)
  const gradebookSummary = useMemo(() => {
    const activeBook = scoreInputMode === '6semesters' ? semesterGradebook : createEmptySemesterGradebook();
    return analyzeSemesterGradebook(activeBook, scores, electiveSubjects);
  }, [scoreInputMode, semesterGradebook, scores, electiveSubjects]);

  // MOET TT 06/2026/TT-BGDĐT University Floor (>= 15.0/30.0) & Failing Score (<= 1.0) Guard
  const moetEligibility = useMemo(() => {
    const typedExpected = parseVietnameseScore(expectedScoreInput);
    const hasExpectedErr = Boolean(scoreValidationErrors.expectedScore);
    const explicitScore = !hasExpectedErr && typedExpected !== null && typedExpected >= 0 && typedExpected <= 30
      ? typedExpected
      : null;
    const comboKey = (selectedComboCode || '').trim().toUpperCase();
    const comboSubjects = comboKey ? COMBINATION_SUBJECTS_MAP[comboKey] : undefined;
    return evaluateMoetEligibility({
      scores,
      aptitudeScores,
      comboSubjects,
      explicitComboScore: explicitScore
    });
  }, [scores, aptitudeScores, expectedScoreInput, scoreValidationErrors.expectedScore, selectedComboCode]);

  // Sync 6-semester Grade 12 averages into `scores` when in 6-semester mode so all combinations stay updated
  useEffect(() => {
    if (scoreInputMode !== '6semesters') return;
    const synced: Record<string, number | ''> = {};
    let hasAny = false;
    for (const row of gradebookSummary.subjectRows) {
      if (!row.notStudied && typeof row.avgGrade12 === 'number') {
        synced[row.key] = row.avgGrade12;
        hasAny = true;
      } else {
        synced[row.key] = '';
      }
    }
    setScores((prev) => {
      const target: Record<string, number | ''> = hasAny
        ? synced
        : {
            math: '',
            literature: '',
            english: '',
            russian: '',
            french: '',
            chinese: '',
            german: '',
            japanese: '',
            korean: '',
            physics: '',
            chemistry: '',
            biology: '',
            history: '',
            geography: '',
            informatics: '',
            economicLegal: '',
            technology: ''
          };
      const isSame = Object.keys(target).every((k) => prev[k] === target[k]);
      return isSame ? prev : target;
    });
  }, [scoreInputMode, gradebookSummary]);

  useEffect(() => {
    setPanoramaReport(null);
  }, [selectedMajorCode, selectedComboCode, expectedScoreInput, selectedSchoolCode, selectedCampusId, targetJob, maxTuition, selectedRegions]);

  // Live baseline panorama report so Step 1 and Step 4 always have a complete 360° panorama synced with active combo/score/school/job
  const activePanoramaReport = useMemo(() => {
    if (panoramaReport) return panoramaReport;
    const typedExpected = parseVietnameseScore(expectedScoreInput);
    const hasExpected = typedExpected !== null && typedExpected >= 0 && typedExpected <= 30;
    const chosenSchoolObj = selectedSchoolCode
      ? AUDITED_INSTITUTIONS_300.find((i) => i.institution_code === selectedSchoolCode)
      : undefined;
    const resolvedSchoolName = selectedCampusProfile?.displayName || chosenSchoolObj?.official_name;
    const resolvedTargetJob = targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined;
    const workValueLabels = selectedWorkValues
      .map((id) => WORK_VALUES_6.find((w) => w.id === id)?.label)
      .filter(Boolean);
    const enrichedInterests =
      workValueLabels.length > 0
        ? [careerInterests.trim(), `Giá trị ưu tiên: ${workValueLabels.join(', ')}`].filter(Boolean).join('. ')
        : careerInterests;
    return buildStructuredFuturePanorama({
      studentName,
      mbtiType,
      riasecScores,
      careerInterests: enrichedInterests,
      careerStrengths,
      careerWeaknesses,
      gradebookSummary,
      maxTuitionMln: maxTuition ?? 40,
      selectedRegions,
      chosenMajorName: currentMajor?.name,
      chosenMajorCode: currentMajor?.codeTT09,
      chosenComboCode: selectedComboCode || undefined,
      chosenScore: hasExpected ? typedExpected : undefined,
      chosenSchoolName: resolvedSchoolName,
      chosenSchoolCode: chosenSchoolObj?.institution_code || selectedSchoolCode || undefined,
      chosenTargetJob: resolvedTargetJob,
      scores
    });
  }, [
    panoramaReport,
    studentName,
    mbtiType,
    riasecScores,
    careerInterests,
    selectedWorkValues,
    careerStrengths,
    careerWeaknesses,
    gradebookSummary,
    maxTuition,
    selectedRegions,
    currentMajor,
    selectedComboCode,
    expectedScoreInput,
    selectedSchoolCode,
    selectedCampusProfile,
    targetJob,
    scores
  ]);

  const handleRefreshPanoramaWithDeepSeek = async () => {
    setIsGeneratingPanorama(true);
    try {
      const typedExpected = parseVietnameseScore(expectedScoreInput);
      const hasExpected = typedExpected !== null && typedExpected >= 0 && typedExpected <= 30;
      const chosenSchoolObj = selectedSchoolCode
        ? AUDITED_INSTITUTIONS_300.find((i) => i.institution_code === selectedSchoolCode)
        : undefined;
      const enriched = await requestDeepSeekFullPanoramaReport({
        studentName,
        mbtiType,
        riasecScores,
        careerInterests,
        careerStrengths,
        careerWeaknesses,
        gradebookSummary,
        maxTuitionMln: maxTuition ?? 400,
        selectedRegions,
        chosenMajorName: currentMajor?.name,
        chosenMajorCode: currentMajor?.codeTT09,
        chosenComboCode: selectedComboCode || undefined,
        chosenScore: hasExpected ? typedExpected : undefined,
        chosenSchoolName: selectedCampusProfile?.displayName || chosenSchoolObj?.official_name,
        chosenSchoolCode: chosenSchoolObj?.institution_code || selectedSchoolCode || undefined,
        chosenTargetJob: targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined,
        scores,
        aptitudeScores
      });
      setPanoramaReport(enriched);
      sfx.playActionSuccess();
    } catch (e) {
      console.warn('DeepSeek panorama refresh error:', e);
    } finally {
      setIsGeneratingPanorama(false);
    }
  };

  // Đặt lại toàn bộ hồ sơ học sinh về trạng thái sạch
  const resetWorkspaceDossier = () => {
    setStudentName('');
    setMbtiType('');
    setMbtiQuizAnswers({});
    setRiasecScores({ R: '', I: '', A: '', S: '', E: '', C: '' });
    setRiasecProfile(null);
    setRiasecMode('survey');
    setCareerInterests('');
    setCareerStrengths('');
    setCareerWeaknesses('');
    setScores({
      math: '',
      literature: '',
      english: '',
      russian: '',
      french: '',
      chinese: '',
      german: '',
      japanese: '',
      korean: '',
      physics: '',
      chemistry: '',
      biology: '',
      history: '',
      geography: '',
      informatics: '',
      economicLegal: '',
      technology: ''
    });
    setAptitudeScores({
      apt_hinhHoa: '',
      apt_trangTri: '',
      apt_veMyThuat: '',
      apt_thamAm: '',
      apt_thanhNhac: '',
      apt_theThao: '',
      apt_mamNon: '',
      apt_baoChi: '',
      apt_dienXuat: '',
      apt_dienXuat2: ''
    });
    setElectiveSubjects(['physics', 'english']);
    setSemesterGradebook(createEmptySemesterGradebook());
    setMaxTuition(null);
    setSelectedRegions([]);
    setSelectedLocationFilter('ALL');
    setTargetRegionFilter('ALL');
    setPriorityRegion('KV3');
    setPriorityObject('DT_0');
    setExpectedScoreInput('');
    setGradebookDrafts({});
    setSingleScoreDrafts({});
    setAptitudeScoreDrafts({});
    setScoreValidationErrors({});
    setSelectedMajorCode(null);
    setSelectedComboCode(null);
    setSelectedSchoolCode(null);
    setTargetJob('');
    setMajorSearchQuery('');
    setSchoolSearchQuery('');
    setSchoolMatchFilter('ALL');
    setShowSuggestedSchools(false);
    setShowAllSchools(false);
    setAiGeneratedMajors([]);
    setAiGeneratedSchools([]);
    setGeminiDiagnosis(null);
    setPanoramaReport(null);
    setDiagnosisUsedRealAI(false);
    setSchoolsUsedRealAI(false);
    setHasAnalyzedMajor(false);
    setHasGeneratedSchools(false);
    setIsAnalyzingSchoolsWithAI(false);
    setAiSchoolSummary(null);
    setStep1Node('holland-pick');
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STUDENT_DOSSIER_STORAGE_KEY);
        window.localStorage.removeItem('nexora_riasec_responses_v1');
        window.localStorage.removeItem('nexora_riasec_assessment_v1');
      } catch {}
    }
  };

  const handleClearEnteredScores = () => {
    sfx.playUiClick();
    setScores({
      math: '',
      literature: '',
      english: '',
      russian: '',
      french: '',
      chinese: '',
      german: '',
      japanese: '',
      korean: '',
      physics: '',
      chemistry: '',
      biology: '',
      history: '',
      geography: '',
      informatics: '',
      economicLegal: '',
      technology: ''
    });
    setAptitudeScores({
      apt_hinhHoa: '',
      apt_trangTri: '',
      apt_veMyThuat: '',
      apt_thamAm: '',
      apt_thanhNhac: '',
      apt_theThao: '',
      apt_mamNon: '',
      apt_baoChi: '',
      apt_dienXuat: '',
      apt_dienXuat2: ''
    });
    setSemesterGradebook(createEmptySemesterGradebook());
    setExpectedScoreInput('');
    setGradebookDrafts({});
    setSingleScoreDrafts({});
    setAptitudeScoreDrafts({});
    setScoreValidationErrors({});
    setPanoramaReport(null);
    setHasAnalyzedMajor(false);
    setSelectedSchoolCode(null);
    if (typeof window !== 'undefined') {
      try {
        const existingRaw = window.localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
        if (existingRaw) {
          const parsed = JSON.parse(existingRaw);
          if (parsed && typeof parsed === 'object') {
            delete parsed.scores;
            delete parsed.thptScores;
            delete parsed.aptitudeScores;
            delete parsed.semesterGradebook;
            delete parsed.transcriptAvg6HK;
            delete parsed.expectedScoreInput;
            window.localStorage.setItem(STUDENT_DOSSIER_STORAGE_KEY, JSON.stringify(parsed));
          }
        }
      } catch {}
    }
  };

  const handleResetCleanDossier = () => {
    sfx.playUiClick();
    resetWorkspaceDossier();
  };

  const ALL_REGIONS = ['BAC', 'TRUNG', 'NAM', 'DBSCL'] as const;
  const allProvinceLocationOptions = useMemo(() => {
    const countByKey = new Map<string, { label: string; count: number }>();
    for (const inst of AUDITED_INSTITUTIONS_300) {
      const seenKeysForInst = new Set<string>();
      const rawList = [inst.verified_province_city, ...(Array.isArray(inst.extraProvinces) ? inst.extraProvinces : [])];
      for (const rawProv of rawList) {
        const trimmed = String(rawProv || '').trim();
        if (!trimmed) continue;
        const key = normalizeProvinceKey(trimmed);
        if (!key || seenKeysForInst.has(key)) continue;
        seenKeysForInst.add(key);
        const display = key === 'hue' ? 'TP. Huế' : trimmed;
        const existing = countByKey.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          countByKey.set(key, { label: display, count: 1 });
        }
      }
    }
    return Array.from(countByKey.values()).sort((a, b) => a.label.localeCompare(b.label, 'vi'));
  }, []);

  const isAllRegionsSelected =
    selectedLocationFilter === 'ALL' &&
    (selectedRegions.length === 0 || ALL_REGIONS.every((r) => selectedRegions.includes(r)));

  const regionSummaryLabel = (() => {
    if (selectedLocationFilter === 'ALL') return 'Cả nước (Toàn quốc)';
    if (selectedLocationFilter === 'REGION:BAC') return 'Miền Bắc';
    if (selectedLocationFilter === 'REGION:TRUNG') return 'Miền Trung & Tây Nguyên';
    if (selectedLocationFilter === 'REGION:NAM') return 'Miền Nam (Đông Nam Bộ)';
    if (selectedLocationFilter === 'REGION:DBSCL') return 'Đồng bằng sông Cửu Long';
    return selectedLocationFilter;
  })();

  const handleLocationFilterChange = (value: string) => {
    sfx.playUiClick();
    setSelectedLocationFilter(value);
    if (value === 'ALL') {
      setSelectedRegions([...ALL_REGIONS]);
      setTargetRegionFilter('ALL');
    } else if (value.startsWith('REGION:')) {
      const reg = value.replace('REGION:', '') as 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL';
      setSelectedRegions([reg]);
      setTargetRegionFilter(reg);
    } else {
      const derivedReg = getRegionFromProvinceCity(value);
      if (derivedReg !== 'UNKNOWN') {
        setSelectedRegions([derivedReg]);
        setTargetRegionFilter(derivedReg);
      } else {
        setSelectedRegions([...ALL_REGIONS]);
        setTargetRegionFilter('ALL');
      }
    }
    setSelectedSchoolCode(null);
    setPanoramaReport(null);
    setHasGeneratedSchools(false);
  };

  // AI Generation for Step 3 University Recommendations
  const handleRunAIUniversityRecommendation = async (locationOverride?: string) => {
    if (!currentMajor) return;
    sfx.playActionStart();
    setIsAnalyzingSchoolsWithAI(true);
    setAnalysisError(null);

    const effectiveLocation = locationOverride ?? selectedLocationFilter;
    const effectiveIsAll = effectiveLocation === 'ALL';
    const effectiveRegions: Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'> = effectiveIsAll
      ? [...ALL_REGIONS]
      : effectiveLocation.startsWith('REGION:')
        ? [effectiveLocation.replace('REGION:', '') as 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL']
        : (() => {
            const r = getRegionFromProvinceCity(effectiveLocation);
            return r !== 'UNKNOWN' ? [r] : [...ALL_REGIONS];
          })();
    const effectiveProvince =
      !effectiveIsAll && !effectiveLocation.startsWith('REGION:')
        ? effectiveLocation
        : undefined;

    const chosenCombo = selectedComboCode || gradebookSummary.primaryComboCode || (topCombo?.hasSubjectScores ? topCombo.code : (currentMajor.admissionsCombos?.[0] || 'A01'));
    const selectedEvaluation = evaluatedCombos.find((combo: any) => combo.code === chosenCombo);
    const typedScore = parseVietnameseScore(expectedScoreInput);
    const hasExpectedErr = Boolean(scoreValidationErrors.expectedScore);
    if (hasExpectedErr) {
      setAnalysisError(scoreValidationErrors.expectedScore);
      setIsAnalyzingSchoolsWithAI(false);
      return;
    }
    const hasTypedScore = typedScore !== null && typedScore >= 0 && typedScore <= 30;
    // Use realistic estimated exam midpoint when score comes from 6-semester gradebook; never inject silent 26.5 default
    const candScore = hasTypedScore
      ? typedScore
      : (scoreInputMode === '6semesters'
          ? (gradebookSummary.grade12ComboScore > 0 ? gradebookSummary.estimatedExamMidpoint : undefined)
          : (selectedEvaluation?.officialScore ?? undefined));

    if (!moetEligibility.eligibleForUniversity) {
      setSchoolsUsedRealAI(false);
      setAiGeneratedSchools([]);
      setAiSchoolSummary(moetEligibility.warningMessage);
      setVisibleSchoolLimit(9);
      setSchoolTierFilter('ALL');
      setHasGeneratedSchools(true);
      setShowSuggestedSchools(true);
      setIsAnalyzingSchoolsWithAI(false);
      return;
    }

    try {
      const res = await requestGeminiUniversityRecommendations({
        majorName: currentMajor.name,
        majorCode: currentMajor.codeTT09,
        comboCode: chosenCombo,
        candidateScore: candScore,
        scores,
        aptitudeScores,
        comboSubjects: COMBINATION_SUBJECTS_MAP[chosenCombo?.toUpperCase() || ''],
        region: effectiveIsAll ? 'ALL' : (effectiveRegions.length === 1 ? effectiveRegions[0] : targetRegionFilter),
        selectedRegions: effectiveRegions,
        selectedProvince: effectiveProvince,
        maxTuition: maxTuition ?? 400,
        careerInterests: careerInterests,
        careerStrengths: careerStrengths,
        careerWeaknesses: careerWeaknesses,
        mbtiType,
        estimatedExamRange: gradebookSummary.estimatedExamRange,
        grade12ComboScore: gradebookSummary.grade12ComboScore
      });

      const usedRealAI = Boolean(
        res.modelUsed &&
        !String(res.modelUsed).includes('Đối chiếu') &&
        !String(res.modelUsed).includes('Động cơ')
      );
      setSchoolsUsedRealAI(usedRealAI);

      if (res.success && Array.isArray(res.schools)) {
        setAiGeneratedSchools(res.schools);
        setSchoolRevealWave((w) => w + 1);
        setAiSchoolSummary(res.summary || res.headline || null);
        setVisibleSchoolLimit(9);
        setSchoolTierFilter('ALL');
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
        if (res.schools.length > 0) sfx.playActionSuccess();
      } else {
        setAiGeneratedSchools([]);
        setAiSchoolSummary(res.summary || res.headline || null);
        setVisibleSchoolLimit(9);
        setSchoolTierFilter('ALL');
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
      }
    } catch (err: any) {
      console.warn('AI university recommendation error:', err);
      setHasGeneratedSchools(true);
      setShowSuggestedSchools(true);
    } finally {
      setIsAnalyzingSchoolsWithAI(false);
    }
  };

  // Handle AI analysis generation (Majors + 360° Future Panorama via DeepSeek API)
  const handleRunGeminiAnalysis = async () => {
    const invalidScoreEntries = Object.entries(scoreValidationErrors).filter(([k]) => k !== 'expectedScore');
    if (invalidScoreEntries.length > 0) {
      setAnalysisError(`Có ${invalidScoreEntries.length} ô điểm chưa hợp lệ (${invalidScoreEntries[0][1]}). Vui lòng sửa điểm trong biên [0 – 10] trước khi chẩn đoán.`);
      setHasAnalyzedMajor(false);
      return;
    }
    const enteredCultural = Object.values(scores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
    const enteredAptitude = Object.values(aptitudeScores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
    const hasAnyInput =
      Boolean(dominantRiasec) ||
      Boolean(mbtiType.trim() || careerInterests.trim() || careerStrengths.trim() || careerWeaknesses.trim()) ||
      enteredCultural + enteredAptitude > 0;
    if (!hasAnyInput) {
      setAnalysisError('Vui lòng nạp ít nhất 1 trong 3 nguồn dữ liệu (Mật mã Holland, Tính cách & Sở thích, hoặc Điểm số) trước khi chẩn đoán.');
      setHasAnalyzedMajor(false);
      return;
    }

    setIsAnalyzingWithGemini(true);
    setIsGeneratingPanorama(true);
    setStep1Node('diagnose-card');
    setStep1Phase('profile');
    setAnalysisError(null);
    try {
      sfx.playActionStart();
    } catch {}

    // Launch DeepSeek Panorama asynchronously so core major diagnosis never blocks on Panorama latency
    const panoramaPromise = requestDeepSeekFullPanoramaReport({
      studentName,
      mbtiType,
      riasecScores,
      careerInterests,
      careerStrengths,
      careerWeaknesses,
      gradebookSummary,
      maxTuitionMln: maxTuition ?? 400,
      selectedRegions,
      chosenMajorName: currentMajor?.name,
      scores,
      aptitudeScores
    })
      .then((enrichedPanorama) => {
        if (enrichedPanorama) {
          setPanoramaReport(enrichedPanorama);
        }
        return enrichedPanorama;
      })
      .catch(() => null)
      .finally(() => {
        setIsGeneratingPanorama(false);
      });

    try {
      const res = await requestGeminiDossierDiagnosis({
        scores,
        aptitudeScores,
        careerInterests,
        careerStrengths,
        careerWeaknesses,
        dominantRiasec: dominantRiasec || undefined,
        riasec: riasecScores,
        studentName,
        mbtiType,
        electiveSubjects,
        gradebookSummary,
        maxTuition,
        selectedRegions,
        personalQuestion: careerInterests || undefined
      });
      void panoramaPromise;

      if (res.success && res.diagnosis) {
        const usedRealAI = Boolean(
          res.modelUsed &&
          !String(res.modelUsed).includes('Động cơ Cân bằng Đa chiều') &&
          !String(res.modelUsed).includes('Offline')
        );
        setDiagnosisUsedRealAI(usedRealAI);
        setGeminiDiagnosis(res.diagnosis);
        const rawRecs = res.diagnosis.recommendations || [];
        const catalogList = CAREER_CATALOG as any[];
        const cleanCatalogSuffix = (val: string) =>
          String(val || '').replace(/\s*\([^)]*ngoài danh mục[^)]*\)/gi, '').trim();
        const canonicalizeMajorTitle = (val: string): { name: string; forcedCode?: string } => {
          const cleaned = cleanCatalogSuffix(val);
          const folded = cleaned.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
          if (folded === 'cong nghe phan mem' || folded === 'software engineering') {
            return { name: 'Kỹ thuật phần mềm', forcedCode: '7480103' };
          }
          return { name: cleaned };
        };
        const fixEnglishCaps = (val: string) =>
          String(val || '').replace(/(^|[\s,(/:–-])tiếng Anh\b/g, '$1Tiếng Anh');
        const rankedByKey = new Map<string, any>();
        for (const rm of rankedMajors) {
          const rk = getSelectableMajorKey(rm);
          if (rk) rankedByKey.set(rk.toLowerCase(), rm);
          if (rm.codeTT09 && /^\d{7}$/.test(rm.codeTT09)) rankedByKey.set(rm.codeTT09, rm);
          rankedByKey.set(rm.name.toLowerCase().trim(), rm);
        }
        const enteredCulturalNumeric = Object.values(scores).filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v >= 0);
        const derivedAcadFallback = enteredCulturalNumeric.length > 0
          ? Math.round((enteredCulturalNumeric.reduce((s, n) => s + n, 0) / enteredCulturalNumeric.length) * 10)
          : 0;

        const seenNormalizedMajorKeys = new Set<string>();
        const normalized: AIGeneratedMajorRecommendation[] = [];
        for (let idx = 0; idx < rawRecs.length; idx++) {
          const r: any = rawRecs[idx];
          const canon = canonicalizeMajorTitle(r.name || '');
          const cleanName = canon.name;
          const cleanLower = cleanName.toLowerCase();
          const cleanId = String(r.id || '').replace('major_', '').trim();
          const rawCode = canon.forcedCode || String(r.codeTT09 || '').trim();
          const matchingSeed =
            resolveCatalogMajorByKey(rawCode, catalogList) ||
            resolveCatalogMajorByKey(cleanId, catalogList) ||
            resolveCatalogMajorByKey(cleanName, catalogList) ||
            catalogList.find((c: any) =>
              cleanLower.length >= 4 &&
              (cleanLower.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(cleanLower)) &&
              !(cleanLower === 'toán học' && c.name.toLowerCase().includes('sư phạm'))
            );
          const resolvedCodeRaw = /^\d{7}$/.test(rawCode)
            ? rawCode
            : (matchingSeed && /^\d{7}$/.test(String(matchingSeed.codeTT09 || ''))
                ? matchingSeed.codeTT09
                : cleanId);
          const codeTT09 = /^\d{7}$/.test(resolvedCodeRaw) ? resolvedCodeRaw : 'Đang cập nhật';
          const resolvedName = matchingSeed?.name && canon.forcedCode ? matchingSeed.name : (cleanName || matchingSeed?.name || 'Ngành đào tạo');
          const dedupeCanonicalKey = /^\d{7}$/.test(codeTT09)
            ? `code:${codeTT09}`
            : `name:${resolvedName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim()}`;
          if (seenNormalizedMajorKeys.has(dedupeCanonicalKey)) continue;
          seenNormalizedMajorKeys.add(dedupeCanonicalKey);

          const rawCombos = Array.isArray(r.suitableCombos) && r.suitableCombos.length > 0
            ? r.suitableCombos
            : (matchingSeed?.admissionsCombos || ['A00', 'A01', 'D01']);
          const suitableCombos: string[] = Array.from(
            new Set<string>(rawCombos.map((c: any) => String(c || '').trim().toUpperCase()).filter(Boolean))
          );
          const isValidOfficialCode = /^\d{7}$/.test(codeTT09);
          const filterOutOfCatalogNoise = (arr: any[], fallbackArr: string[]) => {
            const cleaned = (Array.isArray(arr) ? arr : [])
              .map((item: any) => fixEnglishCaps(String(item || '').trim()))
              .filter(Boolean)
              .filter((item: string) =>
                !isValidOfficialCode ||
                !/ngoài danh mục|không gán mã ngành|không gắn mã ngành/i.test(item)
              );
            return cleaned.length > 0 ? cleaned : fallbackArr;
          };

          const matchedRanked =
            rankedByKey.get(codeTT09) ||
            rankedByKey.get(resolvedName.toLowerCase().trim()) ||
            (matchingSeed ? rankedByKey.get(getSelectableMajorKey(matchingSeed).toLowerCase()) : undefined);
          const realRiasec = typeof r.riasecMatch === 'number' && r.riasecMatch > 0
            ? Math.round(r.riasecMatch)
            : (typeof matchedRanked?.interestSimilarityIndex === 'number' && matchedRanked.interestSimilarityIndex > 0
                ? Math.round(matchedRanked.interestSimilarityIndex)
                : 0);
          const realAcad = typeof r.academicMatch === 'number' && r.academicMatch > 0
            ? Math.round(r.academicMatch)
            : (typeof matchedRanked?.bestComboScore === 'number' && matchedRanked.bestComboScore >= 0
                ? Math.round((matchedRanked.bestComboScore / 30) * 100)
                : derivedAcadFallback);
          const computedComposite =
            typeof r.matchScore === 'number' && r.matchScore > 0
              ? Math.round(r.matchScore)
              : (realRiasec > 0 && realAcad > 0
                  ? Math.round(realRiasec * 0.55 + realAcad * 0.45)
                  : (realRiasec || realAcad || (typeof matchedRanked?.totalScore === 'number' ? Math.round(matchedRanked.totalScore) : 75)));
          const matchScore = Math.max(50, Math.min(99, computedComposite));
          const matchTier = r.matchTier || (matchScore >= 80 ? 'Khuyến nghị hàng đầu' : (matchScore >= 65 ? 'Tiềm năng cao' : 'Phù hợp tốt'));

          // Prevent cross-major rationale contamination (e.g., software rationale attached to Petroleum Engineering)
          let sanitizedReason = fixEnglishCaps(String(r.reason || '').trim());
          const resolvedFolded = resolvedName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
          const reasonFolded = sanitizedReason.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
          const isSoftwareMajor = /phan mem|khoa hoc may tinh|cong nghe thong tin|tri tue nhan tao|an toan thong tin/.test(resolvedFolded);
          if (!sanitizedReason || (!isSoftwareMajor && /cong nghe phan mem|ky thuat phan mem|lap trinh phan mem/.test(reasonFolded))) {
            const prospectInfo = resolveAuditedCareerProspects(resolvedName, 'NX_PORTAL');
            sanitizedReason = `Ngành ${resolvedName} thuộc nhóm ${prospectInfo.sectorTitle}, phù hợp với cấu trúc năng lực và tổ hợp môn xét tuyển trong hồ sơ của bạn.`;
          }

          const stableId = matchingSeed
            ? getSelectableMajorKey(matchingSeed)
            : (isValidOfficialCode ? codeTT09 : (resolvedName || r.id || `AI-REC-${idx + 1}`));

          normalized.push({
            id: stableId,
            name: resolvedName,
            codeTT09,
            reason: sanitizedReason,
            advantages: filterOutOfCatalogNoise(r.advantages, ['Phù hợp với thế mạnh điểm số và định hướng năng lực trong hồ sơ']),
            considerations: filterOutOfCatalogNoise(r.considerations, ['Đối chiếu thêm đề án tuyển sinh và ngưỡng đảm bảo chất lượng từng trường']),
            suitableCombos,
            matchScore,
            matchTier,
            riasecMatch: realRiasec,
            academicMatch: realAcad
          });
        }
        setAiGeneratedMajors(normalized);
        setHasAnalyzedMajor(true);
        setMajorRevealWave((w) => w + 1);
        try {
          sfx.playActionSuccess();
        } catch {}
      } else {
        setHasAnalyzedMajor(true);
        setMajorRevealWave((w) => w + 1);
      }
    } catch (err: any) {
      console.error('Lỗi khi phân tích hồ sơ qua AI:', err);
      setAnalysisError('Chưa thể kết nối dịch vụ AI lúc này. Bạn có thể bấm thử lại hoặc xem gợi ý từ CSDL chuẩn hóa bên dưới.');
      setHasAnalyzedMajor(true);
      setMajorRevealWave((w) => w + 1);
    } finally {
      setIsAnalyzingWithGemini(false);
    }
  };

  // Rank against catalog, combining Holland RIASEC, strengths, weaknesses, scores, and Gemini AI diagnosis
  const rankedMajors = useMemo(() => {
    const allScores = { ...scores, ...aptitudeScores };
    return linkAndRankMajorsWithDossier(
      allScores,
      effectiveRiasecProfile || careerProfileText,
      {
        ...profileDiagnosis,
        ...(geminiDiagnosis || {}),
        interestsText: careerProfileText,
        weaknessesText: careerWeaknesses
      } as any,
      catalog
    );
  }, [scores, aptitudeScores, effectiveRiasecProfile, careerProfileText, careerWeaknesses, profileDiagnosis, geminiDiagnosis, catalog]);

  // Chỉ giữ các tổ hợp thực sự có trường tuyển sinh trong CSDL khi dữ liệu DB tồn tại.
  const validCombosForMajor = useMemo<string[]>(() => {
    if (!currentMajor) return [];
    const dataCombos = [...new Set<string>(
      getMajorAdmissionRecords(currentMajor.name)
        .flatMap((record) => record.subject_combinations || [])
    )].sort();
    return dataCombos.length > 0 ? dataCombos : [...new Set<string>(currentMajor.admissionsCombos || [])].sort();
  }, [currentMajor]);

  // Evaluated Combinations Scores for the Selected Major (dynamically derived from all VERIFIED_COMBINATIONS_219)
  const evaluatedCombos = useMemo(() => {
    if (!currentMajor) return [];
    const combos = validCombosForMajor;

    const mapSubjectLabelToKey = (label: string, idxInCombo: number, comboCode: string): string | null => {
      const norm = String(label || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .trim();
      if (/^toan\b/.test(norm)) return 'math';
      if (/\bngu van\b|^van$/.test(norm)) return 'literature';
      if (/\b(vat ly|vat li)\b/.test(norm)) return 'physics';
      if (/\bhoa hoc\b|^hoa$/.test(norm)) return 'chemistry';
      if (/\bsinh hoc\b|^sinh$/.test(norm)) return 'biology';
      if (/\blich su\b|^su$/.test(norm)) return 'history';
      if (/\b(dia ly|dia li)\b/.test(norm)) return 'geography';
      if (/\btin hoc\b/.test(norm)) return 'informatics';
      if (/gdkt|gdcd|giao duc kinh te|giao duc cong dan|kinh te.*phap luat/.test(norm)) return 'economicLegal';
      if (/cong nghe/.test(norm)) return 'technology';
      if (/hinh hoa/.test(norm)) return 'apt_hinhHoa';
      if (/trang tri|bo cuc|\bmau\b/.test(norm)) return 'apt_trangTri';
      if (/ve my thuat|ve dau tuong|ve tinh vat|nang khieu kien truc|nang khieu my thuat/.test(norm)) return 'apt_veMyThuat';
      if (/bao chi|tu luan|quay phim|truyen thong|van hoa xa hoi|thuyet minh/.test(norm)) return 'apt_baoChi';
      if (/tham am|tiet tau|ky xuong am|xuong am|hoa thanh|ghi am/.test(norm)) return 'apt_thamAm';
      if (/thanh nhac|am nhac|nhac cu|chi huy|phat trien chu de/.test(norm)) return 'apt_thanhNhac';
      if (/the thao|the chat|tdtt/.test(norm)) return 'apt_theThao';
      if (/mam non|ke chuyen|doc dien cam|hat\s*-?\s*mua|\bmn\b/.test(norm)) return 'apt_mamNon';
      if (/san khau|dien anh|dien xuat|bieu dien|\bmua\b|hinh the/.test(norm)) {
        if (/2|hai/.test(norm) || (comboCode === 'S00' && idxInCombo === 2)) return 'apt_dienXuat2';
        return 'apt_dienXuat';
      }
      if (/tieng nga/.test(norm)) return 'russian';
      if (/tieng phap/.test(norm)) return 'french';
      if (/tieng trung/.test(norm)) return 'chinese';
      if (/tieng duc/.test(norm)) return 'german';
      if (/tieng nhat/.test(norm)) return 'japanese';
      if (/tieng han/.test(norm)) return 'korean';
      if (/tieng anh|ngoai ngu/.test(norm)) return 'english';
      if (/nang khieu|\bnk\b/.test(norm)) {
        if (comboCode.startsWith('H')) return idxInCombo === 2 ? 'apt_trangTri' : 'apt_hinhHoa';
        if (comboCode.startsWith('V')) return 'apt_veMyThuat';
        if (comboCode.startsWith('N')) return idxInCombo === 2 ? 'apt_thanhNhac' : 'apt_thamAm';
        if (comboCode.startsWith('T')) return 'apt_theThao';
        if (comboCode.startsWith('M')) return 'apt_mamNon';
        if (comboCode.startsWith('R')) return 'apt_baoChi';
        if (comboCode.startsWith('S')) return idxInCombo === 2 ? 'apt_dienXuat2' : 'apt_dienXuat';
      }
      return null;
    };

    const COMBO_MAP: Record<string, string[]> = {};
    for (const item of VERIFIED_COMBINATIONS_219) {
      const mappedKeys = (item.subjects || [])
        .slice(0, 3)
        .map((subj, sIdx) => mapSubjectLabelToKey(subj, sIdx, item.code))
        .filter((k): k is string => Boolean(k));
      if (mappedKeys.length === 3) {
        COMBO_MAP[item.code.toUpperCase()] = mappedKeys;
      }
    }
    // Explicit overrides for canonical X74 (Ngữ văn, Địa lý, GDKT&PL) & S00 distinct aptitude pair
    COMBO_MAP['X74'] = ['literature', 'geography', 'economicLegal'];
    COMBO_MAP['S00'] = ['literature', 'apt_dienXuat', 'apt_dienXuat2'];

    const allSubjectScores: Record<string, number | ''> = { ...scores, ...aptitudeScores };

    return combos.map((comboCode: string) => {
      const upperCode = comboCode.toUpperCase();
      const verifiedMeta = VERIFIED_COMBINATIONS_219.find((c) => c.code.toUpperCase() === upperCode);
      const isArts = Boolean(verifiedMeta?.category === 'NANG_KHIEU_KHAC' || /^[HVNTM RS]/.test(upperCode));
      let m1 = 0, m2 = 0, m3 = 0;
      let hasData = false;

      const mapping = COMBO_MAP[upperCode];
      if (mapping && mapping.length >= 3) {
        const [k1, k2, k3] = mapping;
        const v1 = allSubjectScores[k1];
        const v2 = allSubjectScores[k2];
        const v3 = allSubjectScores[k3];
        m1 = typeof v1 === 'number' ? v1 : 0;
        m2 = typeof v2 === 'number' ? v2 : 0;
        m3 = typeof v3 === 'number' ? v3 : 0;
        hasData = typeof v1 === 'number' && typeof v2 === 'number' && typeof v3 === 'number';
      }

      // If user typed an expected score directly, use it (block when invalid input)
      const typedScore = parseVietnameseScore(expectedScoreInput);
      const hasExpectedErr = Boolean(scoreValidationErrors.expectedScore);
      const hasTypedScore = !hasExpectedErr && typedScore !== null && typedScore >= 0 && typedScore <= 30;
      const hasComparableScore = hasTypedScore || hasData;
      const rawScore = hasTypedScore ? typedScore : (hasData ? Number((m1 + m2 + m3).toFixed(2)) : 0);
      const priorityRes = calculateEffectivePriority(basePriority, rawScore, 30);
      const effPriority = hasComparableScore ? priorityRes.effectivePriority : 0;
      const officialScore = hasComparableScore ? Number(Math.min(30, rawScore + effPriority).toFixed(2)) : null;

      return {
        code: comboCode,
        isArts,
        rawScore,
        effectivePriority: effPriority,
        officialScore,
        m1, m2, m3,
        hasData: hasComparableScore,
        hasSubjectScores: hasData
      };
    }).sort((a: any, b: any) => (b.officialScore ?? -1) - (a.officialScore ?? -1));
  }, [currentMajor, validCombosForMajor, scores, aptitudeScores, expectedScoreInput, scoreValidationErrors.expectedScore, basePriority]);

  // Top combo recommended
  const topCombo = evaluatedCombos[0] || null;

  // Keep all 300 schools visible while marking exact ngành/tổ hợp matches.
  const stratifiedSchools = useMemo(() => {
    const institutionsByCode = new Map(AUDITED_INSTITUTIONS_300.map((institution) => [institution.institution_code, institution]));
    const schoolQuery = schoolSearchQuery.trim().toLocaleLowerCase('vi');
    const weaknessNorm = careerWeaknesses.toLocaleLowerCase('vi');
    const avoidMedByWeakness = /(sợ máu|không chịu được máu|sợ bệnh viện)/.test(weaknessNorm);
    const visibleInstitutions = AUDITED_INSTITUTIONS_300.filter((institution) => {
      if (avoidMedByWeakness && institution.primary_sector === 'Y_DUOC_SUC_KHOE') return false;
      if (selectedLocationFilter !== 'ALL') {
        if (selectedLocationFilter.startsWith('REGION:')) {
          const targetReg = selectedLocationFilter.replace('REGION:', '');
          const allProvs = [institution.verified_province_city, ...(Array.isArray(institution.extraProvinces) ? institution.extraProvinces : [])].filter(Boolean);
          const instRegs = allProvs.map((p) => getRegionFromProvinceCity(p)).filter((r) => r !== 'UNKNOWN');
          if (!instRegs.includes(targetReg as any)) return false;
        } else {
          const targetProvKey = normalizeProvinceKey(selectedLocationFilter);
          const allProvs = [institution.verified_province_city, ...(Array.isArray(institution.extraProvinces) ? institution.extraProvinces : [])].filter(Boolean);
          const instProvKeys = allProvs.map((p) => normalizeProvinceKey(p)).filter(Boolean);
          if (!targetProvKey || !instProvKeys.some((pk) => pk === targetProvKey || pk.includes(targetProvKey) || targetProvKey.includes(pk))) {
            return false;
          }
        }
      } else if (!isAllRegionsSelected && selectedRegions.length > 0) {
        const instRegion = getRegionFromProvinceCity(institution.verified_province_city);
        if (!selectedRegions.includes(instRegion as any)) return false;
      }
      if (schoolQuery) {
        const searchableSchool = [institution.official_name, institution.institution_code, institution.verified_province_city]
          .join(' ')
          .toLocaleLowerCase('vi');
        if (!searchableSchool.includes(schoolQuery)) return false;
      }
      return true;
    });

    if (!currentMajor || !moetEligibility.eligibleForUniversity) {
      return { dream: [], target: [], safe: [], schools: [], hasScore: false, totalSchools: 0, matchingSchoolCount: 0, tuitionBenchmark: null };
    }

    const chosenCombo = selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : null);
    const visibleSchoolCodes = new Set(visibleInstitutions.map((institution) => institution.institution_code));
    const records = getMajorAdmissionRecords(currentMajor.codeTT09 || currentMajor.name, chosenCombo)
      .filter((record) => record.verification_status === 'VERIFIED_OFFICIAL' && visibleSchoolCodes.has(record.institution_code));
    const groups = new Map<string, { institution: any; cutoffs: number[] }>();

    for (const record of records) {
      const institution = institutionsByCode.get(record.institution_code);
      if (!institution) continue;

      const { score30 } = normalizeRecordCutoffToScale30(record);
      if (score30 === null) continue;

      const group = groups.get(record.institution_code) || { institution, cutoffs: [] };
      group.cutoffs.push(score30);
      groups.set(record.institution_code, group);
    }

    const selectedEvaluation = evaluatedCombos.find((combo: any) => combo.code === chosenCombo);
    const typedScore = parseVietnameseScore(expectedScoreInput);
    const hasExpectedErr = Boolean(scoreValidationErrors.expectedScore);
    const hasTypedScore = !hasExpectedErr && typedScore !== null && typedScore >= 0 && typedScore <= 30;
    const hasScore = hasTypedScore || Boolean(selectedEvaluation?.hasData);
    const userScore = hasTypedScore ? typedScore : selectedEvaluation?.officialScore;
    const tuitionBenchmark = getSectorTuitionBenchmark(currentMajor.sector);
    const dream: any[] = [];
    const target: any[] = [];
    const safe: any[] = [];

    for (const { institution, cutoffs } of groups.values()) {
      const orderedCutoffs = [...cutoffs].sort((a, b) => a - b);
      const middle = Math.floor(orderedCutoffs.length / 2);
      const benchmark = orderedCutoffs.length % 2
        ? orderedCutoffs[middle]
        : Number(((orderedCutoffs[middle - 1] + orderedCutoffs[middle]) / 2).toFixed(2));
      const margin = hasScore && typeof userScore === 'number'
        ? Number((userScore - benchmark).toFixed(2))
        : null;
      const item = {
        code: institution.institution_code,
        name: institution.official_name,
        city: institution.verified_province_city,
        benchmark: Number(benchmark.toFixed(2)),
        margin,
        sectorTuition: tuitionBenchmark?.avg2026_2027 ?? null,
        isBudgetOk: tuitionBenchmark?.avg2026_2027 != null && maxTuition != null
          ? tuitionBenchmark.avg2026_2027 <= maxTuition
          : null
      };

      if (!hasScore) target.push(item);
      else if (margin !== null && margin >= 1.5) safe.push(item);
      else if (margin !== null && margin >= -0.7) target.push(item);
      else dream.push(item);
    }

    const byCutoff = (a: any, b: any) => a.benchmark - b.benchmark;
    dream.sort(byCutoff);
    target.sort(hasScore ? (a: any, b: any) => Math.abs(a.margin) - Math.abs(b.margin) : byCutoff);
    safe.sort((a: any, b: any) => b.margin - a.margin);

    const matchedByCode = new Map<string, any>();
    safe.forEach((school) => matchedByCode.set(school.code, { ...school, tier: 'An toàn' }));
    target.forEach((school) => matchedByCode.set(school.code, { ...school, tier: hasScore ? 'Vừa sức' : '' }));
    dream.forEach((school) => matchedByCode.set(school.code, { ...school, tier: 'Mơ ước' }));

    const allSchools = visibleInstitutions.map((institution) => {
      const match = matchedByCode.get(institution.institution_code);
      return {
        code: institution.institution_code,
        name: institution.official_name,
        city: institution.verified_province_city,
        hasMajorData: Boolean(match),
        tier: match?.tier || '',
        benchmark: match?.benchmark ?? null,
        margin: match?.margin ?? null
      };
    });
    const schools = allSchools
      .filter((school) => schoolMatchFilter === 'ALL' || school.hasMajorData)
      .sort((a, b) => Number(b.hasMajorData) - Number(a.hasMajorData) || a.name.localeCompare(b.name, 'vi'));

    return {
      dream,
      target,
      safe,
      schools,
      hasScore,
      totalSchools: schools.length,
      matchingSchoolCount: matchedByCode.size,
      tuitionBenchmark
    };
  }, [currentMajor, selectedComboCode, topCombo, evaluatedCombos, expectedScoreInput, selectedRegions, selectedLocationFilter, isAllRegionsSelected, schoolSearchQuery, schoolMatchFilter, maxTuition, moetEligibility.eligibleForUniversity]);

  const suggestedSchoolCandidates = useMemo(
    () => stratifiedSchools.schools.filter((school) => school.hasMajorData).slice(0, 5),
    [stratifiedSchools.schools]
  );

  useEffect(() => {
    if (activeTab !== 'tab-university' || !selectedSchoolCode) return;
    const frame = window.requestAnimationFrame(() => {
      selectedSchoolDetailsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, selectedSchoolCode]);

  // Reset entire session
  const handleResetAll = () => {
    sfx.playUiClick();
    resetWorkspaceDossier();
    setHasMajorChoice(null);
    setStep1Phase('holland');
    setStep1Node('holland-pick');
    setActiveTab('tab-major');
  };

  const renderMoetBlockedAlertBanner = () => {
    if (moetEligibility.eligibleForUniversity) return null;
    return (
      <div
        role="alert"
        className="rounded-xl border-2 border-rose-500/80 bg-rose-950/75 p-4 sm:p-5 space-y-3 text-left shadow-lg"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1.5 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold text-rose-200">
                {moetEligibility.warningTitle}
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-900/90 border border-rose-400/50 text-[11px] font-mono font-bold text-rose-100">
                {moetEligibility.regulationRef}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-rose-100 leading-relaxed font-medium">
              {moetEligibility.warningMessage}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-amber-400/50 bg-amber-950/50 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase text-amber-200">
              Lộ trình thay thế phù hợp (Đã chặn gợi ý đỗ đại học)
            </span>
            {onNavigateToPathways && (
              <button
                type="button"
                onClick={() => {
                  sfx.playUiClick();
                  onNavigateToPathways();
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors"
              >
                Mở 05 Lao Động &amp; Phân Luồng →
              </button>
            )}
          </div>
          <p className="text-xs text-amber-100 leading-relaxed">
            {moetEligibility.alternativePathHint}
          </p>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-amber-400/40 text-amber-200">
              Cao đẳng chính quy (70% thực hành)
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-amber-400/40 text-amber-200">
              Trung cấp &amp; Học nghề (NĐ 238/2025)
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-amber-400/40 text-amber-200">
              Liên thông Đại học sau 2 năm
            </span>
          </div>
        </div>
      </div>
    );
  };

  if (hasMajorChoice === null) {
    return (
      <div className="career-flow fixed inset-x-0 bottom-0 top-16 sm:top-24 z-20 flex items-center justify-center overflow-y-auto px-4 py-6 text-slate-100">
        <section
          aria-labelledby="startup-major-question"
          className="w-full max-w-2xl p-6 sm:p-10 bg-[#0E1117] border border-slate-800 rounded-2xl text-center"
        >
          <h1 id="startup-major-question" className="text-2xl sm:text-4xl font-bold text-white">
            Bạn đã xác định được ngành chưa?
          </h1>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setHasMajorChoice('YES');
                setStep1Phase('profile');
                if (onNavigateToCombos) {
                  onNavigateToCombos();
                } else {
                  setActiveTab('tab-combo');
                }
              }}
              className="px-5 py-3 border border-blue-500 bg-blue-950/70 text-white font-bold hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer"
            >
              Có
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.playUiClick();
                setHasMajorChoice('NO');
                setStep1Phase('holland');
                setStep1Node('holland-pick');
                setActiveTab('tab-major');
              }}
              className="px-5 py-3 border border-slate-700 bg-[#141923] text-slate-200 font-bold hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
            >
              Chưa
            </button>
          </div>
        </section>
      </div>
    );
  }

  const enteredCulturalScoresCount = Object.values(scores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
  const enteredAptitudeScoresCount = Object.values(aptitudeScores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
  const totalScoresCount = enteredCulturalScoresCount + enteredAptitudeScoresCount;
  const hasHollandData = Boolean(dominantRiasec);
  const hasTraitsData = Boolean(
    mbtiType.trim() ||
    careerInterests.trim() ||
    careerStrengths.trim() ||
    careerWeaknesses.trim() ||
    selectedWorkValues.length > 0
  );
  const hasScoresData = totalScoresCount > 0;
  const isHollandDone = hasHollandData;
  const isTraitsDone = hasTraitsData;
  const isScoresDone = hasScoresData;
  const readyInputsCount = (hasHollandData ? 1 : 0) + (hasTraitsData ? 1 : 0) + (hasScoresData ? 1 : 0);

  return (
    <div className="career-flow w-full max-w-6xl mx-auto px-3 sm:px-6 pt-4 pb-8 font-sans text-slate-100 space-y-6">

      {/* =========================================================================
          BƯỚC 1: XÁC ĐỊNH NGÀNH HỌC
          ========================================================================= */}
      {activeTab === 'tab-major' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-40 sm:scroll-mt-36">
          {(hasMajorChoice === 'YES' || hasMajorChoice === 'NO') && (
            <div className="space-y-6">
              {/* THANH TIẾN TRÌNH CỐ VẤN 4 BƯỚC */}
              <div className="rounded-2xl border border-slate-800 bg-[#0B0F19] p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div className="w-full lg:w-auto min-w-0">
                  <span className="text-[11px] font-mono font-bold text-blue-400 uppercase tracking-wider block">
                    CỐ VẤN TUYỂN SINH · 4 BƯỚC CHẨN ĐOÁN
                  </span>
                  <div className="mt-2 flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-2 text-xs font-mono pb-0.5">
                    {[
                      {
                        step: 1,
                        label: '1. Holland',
                        active: step1Node === 'holland-pick' || step1Node === 'holland-input',
                        done: isHollandDone,
                        target: 'holland-pick' as Step1NodeKey
                      },
                      {
                        step: 2,
                        label: '2. Tính cách & Sở thích',
                        active: step1Node === 'mbti-pick' || step1Node === 'mbti-input' || step1Node === 'traits-input',
                        done: isTraitsDone,
                        target: 'mbti-pick' as Step1NodeKey
                      },
                      {
                        step: 3,
                        label: '3. Điểm số',
                        active: step1Node === 'scores-pick' || step1Node === 'scores-input',
                        done: isScoresDone,
                        target: 'scores-pick' as Step1NodeKey
                      },
                      {
                        step: 4,
                        label: '4. Chẩn đoán',
                        active: step1Node === 'diagnose-card',
                        done: hasAnalyzedMajor && readyInputsCount > 0,
                        target: 'diagnose-card' as Step1NodeKey
                      }
                    ].map((item) => (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node(item.target);
                          if (item.target === 'diagnose-card') {
                            setMajorRevealWave((w) => w + 1);
                          }
                        }}
                        className={`relative shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg border font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                          item.active
                            ? 'text-white border-transparent'
                            : item.done
                            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:border-emerald-400'
                            : 'bg-[#121723] border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                        }`}
                      >
                        {item.active && (
                          <motion.span
                            layoutId="home-stepper-active"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-lg bg-blue-600 border border-blue-500 shadow-sm"
                          />
                        )}
                        {item.done && !item.active && <span className="relative z-10 text-emerald-400">✓</span>}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetCleanDossier}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold font-mono cursor-pointer transition-all inline-flex items-center gap-1.5"
                    title="Xóa dữ liệu đã nhập để bắt đầu hồ sơ học sinh mới"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm mới hồ sơ trắng</span>
                  </button>
                  <div className="px-3 py-2 rounded-xl bg-[#141923] border border-slate-700 text-xs font-mono">
                    <span className="text-slate-300 mr-1.5">Đã nạp:</span>
                    <strong className={readyInputsCount > 0 ? 'text-emerald-400' : 'text-amber-500'}>
                      {readyInputsCount}/3
                    </strong>
                  </div>
                </div>
              </div>

              <AnimatePresence mode="wait" custom={stepDirection}>
                <motion.div
                  key={step1Node}
                  custom={stepDirection}
                  initial={{ opacity: 0, x: stepDirection * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: stepDirection * -14 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="space-y-6"
                >

              {/* =========================================================================
                  TRANG 1: 3 LÁ BÀI MẬT MÃ HOLLAND (60 CÂU HỎI / TỰ CHỈNH NHANH / BỎ QUA)
                  ========================================================================= */}
              {step1Node === 'holland-pick' && (
                <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#0F1424] via-[#0B0F1A] to-[#080B12] p-6 sm:p-10 shadow-2xl space-y-8">
                  <div className="text-center space-y-2 max-w-2xl mx-auto">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-blue-950/80 text-blue-300 border border-blue-500/30 inline-block">
                      BƯỚC 1 / 4 · MẬT MÃ HOLLAND (RIASEC)
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                      Khám Phá Mật Mã Thiên Hướng Nghề Nghiệp
                    </h2>
                    <p className="text-sm text-slate-300">
                      Chọn 1 trong 3 lá bài dưới đây để xác định Mật mã Holland của bạn hoặc chuyển nhanh sang bước tiếp theo.
                    </p>
                    {dominantRiasec && (
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-xs font-mono font-bold text-emerald-300">
                          ✓ Hiện đang có mã Holland: {dominantRiasec}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-4xl mx-auto">
                    {/* LÁ BÀI 1: 60 CÂU HỎI */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setRiasecMode('survey');
                        setStep1Node('holland-input');
                      }}
                      className="group rounded-2xl border-2 border-blue-500/40 bg-[#121829] hover:bg-[#172038] hover:border-blue-400 p-6 text-left flex flex-col justify-between min-h-[260px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-blue-300 uppercase">Lá bài 01</span>
                          <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-200 border border-blue-500/40 text-[10px] font-mono font-bold">
                            Chuẩn O*NET
                          </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-2xl">
                          📋
                        </div>
                        <h3 className="text-lg font-extrabold text-white leading-snug">
                          60 Câu Hỏi Mật Mã Holland
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Làm trọn bộ khảo sát 60 câu chuẩn quốc tế O*NET IPSF để đo chính xác 6 nhóm R-I-A-S-E-C.
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center text-xs font-bold text-blue-300 group-hover:text-white">
                        Mở 60 câu hỏi →
                      </span>
                    </button>

                    {/* LÁ BÀI 2: TỰ CHỈNH NHANH */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setRiasecMode('sliders');
                        setStep1Node('holland-input');
                      }}
                      className="group rounded-2xl border-2 border-cyan-500/40 bg-[#121829] hover:bg-[#162235] hover:border-cyan-400 p-6 text-left flex flex-col justify-between min-h-[260px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-cyan-300 uppercase">Lá bài 02</span>
                          <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-200 border border-cyan-500/40 text-[10px] font-mono font-bold">
                            Nhanh 15 giây
                          </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-2xl">
                          ⚡
                        </div>
                        <h3 className="text-lg font-extrabold text-white leading-snug">
                          Tự Chỉnh Nhanh 6 Miền
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Kéo thanh điểm 0–100 hoặc chọn bộ mẫu có sẵn (STEM, Kinh doanh, Sáng tạo, Xã hội).
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center text-xs font-bold text-cyan-300 group-hover:text-white">
                        Tự chỉnh nhanh →
                      </span>
                    </button>

                    {/* LÁ BÀI 3: BỎ QUA */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="group rounded-2xl border-2 border-slate-700 bg-[#111520] hover:bg-[#171d2c] hover:border-slate-500 p-6 text-left flex flex-col justify-between min-h-[260px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-slate-400 uppercase">Lá bài 03</span>
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-mono">
                            Tùy chọn
                          </span>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                          <SkipForward className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-100 leading-snug">
                          Bỏ Qua Bước Này
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Chuyển thẳng sang bước chọn nhóm tính cách (MBTI) cùng Sở thích &amp; Điểm yếu.
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center text-xs font-bold text-slate-300 group-hover:text-white">
                        Bỏ qua sang Bước 2 →
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 2A: CHỌN NHÓM TÍNH CÁCH MBTI (4 LÁ BÀI: CÁCH 1, CÁCH 2, CÁCH 3 & BỎ QUA)
                  ========================================================================= */}
              {step1Node === 'mbti-pick' && (
                <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#131320] via-[#0B0F1A] to-[#080B12] p-6 sm:p-10 shadow-2xl space-y-8">
                  <div className="text-center space-y-2 max-w-2xl mx-auto">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/30 inline-block">
                      BƯỚC 2 / 4 · CHỌN NHÓM TÍNH CÁCH TRƯỚC KHI NHẬP SỞ THÍCH
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                      Xác Định Nhóm Tính Cách MBTI
                    </h2>
                    <p className="text-sm text-slate-300">
                      Trước khi ghi Sở thích &amp; Điểm yếu, chọn 1 trong 4 lá bài bên dưới để xác định tính cách hoặc bỏ qua.
                    </p>
                    {mbtiType && (
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-950/70 border border-amber-500/40 text-xs font-mono font-bold text-amber-300">
                          ✓ Hiện đang chọn: {mbtiType}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
                    {/* LÁ BÀI 1: CÁCH 1 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('axes');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-2xl border-2 border-amber-500/40 bg-[#141724] hover:bg-[#1b1f31] hover:border-amber-400 p-5 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-amber-300 uppercase block">Cách 1 · 4 Trục</span>
                        <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                          <Scale className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-extrabold text-white leading-snug">
                          Tự phân biệt 4 Trục Đối Cực
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Chọn nhanh từng cặp E/I · S/N · T/F · J/P có mô tả rõ ràng.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center text-xs font-bold text-amber-300 group-hover:text-white">
                        Chọn Cách 1 →
                      </span>
                    </button>

                    {/* LÁ BÀI 2: CÁCH 2 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('quiz');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-2xl border-2 border-amber-500/40 bg-[#141724] hover:bg-[#1b1f31] hover:border-amber-400 p-5 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-amber-300 uppercase block">Cách 2 · Trắc nghiệm</span>
                        <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                          <ClipboardList className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-extrabold text-white leading-snug">
                          Bài kiểm tra 12 câu tình huống
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Trả lời 12 tình huống thực tế để hệ thống chấm tự động mã MBTI.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center text-xs font-bold text-amber-300 group-hover:text-white">
                        Chọn Cách 2 →
                      </span>
                    </button>

                    {/* LÁ BÀI 3: CÁCH 3 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('select');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-2xl border-2 border-amber-500/40 bg-[#141724] hover:bg-[#1b1f31] hover:border-amber-400 p-5 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-amber-300 uppercase block">Cách 3 · Chọn nhanh</span>
                        <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300">
                          <Target className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-extrabold text-white leading-snug">
                          Chọn sẵn trong 16 nhóm MBTI
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Dành cho bạn đã biết sẵn mã tính cách của mình (như ESTP, INTJ, ESFJ...).
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center text-xs font-bold text-amber-300 group-hover:text-white">
                        Chọn Cách 3 →
                      </span>
                    </button>

                    {/* LÁ BÀI 4: BỎ QUA */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setMbtiType('');
                        setPanoramaReport(null);
                        setStep1Node('traits-input');
                      }}
                      className="group rounded-2xl border-2 border-slate-700 bg-[#111520] hover:bg-[#171d2c] hover:border-slate-500 p-5 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-slate-400 uppercase block">Cách 4 · Bỏ qua</span>
                        <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                          <SkipForward className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-extrabold text-slate-100 leading-snug">
                          Bỏ qua chọn tính cách
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Đi thẳng tới phần nhập Sở thích, Thế mạnh &amp; Điểm yếu của bạn.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center text-xs font-bold text-slate-300 group-hover:text-white">
                        Bỏ qua tới Sở thích →
                      </span>
                    </button>
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('holland-pick');
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                    >
                      ← Quay lại Bước 1 (Mật mã Holland)
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 3A: CHỌN NHẬP ĐIỂM HOẶC BỎ QUA (2 LÁ BÀI)
                  ========================================================================= */}
              {step1Node === 'scores-pick' && (
                <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#0E1824] via-[#0B0F1A] to-[#080B12] p-6 sm:p-10 shadow-2xl space-y-8">
                  <div className="text-center space-y-2 max-w-2xl mx-auto">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 inline-block">
                      BƯỚC 3 / 4 · ĐIỂM SỐ &amp; NĂNG KHIẾU
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                      Nhập Điểm Học Tập Để Đối Chiếu Ngưỡng Đỗ
                    </h2>
                    <p className="text-sm text-slate-300">
                      Chọn nhập bảng điểm / điểm dự kiến để tính điểm các tổ hợp hoặc bỏ qua để đi tới lá bài Chẩn đoán.
                    </p>
                    {isScoresDone && (
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-xs font-mono font-bold text-emerald-300">
                          ✓ Hiện đã nạp {totalScoresCount} môn có điểm
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setStep1Node('scores-input');
                      }}
                      className="group rounded-2xl border-2 border-cyan-500/40 bg-[#121829] hover:bg-[#162235] hover:border-cyan-400 p-6 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-cyan-300 uppercase block">Lá bài 01 · Nhập điểm</span>
                        <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
                          <BarChart3 className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-extrabold text-white leading-snug">
                          Chọn Nhập Điểm Số &amp; Năng Khiếu
                        </h3>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Nhập nhanh 1 cột điểm TB hoặc bảng điểm 6 học kỳ cùng các môn năng khiếu để tính {VERIFIED_COMBINATIONS_219.length} tổ hợp.
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center text-xs font-bold text-cyan-300 group-hover:text-white">
                        Mở bảng nhập điểm →
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('diagnose-card');
                      }}
                      className="group rounded-2xl border-2 border-slate-700 bg-[#111520] hover:bg-[#171d2c] hover:border-slate-500 p-6 text-left flex flex-col justify-between min-h-[240px] transition-all duration-200 hover:-translate-y-1 shadow-xl cursor-pointer"
                    >
                      <div className="space-y-3">
                        <span className="text-xs font-mono font-bold text-slate-400 uppercase block">Lá bài 02 · Tùy chọn</span>
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
                          <SkipForward className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-100 leading-snug">
                          Bỏ Qua Bước Điểm Số
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Chuyển thẳng tới lá bài Chẩn đoán dựa trên Mật mã Holland, MBTI và Sở thích đã chọn.
                        </p>
                      </div>
                      <span className="mt-5 inline-flex items-center text-xs font-bold text-slate-300 group-hover:text-white">
                        Bỏ qua tới Chẩn đoán →
                      </span>
                    </button>
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('traits-input');
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                    >
                      ← Quay lại Sở thích &amp; Điểm yếu
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 4: 1 LÁ BÀI DUY NHẤT — CHẨN ĐOÁN + KẾT QUẢ 9 NGÀNH
                  ========================================================================= */}
              {step1Node === 'diagnose-card' && (
                <div className="space-y-6">
                  <div className="rounded-3xl border border-slate-800 bg-gradient-to-b from-[#0F1426] via-[#0B0F1A] to-[#080B12] p-6 sm:p-10 shadow-2xl space-y-6 text-center">
                    <div className="space-y-2 max-w-xl mx-auto">
                      <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-indigo-950/80 text-indigo-300 border border-indigo-500/40 inline-block">
                        BƯỚC 4 / 4 · TỔNG HỢP HỒ SƠ
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                        Sẵn Sàng Chẩn Đoán Ngành Phù Hợp
                      </h2>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs font-mono">
                        <span className={`px-2.5 py-1 rounded-lg border ${isHollandDone ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300' : 'bg-[#121723] border-slate-800 text-slate-400'}`}>
                          Holland: {dominantRiasec || 'Bỏ qua'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg border ${mbtiType ? 'bg-amber-950/60 border-amber-500/40 text-amber-300' : 'bg-[#121723] border-slate-800 text-slate-400'}`}>
                          MBTI: {mbtiType || 'Bỏ qua'}
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg border ${isScoresDone ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300' : 'bg-[#121723] border-slate-800 text-slate-400'}`}>
                          Điểm: {isScoresDone ? `${totalScoresCount} môn` : 'Bỏ qua'}
                        </span>
                      </div>
                    </div>

                    {/* 1 LÁ BÀI DUY NHẤT: CHẨN ĐOÁN */}
                    <div className="max-w-sm mx-auto">
                      <button
                        type="button"
                        disabled={isAnalyzingWithGemini}
                        onClick={() => {
                          sfx.playUiClick();
                          handleRunGeminiAnalysis();
                        }}
                        className={`w-full rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[290px] border-2 transition-all duration-300 shadow-2xl cursor-pointer hover:-translate-y-1 relative overflow-hidden ${
                          isAnalyzingWithGemini
                            ? 'bg-blue-950/90 border-blue-400 text-blue-100 ring-4 ring-blue-500/25'
                            : hasAnalyzedMajor && readyInputsCount > 0
                            ? 'bg-gradient-to-b from-emerald-950/90 via-[#07261a] to-[#04140d] border-emerald-400 text-white ring-4 ring-emerald-500/25'
                            : 'bg-gradient-to-b from-indigo-950 via-[#101836] to-[#080d1e] border-indigo-400 text-white ring-4 ring-indigo-500/25 hover:border-indigo-300'
                        }`}
                      >
                        {isAnalyzingWithGemini ? (
                          <>
                            <Loader2 className="w-12 h-12 animate-spin text-blue-400 mb-4" />
                            <span className="text-xl font-extrabold text-white">Đang chẩn đoán...</span>
                            <span className="text-xs font-mono text-blue-300 mt-2">
                              Đang đối chiếu Holland, MBTI, Sở thích &amp; Điểm số
                            </span>
                          </>
                        ) : hasAnalyzedMajor && readyInputsCount > 0 ? (
                          <>
                            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-3xl mb-4">
                              ✓
                            </div>
                            <span className="text-2xl font-extrabold tracking-wide text-white">
                              CHẨN ĐOÁN LẠI
                            </span>
                            <span className="mt-2 px-3 py-1 rounded-full bg-emerald-900/70 border border-emerald-400/40 text-xs font-mono font-bold text-emerald-300">
                              ✓ Đã xuất 9 ngành gợi ý bên dưới
                            </span>
                            <span className="mt-3 text-xs text-slate-300">
                              Bấm vào lá bài để chạy lại phân tích mới
                            </span>
                          </>
                        ) : (
                          <>
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/30">
                              <Zap className="w-8 h-8" />
                            </div>
                            <span className="text-2xl font-extrabold tracking-wide text-white">
                              CHẨN ĐOÁN
                            </span>
                            <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                              Bấm vào lá bài duy nhất này để phân tích toàn bộ hồ sơ và đề xuất 9 ngành tiềm năng nhất.
                            </p>
                            <span className="mt-4 px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold">
                              Bắt đầu chẩn đoán →
                            </span>
                          </>
                        )}
                      </button>
                    </div>

                    {isOffline && (
                      <div className="mx-auto max-w-lg rounded-xl border border-amber-500/40 bg-amber-950/25 px-3.5 py-2 text-xs text-amber-200 flex items-center justify-center gap-2">
                        <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>Đang ngoại tuyến — hệ thống tự động đối chiếu bằng Cơ sở dữ liệu 300 trường &amp; O*NET cục bộ.</span>
                      </div>
                    )}

                    {analysisError && (
                      <div className="mx-auto max-w-lg rounded-xl border border-amber-500/40 bg-amber-950/25 px-3.5 py-2.5 text-xs text-amber-200 flex flex-wrap items-center justify-center gap-2.5">
                        <span className="font-medium">{analysisError}</span>
                        <button
                          type="button"
                          onClick={handleRunGeminiAnalysis}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-bold cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Thử chẩn đoán lại</span>
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => triggerBackWithShutter('Chọn Điểm Số', () => setStep1Node('scores-pick'))}
                        className="px-4 py-2 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                      >
                        ← Quay lại Điểm số
                      </button>
                      {readyInputsCount === 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playUiClick();
                            setStep1Node('holland-pick');
                          }}
                          className="px-4 py-2 rounded-xl border border-blue-500/40 bg-blue-950/40 text-xs font-semibold text-blue-300 hover:text-white cursor-pointer"
                        >
                          Nạp lại từ Bước 1 →
                        </button>
                      )}
                    </div>
                  </div>

                  {/* KHI ĐÃ CHẨN ĐOÁN XONG: HIỂN THỊ KẾT QUẢ ĐẦY ĐỦ */}
                  {hasAnalyzedMajor && (
                    <div className="rounded-2xl border border-blue-500/40 bg-[#0E1117] p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
                            <h3 className="text-lg font-bold text-white">
                              {diagnosisUsedRealAI
                                ? 'Kết quả phân tích & Đề xuất 9 ngành tiềm năng từ AI'
                                : 'Kết quả phân tích & Đề xuất 9 ngành tiềm năng (CSDL chuẩn hóa)'}
                            </h3>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">
                            Phân tích cá nhân hóa đa chiều (Sở thích + Năng lực + Điểm yếu + Bảng điểm + Mật mã Holland).
                          </p>
                        </div>
                        {/* Thang đo cơ cấu tỷ trọng RIASEC vs Năng lực học tập */}
                        <div className="p-2.5 rounded-xl bg-[#141923] border border-slate-800 text-xs font-mono space-y-1">
                          <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <span>⚖️ Thang đo tỷ trọng gợi ý:</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px]">
                            <span className="text-blue-300 font-semibold">Sở thích &amp; Thế mạnh: <strong>40%</strong></span>
                            <span className="text-slate-600 hidden sm:inline">|</span>
                            <span className="text-emerald-300 font-semibold">Điểm số học tập: <strong>35%</strong></span>
                            <span className="text-slate-600 hidden sm:inline">|</span>
                            <span className="text-amber-300 font-semibold">Mật mã Holland: <strong>25%</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* TÓM TẮT ĐÁNH GIÁ HỒ SƠ TỪ AI NẾU CÓ */}
                      {renderMoetBlockedAlertBanner()}
                      {geminiDiagnosis?.user_profile_summary && (
                        <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs sm:text-sm text-slate-200 leading-relaxed flex items-start gap-2.5">
                          <span className="text-base text-blue-400 mt-0.5">🧠</span>
                          <div>
                            <span className="font-bold text-blue-300 font-mono block text-xs uppercase tracking-wider mb-0.5">
                              {diagnosisUsedRealAI ? 'Nhận định chuyên sâu từ Cố vấn AI:' : 'Nhận định tổng hợp từ CSDL Chuẩn hóa:'}
                            </span>
                            <p>{geminiDiagnosis.user_profile_summary}</p>
                          </div>
                        </div>
                      )}

                      {/* Ô TRA CỨU: NHẬP TÊN HOẶC MÃ NGÀNH */}
                      <div className="space-y-2">
                        <label htmlFor="major-search-input" className="sr-only">Nhập tên hoặc mã ngành</label>
                        <input
                          id="major-search-input"
                          type="search"
                          value={majorSearchQuery}
                          onChange={(e) => setMajorSearchQuery(e.target.value)}
                          placeholder="Tra cứu nhanh ngành: Nhập tên hoặc mã ngành chính thức..."
                          className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#0A0D14] px-4 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                        />

                        {majorSearchQuery.trim() && (
                          <div data-lenis-prevent className="p-3 rounded-xl border border-slate-700 bg-[#0E1117] max-h-64 overflow-y-auto space-y-2">
                            {filteredSearchedMajors.length > 0 ? (
                              filteredSearchedMajors.map((m) => (
                                <div
                                  key={m.id || m.codeTT09}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSelectMajor(getSelectableMajorKey(m), 'tab-combo');
                                  }}
                                  className="p-2.5 rounded-lg bg-[#141923] hover:bg-blue-900/30 border border-slate-800 hover:border-blue-500/50 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                                >
                                  <div className="min-w-0">
                                    <span className="font-bold text-white text-sm">{m.name}</span>
                                    <span className="text-xs text-slate-400 ml-2 font-mono">Mã {m.codeTT09}</span>
                                    {m.institutionCodes?.length > 0 && (
                                      <span className="text-[11px] text-emerald-400 ml-2 font-mono">· {m.institutionCodes.length} trường</span>
                                    )}
                                  </div>
                                  <span className="text-xs text-blue-400 font-bold shrink-0">Chọn ngành này →</span>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-slate-400 py-2 text-center">Không tìm thấy ngành khớp với từ khóa.</p>
                            )}
                          </div>
                        )}
                      </div>

                      {(() => {
                        const enteredScoresNumeric = Object.values(scores).filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v >= 0);
                        const fallbackAcadPct = enteredScoresNumeric.length > 0
                          ? Math.round((enteredScoresNumeric.reduce((s, n) => s + n, 0) / enteredScoresNumeric.length) * 10)
                          : 0;
                        const rankedFallbackMajors: AIGeneratedMajorRecommendation[] = rankedMajors.slice(0, 15).map((m: any, idx: number) => {
                          const realRiasec = typeof m.interestSimilarityIndex === 'number' && m.interestSimilarityIndex > 0
                            ? Math.round(m.interestSimilarityIndex)
                            : (hasHollandData ? Math.max(62, 88 - idx * 3) : 0);
                          const realAcad = typeof m.bestComboScore === 'number' && m.bestComboScore >= 0
                            ? Math.round((m.bestComboScore / 30) * 100)
                            : fallbackAcadPct;
                          const composite = realRiasec > 0 && realAcad > 0
                            ? Math.round(realRiasec * 0.55 + realAcad * 0.45)
                            : (realRiasec || realAcad || Math.max(70, 92 - idx * 3));
                          const normalizedScore = Math.max(55, Math.min(99, composite));
                          const scoreTier = normalizedScore >= 80
                            ? 'Khuyến nghị hàng đầu'
                            : normalizedScore >= 65
                            ? 'Tiềm năng cao'
                            : 'Phù hợp tiềm năng';
                          return {
                            id: getSelectableMajorKey(m) || m.name,
                            name: m.name,
                            codeTT09: m.codeTT09,
                            reason: m.fitReason || 'Ngành đào tạo phù hợp với thế mạnh học tập cá nhân.',
                            advantages: Array.isArray(m.advantages) && m.advantages.length > 0 ? m.advantages : ['Khớp định hướng năng lực trong hồ sơ hiện tại'],
                            considerations: Array.isArray(m.considerations) && m.considerations.length > 0 ? m.considerations : ['Đối chiếu tổ hợp và điểm chuẩn trường mục tiêu'],
                            suitableCombos: Array.isArray(m.popularCombos) && m.popularCombos.length > 0 ? m.popularCombos : ['A00', 'A01', 'D01'],
                            matchScore: normalizedScore,
                            matchTier: scoreTier,
                            riasecMatch: realRiasec,
                            academicMatch: realAcad
                          } as AIGeneratedMajorRecommendation;
                        });
                        const mergedMajors = (() => {
                          const toCanonKey = (m: any) => {
                            const code = String(m.codeTT09 || '').trim();
                            if (/^\d{7}$/.test(code)) return `code:${code}`;
                            const folded = String(m.name || '')
                              .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
                            if (folded === 'cong nghe phan mem') return 'code:7480103';
                            return `name:${folded}`;
                          };
                          const pool: AIGeneratedMajorRecommendation[] = [];
                          const seen = new Set<string>();
                          for (const item of [...aiGeneratedMajors, ...rankedFallbackMajors]) {
                            const key = toCanonKey(item);
                            if (seen.has(key)) continue;
                            seen.add(key);
                            pool.push(item);
                          }
                          return pool
                            .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
                            .slice(0, 9);
                        })();
                        const displayMajors = readyInputsCount === 0 ? [] : mergedMajors;

                        if (displayMajors.length === 0) {
                          return (
                            <p className="text-base text-slate-300 py-4 text-center">
                              Chưa có dữ liệu đề xuất. Hãy bổ sung ít nhất 1 trong 3 nguồn dữ liệu (Sở thích, Holland hoặc Điểm số) rồi bấm “Chẩn đoán”.
                            </p>
                          );
                        }

                        return (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {displayMajors.slice(0, 3).map((major, index) => {
                                const matchScore = typeof major.matchScore === 'number' && major.matchScore > 0 ? major.matchScore : 75;
                                const isTopTier = matchScore >= 80;
                                const isHighTier = matchScore >= 65 && matchScore < 80;
                                const tierBadge = isTopTier
                                  ? 'Khuyến nghị hàng đầu'
                                  : isHighTier
                                  ? 'Tiềm năng cao'
                                  : 'Phù hợp tiềm năng';
                                const tierClass = isTopTier
                                  ? 'bg-blue-950/70 border-blue-500/50 text-blue-300'
                                  : isHighTier
                                  ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                                  : 'bg-purple-950/70 border-purple-500/50 text-purple-300';
                                const riasecScore = typeof major.riasecMatch === 'number' ? major.riasecMatch : 0;
                                const academicScore = typeof major.academicMatch === 'number' ? major.academicMatch : 0;
                                const selectableKey = getSelectableMajorKey(major);
                                const prospect = resolveAuditedCareerProspects(major.name, 'NX_PORTAL');

                                return (
                                  <MajorPixelReveal
                                    key={selectableKey || major.name || index}
                                    revealKey={`${majorRevealWave}-${selectableKey || major.name || index}`}
                                    cardIndex={index}
                                    className="rounded-xl flex flex-col justify-between"
                                  >
                                    <div className="h-full rounded-xl border border-slate-700 bg-[#141923] p-4 space-y-3 flex flex-col justify-between hover:border-blue-500/50 transition-colors">
                                      <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-bold text-blue-300 font-mono whitespace-nowrap">Gợi ý {index + 1}</span>
                                          <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold border whitespace-nowrap ${tierClass}`}>
                                            {tierBadge} ({matchScore}%)
                                          </span>
                                        </div>

                                        <div>
                                          <h4 className="text-lg font-bold text-white">{major.name.replace(/\s*\([^)]*ngoài danh mục[^)]*\)/gi, '').trim()}</h4>
                                          <span className="text-xs font-mono text-slate-400 block mt-0.5">
                                            {(() => {
                                              const dedupCombos = Array.from(new Set((major.suitableCombos || []).map((c: string) => String(c || '').trim().toUpperCase()).filter(Boolean)));
                                              return `Mã ngành: ${major.codeTT09 || 'Chính thức'}${dedupCombos.length ? ` · Tổ hợp: ${dedupCombos.join(', ')}` : ''}`;
                                            })()}
                                          </span>
                                        </div>

                                        <ExpandableText
                                          text={String(major.reason || '').replace(/(^|[\s,(/:–-])tiếng Anh\b/g, '$1Tiếng Anh')}
                                          maxLines={2}
                                          charThreshold={120}
                                          className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans"
                                        />

                                        {major.advantages && major.advantages.length > 0 && (
                                          <div className="space-y-1 pt-1 border-t border-slate-800">
                                            <span className="text-[11px] font-bold text-emerald-400 font-mono uppercase tracking-wider block">Ưu thế cá nhân:</span>
                                            <ul className="text-xs text-slate-300 space-y-1">
                                              {major.advantages.map((adv: string, i: number) => (
                                                <li key={i} className="flex items-start gap-1.5">
                                                  <span className="text-emerald-400">✓</span>
                                                  <span>{String(adv || '').replace(/(^|[\s,(/:–-])tiếng Anh\b/g, '$1Tiếng Anh')}</span>
                                                </li>
                                              ))}
                                            </ul>
                                          </div>
                                        )}

                                        {major.considerations && major.considerations.length > 0 && (
                                          <div className="space-y-1 pt-1 border-t border-slate-800">
                                            <span className="text-[11px] font-bold text-amber-400 font-mono uppercase tracking-wider block">Lưu ý thích ứng:</span>
                                            <ul className="text-xs text-slate-300 space-y-1">
                                              {major.considerations
                                                .filter((con: string) => !/^\d{7}$/.test(String(major.codeTT09 || '')) || !/ngoài danh mục|không gán mã ngành|không gắn mã ngành/i.test(String(con || '')))
                                                .map((con: string, i: number) => (
                                                  <li key={i} className="flex items-start gap-1.5">
                                                    <span className="text-amber-400">!</span>
                                                    <span>{String(con || '').replace(/(^|[\s,(/:–-])tiếng Anh\b/g, '$1Tiếng Anh')}</span>
                                                  </li>
                                                ))}
                                            </ul>
                                          </div>
                                        )}

                                        <div className="pt-2 border-t border-slate-800 space-y-1.5">
                                          <div className="flex items-start justify-between gap-2 text-[11px] font-mono">
                                            <span className="text-emerald-400 font-bold flex items-center gap-1.5 min-w-0">
                                              <Briefcase className="w-3.5 h-3.5 shrink-0" />
                                              <span className="text-slate-300 font-normal truncate">{prospect.sectorTitle}</span>
                                            </span>
                                            {prospect.salaryRange && (
                                              <span className="text-cyan-300 font-bold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40 whitespace-nowrap shrink-0">
                                                {prospect.salaryRange.fresher}
                                              </span>
                                            )}
                                          </div>
                                          <div className="text-[11px] text-slate-400">
                                            <span className="text-slate-300 font-semibold">Vị trí: </span>
                                            <span>{prospect.directlyRelatedJobs.slice(0, 2).join(' • ')}</span>
                                          </div>
                                        </div>

                                        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                                          <span>RIASEC: <strong className="text-amber-300">{riasecScore}%</strong></span>
                                          <span>Năng lực học tập: <strong className="text-emerald-300">{academicScore}%</strong></span>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleSelectMajor(getSelectableMajorKey(major), 'tab-combo')}
                                        className="min-h-11 w-full rounded-lg bg-blue-600 px-4 text-base font-bold text-white hover:bg-blue-500 transition-colors cursor-pointer mt-3 flex items-center justify-center gap-1.5 shadow-md"
                                      >
                                        <span>Chọn ngành này →</span>
                                      </button>
                                    </div>
                                  </MajorPixelReveal>
                                );
                              })}
                            </div>

                            {displayMajors.length > 3 && (
                              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                                <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                                  6 Ngành Tiềm Năng Bổ Sung (Hạng 4 – 9)
                                </div>
                                <div className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-[#141923] overflow-hidden">
                                  {displayMajors.slice(3).map((major, extraIdx) => {
                                    const rankNum = extraIdx + 4;
                                    const selectableKey = getSelectableMajorKey(major) || major.name || `extra-${rankNum}`;
                                    const matchScore = typeof major.matchScore === 'number' && major.matchScore > 0 ? major.matchScore : 70;
                                    const isRowOpen = !!expandedMajorKeys[selectableKey];
                                    const dedupCombos = Array.from(new Set((major.suitableCombos || []).map((c: string) => String(c || '').trim().toUpperCase()).filter(Boolean)));
                                    const prospect = resolveAuditedCareerProspects(major.name, 'NX_PORTAL');

                                    return (
                                      <div key={selectableKey} className="p-3.5 hover:bg-slate-800/25 transition-colors">
                                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                                          <div className="min-w-0 flex-1 space-y-0.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                              <span className="text-[11px] font-mono font-bold text-slate-400 whitespace-nowrap">Gợi ý {rankNum}</span>
                                              <span className="text-sm font-bold text-white truncate">
                                                {major.name.replace(/\s*\([^)]*ngoài danh mục[^)]*\)/gi, '').trim()}
                                              </span>
                                              <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-[11px] font-mono font-bold whitespace-nowrap">
                                                {matchScore}%
                                              </span>
                                            </div>
                                            <div className="text-[11px] font-mono text-slate-400">
                                              Mã: {major.codeTT09 || 'Chính thức'}{dedupCombos.length ? ` · Tổ hợp: ${dedupCombos.slice(0, 4).join(', ')}` : ''}{prospect.salaryRange?.fresher ? ` · ${prospect.salaryRange.fresher}` : ''}
                                            </div>
                                          </div>

                                          <div className="flex items-center gap-2 shrink-0">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setExpandedMajorKeys((prev) => ({
                                                  ...prev,
                                                  [selectableKey]: !prev[selectableKey]
                                                }))
                                              }
                                              className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-[#0A0D14] text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                                            >
                                              <span>{isRowOpen ? 'Thu gọn' : 'Xem chi tiết'}</span>
                                              {isRowOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => handleSelectMajor(selectableKey, 'tab-combo')}
                                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                                            >
                                              Chọn ngành này →
                                            </button>
                                          </div>
                                        </div>

                                        <div className="nx-accordion-grid" data-open={isRowOpen ? 'true' : 'false'}>
                                          <div className="nx-accordion-inner">
                                            <div className="pt-2.5 mt-2.5 border-t border-slate-800 space-y-1.5 text-xs text-slate-300">
                                              <p className="leading-relaxed">
                                                {String(major.reason || '').replace(/(^|[\s,(/:–-])tiếng Anh\b/g, '$1Tiếng Anh')}
                                              </p>
                                              <div className="text-[11px] text-slate-400">
                                                <strong className="text-slate-300">Vị trí tiêu biểu:</strong> {prospect.directlyRelatedJobs.slice(0, 3).join(' • ')}
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {/* =========================================================================
                  TRANG 1B: LÀM MẬT MÃ HOLLAND (60 CÂU HỎI HOẶC TỰ CHỈNH 6 MIỀN)
                  ========================================================================= */}
              {step1Node === 'holland-input' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => triggerBackWithShutter('Chọn Lá Bài Holland', () => setStep1Node('holland-pick'))}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Đổi lá bài Holland</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-blue-400 bg-blue-950/60 px-3 py-1 rounded-full border border-blue-500/30">
                      BƯỚC 1 / 4: MẬT MÃ HOLLAND
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-900/60 text-blue-300 border border-blue-500/30">
                          THAM SỐ 1: KHÁM PHÁ MẬT MÃ TÂM LÝ
                        </span>
                        <span className="text-xs text-slate-400 font-mono">HOLLAND O*NET</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mt-1">Trắc nghiệm Mật mã Holland (RIASEC)</h2>
                      <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                        Xác định Mật mã Holland của bạn để hệ thống định vị chuẩn xác 6 nhóm thiên hướng tính cách nghề nghiệp.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-[#141923] p-3 rounded-xl border border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">Mã Holland:</span>
                      {dominantRiasec ? (
                        <span className="px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-mono font-bold text-base">
                          {dominantRiasec}
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-amber-950/50 border border-amber-500/30 text-amber-300 font-mono font-semibold text-xs">
                          Chưa thiết lập (0/6)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* KHỐI HƯỚNG DẪN MỤC ĐÍCH & CÁCH DÙNG KẾT QUẢ HOLLAND */}
                  <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 overflow-hidden shadow-sm">
                    <button
                      type="button"
                      onClick={() => setShowHollandPurposeInfo(!showHollandPurposeInfo)}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-blue-900/20 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-blue-400 text-sm">💡</span>
                        <span className="text-xs font-mono font-bold text-blue-300 group-hover:text-blue-200">
                          Mục đích làm trắc nghiệm &amp; Cách sử dụng kết quả
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 bg-[#0A0D14] px-2 py-0.5 rounded border border-slate-800">
                          O*NET IPSF
                        </span>
                      </div>
                      <span className="text-xs font-mono text-blue-400 group-hover:text-blue-300 flex items-center gap-1">
                        {showHollandPurposeInfo ? 'Thu gọn ▲' : 'Bấm xem chi tiết ▼'}
                      </span>
                    </button>

                    {showHollandPurposeInfo && (
                      <div className="p-4 pt-1 border-t border-blue-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#0A0D14]/70">
                        <div className="rounded-lg bg-[#0F1420] p-3 border border-slate-800 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-200">
                            <span>📌</span>
                            <span>Tại sao cần làm bước này?</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Định vị 6 nhóm thiên hướng tính cách nghề nghiệp chuẩn quốc tế O*NET (RIASEC), giúp bạn nhận diện thế mạnh sở thích cốt lõi thay vì chọn ngành theo trào lưu cảm tính.
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#0F1420] p-3 border border-slate-800 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                            <span>🎯</span>
                            <span>Kết quả sẽ dùng làm gì?</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            Mật mã 3 chữ cái đỉnh (như IRC, SAE...) làm dữ liệu đầu vào kết hợp cùng điểm thi và năng lực cá nhân để thuật toán AI đối chiếu tự động với 300+ ngành đại học.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chuyển đổi: Trắc nghiệm 60 câu vs Tự chỉnh 6 miền */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-3">
                    <button
                      type="button"
                      onClick={() => setRiasecMode('survey')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        riasecMode === 'survey'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-[#141923] text-slate-300 hover:text-white border border-slate-700'
                      }`}
                    >
                      📋 Làm trắc nghiệm 60 câu hỏi chuẩn hóa (O*NET)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRiasecMode('sliders')}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                        riasecMode === 'sliders'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-[#141923] text-slate-300 hover:text-white border border-slate-700'
                      }`}
                    >
                      <Hexagon className="w-4 h-4 inline-block mr-1 -mt-0.5" />
                      Lục giác Holland kéo chọn nhanh (0 - 100đ)
                    </button>
                  </div>

                  {/* Trạng thái làm dở (Partial State) */}
                  {riasecMode === 'survey' && riasecPartialProgress.answeredCount > 0 && !riasecPartialProgress.isComplete && (
                    <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-3.5 py-2.5 text-xs text-cyan-200 flex flex-wrap items-center justify-between gap-2">
                      <span>
                        Đang hoàn thành dở <strong>{riasecPartialProgress.answeredCount}/{riasecPartialProgress.totalCount}</strong> câu hỏi O*NET — hoàn tất đủ 60 câu để xác lập mật mã 3 chữ cái chuẩn.
                      </span>
                      <button
                        type="button"
                        onClick={() => setRiasecMode('sliders')}
                        className="text-cyan-300 hover:text-white underline font-semibold cursor-pointer"
                      >
                        Hoặc kéo Lục giác nhanh →
                      </button>
                    </div>
                  )}

                  {/* Chế độ 1: 60 câu trắc nghiệm */}
                  {riasecMode === 'survey' && (
                    <div className="space-y-3">
                      <RiasecAssessment
                        onProfileChange={handleRiasecSurveyProfileChange}
                        onProgressChange={setRiasecPartialProgress}
                      />
                    </div>
                  )}

                  {/* Chế độ 2: Lục giác Holland kéo các góc chọn điểm */}
                  {riasecMode === 'sliders' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-400 font-mono">Nạp nhanh theo nhóm:</span>
                        {[
                          { id: 'STEM' as const, label: 'Kỹ thuật / STEM (IRC)' },
                          { id: 'BUSINESS' as const, label: 'Kinh doanh / Quản lý (ECS)' },
                          { id: 'CREATIVE' as const, label: 'Nghệ thuật / Thiết kế (ASI)' },
                          { id: 'SOCIAL' as const, label: 'Xã hội / Sư phạm (SAE)' }
                        ].map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyRiasecPreset(preset.id)}
                            className="px-3 py-1 rounded-lg bg-[#141923] hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <HollandHexagonRadar
                        interactive
                        scores={normalizedRiasecScores}
                        title="Lục giác Mật mã Holland (RIASEC)"
                        subtitle="Kéo trực tiếp 6 đỉnh lục giác hoặc bấm dọc trục để chấm điểm 0–100 cho từng nhóm sở thích."
                        onChangeScore={(dimKey, newVal) => {
                          setRiasecScores((prev: Record<RiasecCode, number | ''>) => {
                            const next: Record<RiasecCode, number | ''> = { ...prev, [dimKey]: newVal };
                            const normalized: Record<RiasecCode, number> = {
                              R: typeof next.R === 'number' ? next.R : 0,
                              I: typeof next.I === 'number' ? next.I : 0,
                              A: typeof next.A === 'number' ? next.A : 0,
                              S: typeof next.S === 'number' ? next.S : 0,
                              E: typeof next.E === 'number' ? next.E : 0,
                              C: typeof next.C === 'number' ? next.C : 0,
                            };
                            setRiasecProfile(createRiasecProfileFromNormalizedScores(normalized));
                            return next;
                          });
                          setHasAnalyzedMajor(false);
                        }}
                      />
                    </div>
                  )}

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('holland-pick');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Đổi lá bài Holland
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                    >
                      <span>Tiếp tục: Chọn Nhóm Tính Cách →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 2B: NHẬP NHÓM TÍNH CÁCH MBTI (THEO LÁ BÀI ĐÃ CHỌN)
                  ========================================================================= */}
              {step1Node === 'mbti-input' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => triggerBackWithShutter('Chọn Lá Bài MBTI', () => setStep1Node('mbti-pick'))}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Đổi lá bài MBTI</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/30">
                      BƯỚC 2A / 4: NHÓM TÍNH CÁCH MBTI
                    </span>
                  </div>

                  {/* KHỐI ĐO LƯỜNG & PHÂN BIỆT TÍNH CÁCH MBTI (4 TRỤC ĐỐI CỰC + BÀI KIỂM TRA 12 CÂU HỎI + CHỌN TRỰC TIẾP) */}
                  <div className="p-5 rounded-2xl bg-[#141923] border border-amber-500/30 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-amber-400 uppercase block">
                          ĐO LƯỜNG &amp; PHÂN BIỆT TÍNH CÁCH MYERS-BRIGGS (MBTI)
                        </span>
                        <h3 className="text-lg font-bold text-white mt-0.5">
                          Xác Định Nhóm Tính Cách MBTI Qua 4 Trục Tâm Lý Hoặc Bài Test 12 Câu
                        </h3>
                        <p className="text-xs text-slate-300 mt-0.5">
                          MBTI đo lường cách bạn tương tác và phối hợp trong công việc qua 4 trục: <strong>Năng lượng (E/I)</strong> · <strong>Thông tin (S/N)</strong> · <strong>Quyết định (T/F)</strong> · <strong>Tổ chức (J/P)</strong>.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 bg-[#0A0D14] px-3.5 py-2 rounded-xl border border-amber-500/40">
                        <span className="text-xs font-mono text-slate-400">Kết quả MBTI:</span>
                        <span className="text-base font-mono font-black text-amber-300">
                          {mbtiType || `${mbtiAxesDraft.filter(Boolean).length}/4 trục`}
                        </span>
                      </div>
                    </div>

                    {/* 3 Chế độ xác định MBTI */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('axes')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'axes'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        ⚖️ Cách 1: Tự phân biệt nhanh qua 4 Trục Đối cực (E/I · S/N · T/F · J/P)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('quiz')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'quiz'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        📋 Cách 2: Làm bài kiểm tra 12 câu hỏi tình huống (Chấm điểm tự động)
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('select')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                          mbtiInputMode === 'select'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'bg-[#0A0D14] text-slate-300 border border-slate-700 hover:text-white'
                        }`}
                      >
                        🎯 Cách 3: Chọn nhanh nếu đã biết mã MBTI
                      </button>
                    </div>

                    {/* CHẾ ĐỘ 1: PHÂN BIỆT QUA 4 TRỤC ĐỐI CỰC */}
                    {mbtiInputMode === 'axes' && (
                      <div className="space-y-3">
                        {mbtiAxesDraft.filter(Boolean).length < 4 && (
                          <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-200 flex items-center justify-between gap-2">
                            <span>
                              Đã chọn <strong>{mbtiAxesDraft.filter(Boolean).length}/4</strong> trục tính cách — hãy chọn nốt các trục còn lại để xác lập mã MBTI hoàn chỉnh.
                            </span>
                            <span className="font-mono font-bold text-amber-300">
                              {mbtiAxesDraft.map((ch) => ch || '_').join('')}
                            </span>
                          </div>
                        )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {MBTI_DICHOTOMY_AXES.map((axis, idx) => {
                          const currentLetter = mbtiAxesDraft[idx] || (mbtiType.length === 4 ? mbtiType[idx] : '');
                          const selectLetter = (letter: string) => {
                            const nextDraft: [string, string, string, string] = [
                              mbtiAxesDraft[0] || (mbtiType.length === 4 ? mbtiType[0] : ''),
                              mbtiAxesDraft[1] || (mbtiType.length === 4 ? mbtiType[1] : ''),
                              mbtiAxesDraft[2] || (mbtiType.length === 4 ? mbtiType[2] : ''),
                              mbtiAxesDraft[3] || (mbtiType.length === 4 ? mbtiType[3] : '')
                            ];
                            nextDraft[idx] = letter;
                            setMbtiAxesDraft(nextDraft);
                            if (nextDraft.every(Boolean)) {
                              setMbtiType(nextDraft.join(''));
                            } else {
                              setMbtiType('');
                            }
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          };
                          return (
                            <div key={axis.axisId} className="p-3.5 rounded-xl bg-[#0A0D14] border border-slate-800 space-y-2.5">
                              <div>
                                <div className="text-xs font-mono font-bold text-amber-300">{axis.axisTitle}</div>
                                <div className="text-xs text-slate-400 mt-0.5">{axis.questionFocus}</div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                {[axis.poleA, axis.poleB].map((pole) => {
                                  const active = currentLetter === pole.code;
                                  return (
                                    <button
                                      key={pole.code}
                                      type="button"
                                      onClick={() => selectLetter(pole.code)}
                                      className={`px-3 py-3 rounded-lg border text-left transition-all cursor-pointer ${
                                        active
                                          ? 'bg-amber-950/60 border-amber-400 text-white ring-1 ring-amber-400/50'
                                          : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-600'
                                      }`}
                                    >
                                      <div className="text-xs font-bold text-amber-300 flex items-center justify-between gap-2">
                                        <span>{pole.name}</span>
                                        {active && <span>✓</span>}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      </div>
                    )}

                    {/* CHẾ ĐỘ 2: BÀI KIỂM TRA 12 CÂU HỎI TÌNH HUỐNG */}
                    {mbtiInputMode === 'quiz' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-300 font-mono px-1">
                          <span>Đã trả lời: <strong className="text-amber-300">{Object.keys(mbtiQuizAnswers).length}/12 câu</strong></span>
                          <span>Cuộn khung dưới để trả lời đủ 12 tình huống</span>
                        </div>
                        <div
                          data-lenis-prevent="true"
                          className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto overscroll-contain pr-1.5"
                        >
                          {MBTI_ASSESSMENT_QUESTIONS_12.map((q) => {
                            const picked = mbtiQuizAnswers[q.id];
                            const choose = (choice: 'A' | 'B') => {
                              const nextAns = { ...mbtiQuizAnswers, [q.id]: choice };
                              setMbtiQuizAnswers(nextAns);
                              const evaluated = evaluateMbtiAssessment(nextAns);
                              setMbtiType(evaluated.isComplete ? evaluated.code : '');
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            };
                            return (
                              <div key={q.id} className="p-3.5 rounded-xl bg-[#0A0D14] border border-slate-800 space-y-2">
                                <div className="text-xs font-bold text-white leading-snug">{q.scenario}</div>
                                <div className="space-y-1.5">
                                  <button
                                    type="button"
                                    onClick={() => choose('A')}
                                    className={`w-full p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                      picked === 'A'
                                        ? 'bg-amber-950/70 border-amber-400 text-amber-200 font-semibold'
                                        : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-700'
                                    }`}
                                  >
                                    <strong className="font-mono text-amber-400 mr-1.5">[{q.optionA.pole}]</strong>
                                    {q.optionA.text}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => choose('B')}
                                    className={`w-full p-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                                      picked === 'B'
                                        ? 'bg-blue-950/70 border-blue-400 text-blue-200 font-semibold'
                                        : 'bg-[#121722] border-slate-800 text-slate-300 hover:border-slate-700'
                                    }`}
                                  >
                                    <strong className="font-mono text-blue-400 mr-1.5">[{q.optionB.pole}]</strong>
                                    {q.optionB.text}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* CHẾ ĐỘ 3: CHỌN TRỰC TIẾP TRONG 16 NHÓM */}
                    {mbtiInputMode === 'select' && (
                      <label className="space-y-1.5 text-sm font-semibold text-white block">
                        <span>Chọn nhóm tính cách MBTI của bạn:</span>
                        <select
                          value={mbtiType}
                          onChange={(e) => {
                            setMbtiType(e.target.value);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          }}
                          className="w-full h-11 rounded-xl border border-amber-500/40 bg-[#0A0D14] px-3 text-base font-bold text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                        >
                          {Object.values(MBTI_PROFILES_CATALOG).map((m) => (
                            <option key={m.code} value={m.code}>
                              {m.code} — {m.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {/* Giải thích trực tiếp kết quả MBTI hiện tại hoặc trạng thái đang trả lời dở */}
                    {mbtiInputMode === 'quiz' && Object.keys(mbtiQuizAnswers).length > 0 && !MBTI_PROFILES_CATALOG[mbtiType] && (
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs sm:text-sm text-amber-200">
                        Đang đo MBTI ({Object.keys(mbtiQuizAnswers).length}/12 câu · {evaluateMbtiAssessment(mbtiQuizAnswers).answeredAxesCount}/4 trục E/I, S/N, T/F, J/P). Trả lời ít nhất 1 câu ở mỗi trục để chốt mã 4 chữ chính xác — hệ thống sẽ không gán vội mã ESTJ mặc định.
                      </div>
                    )}
                    {MBTI_PROFILES_CATALOG[mbtiType] && (
                      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs sm:text-sm text-slate-200 space-y-1">
                        <div className="font-bold text-amber-300">
                          Giải thích kết quả {mbtiType} ({MBTI_PROFILES_CATALOG[mbtiType].title} — {MBTI_PROFILES_CATALOG[mbtiType].archetype}):
                        </div>
                        <p>{MBTI_PROFILES_CATALOG[mbtiType].summary}</p>
                        <p className="text-cyan-300">
                          <strong>Vai trò nghề nghiệp giao thoa trong ngành Công nghệ / Kỹ thuật:</strong>{' '}
                          {MBTI_PROFILES_CATALOG[mbtiType].techHybridRoles.join(' · ')}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => triggerBackWithShutter('Chọn Lá Bài MBTI', () => setStep1Node('mbti-pick'))}
                        className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                      >
                        ← Đổi lá bài MBTI
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('traits-input');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>Tiếp tục: Nhập Sở thích &amp; Điểm yếu →</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 2C: SỞ THÍCH, THẾ MẠNH & ĐIỂM YẾU CẦN TRÁNH
                  ========================================================================= */}
              {step1Node === 'traits-input' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => triggerBackWithShutter('Chọn MBTI', () => setStep1Node('mbti-pick'))}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Quay lại Chọn MBTI</span>
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-amber-300 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/30">
                        MBTI: {mbtiType || 'Đã bỏ qua'}
                      </span>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/60 px-3 py-1 rounded-full border border-amber-500/30">
                        BƯỚC 2B / 4: SỞ THÍCH &amp; ĐIỂM YẾU
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-white">Sở Thích, Thế Mạnh &amp; Điểm Yếu Cần Tránh</h2>
                    <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                      Mô tả chân thật niềm đam mê, năng lực vượt trội và những điểm yếu bạn muốn né tránh để hệ thống lọc ngành chính xác nhất.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                    {/* Ô 1: Sở thích */}
                    <label className="flex flex-col space-y-2 text-base font-semibold text-white">
                      <div className="flex items-start justify-between gap-2 min-h-[2.75rem]">
                        <span className="leading-snug">1. Sở thích &amp; Đam mê</span>
                        <span className="text-xs font-normal text-slate-400 font-mono shrink-0 pt-0.5">Nguyện vọng</span>
                      </div>
                      <textarea
                        value={careerInterests}
                        onChange={(e) => {
                          setCareerInterests(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: thích thiết kế, công nghệ, nghiên cứu máy tính, đàm phán kinh doanh, chăm sóc mọi người..."
                        className="min-h-32 w-full flex-1 resize-y rounded-xl border border-slate-700 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </label>

                    {/* Ô 2: Năng lực và thế mạnh */}
                    <label className="flex flex-col space-y-2 text-base font-semibold text-white">
                      <div className="flex items-start justify-between gap-2 min-h-[2.75rem]">
                        <span className="leading-snug">2. Năng lực &amp; Thế mạnh</span>
                        <span className="text-xs font-normal text-emerald-400 font-mono shrink-0 pt-0.5">Sở trường</span>
                      </div>
                      <textarea
                        value={careerStrengths}
                        onChange={(e) => {
                          setCareerStrengths(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: giỏi Toán logic, viết lách lưu loát, khéo tay tỉ mỉ, thuyết trình tự tin, lãnh đạo đội nhóm..."
                        className="min-h-32 w-full flex-1 resize-y rounded-xl border border-slate-700 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                      />
                    </label>

                    {/* Ô 3: Điểm yếu và hạn chế */}
                    <label className="flex flex-col space-y-2 text-base font-semibold text-white">
                      <div className="flex items-start justify-between gap-2 min-h-[2.75rem]">
                        <span className="text-amber-200 leading-snug">3. Điểm yếu &amp; Rào cản</span>
                        <span className="text-xs font-normal text-amber-400/80 font-mono shrink-0 pt-0.5">Cần chủ động tránh</span>
                      </div>
                      <textarea
                        value={careerWeaknesses}
                        onChange={(e) => {
                          setCareerWeaknesses(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: ngại giao tiếp trước đám đông, không thích làm việc với số liệu, tính kiên nhẫn chưa cao, sợ máu, không thích ngồi một chỗ..."
                        className="min-h-32 w-full flex-1 resize-y rounded-xl border border-amber-500/40 bg-[#0A0D14] p-3 text-base font-normal text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                      />
                    </label>
                  </div>

                  {/* Ô 4: Giá trị nghề nghiệp cốt lõi (Rễ thứ 4 của Cây nghề nghiệp) */}
                  <div className="p-4 rounded-xl border border-cyan-500/30 bg-[#0A0F1A] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-white">4. Giá Trị Nghề Nghiệp Cốt Lõi (Rễ thứ 4 — chọn tối đa 3)</span>
                        <p className="text-xs text-slate-400">
                          Giúp thu hẹp lựa chọn chính xác hơn giữa khu vực nhà nước, doanh nghiệp thu nhập cao, gần gia đình hay ra nghề thực hành sớm.
                        </p>
                      </div>
                      <span className="text-xs font-mono text-cyan-300">{selectedWorkValues.length}/3 đã chọn</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {WORK_VALUES_6.map((val) => {
                        const isPicked = selectedWorkValues.includes(val.id);
                        return (
                          <button
                            key={val.id}
                            type="button"
                            onClick={() => {
                              sfx.playUiClick();
                              setHasAnalyzedMajor(false);
                              setSelectedWorkValues((prev) =>
                                prev.includes(val.id)
                                  ? prev.filter((x) => x !== val.id)
                                  : prev.length >= 3
                                    ? [...prev.slice(1), val.id]
                                    : [...prev, val.id]
                              );
                            }}
                            className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                              isPicked
                                ? 'bg-blue-600/25 border-blue-400 text-white shadow'
                                : 'bg-[#111725] border-slate-800 text-slate-300 hover:border-slate-600'
                            }`}
                          >
                            <div className="text-xs font-bold flex items-center justify-between gap-2">
                              <span>{val.label}</span>
                              {isPicked && <span className="text-emerald-400 font-mono">✓</span>}
                            </div>
                            <p className="text-[11px] text-slate-400 leading-snug">{val.shortDesc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Quay lại Chọn MBTI
                    </button>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('scores-pick');
                        }}
                        className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-300 hover:text-white cursor-pointer"
                      >
                        Bỏ qua nhập chữ →
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('scores-pick');
                        }}
                        className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                      >
                        <span>Tiếp tục: Chọn Điểm số →</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 3B: ĐIỂM SỐ HỌC TẬP & NĂNG KHIẾU (ACADEMIC & APTITUDE SCORES)
                  ========================================================================= */}
              {step1Node === 'scores-input' && (
                <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => triggerBackWithShutter('Chọn Lá Bài Điểm Số', () => setStep1Node('scores-pick'))}
                      className="px-4 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-sm font-bold text-slate-200 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <span>← Đổi lá bài Điểm số</span>
                    </button>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/30">
                      BƯỚC 3 / 4: ĐIỂM SỐ &amp; NĂNG KHIẾU
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-500/30">
                          THAM SỐ 3: DỮ LIỆU ĐIỂM THI THỰC TẾ
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{CULTURAL_SUBJECTS_META.length} MÔN VĂN HÓA + NĂNG KHIẾU</span>
                      </div>
                      <h2 className="text-2xl font-bold text-white mt-1">Bảng Điểm Học Tập &amp; Môn Năng Khiếu</h2>
                      <p className="mt-1 text-sm text-slate-300 max-w-2xl">
                        Nhập điểm các môn bạn đã thi hoặc dự kiến để hệ thống tính toán chính xác tổng điểm {VERIFIED_COMBINATIONS_219.length} tổ hợp và kiểm tra ngưỡng đảm bảo chất lượng.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 bg-[#141923] p-3 rounded-xl border border-slate-700">
                      <span className="text-xs text-slate-400 font-mono">Đã nhập:</span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold font-mono bg-emerald-950 text-emerald-400 border border-emerald-500/40">
                        {totalScoresCount} môn có điểm
                      </span>
                      <button
                        type="button"
                        onClick={handleClearEnteredScores}
                        className="ml-1 px-3 py-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-500/40 text-xs font-bold text-rose-200 cursor-pointer transition-colors"
                        title="Xóa toàn bộ điểm số đã nhập trên trình duyệt"
                      >
                        🗑 Xóa điểm
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {/* CHỌN 2 MÔN TỰ CHỌN THI TỐT NGHIỆP THPT & CHẾ ĐỘ NHẬP BẢNG ĐIỂM 6 HỌC KỲ */}
                    <div className="p-4 rounded-2xl bg-[#141923] border border-cyan-500/30 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-xs font-mono font-bold text-cyan-400 uppercase block">
                            CHƯƠNG TRÌNH GDPT MỚI (TOÁN + NGỮ VĂN BẮT BUỘC + 2 MÔN TỰ CHỌN)
                          </span>
                          <h4 className="text-base font-bold text-white">
                            Chọn 2 Môn Thi Tự Chọn &amp; Chế Độ Nhập Bảng Điểm 6 Học Kỳ
                          </h4>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('6semesters')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              scoreInputMode === '6semesters'
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#0A0D14] text-slate-300 border border-slate-700'
                            }`}
                          >
                            📋 Bảng điểm 6 học kỳ (Lớp 10, 11, 12)
                          </button>
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('single')}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                              scoreInputMode === 'single'
                                ? 'bg-blue-600 text-white'
                                : 'bg-[#0A0D14] text-slate-300 border border-slate-700'
                            }`}
                          >
                            ⚡ Nhập nhanh 1 cột điểm TB
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                        <label className="space-y-1 text-xs">
                          <span className="text-slate-300 font-mono block">Môn tự chọn 1:</span>
                          <select
                            value={electiveSubjects[0]}
                            onChange={(e) => {
                              const prev1 = electiveSubjects[0];
                              const next1 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              const resolved2 = electiveSubjects[1] === next1 ? (allElectiveKeys.find((k) => k !== next1) || 'chemistry') : electiveSubjects[1];
                              setElectiveSubjects([next1, resolved2]);
                              // Clear deselected elective score/drafts/errors so stale grades do not leak into calculations
                              if (prev1 !== next1 && prev1 !== resolved2) {
                                setScores((prev) => ({ ...prev, [prev1]: '' }));
                                setSemesterGradebook((prev) => ({
                                  ...prev,
                                  [prev1]: { notStudied: false, hk1_10: '', hk2_10: '', hk1_11: '', hk2_11: '', hk1_12: '', hk2_12: '' }
                                }));
                                setSingleScoreDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[`single:${prev1}`];
                                  return next;
                                });
                                setGradebookDrafts((prev) => {
                                  const next = { ...prev };
                                  for (const k of Object.keys(next)) if (k.startsWith(`gb:${prev1}:`)) delete next[k];
                                  return next;
                                });
                                setScoreValidationErrors((prev) => {
                                  const next = { ...prev };
                                  delete next[`single:${prev1}`];
                                  for (const k of Object.keys(next)) if (k.startsWith(`gb:${prev1}:`)) delete next[k];
                                  return next;
                                });
                              }
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-lg bg-[#0A0D14] border border-blue-500/40 px-3 text-sm font-bold text-blue-300"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[1]}>
                                {s.label}{s.key === electiveSubjects[1] ? ' (Đang chọn ở Môn 2)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-xs">
                          <span className="text-slate-300 font-mono block">Môn tự chọn 2:</span>
                          <select
                            value={electiveSubjects[1]}
                            onChange={(e) => {
                              const prev2 = electiveSubjects[1];
                              const next2 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              const resolved1 = electiveSubjects[0] === next2 ? (allElectiveKeys.find((k) => k !== next2) || 'physics') : electiveSubjects[0];
                              setElectiveSubjects([resolved1, next2]);
                              if (prev2 !== next2 && prev2 !== resolved1) {
                                setScores((prev) => ({ ...prev, [prev2]: '' }));
                                setSemesterGradebook((prev) => ({
                                  ...prev,
                                  [prev2]: { notStudied: false, hk1_10: '', hk2_10: '', hk1_11: '', hk2_11: '', hk1_12: '', hk2_12: '' }
                                }));
                                setSingleScoreDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[`single:${prev2}`];
                                  return next;
                                });
                                setGradebookDrafts((prev) => {
                                  const next = { ...prev };
                                  for (const k of Object.keys(next)) if (k.startsWith(`gb:${prev2}:`)) delete next[k];
                                  return next;
                                });
                                setScoreValidationErrors((prev) => {
                                  const next = { ...prev };
                                  delete next[`single:${prev2}`];
                                  for (const k of Object.keys(next)) if (k.startsWith(`gb:${prev2}:`)) delete next[k];
                                  return next;
                                });
                              }
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-lg bg-[#0A0D14] border border-blue-500/40 px-3 text-sm font-bold text-blue-300"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[0]}>
                                {s.label}{s.key === electiveSubjects[0] ? ' (Đang chọn ở Môn 1)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="p-3 rounded-xl bg-[#0A0D14] border border-emerald-500/40 text-xs space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-slate-400 font-mono">
                            <span>Tổ hợp tối ưu:</span>
                            <strong className="text-emerald-300">{gradebookSummary.primaryComboCode}</strong>
                            <span>({gradebookSummary.primaryComboName})</span>
                            {gradebookSummary.isEstimatedFromLowerGrades && (
                              <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[11px] font-bold">
                                Ước tính từ L10–11
                              </span>
                            )}
                          </div>
                          <div className="text-white font-mono font-bold">
                            {gradebookSummary.grade12ComboScore > 0
                              ? `TB Lớp 12: ${gradebookSummary.grade12ComboScore}/30 → Điểm thi ước tính: ${gradebookSummary.estimatedExamRange[0]}–${gradebookSummary.estimatedExamRange[1]}/30`
                              : 'Chưa nhập đủ điểm 3 môn của tổ hợp để ước tính điểm thi'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {scoreInputMode === '6semesters' ? (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-base font-bold text-white flex items-center gap-2">
                            <span>Bảng điểm {showAllSubjects ? CULTURAL_SUBJECTS_META.length : 4} môn qua 6 học kỳ (HK1-L10 đến HK2-L12)</span>
                          </h4>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowAllSubjects((prev) => !prev)}
                              className="px-3 py-1 rounded-lg border border-blue-500/40 bg-blue-950/40 text-xs font-bold text-blue-300 hover:bg-blue-900/50 cursor-pointer"
                            >
                              {showAllSubjects ? 'Thu gọn về 4 môn chính' : `+ Mở rộng đủ ${CULTURAL_SUBJECTS_META.length} môn`}
                            </button>
                          </div>
                        </div>
                        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#141923]">
                          <table className="w-full text-left border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono text-xs">
                                <th className="py-2.5 px-3">Môn học</th>
                                <th className="py-2.5 px-2 text-center">Không học</th>
                                {SEMESTER_LABELS.map((sem) => (
                                  <th key={sem.key} className="py-2.5 px-2 text-center">
                                    {sem.shortLabel}
                                  </th>
                                ))}
                                <th className="py-2.5 px-2.5 text-center text-cyan-300">TB 6 kỳ</th>
                                <th className="py-2.5 px-2.5 text-center text-emerald-300">TB Lớp 12</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                              {(showAllSubjects
                                ? CULTURAL_SUBJECTS_META
                                : CULTURAL_SUBJECTS_META.filter((s) => s.key === 'math' || s.key === 'literature' || electiveSubjects.includes(s.key))
                              ).map((subj) => {
                                const rec = semesterGradebook[subj.key] || {
                                  notStudied: false,
                                  hk1_10: '',
                                  hk2_10: '',
                                  hk1_11: '',
                                  hk2_11: '',
                                  hk1_12: '',
                                  hk2_12: ''
                                };
                                const summaryRow = gradebookSummary.subjectRows.find((r) => r.key === subj.key);
                                const isElec = electiveSubjects.includes(subj.key);

                                return (
                                  <tr key={subj.key} className={rec.notStudied ? 'opacity-50 bg-black/20' : ''}>
                                    <td className="py-2 px-3 font-bold text-white whitespace-nowrap">
                                      {subj.label}
                                      {isElec && (
                                        <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40 text-[11px] font-mono">
                                          Tự chọn
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2 px-2 text-center">
                                      {!subj.isMandatoryGraduation && (
                                        <input
                                          type="checkbox"
                                          checked={Boolean(rec.notStudied)}
                                          onChange={(e) => {
                                            const checked = e.target.checked;
                                            setSemesterGradebook((prev) => ({
                                              ...prev,
                                              [subj.key]: {
                                                ...(prev[subj.key] || rec),
                                                notStudied: checked
                                              }
                                            }));
                                            setPanoramaReport(null);
                                            setHasAnalyzedMajor(false);
                                          }}
                                          className="w-4 h-4 accent-amber-500 cursor-pointer"
                                        />
                                      )}
                                    </td>
                                    {SEMESTER_LABELS.map((sem) => {
                                      const fieldKey = `gb:${subj.key}:${sem.key}`;
                                      const rawDisplay =
                                        gradebookDrafts[fieldKey] !== undefined
                                          ? gradebookDrafts[fieldKey]
                                          : (rec[sem.key] === '' || rec[sem.key] === undefined ? '' : String(rec[sem.key]));
                                      const hasFieldError = Boolean(scoreValidationErrors[fieldKey]);
                                      return (
                                        <td key={sem.key} className="py-1.5 px-1.5 text-center">
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            disabled={Boolean(rec.notStudied)}
                                            value={rawDisplay}
                                            title={scoreValidationErrors[fieldKey] || undefined}
                                            onChange={(e) => {
                                              const rawVal = e.target.value;
                                              setGradebookDrafts((prev) => ({ ...prev, [fieldKey]: rawVal }));
                                              const check = validateScoreInput(rawVal, 0, 10, `${subj.label} (${sem.shortLabel})`);
                                              setScoreValidationErrors((prev) => {
                                                const next = { ...prev };
                                                if (check.error) next[fieldKey] = check.error;
                                                else delete next[fieldKey];
                                                return next;
                                              });
                                              const nextNumeric: number | '' = check.isEmpty
                                                ? ''
                                                : (check.isValid && check.value !== null ? roundScore2(check.value) : '');
                                              setSemesterGradebook((prev) => ({
                                                ...prev,
                                                [subj.key]: {
                                                  ...(prev[subj.key] || rec),
                                                  [sem.key]: nextNumeric
                                                }
                                              }));
                                              setPanoramaReport(null);
                                              setHasAnalyzedMajor(false);
                                            }}
                                            onBlur={() => {
                                              if (!scoreValidationErrors[fieldKey]) {
                                                setGradebookDrafts((prev) => {
                                                  const next = { ...prev };
                                                  delete next[fieldKey];
                                                  return next;
                                                });
                                              }
                                            }}
                                            placeholder="--"
                                            className={`w-14 h-8 rounded border bg-[#0A0D14] text-center font-mono text-xs text-white focus:outline-none disabled:opacity-40 ${
                                              hasFieldError
                                                ? 'border-rose-500 ring-1 ring-rose-500/60'
                                                : 'border-slate-700 focus:border-blue-500'
                                            }`}
                                          />
                                        </td>
                                      );
                                    })}
                                    <td className="py-2 px-2.5 text-center font-mono font-bold text-cyan-300">
                                      {summaryRow?.avg6Semesters ?? '--'}
                                    </td>
                                    <td className="py-2 px-2.5 text-center font-mono font-bold text-emerald-300">
                                      {summaryRow?.avgGrade12 ?? '--'}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        {Object.keys(scoreValidationErrors).some((k) => k.startsWith('gb:')) && (
                          <div role="alert" className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-xs text-rose-200 flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <div className="font-bold">Có điểm học kỳ vượt biên [0 – 10] hoặc sai định dạng — vui lòng sửa trước khi tiếp tục:</div>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {Object.entries(scoreValidationErrors)
                                  .filter(([k]) => k.startsWith('gb:'))
                                  .slice(0, 4)
                                  .map(([k, msg]) => (
                                    <li key={k}>{msg}</li>
                                  ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                    <div>
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-white flex items-center gap-2">
                          <span>Điểm {showAllSubjects ? CULTURAL_SUBJECTS_META.length : 4} môn học văn hóa chính</span>
                        </h4>
                        <button
                          type="button"
                          onClick={() => setShowAllSubjects((prev) => !prev)}
                          className="px-3 py-1 rounded-lg border border-blue-500/40 bg-blue-950/40 text-xs font-bold text-blue-300 hover:bg-blue-900/50 cursor-pointer"
                        >
                          {showAllSubjects ? 'Thu gọn về 4 môn chính' : `+ Mở rộng đủ ${CULTURAL_SUBJECTS_META.length} môn`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                        {(showAllSubjects
                          ? CULTURAL_SUBJECTS_META
                          : CULTURAL_SUBJECTS_META.filter((s) => s.key === 'math' || s.key === 'literature' || electiveSubjects.includes(s.key))
                        ).map((subject) => {
                          const fieldKey = `single:${subject.key}`;
                          const rawDisplay =
                            singleScoreDrafts[fieldKey] !== undefined
                              ? singleScoreDrafts[fieldKey]
                              : (scores[subject.key] === '' || scores[subject.key] === undefined ? '' : String(scores[subject.key]));
                          const errMsg = scoreValidationErrors[fieldKey];
                          return (
                            <label key={subject.key} className="space-y-1 text-sm font-medium text-white block bg-[#141923] p-3 rounded-xl border border-slate-800">
                              <span className="text-slate-300 block">{subject.label}</span>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={rawDisplay}
                                onChange={(e) => {
                                  const rawVal = e.target.value;
                                  setSingleScoreDrafts((prev) => ({ ...prev, [fieldKey]: rawVal }));
                                  const check = validateScoreInput(rawVal, 0, 10, subject.label);
                                  setScoreValidationErrors((prev) => {
                                    const next = { ...prev };
                                    if (check.error) next[fieldKey] = check.error;
                                    else delete next[fieldKey];
                                    return next;
                                  });
                                  const nextVal: number | '' = check.isEmpty
                                    ? ''
                                    : (check.isValid && check.value !== null ? roundScore2(check.value) : '');
                                  setScores((previous) => ({ ...previous, [subject.key]: nextVal }));
                                  setPanoramaReport(null);
                                  setHasAnalyzedMajor(false);
                                }}
                                onBlur={() => {
                                  if (!errMsg) {
                                    setSingleScoreDrafts((prev) => {
                                      const next = { ...prev };
                                      delete next[fieldKey];
                                      return next;
                                    });
                                  }
                                }}
                                placeholder="0 - 10"
                                className={`min-h-10 w-full rounded-lg border bg-[#0A0D14] px-3 text-base text-white focus:outline-none font-mono ${
                                  errMsg ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-slate-700 focus:border-blue-500'
                                }`}
                              />
                              {errMsg && (
                                <span className="block text-[11px] text-rose-400 font-medium leading-tight">{errMsg}</span>
                              )}
                            </label>
                          );
                        })}
                      </div>

                      {!showAllSubjects && (
                        <div className="mt-3 rounded-xl border border-slate-800 bg-[#121723] p-3.5 space-y-2.5">
                          <button
                            type="button"
                            onClick={() => setShowOtherLanguagesPortal((prev) => !prev)}
                            className="w-full flex items-center justify-between text-xs font-bold text-cyan-300 cursor-pointer"
                          >
                            <span>Ngoại ngữ khác (Trung, Nhật, Hàn, Pháp, Nga, Đức)</span>
                            <span>{showOtherLanguagesPortal ? 'Thu gọn ▲' : 'Mở rộng 6 môn ▼'}</span>
                          </button>
                          {showOtherLanguagesPortal && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                              {CULTURAL_SUBJECTS_META.filter((s) =>
                                ['chinese', 'japanese', 'korean', 'french', 'russian', 'german'].includes(s.key)
                              ).map((subject) => {
                                const fieldKey = `single:${subject.key}`;
                                const rawDisplay =
                                  singleScoreDrafts[fieldKey] !== undefined
                                    ? singleScoreDrafts[fieldKey]
                                    : (scores[subject.key] === '' || scores[subject.key] === undefined ? '' : String(scores[subject.key]));
                                const errMsg = scoreValidationErrors[fieldKey];
                                return (
                                  <label key={subject.key} className="space-y-1 text-xs font-medium text-white block bg-[#141923] p-2.5 rounded-xl border border-slate-800">
                                    <span className="text-slate-300 block">{subject.label}</span>
                                    <input
                                      type="text"
                                      inputMode="decimal"
                                      value={rawDisplay}
                                      onChange={(e) => {
                                        const rawVal = e.target.value;
                                        setSingleScoreDrafts((prev) => ({ ...prev, [fieldKey]: rawVal }));
                                        const check = validateScoreInput(rawVal, 0, 10, subject.label);
                                        setScoreValidationErrors((prev) => {
                                          const next = { ...prev };
                                          if (check.error) next[fieldKey] = check.error;
                                          else delete next[fieldKey];
                                          return next;
                                        });
                                        const nextVal: number | '' = check.isEmpty
                                          ? ''
                                          : (check.isValid && check.value !== null ? roundScore2(check.value) : '');
                                        setScores((previous) => ({ ...previous, [subject.key]: nextVal }));
                                        setPanoramaReport(null);
                                        setHasAnalyzedMajor(false);
                                      }}
                                      onBlur={() => {
                                        if (!errMsg) {
                                          setSingleScoreDrafts((prev) => {
                                            const next = { ...prev };
                                            delete next[fieldKey];
                                            return next;
                                          });
                                        }
                                      }}
                                      placeholder="0 - 10"
                                      className={`min-h-9 w-full rounded-lg border bg-[#0A0D14] px-2.5 text-sm text-white focus:outline-none font-mono ${
                                        errMsg ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-slate-700 focus:border-blue-500'
                                      }`}
                                    />
                                    {errMsg && (
                                      <span className="block text-[10px] text-rose-400 font-medium leading-tight">{errMsg}</span>
                                    )}
                                  </label>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    )}

                    <div>
                      <h4 className="mb-3 text-base font-bold text-white flex items-center gap-2">
                        <Palette className="w-4 h-4 text-blue-400" />
                        <span>Điểm môn năng khiếu (Vẽ, Nhạc, Thể thao, Sân khấu...)</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {APTITUDE_SUBJECTS_METADATA.map((subject) => {
                          const fieldKey = `apt:${subject.key}`;
                          const rawDisplay =
                            aptitudeScoreDrafts[fieldKey] !== undefined
                              ? aptitudeScoreDrafts[fieldKey]
                              : (aptitudeScores[subject.key] === '' || aptitudeScores[subject.key] === undefined ? '' : String(aptitudeScores[subject.key]));
                          const errMsg = scoreValidationErrors[fieldKey];
                          return (
                            <label key={subject.key} className="space-y-1 text-sm font-medium text-white block bg-[#141923] p-3 rounded-xl border border-slate-800">
                              <span className="text-slate-300 block">{subject.label}</span>
                              <input
                                type="text"
                                inputMode="decimal"
                                value={rawDisplay}
                                onChange={(e) => {
                                  const rawVal = e.target.value;
                                  setAptitudeScoreDrafts((prev) => ({ ...prev, [fieldKey]: rawVal }));
                                  const check = validateScoreInput(rawVal, 0, 10, subject.label);
                                  setScoreValidationErrors((prev) => {
                                    const next = { ...prev };
                                    if (check.error) next[fieldKey] = check.error;
                                    else delete next[fieldKey];
                                    return next;
                                  });
                                  const nextVal: number | '' = check.isEmpty
                                    ? ''
                                    : (check.isValid && check.value !== null ? roundScore2(check.value) : '');
                                  setAptitudeScores((previous) => ({ ...previous, [subject.key]: nextVal }));
                                  setHasAnalyzedMajor(false);
                                }}
                                onBlur={() => {
                                  if (!errMsg) {
                                    setAptitudeScoreDrafts((prev) => {
                                      const next = { ...prev };
                                      delete next[fieldKey];
                                      return next;
                                    });
                                  }
                                }}
                                placeholder="0 - 10 (vd: 8,5)"
                                className={`min-h-10 w-full rounded-lg border bg-[#0A0D14] px-3 text-base text-white focus:outline-none font-mono ${
                                  errMsg ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-slate-700 focus:border-blue-500'
                                }`}
                              />
                              {errMsg && (
                                <span className="block text-[11px] text-rose-400 font-medium leading-tight">{errMsg}</span>
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {Object.keys(scoreValidationErrors).some((k) => k !== 'expectedScore') && (
                    <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 space-y-1">
                      <div className="font-bold">⚠️ Có ô điểm vượt biên [0 – 10] hoặc sai định dạng — vui lòng sửa trước khi tính tổ hợp &amp; chẩn đoán:</div>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {Object.entries(scoreValidationErrors)
                          .filter(([k]) => k !== 'expectedScore')
                          .slice(0, 4)
                          .map(([k, msg]) => (
                            <li key={k}>{msg}</li>
                          ))}
                      </ul>
                    </div>
                  )}

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('scores-pick');
                      }}
                      className="px-5 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-[#141923] text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      ← Đổi lá bài Điểm số
                    </button>
                    <button
                      type="button"
                      disabled={Object.keys(scoreValidationErrors).some((k) => k !== 'expectedScore')}
                      onClick={() => {
                        if (Object.keys(scoreValidationErrors).some((k) => k !== 'expectedScore')) return;
                        sfx.playUiClick();
                        setStep1Node('diagnose-card');
                      }}
                      className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-45 disabled:cursor-not-allowed text-white shadow-lg shadow-blue-900/30 cursor-pointer transition-all flex items-center gap-2"
                    >
                      <span>Hoàn tất: Tới Lá Bài Chẩn Đoán →</span>
                    </button>
                  </div>
                </div>
              )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </section>
      )}
      {activeTab === 'tab-combo' && !currentMajor && (
        <section ref={activeSelectionRef} className="rounded-2xl border border-amber-500/35 bg-[#0E1117] p-6 text-center space-y-3 scroll-mt-28">
          <p className="text-base font-bold text-white">Chưa xác định được ngành học đang xét.</p>
          <p className="text-sm text-slate-300">Vui lòng quay lại Bước 1 để chọn hoặc tra cứu lại ngành đào tạo.</p>
          <button
            type="button"
            onClick={() => triggerBackWithShutter('Chọn Ngành Học', () => setActiveTab('tab-major'))}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
          >
            ← Quay lại chọn ngành
          </button>
        </section>
      )}
      {activeTab === 'tab-combo' && currentMajor && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {/* Header Info */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-sm font-mono text-blue-300 font-bold block">ĐANG XÉT CHO NGÀNH:</span>
              <h3 className="font-bold text-base text-white">{currentMajor?.name}{currentMajor?.isOfficialCode ? ' · Mã ' + currentMajor.codeTT09 : ''}</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                triggerBackWithShutter('Chọn Ngành Học', () => {
                  setActiveTab('tab-major');
                  setMajorRevealWave((w) => w + 1);
                })
              }
              className="text-sm text-slate-400 hover:text-white underline cursor-pointer"
            >
              ← Đổi ngành khác
            </button>
          </div>


          {/* Combinations Comparison & Selection Table */}
          {renderMoetBlockedAlertBanner()}
          <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h4 className="font-bold text-sm text-white">
                  Danh Sách Các Tổ Hợp Xét Tuyển Hợp Lệ Của Ngành {currentMajor?.name}:
                </h4>
                <p className="text-sm text-slate-400 mt-0.5">
                  Bấm chọn 1 tổ hợp để sử dụng cho chuỗi phân tích trường ở Bước 3.
                </p>
              </div>

              {/* Expected Score Input */}
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono text-slate-300 font-bold">Mức điểm dự kiến:</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={expectedScoreInput}
                    onChange={(e) => {
                      const rawVal = e.target.value;
                      setExpectedScoreInput(rawVal);
                      setSelectedSchoolCode(null);
                      const check = validateScoreInput(rawVal, 0, 30, 'Mức điểm dự kiến');
                      setScoreValidationErrors((prev) => {
                        const next = { ...prev };
                        if (check.error) next.expectedScore = check.error;
                        else delete next.expectedScore;
                        return next;
                      });
                    }}
                    onBlur={() => {
                      const check = validateScoreInput(expectedScoreInput, 0, 30, 'Mức điểm dự kiến');
                      if (!check.isEmpty && check.isValid && check.value !== null) {
                        setExpectedScoreInput(String(roundScore2(check.value)));
                      }
                    }}
                    placeholder="0 - 30 (vd: 25,5)"
                    className={`w-36 bg-[#141923] border rounded-lg px-2.5 py-1 text-sm text-blue-300 font-mono font-bold focus:outline-none ${
                      scoreValidationErrors.expectedScore
                        ? 'border-rose-500 ring-1 ring-rose-500/60'
                        : 'border-slate-700 focus:border-blue-500'
                    }`}
                  />
                  {expectedScoreInput !== '' && (
                    <button
                      type="button"
                      onClick={() => {
                        setExpectedScoreInput('');
                        setSelectedSchoolCode(null);
                        setScoreValidationErrors((prev) => {
                          const next = { ...prev };
                          delete next.expectedScore;
                          return next;
                        });
                      }}
                      className="px-2 py-1 rounded border border-rose-500/40 bg-rose-950/50 text-xs font-bold text-rose-200 hover:bg-rose-900/70 cursor-pointer"
                    >
                      Xóa điểm
                    </button>
                  )}
                </div>
                {scoreValidationErrors.expectedScore && (
                  <span className="text-xs text-rose-400 font-medium">{scoreValidationErrors.expectedScore}</span>
                )}
              </div>
            </div>

            {/* Combos Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {evaluatedCombos.map((combo: any, idx: number) => {
                const isOptimal = combo.hasSubjectScores && idx === 0;
                const isSelected = selectedComboCode === combo.code;
                return (
                  <button
                    type="button"
                    key={combo.code}
                    aria-pressed={isSelected}
                    onClick={() => {
                      sfx.playActionSuccess();
                      setSelectedComboCode(combo.code);
                      setSelectedSchoolCode(null);
                      setAiGeneratedSchools([]);
                      setHasGeneratedSchools(false);
                      setShowSuggestedSchools(false);
                      setActiveTab('tab-university');
                    }}
                    className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-blue-950/40 border-blue-400 ring-1 ring-blue-400 shadow-md'
                        : isOptimal
                          ? 'bg-[#141F2B] border-blue-500/50 hover:border-blue-400'
                          : 'bg-[#141923] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-lg text-white px-2.5 py-0.5 rounded bg-black/60 border border-slate-700">
                        {combo.code}
                      </span>
                      {isOptimal && (
                        <span className="px-2 py-0.5 rounded bg-blue-500 text-black text-xs font-bold">
                          TỐI ƯU NHẤT (#1)
                        </span>
                      )}
                      {combo.isArts && (
                        <span className="px-2 py-0.5 rounded bg-blue-950 border border-blue-500/40 text-blue-300 text-xs font-bold">
                          Môn Năng Khiếu
                        </span>
                      )}
                    </div>

                    <div className="text-sm text-slate-300 font-mono">
                      {combo.hasData ? <>Điểm tham khảo: <strong className="text-blue-300 font-bold">{combo.officialScore}đ</strong></> : <span className="text-slate-400">Nhập điểm để so sánh tổ hợp này</span>}
                      {combo.effectivePriority > 0 && <span className="text-blue-300 text-sm ml-1">(+ {Number(combo.effectivePriority).toFixed(2)}đ ưu tiên TT06)</span>}
                    </div>

                    <div className="text-sm text-slate-400">
                      {(() => {
                        const verifiedMeta = VERIFIED_COMBINATIONS_219.find((c) => c.code === combo.code);
                        if (verifiedMeta?.subjects?.length) {
                          return verifiedMeta.subjects.join(' – ');
                        }
                        const SUBJECT_LABEL_BY_KEY: Record<string, string> = {
                          math: 'Toán',
                          literature: 'Ngữ văn',
                          english: 'Tiếng Anh',
                          russian: 'Tiếng Nga',
                          french: 'Tiếng Pháp',
                          chinese: 'Tiếng Trung',
                          german: 'Tiếng Đức',
                          japanese: 'Tiếng Nhật',
                          korean: 'Tiếng Hàn',
                          physics: 'Vật lý',
                          chemistry: 'Hóa học',
                          biology: 'Sinh học',
                          history: 'Lịch sử',
                          geography: 'Địa lý',
                          informatics: 'Tin học',
                          economicLegal: 'GDKT & PL',
                          technology: 'Công nghệ'
                        };
                        const mapped = combo.code === 'S00'
                          ? ['Ngữ văn', 'Năng khiếu Sân khấu 1', 'Năng khiếu Sân khấu 2']
                          : combo.code === 'X06'
                            ? ['Toán', 'Vật lý', 'Tin học']
                            : combo.code === 'X26'
                              ? ['Toán', 'Tin học', 'Tiếng Anh']
                              : combo.code === 'T01'
                                ? ['Toán', 'Ngữ văn', 'Năng khiếu TDTT']
                                : null;
                        if (mapped) return mapped.join(' – ');
                        return SUBJECT_LABEL_BY_KEY[combo.code] || 'Tổ hợp chuẩn Bộ GD&ĐT';
                      })()}
                    </div>

                    <div className="pt-1 flex items-center justify-between text-sm font-bold text-blue-300">
                      <span>{isSelected ? '✓ Đã chọn tổ hợp này' : 'Bấm để chọn'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>
        </section>
      )}

      {/* =========================================================================
          BƯỚC 3: CHỌN TRƯỜNG ĐẠI HỌC (KINH PHÍ NĐ 238 + ĐỊA CHỈ + PHÂN TẦNG)
          ========================================================================= */}
      {activeTab === 'tab-university' && !currentMajor && (
        <section ref={activeSelectionRef} className="rounded-2xl border border-amber-500/35 bg-[#0E1117] p-6 text-center space-y-3 scroll-mt-28">
          <p className="text-base font-bold text-white">Chưa có thông tin ngành để đối chiếu trường.</p>
          <p className="text-sm text-slate-300">Hãy chọn ngành học và tổ hợp trước khi tìm trường đại học phù hợp.</p>
          <button
            type="button"
            onClick={() => triggerBackWithShutter('Chọn Ngành Học', () => setActiveTab('tab-major'))}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold cursor-pointer"
          >
            ← Quay lại chọn ngành
          </button>
        </section>
      )}
      {activeTab === 'tab-university' && currentMajor && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-28">
          {/* Header Info */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
            <div>
              <span className="text-sm font-mono text-blue-300 font-bold block">MỤC TIÊU ĐANG XÉT:</span>
              <h3 className="font-bold text-base text-white">
                Ngành {currentMajor?.name} · Tổ hợp {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'chưa chọn')}{topCombo?.hasData ? ' · ' + topCombo.officialScore + ' điểm' : ''}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => triggerBackWithShutter('Chọn Tổ Hợp', () => setActiveTab('tab-combo'))}
              className="text-sm text-slate-400 hover:text-white underline cursor-pointer"
            >
              ← Đổi tổ hợp khác
            </button>
          </div>


          {/* Practical Constraints after Combination Selection: Tuition Budget & Nationwide Location Picker */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Ngân sách học phí (Mở rộng 0 - 500 triệu/năm) */}
            <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <span className="font-bold text-sm text-white flex items-center gap-1.5">
                  <span>Ngân sách 1 năm học (0 – 500 triệu/năm):</span>
                </span>
                <span className="font-mono font-bold text-blue-300 text-sm text-right">
                  {maxTuition == null
                    ? 'Linh hoạt (mặc định ≤ 400 tr/năm)'
                    : maxTuition === 0
                      ? '0 triệu/năm (Miễn học phí)'
                      : `${maxTuition} triệu/năm`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="500"
                step="10"
                value={maxTuition ?? 400}
                aria-label="Ngân sách học phí tối đa mỗi năm, triệu đồng"
                onChange={(e) => setMaxTuition(parseInt(e.target.value, 10))}
                className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                <span>0 triệu</span>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 25, 40, 80, 150, 400].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMaxTuition(preset)}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${
                        maxTuition === preset
                          ? 'bg-blue-600 border-blue-400 text-white font-bold'
                          : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      {preset === 0 ? 'Miễn HP' : `${preset}tr`}
                    </button>
                  ))}
                  {maxTuition !== null && (
                    <button
                      type="button"
                      onClick={() => setMaxTuition(null)}
                      className="px-2 py-0.5 rounded border bg-[#141923] border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    >
                      Linh hoạt
                    </button>
                  )}
                </div>
                <span>500 triệu</span>
              </div>
              <p className="text-xs text-slate-400">
                Học phí trường công lập chỉ khoảng 32 – 60 triệu/năm; ngân sách từ 150 – 400 triệu/năm mở khóa toàn bộ chương trình Định hướng Nhật, Chất lượng cao, Quốc tế &amp; FPT.
              </p>
            </div>

            {/* 2. Địa điểm học dự kiến (Danh sách đầy đủ vùng miền & tỉnh/thành phố cả nước) */}
            <div className="p-5 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <span className="font-bold text-sm text-white">Địa Điểm Học Dự Kiến:</span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">
                    {regionSummaryLabel}
                  </span>
                </div>
                <label className="block space-y-1.5">
                  <span className="sr-only">Chọn địa điểm học dự kiến trong cả nước</span>
                  <select
                    value={selectedLocationFilter}
                    onChange={(e) => handleLocationFilterChange(e.target.value)}
                    aria-label="Chọn địa điểm học dự kiến trong cả nước"
                    className="w-full min-h-11 rounded-xl bg-[#141923] border border-slate-700 hover:border-cyan-500/60 focus:border-cyan-400 focus:outline-none px-3.5 py-2.5 text-sm font-semibold text-white cursor-pointer transition-colors"
                  >
                    <option value="ALL">Cả nước (Toàn quốc — {AUDITED_INSTITUTIONS_300.length} trường)</option>
                    <optgroup label="Theo vùng miền">
                      <option value="REGION:BAC">Miền Bắc</option>
                      <option value="REGION:TRUNG">Miền Trung &amp; Tây Nguyên</option>
                      <option value="REGION:NAM">Miền Nam (Đông Nam Bộ)</option>
                      <option value="REGION:DBSCL">Đồng bằng sông Cửu Long (ĐBSCL)</option>
                    </optgroup>
                    <optgroup label={`Theo tỉnh / thành phố (${allProvinceLocationOptions.length} địa phương)`}>
                      {allProvinceLocationOptions.map((prov) => (
                        <option key={prov.label} value={prov.label}>
                          {prov.label} ({prov.count} trường)
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>
              </div>
              <p className="text-xs text-slate-400">
                Chọn <strong>Cả nước</strong>, theo vùng miền hoặc chọn trực tiếp một tỉnh/thành phố bất kỳ để lọc đúng các trường đại học tại địa phương đó.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-500/30 bg-blue-950/10 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  Phân tích & Đề xuất trường đại học phù hợp (AI Generation)
                </h3>
                <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                  Phân tích ngành <strong className="text-white">{currentMajor?.name}</strong>, tổ hợp <strong className="text-blue-300 font-mono">{selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'đang chọn')}</strong> và khu vực <strong className="text-white">({regionSummaryLabel})</strong> để chọn trường trước khi xuất hồ sơ.
                </p>
              </div>
              <button
                type="button"
                disabled={isAnalyzingSchoolsWithAI}
                onClick={() => { void handleRunAIUniversityRecommendation(); }}
                className="min-h-12 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
              >
                {isAnalyzingSchoolsWithAI ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                    <span>Đang phân tích trường...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>{hasGeneratedSchools ? 'Gợi ý lại trường' : 'Gợi ý trường'}</span>
                  </>
                )}
              </button>
            </div>

            {renderMoetBlockedAlertBanner()}
            {!hasGeneratedSchools && !isAnalyzingSchoolsWithAI && moetEligibility.eligibleForUniversity && (
              <div className="rounded-xl border border-dashed border-slate-700 bg-[#141923]/75 p-4 text-sm text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  Chọn ngân sách học phí và khu vực học dự kiến ở trên, sau đó bấm nút <strong className="text-blue-300">Gợi ý trường</strong> để hệ thống đối chiếu danh sách trường cho ngành <strong className="text-white">{currentMajor?.name}</strong>.
                </span>
              </div>
            )}

            {isAnalyzingSchoolsWithAI && !hasGeneratedSchools && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1" aria-busy="true" aria-label="Đang tải danh sách gợi ý trường">
                {[0, 1, 2].map((sk) => (
                  <div key={sk} className="rounded-xl border border-slate-800 bg-[#141923] p-4 space-y-3 animate-pulse">
                    <div className="flex justify-between">
                      <span className="h-4 w-16 rounded bg-slate-800" />
                      <span className="h-4 w-24 rounded bg-slate-800" />
                    </div>
                    <div className="h-5 w-3/4 rounded bg-slate-800" />
                    <div className="h-3 w-full rounded bg-slate-800" />
                    <div className="h-3 w-2/3 rounded bg-slate-800" />
                    <div className="h-9 w-full rounded-lg bg-slate-800 mt-2" />
                  </div>
                ))}
              </div>
            )}

            {hasGeneratedSchools && moetEligibility.eligibleForUniversity && (() => {
              const filteredAiSchools = aiGeneratedSchools.filter((s) => {
                if (schoolTierFilter === 'ALL') return true;
                if (schoolTierFilter === 'BUDGET_OK') return s.isBudgetFeasible;
                return s.tier === schoolTierFilter;
              });
              const sortedAiSchools = [...filteredAiSchools].sort((a, b) => {
                if (schoolSortMode === 'cutoff_desc') {
                  if (a.isBudgetFeasible !== b.isBudgetFeasible) return a.isBudgetFeasible ? -1 : 1;
                  if (b.benchmark !== a.benchmark) return b.benchmark - a.benchmark;
                  return b.matchScore - a.matchScore;
                }
                if (schoolSortMode === 'tuition_asc') {
                  if (a.estimatedTuitionMln !== b.estimatedTuitionMln) return a.estimatedTuitionMln - b.estimatedTuitionMln;
                  return b.benchmark - a.benchmark;
                }
                return 0;
              });
              const displayedSchools = sortedAiSchools.slice(0, visibleSchoolLimit);
              return (
              <div className="space-y-4 pt-2" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-white text-base flex items-center gap-2">
                    <span className="text-blue-400 font-mono">✦</span>
                    {schoolsUsedRealAI
                      ? `Trường đại học do AI đề xuất cho ngành ${currentMajor?.name}:`
                      : `Trường đại học đối chiếu từ CSDL chuẩn cho ngành ${currentMajor?.name}:`}
                  </h4>
                  <span className="text-xs font-mono text-cyan-300">
                    Tìm thấy {sortedAiSchools.length} trường · Đang hiển thị {displayedSchools.length}/{sortedAiSchools.length}
                  </span>
                </div>

                {aiGeneratedSchools.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      {([
                        { id: 'ALL', label: `Tất cả (${aiGeneratedSchools.length})` },
                        { id: 'BUDGET_OK', label: `Đủ ngân sách (${aiGeneratedSchools.filter((s) => s.isBudgetFeasible).length})` },
                        { id: 'An toàn', label: 'An toàn' },
                        { id: 'Vừa sức', label: 'Vừa sức' },
                        { id: 'Mơ ước', label: 'Mơ ước' },
                      ] as const).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setSchoolTierFilter(f.id);
                            setVisibleSchoolLimit(9);
                            setSchoolRevealWave((w) => w + 1);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                            schoolTierFilter === f.id
                              ? 'bg-blue-600 border-blue-400 text-white'
                              : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-mono">Sắp xếp:</span>
                      {([
                        { id: 'cutoff_desc', label: 'Điểm chuẩn cao → thấp' },
                        { id: 'fit', label: 'Phù hợp nhất' },
                        { id: 'tuition_asc', label: 'Học phí thấp → cao' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSchoolSortMode(opt.id);
                            setSchoolRevealWave((w) => w + 1);
                          }}
                          className={`px-2.5 py-1 rounded border text-[11px] font-semibold transition-colors cursor-pointer ${
                            schoolSortMode === opt.id
                              ? 'bg-emerald-600/20 border-emerald-400 text-emerald-300'
                              : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {displayedSchools.length > 0 ? (
                  <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {displayedSchools.map((school, index) => {
                      const isSelected = school.campusId
                        ? selectedCampusId === school.campusId
                        : (selectedSchoolCode === school.code && !selectedCampusId);
                      const tierBadgeClass = school.tier === 'Mơ ước'
                        ? 'bg-purple-950/80 text-purple-300 border-purple-500/40'
                        : school.tier === 'Vừa sức'
                          ? 'bg-blue-950/80 text-blue-300 border-blue-500/40'
                          : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
                      const profileHref = `#/truong/${encodeURIComponent(school.code)}${school.campusId ? `?campus=${encodeURIComponent(school.campusId)}` : ''}`;

                      return (
                        <MajorPixelReveal
                          key={`ai-school-${school.campusId || school.code}-${index}`}
                          revealKey={`${schoolRevealWave}-${school.campusId || school.code}`}
                          cardIndex={index}
                          variant="card"
                          className="rounded-xl flex flex-col"
                        >
                        <article
                          className={`rounded-xl border p-4 flex-1 flex flex-col justify-between transition-colors duration-200 ${
                            isSelected
                              ? 'border-blue-400 bg-blue-950/50 shadow-lg shadow-blue-500/20 ring-1 ring-blue-400'
                              : 'border-slate-800 bg-[#141923] hover:border-slate-700'
                          }`}
                        >
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${tierBadgeClass}`}>
                                  {school.margin === null ? 'Tham chiếu' : school.tier}
                                </span>
                                {school.ownershipLabel && (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900/70 text-slate-300 font-semibold">
                                    {school.ownershipLabel}
                                  </span>
                                )}
                                {school.branchBadge && (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-cyan-500/40 bg-cyan-950/50 text-cyan-300 font-bold">
                                    {school.branchBadge}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs font-mono text-slate-400">
                                #{index + 1} · {school.city}
                              </span>
                            </div>

                            <div>
                              <h5 className="font-bold text-white text-base leading-snug">
                                {school.name} <span className="text-slate-400 font-mono text-xs">[{school.code}]</span>
                              </h5>
                              {school.address && (
                                <p className="text-[11px] text-slate-400 mt-0.5 flex items-start gap-1">
                                  <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-cyan-400" />
                                  <span>{school.address}</span>
                                </p>
                              )}
                            </div>

                            <div className="pt-1.5 text-xs space-y-1.5 text-slate-300 font-sans border-t border-slate-800/80">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-400">
                                  Điểm chuẩn {school.cutoffYear || 2026} ({school.cutoffScaleLabel || 'Thang 30'}):
                                </span>
                                <span className="font-bold text-white font-mono text-sm shrink-0">{school.benchmark}đ</span>
                              </div>
                              {school.margin !== null && (
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="text-slate-400">Chênh lệch hồ sơ:</span>
                                  <span className={`font-mono font-semibold ${school.margin >= 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                    {school.margin >= 0 ? `+${school.margin}đ` : `${school.margin}đ`} ({school.tier})
                                  </span>
                                </div>
                              )}
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Học phí:</span>
                                <div className="text-right">
                                  <span className={`font-mono font-semibold block ${school.isBudgetFeasible ? 'text-emerald-400' : 'text-amber-400'}`}>
                                    {school.tuitionText || (school.estimatedTuitionMln === 0 ? 'Miễn học phí' : `~${school.estimatedTuitionMln} tr/năm`)}
                                  </span>
                                  <span className={`inline-block mt-0.5 text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                    school.tuitionSourceLabel === 'Chính thức'
                                      ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-300'
                                      : 'border-amber-500/35 bg-amber-950/30 text-amber-300'
                                  }`}>
                                    {school.tuitionSourceLabel || 'Ước tính tham chiếu'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="mt-2 border-t border-slate-800/80 pt-2">
                              <ExpandableText
                                text={`“${school.fitReason}”`}
                                maxLines={2}
                                charThreshold={120}
                                className="text-xs text-slate-300 leading-relaxed italic"
                              />
                            </div>

                            {school.programHighlights && (
                              <div className="bg-blue-950/40 p-2 rounded-lg border border-blue-500/20">
                                <ExpandableText
                                  text={school.programHighlights}
                                  maxLines={2}
                                  charThreshold={110}
                                  className="text-[11px] text-blue-300 leading-relaxed"
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-4 space-y-2">
                            <button
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                sfx.playUiSelect();
                                setSelectedSchoolCode(school.code);
                                setSelectedCampusId(school.campusId || null);
                              }}
                              className={`w-full min-h-10 py-2.5 px-4 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                isSelected
                                  ? 'bg-blue-600 text-white shadow-md'
                                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                              }`}
                            >
                              <span>{isSelected ? '✓ Đã chọn cơ sở này' : 'Chọn cơ sở này →'}</span>
                            </button>
                            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-semibold">
                              <a
                                href={profileHref}
                                className="min-h-9 rounded-lg border border-slate-700 bg-[#0A0D14] hover:border-blue-400 text-slate-200 hover:text-white px-2 py-1.5 flex items-center justify-center gap-1 transition-colors"
                              >
                                <Building2 className="w-3 h-3 shrink-0" />
                                <span className="truncate">Hồ sơ</span>
                              </a>
                              <a
                                href={`#/tinh-diem?school=${encodeURIComponent(school.code)}`}
                                className="min-h-9 rounded-lg border border-slate-700 bg-[#0A0D14] hover:border-emerald-400 text-slate-200 hover:text-white px-2 py-1.5 flex items-center justify-center gap-1 transition-colors"
                              >
                                <Calculator className="w-3 h-3 shrink-0" />
                                <span className="truncate">Tính điểm</span>
                              </a>
                              <a
                                href="#/ban-do"
                                className="min-h-9 rounded-lg border border-slate-700 bg-[#0A0D14] hover:border-cyan-400 text-slate-200 hover:text-white px-2 py-1.5 flex items-center justify-center gap-1 transition-colors"
                              >
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">Bản đồ</span>
                              </a>
                            </div>
                          </div>
                        </article>
                        </MajorPixelReveal>
                      );
                    })}
                  </div>
                  {displayedSchools.length < filteredAiSchools.length && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleSchoolLimit((prev) => prev + 18)}
                        className="px-4 py-2 rounded-xl border border-blue-500/40 bg-blue-950/30 hover:bg-blue-900/40 text-xs font-bold text-blue-200 cursor-pointer"
                      >
                        Xem thêm {Math.min(18, filteredAiSchools.length - displayedSchools.length)} trường
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleSchoolLimit(filteredAiSchools.length)}
                        className="px-4 py-2 rounded-xl border border-slate-700 bg-[#141923] hover:bg-slate-800 text-xs font-semibold text-slate-200 cursor-pointer"
                      >
                        Hiển thị tất cả ({filteredAiSchools.length} trường)
                      </button>
                    </div>
                  )}
                  </>
                ) : (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm text-amber-100 space-y-1">
                      <p className="font-bold text-amber-300">
                        {aiGeneratedSchools.length === 0
                          ? `Chưa có trường đào tạo ngành ${currentMajor?.name} tại ${regionSummaryLabel}.`
                          : 'Chưa tìm thấy trường phù hợp trong bộ lọc phân tầng / mức học phí hiện tại.'}
                      </p>
                      <p className="text-xs text-slate-300">
                        {aiGeneratedSchools.length === 0 && aiSchoolSummary
                          ? aiSchoolSummary
                          : 'Hãy đặt lại bộ lọc về Cả nước & Tất cả mức học phí để xem đầy đủ danh sách trường xét tuyển.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setTargetRegionFilter('ALL');
                        setSelectedLocationFilter('ALL');
                        setSelectedRegions(['BAC', 'TRUNG', 'NAM', 'DBSCL']);
                        setMaxTuition(400);
                        setSchoolTierFilter('ALL');
                        void handleRunAIUniversityRecommendation('ALL');
                      }}
                      className="shrink-0 min-h-[40px] px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-xs font-bold text-amber-200 cursor-pointer flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Mở rộng ra Cả nước &amp; Gợi ý lại</span>
                    </button>
                  </div>
                )}
              </div>
              );
            })()}

            {selectedSchoolCode && currentSchool && (() => {
              const selCode = currentSchool.institution_code;
              const selRecords = AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === selCode);
              const selProgSummary = summarizeSchoolPrograms(selRecords);
              const selPolicy = getEnrichedPolicyByCode(selCode);
              const selCampusLife = buildSchoolCampusLifeProfile(currentSchool as any);
              const selCombos = Array.from(new Set(selRecords.flatMap((r) => r.subject_combinations || [])));
              const matchedSchoolRec = aiGeneratedSchools.find((s) =>
                selectedCampusId ? s.campusId === selectedCampusId : s.code === selCode
              );
              const estTuitionMln = typeof currentSchool.campusTuitionMidpointMln === 'number'
                ? currentSchool.campusTuitionMidpointMln
                : estimateSchoolProgramTuitionMln(currentSchool as any, currentMajor?.codeTT09, currentMajor?.name);
              const heroTuitionDisplay = currentSchool.campusTuitionText || (estTuitionMln === 0 ? 'Miễn học phí (NĐ 116 / Ngành)' : `~${estTuitionMln} triệu/năm`);
              const heroFitLabel = matchedSchoolRec?.margin !== null && matchedSchoolRec?.margin !== undefined
                ? `${matchedSchoolRec.tier} (${matchedSchoolRec.margin >= 0 ? `+${matchedSchoolRec.margin}` : matchedSchoolRec.margin}đ)`
                : 'Chưa đối chiếu điểm hồ sơ';
              const heroFitTone: 'safe' | 'match' | 'dream' | 'neutral' =
                matchedSchoolRec?.tier === 'An toàn'
                  ? 'safe'
                  : matchedSchoolRec?.tier === 'Vừa sức'
                    ? 'match'
                    : matchedSchoolRec?.tier === 'Mơ ước'
                      ? 'dream'
                      : 'neutral';
              return (
              <div ref={selectedSchoolDetailsRef} className="rounded-2xl border border-emerald-500/50 bg-[#0D161A] p-5 space-y-5 scroll-mt-24 shadow-xl">
                <SchoolDetailHero
                  school={currentSchool}
                  campusFocus={selectedCampusProfile}
                  majorCount={selProgSummary.baseMajorCount || selRecords.length}
                  uniqueCombinations={selCombos}
                  cutoffSummary={matchedSchoolRec ? `${matchedSchoolRec.benchmark}đ (${matchedSchoolRec.cutoffYear || 2026})` : currentSchool.cutoff_2026_summary}
                  tuitionSummary={heroTuitionDisplay}
                  quotaSummary={selProgSummary.baseMajorCount > 0 ? `${selProgSummary.baseMajorCount} ngành (${selProgSummary.programCount} CT)` : 'Theo đề án 2027'}
                  scholarshipSummary={selPolicy?.scholarships?.[0]?.name || 'Học bổng khuyến học & tài năng'}
                  dormSummary={
                    selCampusLife?.campusLifeHighlights?.find((h) => /ký túc|ktx|nội trú/i.test(`${h.title} ${h.detail}`))?.title ||
                    selCampusLife?.livingCostHint ||
                    'Ký túc xá & nội trú'
                  }
                  fitStatusLabel={heroFitLabel}
                  fitBadgeTone={heroFitTone}
                  isSaved={savedSchoolCodesLocal.includes(selCode)}
                  onToggleSave={() => syncSavedSchoolAction(selCode, 'toggle')}
                  onOpenCalculator={() => {
                    if (typeof window !== 'undefined') {
                      window.location.hash = `#/tinh-diem?school=${encodeURIComponent(selCode)}`;
                    }
                  }}
                  onCompareSchool={() => {
                    syncSavedSchoolAction(selCode, 'add');
                    if (typeof window !== 'undefined') {
                      window.location.hash = '#/so-sanh';
                    }
                  }}
                  isLight={isLight}
                  statusLabel="Thông tin trường đã chọn trước khi xuất hồ sơ"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <span className="text-xs font-mono text-emerald-300 font-bold">
                    Hồ sơ đầy đủ 7 mục &amp; tra cứu trực tuyến DeepSeek:
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`#/truong/${encodeURIComponent(currentSchool.institution_code)}${selectedCampusId ? `?campus=${encodeURIComponent(selectedCampusId)}` : ''}`}
                      className="min-h-9 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3 py-2 text-xs font-bold text-cyan-200 hover:text-white inline-flex items-center gap-1.5"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Mở trang chi tiết 7 mục</span>
                    </a>
                    <a
                      href={`#/tinh-diem?school=${encodeURIComponent(currentSchool.institution_code)}`}
                      className="min-h-9 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2 text-xs font-bold text-emerald-200 hover:text-white inline-flex items-center gap-1.5"
                    >
                      <Calculator className="w-3.5 h-3.5" />
                      <span>Tính điểm</span>
                    </a>
                    <a
                      href="#/ban-do"
                      className="min-h-9 rounded-lg border border-slate-600 bg-[#141923] px-3 py-2 text-xs font-bold text-slate-200 hover:text-white inline-flex items-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Bản đồ</span>
                    </a>
                    <button
                      type="button"
                      disabled={liveSchoolResearchLoading}
                      onClick={() => {
                        const institutionCode = currentSchool.institution_code;
                        if (!institutionCode) return;
                        const comboCode = selectedComboCode || '';
                        const cacheKey = `${institutionCode}:${selectedCampusId || 'MAIN'}:${(currentMajor?.name || '').toLocaleLowerCase('vi')}:${comboCode}`;
                        liveSchoolResearchCache.current.delete(cacheKey);
                        forceNextSchoolResearchRef.current = true;
                        setLiveSchoolResearchRefresh((value) => value + 1);
                      }}
                      className="min-h-9 rounded-lg border border-emerald-500/50 px-3 py-2 text-xs font-bold text-emerald-200 hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      {liveSchoolResearchLoading ? 'Đang tra cứu…' : 'Tra cứu DeepSeek'}
                    </button>
                  </div>
                </div>

                {/* Thông tin kiểm toán có sẵn từ CSDL 300 trường */}
                {(() => {
                  const chosenCombo = selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : null);
                  const localMajorRecords = getMajorAdmissionRecords(currentMajor?.codeTT09 || currentMajor?.name || '', chosenCombo)
                    .filter((r) => r.institution_code === currentSchool.institution_code)
                    .slice(0, 4);
                  const estTuitionMln = typeof currentSchool.campusTuitionMidpointMln === 'number'
                    ? currentSchool.campusTuitionMidpointMln
                    : estimateSchoolProgramTuitionMln(currentSchool as any, currentMajor?.codeTT09, currentMajor?.name);
                  const tuitionDisplay = currentSchool.campusTuitionText || (estTuitionMln === 0 ? 'Miễn học phí (NĐ 116 / Ngành)' : `~${estTuitionMln} triệu/năm`);
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-800 bg-[#141923] p-3 space-y-1">
                        <span className="font-mono text-slate-400 uppercase font-bold block">Điểm chuẩn &amp; Ngành tại trường</span>
                        {localMajorRecords.length > 0 ? (
                          <ul className="space-y-1 text-slate-200">
                            {localMajorRecords.map((rec, i) => {
                              const norm = normalizeRecordCutoffToScale30(rec);
                              return (
                                <li key={i}>
                                  <strong className="text-white">{rec.audited_major_name}</strong>:{' '}
                                  <span className="text-cyan-300 font-mono font-bold">
                                    {norm.score30 !== null ? `${norm.score30}đ/30` : rec.audited_official_cutoff}
                                  </span>
                                  <span className="text-slate-400">
                                    {norm.scaleNote ? ` (${norm.scaleNote})` : ' (thang 30)'}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-slate-300">
                            Biên độ chung 2026: <strong className="text-cyan-300 font-mono">{currentSchool.cutoff_2026_summary || 'Theo đề án trường'}</strong>
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#141923] p-3 space-y-1">
                        <span className="font-mono text-slate-400 uppercase font-bold block">Phương thức tuyển sinh</span>
                        {Array.isArray(currentSchool.latest_admission_methods) && currentSchool.latest_admission_methods.length > 0 ? (
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-200">
                            {currentSchool.latest_admission_methods.slice(0, 3).map((m: string, i: number) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-300">Xét tuyển THPT, Học bạ &amp; ĐGNL theo đề án 2026.</p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#141923] p-3 space-y-1">
                        <span className="font-mono text-slate-400 uppercase font-bold block">
                          Học phí {selectedCampusProfile ? `tại ${selectedCampusProfile.shortBranchLabel}` : 'dự kiến tại trường'}
                        </span>
                        <p className="text-slate-200">
                          Mức phí: <strong className="text-emerald-300 font-mono">{tuitionDisplay}</strong>
                        </p>
                        {currentSchool.campusTuitionNote && (
                          <p className="text-[11px] text-cyan-300">{currentSchool.campusTuitionNote}</p>
                        )}
                        <p className="text-slate-400">
                          Ngân sách hồ sơ: <strong className="text-white font-mono">{maxTuition != null ? (maxTuition === 0 ? '0 tr/năm (Miễn HP)' : `${maxTuition} tr/năm`) : 'Linh hoạt'}</strong>
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {liveSchoolResearchLoading && (
                  <p role="status" className="text-xs text-slate-300">Đang bổ sung thông tin điểm chuẩn, học phí, học bổng trực tiếp từ nguồn chính thức…</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearchError && (
                  <p role="alert" className="rounded-lg border border-amber-500/30 bg-amber-950/20 p-2.5 text-xs text-amber-100">{liveSchoolResearchError}</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearch && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-200">
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Điểm chuẩn công bố gần nhất</p>
                      {liveSchoolResearch.cutoffFacts.length ? (
                        <ul className="mt-1.5 space-y-1">
                          {liveSchoolResearch.cutoffFacts.slice(0, 3).map((fact, index) => (
                            <li key={`selection-cutoff-${index}`}>
                              <strong>{fact.programName}</strong>{fact.admissionsYear ? ` (${fact.admissionsYear})` : ''}{`: ${fact.score}${fact.scale ? `/${fact.scale}` : ''}`}
                              {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-1.5 text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-400">Chưa có thêm bản ghi từ nguồn trực tuyến.</p>}
                    </div>
                    <div className="rounded-lg border border-slate-700 bg-[#141923] p-3">
                      <p className="font-bold text-blue-200">Học phí &amp; Học bổng chính thức</p>
                      {liveSchoolResearch.tuitionFacts.length ? (
                        <ul className="mt-1.5 space-y-1">
                          {liveSchoolResearch.tuitionFacts.slice(0, 2).map((fact, index) => (
                            <li key={`selection-tuition-${index}`}>
                              <strong>{fact.programName}</strong>: {fact.amount}{fact.unit ? ` (${fact.unit})` : ''}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {liveSchoolResearch.scholarships.length ? (
                        <p className="mt-1 text-emerald-300">
                          Học bổng: {liveSchoolResearch.scholarships[0].name}
                        </p>
                      ) : (!liveSchoolResearch.tuitionFacts.length && <p className="mt-1 text-slate-400">Xem trực tiếp tại đề án chính thức của trường.</p>)}
                    </div>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Đã chốt thông tin trường <strong>{currentSchool.official_name || currentSchool.name}</strong> — sẵn sàng xuất hồ sơ.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tab-domino')}
                    className="min-h-11 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-600/30 cursor-pointer"
                  >
                    Xuất Hồ Sơ Tuyển Sinh Tinh Gọn →
                  </button>
                </div>
              </div>
              );
            })()}

            <button
              type="button"
              aria-expanded={showAllSchools}
              onClick={() => setShowAllSchools((shown) => !shown)}
              className="text-sm font-semibold text-blue-300 underline hover:text-white cursor-pointer"
            >
              {showAllSchools ? 'Ẩn danh sách 300 trường' : 'Tìm hoặc chọn thủ công trong danh sách 300 trường'}
            </button>
          </div>

          {showAllSchools && (
          <div className="rounded-2xl border border-slate-800 bg-[#0E1117] p-5 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-white">Danh sách trường</h3>
                <p className="mt-1 text-base text-slate-300">
                  {stratifiedSchools.totalSchools} / {AUDITED_INSTITUTIONS_300.length} trường · {stratifiedSchools.matchingSchoolCount} trường có điểm cho ngành và tổ hợp này
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'ALL'}
                  onClick={() => setSchoolMatchFilter('ALL')}
                  className={schoolMatchFilter === 'ALL'
                    ? 'min-h-11 rounded-lg bg-blue-600 px-4 text-base font-bold text-white'
                    : 'min-h-11 rounded-lg border border-slate-700 px-4 text-base text-slate-200'}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'MATCHED'}
                  onClick={() => setSchoolMatchFilter('MATCHED')}
                  className={schoolMatchFilter === 'MATCHED'
                    ? 'min-h-11 rounded-lg bg-blue-600 px-4 text-base font-bold text-white'
                    : 'min-h-11 rounded-lg border border-slate-700 px-4 text-base text-slate-200'}
                >
                  Có dữ liệu
                </button>
              </div>
            </div>

            <label htmlFor="school-search" className="sr-only">Tìm trường theo tên, mã hoặc tỉnh thành</label>
            <input
              id="school-search"
              type="search"
              value={schoolSearchQuery}
              onChange={(e) => {
                setSchoolSearchQuery(e.target.value);
                setSelectedSchoolCode(null);
              }}
              placeholder="Tìm trường theo tên, mã hoặc tỉnh/thành"
              className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#0A0D14] px-4 text-base text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />

            <p className="text-sm text-slate-300">
              {currentMajor?.name} · {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'Chưa chọn tổ hợp')} · {regionSummaryLabel}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stratifiedSchools.schools.length === 0 && (
                <p className="col-span-full py-8 text-center text-base text-slate-300">Không có trường phù hợp bộ lọc.</p>
              )}
              {stratifiedSchools.schools.map((school) => (
                <button
                  key={school.code}
                  type="button"
                  aria-pressed={selectedSchoolCode === school.code}
                  onClick={() => {
                    setSelectedSchoolCode(school.code);
                  }}
                  className={selectedSchoolCode === school.code
                    ? 'min-h-32 rounded-xl border border-blue-400 bg-blue-950/70 p-4 text-left ring-1 ring-blue-400'
                    : 'min-h-32 rounded-xl border border-slate-700 bg-[#141923] p-4 text-left hover:border-blue-500'}
                >
                  <span className="flex items-center justify-between text-sm text-slate-300">
                    <span className="font-bold text-white">{school.code}</span>
                    <span>{school.city}</span>
                  </span>
                  <span className="mt-2 block text-lg font-bold text-white">{school.name}</span>
                  {school.hasMajorData ? (
                    <span className="mt-2 block text-sm text-blue-300">
                      {school.tier ? school.tier + ' · ' : ''}
                      Mốc tuyển sinh: {school.benchmark}đ
                      {school.margin !== null ? ' · Chênh ' + (school.margin > 0 ? '+' : '') + school.margin + 'đ' : ''}
                    </span>
                  ) : (
                    <span className="mt-2 block text-sm text-slate-300">Chưa có dữ liệu cho lựa chọn này</span>
                  )}
                  <span className="mt-2 block text-xs font-semibold text-emerald-300">
                    {selectedSchoolCode !== school.code
                      ? 'Chọn trường để xem thông tin chi tiết →'
                      : '✓ Đang xem thông tin trường ở khung trên'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          )}
        </section>
      )}

      {/* =========================================================================
          BƯỚC 4: HỒ SƠ TUYỂN SINH & HƯỚNG NGHIỆP TINH GỌN (CHỌN NGHỀ + BẢN XUẤT 1 TRANG)
          ========================================================================= */}
      {activeTab === 'tab-domino' && (
        <section ref={activeSelectionRef} className="space-y-4 scroll-mt-28">
          {/* Header Summary + Back to School Info */}
          <div className="p-4 rounded-xl bg-blue-950/30 border border-blue-500/30 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono text-cyan-300 font-bold block uppercase">
                HỒ SƠ TUYỂN SINH TINH GỌN
              </span>
              <h3 className="font-bold text-base text-white">
                {currentMajor?.name} · {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : 'Tổ hợp mở')} · {currentSchool ? (currentSchool.official_name || currentSchool.name || currentSchool.schoolName) : 'Chưa chốt trường'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('tab-university')}
                className="px-3 py-1.5 rounded-lg bg-[#141923] hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                ← Xem lại thông tin trường
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                Khởi tạo lại
              </button>
            </div>
          </div>

          {/* Chọn nhanh vị trí việc làm mục tiêu (tự động đầy đủ cho mọi ngành kể cả ngành ghép ngoặc đơn) */}
          {(() => {
            const jobOptions = getTargetJobsForMajor(currentMajor);
            const activeJob = targetJob || jobOptions[0] || '';
            return (
              <div className="p-4 rounded-2xl bg-[#0E1117] border border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-white">
                    Nghề nghiệp mục tiêu ({currentMajor?.name}):
                  </h4>
                  {activeJob && (
                    <span className="text-xs font-mono text-emerald-300 font-bold">
                      Đang chọn: {activeJob}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {jobOptions.map((job) => {
                    const isPicked = activeJob === job;
                    return (
                      <button
                        key={job}
                        type="button"
                        onClick={() => {
                          sfx.playActionSuccess();
                          setTargetJob(job);
                        }}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          isPicked
                            ? 'bg-blue-600/30 border-blue-400 text-white'
                            : 'bg-[#141923] border-slate-700 text-slate-300 hover:text-white'
                        }`}
                      >
                        {isPicked ? '✓ ' : ''}{job}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* HỒ SƠ TUYỂN SINH & HƯỚNG NGHIỆP TINH GỌN 1 TRANG */}
          <FuturePanoramaReportView
            report={activePanoramaReport}
            gradebookSummary={gradebookSummary}
            isRefreshingAI={isGeneratingPanorama}
            selectedSchoolName={currentSchool ? (currentSchool.official_name || currentSchool.name || currentSchool.schoolName) : undefined}
            selectedSchoolCode={currentSchool?.institution_code}
            selectedMajorName={currentMajor?.name}
            selectedComboCode={selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : null)}
            selectedTargetJob={targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined}
            gradeLevel={studentGradeLevel}
            selectedWorkValues={selectedWorkValues}
            maxTuitionMln={maxTuition}
            onOpenPathwaysHub={onNavigateToPathways}
            onOpenAIChat={onOpenAIChat}
            onRefreshWithDeepSeek={handleRefreshPanoramaWithDeepSeek}
            onSelectMajorByName={(mName) => {
              const matched = resolveCatalogMajorByKey(mName, catalog) || catalog.find(
                (c) =>
                  c.name.toLowerCase() === mName.toLowerCase() ||
                  c.name.toLowerCase().includes(mName.toLowerCase()) ||
                  mName.toLowerCase().includes(c.name.toLowerCase())
              );
              handleSelectMajor(matched ? getSelectableMajorKey(matched) : mName, 'tab-combo');
            }}
            onSelectSchoolByCode={(sCode) => {
              setSelectedSchoolCode(sCode);
              setActiveTab('tab-university');
            }}
          />
        </section>
      )}
    </div>
  );
};
