import React, { useState, useMemo, useEffect, useRef } from 'react';
import { sfx } from '../services/soundEffects';
import {
  calculateEffectivePriority,
  calculateBasePriority30
} from '../services/admissionsCalculationEngine';
import { getTuitionContext, linkAndRankMajorsWithDossier } from '../services/counselorBackend';
import {
  requestGeminiDossierDiagnosis,
  requestGeminiUniversityRecommendations,
  requestDeepSeekFullPanoramaReport,
  getStoredDeepSeekKey,
  type GeminiDiagnosisResponse,
  type GeneratedUniversityRecommendation
} from '../services/geminiService';
import {
  Loader2,
  Bookmark,
  Scale,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ClipboardList,
  SlidersHorizontal,
  Target,
  BarChart3,
  Check,
  Info,
  BookOpen,
  Palette,
  Globe,
  Star,
  Compass,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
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

import seedData from '../data/seed_data.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { getRegionFromProvinceCity } from '../services/unifiedSearchEngine';
import {
  CAREER_CATALOG,
  getMajorAdmissionRecords,
  getSectorTuitionBenchmark,
  getTargetJobsForMajor,
  normalizeRecordCutoffToScale30,
  estimateSchoolProgramTuitionMln
} from '../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { RiasecAssessment } from './RiasecAssessment';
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
  riasecMatch?: number | null;
  academicMatch?: number | null;
}

export interface Scientific4TabPortalProps {
  onSelectSchool?: (schoolCode: string) => void;

  onNavigateToCombos?: () => void;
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
  { key: 'apt_dienXuat', label: 'Năng khiếu Diễn xuất / Múa & Hình thể', category: 'Sân khấu & Múa', combos: ['S00'] }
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
  onNavigateToCombos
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
  const [schoolAnalysisError, setSchoolAnalysisError] = useState<string | null>(null);
  const [aiGeneratedSchools, setAiGeneratedSchools] = useState<GeneratedUniversityRecommendation[]>([]);
  const [hasGeneratedSchools, setHasGeneratedSchools] = useState(false);
  const [aiSchoolSummary, setAiSchoolSummary] = useState<string | null>(null);
  const [showOtherSubjects, setShowOtherSubjects] = useState(false);
  const [showAptitudeInputs, setShowAptitudeInputs] = useState(false);
  const [savedMajorCodes, setSavedMajorCodes] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem('nexora_saved_major_codes_v1');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [comparedMajorCodes, setComparedMajorCodes] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem('nexora_saved_major_codes_v1', JSON.stringify(savedMajorCodes));
    } catch {}
  }, [savedMajorCodes]);

  const toggleSaveMajor = (codeOrId: string) => {
    sfx.playUiClick();
    setSavedMajorCodes((prev) =>
      prev.includes(codeOrId) ? prev.filter((c) => c !== codeOrId) : [...prev, codeOrId]
    );
  };

  const toggleCompareMajor = (codeOrId: string) => {
    sfx.playUiClick();
    setComparedMajorCodes((prev) => {
      if (prev.includes(codeOrId)) return prev.filter((c) => c !== codeOrId);
      if (prev.length >= 3) return [...prev.slice(1), codeOrId];
      return [...prev, codeOrId];
    });
  };

  const savedDossier = useMemo(() => loadSavedStudentDossier(), []);

  // Step 1: Clean initial state for real students (persisted automatically in localStorage)
  const [scores, setScores] = useState<Record<string, number | ''>>(() =>
    savedDossier?.scores || {
      math: '',
      literature: '',
      english: '',
      physics: '',
      chemistry: '',
      biology: '',
      history: '',
      geography: '',
      informatics: '',
      economicLegal: '',
      technology: ''
    }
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
      apt_dienXuat: ''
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
  const [showHollandPurposeInfo, setShowHollandPurposeInfo] = useState(false);

  const [careerInterests, setCareerInterests] = useState<string>(() => savedDossier?.careerInterests || '');
  const [careerStrengths, setCareerStrengths] = useState<string>(() => savedDossier?.careerStrengths || '');
  const [careerWeaknesses, setCareerWeaknesses] = useState<string>(() => savedDossier?.careerWeaknesses || '');
  const [studentName, setStudentName] = useState<string>(() => savedDossier?.studentName || '');
  const [mbtiType, setMbtiType] = useState<string>(() => savedDossier?.mbtiType || '');
  const [mbtiInputMode, setMbtiInputMode] = useState<'axes' | 'quiz' | 'select'>('quiz');
  const [mbtiQuizAnswers, setMbtiQuizAnswers] = useState<Record<number, 'A' | 'B'>>(() => savedDossier?.mbtiQuizAnswers || {});
  const [electiveSubjects, setElectiveSubjects] = useState<[string, string]>(() => {
    const pair = savedDossier?.electiveSubjects;
    if (Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1]) {
      return [pair[0], pair[1]];
    }
    return ['physics', 'english'];
  });
  const [scoreInputMode, setScoreInputMode] = useState<'6semesters' | 'single'>(() => savedDossier?.scoreInputMode || 'single');
  const [semesterGradebook, setSemesterGradebook] = useState<SemesterGradebook>(() =>
    savedDossier?.semesterGradebook || createEmptySemesterGradebook()
  );
  const [selectedRegions, setSelectedRegions] = useState<Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>>(() =>
    Array.isArray(savedDossier?.selectedRegions) && savedDossier.selectedRegions.length > 0
      ? savedDossier.selectedRegions
      : ['NAM', 'DBSCL']
  );
  const [panoramaReport, setPanoramaReport] = useState<FuturePanoramaReport | null>(null);
  const [isGeneratingPanorama, setIsGeneratingPanorama] = useState(false);
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [aiGeneratedMajors, setAiGeneratedMajors] = useState<AIGeneratedMajorRecommendation[]>([]);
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
  const [step1Node, setStep1Node] = useState<Step1NodeKey>('holland-pick');
  const [step1Phase, setStep1Phase] = useState<'holland' | 'profile'>('holland');

  // =========================================================================
  // STEP 2 STATE: COMBINATION SELECTION (Locked to Step 1 Major)
  // =========================================================================
  const [selectedComboCode, setSelectedComboCode] = useState<string | null>(null);
  const [expectedScoreInput, setExpectedScoreInput] = useState<string>('');

  // =========================================================================
  // STEP 3 STATE: UNIVERSITY STRATIFICATION (Requires Tuition Budget & Region)
  // =========================================================================
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string | null>(null);
  const [visibleSchoolLimit, setVisibleSchoolLimit] = useState<number>(9);
  const [schoolTierFilter, setSchoolTierFilter] = useState<'ALL' | 'BUDGET_OK' | 'An toàn' | 'Vừa sức' | 'Mơ ước'>('ALL');
  const [liveSchoolResearch, setLiveSchoolResearch] = useState<LiveSchoolResearchResult | null>(null);
  const [liveSchoolResearchLoading, setLiveSchoolResearchLoading] = useState(false);
  const [liveSchoolResearchError, setLiveSchoolResearchError] = useState('');
  const [liveSchoolResearchRefresh, setLiveSchoolResearchRefresh] = useState(0);
  const liveSchoolResearchCache = useRef(new Map<string, LiveSchoolResearchResult>());
  const forceNextSchoolResearchRef = useRef(false);
  const [maxTuition, setMaxTuition] = useState<number | null>(() =>
    savedDossier && 'maxTuition' in savedDossier ? savedDossier.maxTuition : 400
  );
  const [targetRegionFilter, setTargetRegionFilter] = useState<'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>('ALL');
  const [priorityRegion, setPriorityRegion] = useState<'KV1' | 'KV2-NT' | 'KV2' | 'KV3'>('KV3');
  const [priorityObject, setPriorityObject] = useState<'DT_0' | 'DT_NHOM_1' | 'DT_NHOM_2'>('DT_0');

  // =========================================================================
  // STEP 4 STATE: JOB TARGET & DOMINO EFFECT
  // =========================================================================
  const [targetJob, setTargetJob] = useState<string>('');

  const handleSelectMajor = (code: string, nextTab: ScientificTabKey = 'tab-combo') => {
    setSelectedMajorCode(code);
    setSelectedComboCode(null);
    setSelectedSchoolCode(null);
    setVisibleSchoolLimit(9);
    setSchoolTierFilter('ALL');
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
  }, [scores, aptitudeScores, expectedScoreInput]);

  const prevTabRef = useRef<ScientificTabKey>(activeTab);
  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      prevTabRef.current = activeTab;
      activeSelectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeTab]);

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

  // Current chosen major object
  const currentMajor = useMemo(() => {
    if (!selectedMajorCode) return null;
    const fromCatalog = catalog.find(m => m.codeTT09 === selectedMajorCode || m.id === selectedMajorCode || m.name.toLowerCase() === selectedMajorCode.toLowerCase());
    if (fromCatalog) return fromCatalog;
    const fromAI = aiGeneratedMajors.find(m => m.codeTT09 === selectedMajorCode || m.id === selectedMajorCode || m.name.toLowerCase() === selectedMajorCode.toLowerCase());
    if (fromAI) {
      return {
        id: fromAI.id || fromAI.codeTT09 || 'AI-MAJOR',
        codeTT09: fromAI.codeTT09 || '7480101',
        name: fromAI.name,
        sector: 'CNTT_BAN_DAN_AI',
        isOfficialCode: true,
        admissionsCombos: fromAI.suitableCombos && fromAI.suitableCombos.length > 0 ? fromAI.suitableCombos : ['A00', 'A01', 'D01'],
        targetJobs: ['Kỹ sư phần mềm / AI', 'Kỹ sư hệ thống', 'Chuyên viên phân tích dữ liệu'],
        institutionCodes: [],
        programCount: 1,
        admissionRecordCount: 1
      } as any;
    }
    return null;
  }, [catalog, selectedMajorCode, aiGeneratedMajors]);

  // Current chosen university object
  const currentSchool = useMemo(() => {
    if (!selectedSchoolCode) return null;
    const fromAudited = AUDITED_INSTITUTIONS_300.find(i => i.institution_code === selectedSchoolCode);
    if (fromAudited) return fromAudited;
    const fromAnchor = (seedData.anchorInstitutions as any[])?.find(i => i.code === selectedSchoolCode);
    if (fromAnchor) return { ...fromAnchor, institution_code: fromAnchor.code, official_name: fromAnchor.name };
    const fromAI = aiGeneratedSchools.find(s => s.code === selectedSchoolCode);
    if (fromAI) return { institution_code: fromAI.code, official_name: fromAI.name, name: fromAI.name, verified_province_city: fromAI.city } as any;
    return null;
  }, [selectedSchoolCode, aiGeneratedSchools]);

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
    const cacheKey = `${institutionCode}:${majorName.toLocaleLowerCase('vi')}:${comboCode}`;
    const cached = liveSchoolResearchCache.current.get(cacheKey);
    if (cached && !forceNextSchoolResearchRef.current) {
      setLiveSchoolResearch(cached);
      setLiveSchoolResearchError('');
      setLiveSchoolResearchLoading(false);
      return;
    }

    const controller = new AbortController();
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
      body: JSON.stringify({ institutionCode, majorName, comboCode, forceRefresh }),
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
        if (error?.name === 'AbortError') return;
        setLiveSchoolResearchError(error?.message || 'Tra cứu đang gián đoạn. Vui lòng thử lại sau.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLiveSchoolResearchLoading(false);
      });

    return () => controller.abort();
  }, [
    activeTab,
    currentSchool?.institution_code,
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

  // Compute dominant Holland code (e.g. IRC, SAE)
  const dominantRiasec = useMemo(() => {
    if (riasecProfile && hasRiasecProfileVariation(riasecProfile)) {
      return riasecProfile.dominantDimensions.join('');
    }
    const valid = (Object.entries(riasecScores) as [RiasecCode, number | ''][])
      .filter((e): e is [RiasecCode, number] => typeof e[1] === 'number' && Number.isFinite(e[1]) && e[1] > 0);
    if (valid.length < 2) return null;
    valid.sort((a, b) => b[1] - a[1]);
    return valid.slice(0, 3).map(([k]) => k).join('');
  }, [riasecProfile, riasecScores]);

  // Tự do chuyển đổi giữa 3 vệ tinh tham số và trung tâm phân tích
  useEffect(() => {
    // Không khóa màn hình, cho phép người dùng tùy chọn thứ tự nạp dữ liệu
  }, []);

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

  // Persist student dossier across page reloads
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(
        STUDENT_DOSSIER_STORAGE_KEY,
        JSON.stringify({
          studentName,
          mbtiType,
          mbtiQuizAnswers,
          riasecScores,
          careerInterests,
          careerStrengths,
          careerWeaknesses,
          scores,
          aptitudeScores,
          electiveSubjects,
          scoreInputMode,
          semesterGradebook,
          selectedRegions,
          maxTuition
        })
      );
    } catch {}
  }, [
    studentName,
    mbtiType,
    mbtiQuizAnswers,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    scores,
    aptitudeScores,
    electiveSubjects,
    scoreInputMode,
    semesterGradebook,
    selectedRegions,
    maxTuition
  ]);

  // Compute gradebook analysis matching the active score input mode (6-semester vs quick single column)
  const gradebookSummary = useMemo(() => {
    const activeBook = scoreInputMode === '6semesters' ? semesterGradebook : createEmptySemesterGradebook();
    return analyzeSemesterGradebook(activeBook, scores, electiveSubjects);
  }, [scoreInputMode, semesterGradebook, scores, electiveSubjects]);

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
  }, [selectedMajorCode, selectedComboCode, expectedScoreInput, selectedSchoolCode, targetJob, maxTuition, selectedRegions]);

  // Live baseline panorama report so Step 1 and Step 4 always have a complete 360° panorama synced with active combo/score/school/job
  const activePanoramaReport = useMemo(() => {
    if (panoramaReport) return panoramaReport;
    const typedExpected = Number(expectedScoreInput);
    const hasExpected = expectedScoreInput.trim() !== '' && Number.isFinite(typedExpected) && typedExpected > 0 && typedExpected <= 30;
    const chosenSchoolObj = selectedSchoolCode
      ? AUDITED_INSTITUTIONS_300.find((i) => i.institution_code === selectedSchoolCode)
      : undefined;
    const resolvedTargetJob = targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined;
    const majorDbCombos = currentMajor
      ? [...new Set<string>(getMajorAdmissionRecords(currentMajor.name).flatMap((r) => r.subject_combinations || []))].sort()
      : [];
    const majorValidCombos = majorDbCombos.length > 0 ? majorDbCombos : (currentMajor?.admissionsCombos || []);
    const resolvedPanoramaCombo =
      selectedComboCode ||
      (gradebookSummary.grade12ComboScore > 0 && majorValidCombos.includes(gradebookSummary.primaryComboCode)
        ? gradebookSummary.primaryComboCode
        : majorValidCombos[0]) ||
      undefined;

    return buildStructuredFuturePanorama({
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
      chosenComboCode: resolvedPanoramaCombo,
      chosenScore: hasExpected ? typedExpected : undefined,
      chosenSchoolName: chosenSchoolObj?.official_name,
      chosenSchoolCode: chosenSchoolObj?.institution_code || selectedSchoolCode || undefined,
      chosenTargetJob: resolvedTargetJob
    });
  }, [
    panoramaReport,
    studentName,
    mbtiType,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    gradebookSummary,
    maxTuition,
    selectedRegions,
    currentMajor,
    selectedComboCode,
    expectedScoreInput,
    selectedSchoolCode,
    targetJob
  ]);

  const handleRefreshPanoramaWithDeepSeek = async () => {
    setIsGeneratingPanorama(true);
    try {
      const typedExpected = Number(expectedScoreInput);
      const hasExpected = expectedScoreInput.trim() !== '' && Number.isFinite(typedExpected) && typedExpected > 0 && typedExpected <= 30;
      const chosenSchoolObj = selectedSchoolCode
        ? AUDITED_INSTITUTIONS_300.find((i) => i.institution_code === selectedSchoolCode)
        : undefined;
      const majorDbCombos = currentMajor
        ? [...new Set<string>(getMajorAdmissionRecords(currentMajor.name).flatMap((r) => r.subject_combinations || []))].sort()
        : [];
      const majorValidCombos = majorDbCombos.length > 0 ? majorDbCombos : (currentMajor?.admissionsCombos || []);
      const resolvedPanoramaCombo =
        selectedComboCode ||
        (gradebookSummary.grade12ComboScore > 0 && majorValidCombos.includes(gradebookSummary.primaryComboCode)
          ? gradebookSummary.primaryComboCode
          : majorValidCombos[0]) ||
        undefined;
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
        chosenComboCode: resolvedPanoramaCombo,
        chosenScore: hasExpected ? typedExpected : undefined,
        chosenSchoolName: chosenSchoolObj?.official_name,
        chosenSchoolCode: chosenSchoolObj?.institution_code || selectedSchoolCode || undefined,
        chosenTargetJob: targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined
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
      apt_dienXuat: ''
    });
    setElectiveSubjects(['physics', 'english']);
    setSemesterGradebook(createEmptySemesterGradebook());
    setMaxTuition(null);
    setSelectedRegions(['NAM', 'DBSCL']);
    setPriorityRegion('KV3');
    setPriorityObject('DT_0');
    setExpectedScoreInput('');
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

  const handleResetCleanDossier = () => {
    sfx.playUiClick();
    resetWorkspaceDossier();
  };

  const ALL_REGIONS = ['BAC', 'TRUNG', 'NAM', 'DBSCL'] as const;
  const isAllRegionsSelected = ALL_REGIONS.every((r) => selectedRegions.includes(r));
  const regionSummaryLabel = isAllRegionsSelected
    ? 'Cả nước (Toàn quốc)'
    : selectedRegions
        .map((r) => (r === 'NAM' ? 'TP.HCM' : r === 'DBSCL' ? 'Cần Thơ' : r === 'BAC' ? 'Hà Nội' : 'Đà Nẵng / Huế'))
        .join(' + ');

  const selectAllRegions = () => {
    sfx.playUiClick();
    setSelectedRegions([...ALL_REGIONS]);
    setTargetRegionFilter('ALL');
    setSelectedSchoolCode(null);
    setPanoramaReport(null);
    setHasGeneratedSchools(false);
  };

  const toggleRegionSelection = (reg: 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL') => {
    sfx.playUiClick();
    const next: Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'> = isAllRegionsSelected
      ? [reg]
      : selectedRegions.includes(reg)
        ? (selectedRegions.length > 1 ? selectedRegions.filter((r) => r !== reg) : [reg])
        : [...selectedRegions, reg];
    setSelectedRegions(next);
    setTargetRegionFilter(next.length === ALL_REGIONS.length || next.length !== 1 ? 'ALL' : next[0]);
    setSelectedSchoolCode(null);
    setPanoramaReport(null);
    setHasGeneratedSchools(false);
  };

  // AI Generation for Step 3 University Recommendations
  const handleRunAIUniversityRecommendation = async () => {
    if (!currentMajor) return;
    sfx.playActionStart();
    setIsAnalyzingSchoolsWithAI(true);
    setSchoolAnalysisError(null);
    setAnalysisError(null);

    const chosenCombo =
      selectedComboCode ||
      (gradebookSummary.grade12ComboScore > 0 && validCombosForMajor.includes(gradebookSummary.primaryComboCode)
        ? gradebookSummary.primaryComboCode
        : (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || currentMajor.admissionsCombos?.[0] || 'A01')));
    const selectedEvaluation = evaluatedCombos.find((combo: any) => combo.code === chosenCombo);
    const typedScore = Number(expectedScoreInput);
    const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
    const hasGradebookExamScore = scoreInputMode === '6semesters' && gradebookSummary.grade12ComboScore > 0;
    const candScore = hasTypedScore
      ? typedScore
      : (hasGradebookExamScore
          ? gradebookSummary.estimatedExamMidpoint
          : (selectedEvaluation?.hasData && typeof selectedEvaluation.officialScore === 'number'
              ? selectedEvaluation.officialScore
              : undefined));

    try {
      const res = await requestGeminiUniversityRecommendations({
        majorName: currentMajor.name,
        majorCode: currentMajor.codeTT09,
        comboCode: chosenCombo,
        candidateScore: candScore,
        region: isAllRegionsSelected ? 'ALL' : (selectedRegions.length === 1 ? selectedRegions[0] : targetRegionFilter),
        selectedRegions,
        maxTuition: maxTuition ?? 400,
        careerInterests: careerInterests,
        careerStrengths: careerStrengths,
        careerWeaknesses: careerWeaknesses,
        mbtiType,
        estimatedExamRange: hasGradebookExamScore ? gradebookSummary.estimatedExamRange : undefined,
        grade12ComboScore: hasGradebookExamScore ? gradebookSummary.grade12ComboScore : undefined
      });

      const usedRealAI = Boolean(
        res.modelUsed &&
        !String(res.modelUsed).includes('Đối chiếu') &&
        !String(res.modelUsed).includes('Động cơ')
      );
      setSchoolsUsedRealAI(usedRealAI);

      if (res.success && res.schools && res.schools.length > 0) {
        setAiGeneratedSchools(res.schools);
        setAiSchoolSummary(res.summary || res.headline || null);
        setVisibleSchoolLimit(9);
        setSchoolTierFilter('ALL');
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
        setSchoolAnalysisError(null);
        sfx.playActionSuccess();
      } else {
        setSchoolAnalysisError(res.error || 'Chưa tải được danh sách trường phù hợp. Bạn hãy bấm Thử lại hoặc mở danh sách 300 trường bên dưới.');
        setVisibleSchoolLimit(9);
        setSchoolTierFilter('ALL');
        setHasGeneratedSchools(true);
        setShowSuggestedSchools(true);
      }
    } catch (err: any) {
      console.warn('AI university recommendation error:', err);
      setSchoolAnalysisError('Kết nối gợi ý trường đang tạm gián đoạn. Bạn hãy bấm Thử lại hoặc tra cứu trong danh sách 300 trường bên dưới.');
      setHasGeneratedSchools(true);
      setShowSuggestedSchools(true);
    } finally {
      setIsAnalyzingSchoolsWithAI(false);
    }
  };

  // Handle AI analysis generation (Majors + 360° Future Panorama via DeepSeek API)
  const handleRunGeminiAnalysis = async () => {
    const enteredCultural = Object.values(scores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
    const enteredAptitude = Object.values(aptitudeScores).filter((v) => typeof v === 'number' && !Number.isNaN(v) && v >= 0).length;
    const hasAnyInput =
      Boolean(dominantRiasec) ||
      Boolean(mbtiType.trim() || careerInterests.trim() || careerStrengths.trim() || careerWeaknesses.trim()) ||
      enteredCultural + enteredAptitude > 0;
    if (!hasAnyInput) {
      setAnalysisError('Vui lòng hoàn thành ít nhất 1 trong 3 bước (Sở thích Holland, Tính cách hoặc Điểm học tập) trước khi xem gợi ý ngành.');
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

    // Launch DeepSeek Panorama classification in parallel with major diagnosis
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
      chosenMajorName: currentMajor?.name
    }).catch(() => null);

    try {
      const [res, enrichedPanorama] = await Promise.all([
        requestGeminiDossierDiagnosis({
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
        }),
        panoramaPromise
      ]);

      if (enrichedPanorama) {
        setPanoramaReport(enrichedPanorama);
      }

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
        const normalized: AIGeneratedMajorRecommendation[] = rawRecs.map((r: any, idx: number) => {
          const matchingSeed = catalogList.find((c: any) =>
            (r.id && (c.codeTT09 === r.id || c.codeTT09 === String(r.id).replace('major_', ''))) ||
            c.name.toLowerCase() === String(r.name).toLowerCase() ||
            String(r.name).toLowerCase().includes(c.name.toLowerCase()) ||
            c.name.toLowerCase().includes(String(r.name).toLowerCase())
          );
          const codeTT09 = r.codeTT09 || (matchingSeed ? matchingSeed.codeTT09 : String(r.id || '').replace('major_', '') || '7480101');
          const suitableCombos = r.suitableCombos || matchingSeed?.admissionsCombos || ['A00', 'A01', 'D01'];
          const matchScore = typeof r.matchScore === 'number' ? r.matchScore : Math.max(76, 94 - idx * 2);
          const matchTier = r.matchTier || (idx < 3 ? 'Khuyến nghị hàng đầu' : (idx < 6 ? 'Tiềm năng cao' : 'Phù hợp tốt'));
          const hasHollandForMatch = Boolean(dominantRiasec);
          const hasScoresForMatch = enteredCultural + enteredAptitude > 0;
          const riasecMatch = hasHollandForMatch
            ? (typeof r.riasecMatch === 'number' ? r.riasecMatch : (idx < 3 ? 88 : 80))
            : null;
          const academicMatch = hasScoresForMatch
            ? (typeof r.academicMatch === 'number' ? r.academicMatch : (idx < 3 ? 90 : 82))
            : null;

          return {
            id: r.id || `major_${codeTT09}`,
            name: r.name || matchingSeed?.name || 'Ngành đào tạo',
            codeTT09,
            reason: r.reason || 'Ngành học có độ tương thích cao với thế mạnh năng lực và định hướng của bạn.',
            advantages: Array.isArray(r.advantages) && r.advantages.length > 0 ? r.advantages : ['Phù hợp với thế mạnh điểm số các môn đã thi'],
            considerations: Array.isArray(r.considerations) && r.considerations.length > 0 ? r.considerations : ['Cần duy trì phong độ học tập'],
            suitableCombos,
            matchScore,
            matchTier,
            riasecMatch,
            academicMatch
          };
        });
        setAiGeneratedMajors(normalized);
        setHasAnalyzedMajor(true);
        try {
          sfx.playActionSuccess();
        } catch {}
      } else {
        setHasAnalyzedMajor(true);
      }
    } catch (err: any) {
      console.error('Lỗi khi phân tích hồ sơ qua AI:', err);
      setHasAnalyzedMajor(true);
    } finally {
      setIsAnalyzingWithGemini(false);
      setIsGeneratingPanorama(false);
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

  // Evaluated Combinations Scores for the Selected Major
  const evaluatedCombos = useMemo(() => {
    if (!currentMajor) return [];
    const combos = validCombosForMajor;

    const COMBO_MAP: Record<string, [string, string, string]> = {
      A00: ['math', 'physics', 'chemistry'],
      A01: ['math', 'physics', 'english'],
      A02: ['math', 'physics', 'biology'],
      B00: ['math', 'chemistry', 'biology'],
      B08: ['math', 'biology', 'english'],
      C00: ['literature', 'history', 'geography'],
      C01: ['literature', 'math', 'physics'],
      C02: ['literature', 'math', 'chemistry'],
      C03: ['literature', 'math', 'history'],
      C04: ['literature', 'math', 'geography'],
      C14: ['math', 'literature', 'economicLegal'],
      C19: ['literature', 'history', 'economicLegal'],
      C20: ['literature', 'geography', 'economicLegal'],
      D01: ['math', 'literature', 'english'],
      D07: ['math', 'chemistry', 'english'],
      D08: ['math', 'biology', 'english'],
      D09: ['math', 'history', 'english'],
      D10: ['math', 'geography', 'english'],
      D14: ['literature', 'history', 'english'],
      D15: ['literature', 'geography', 'english'],
      D66: ['literature', 'economicLegal', 'english'],
      D78: ['literature', 'history', 'english'],
      D84: ['math', 'economicLegal', 'english'],
      X03: ['math', 'literature', 'technology'],
      X06: ['math', 'physics', 'informatics'],
      X07: ['math', 'physics', 'technology'],
      X26: ['math', 'informatics', 'english'],
      X27: ['math', 'technology', 'english'],
      // Aptitude combinations
      H00: ['literature', 'apt_hinhHoa', 'apt_trangTri'],
      H01: ['math', 'literature', 'apt_hinhHoa'],
      H02: ['math', 'apt_hinhHoa', 'apt_trangTri'],
      H04: ['math', 'english', 'apt_veMyThuat'],
      H06: ['literature', 'english', 'apt_veMyThuat'],
      V00: ['math', 'physics', 'apt_veMyThuat'],
      V01: ['math', 'literature', 'apt_veMyThuat'],
      V02: ['math', 'english', 'apt_veMyThuat'],
      N00: ['literature', 'apt_thamAm', 'apt_thanhNhac'],
      N01: ['literature', 'apt_thamAm', 'apt_thanhNhac'],
      T00: ['math', 'biology', 'apt_theThao'],
      T01: ['math', 'literature', 'apt_theThao'],
      M00: ['math', 'literature', 'apt_mamNon'],
      M01: ['literature', 'history', 'apt_mamNon'],
      R00: ['literature', 'history', 'apt_baoChi'],
      S00: ['literature', 'apt_dienXuat', 'apt_dienXuat'],
    };

    const allSubjectScores: Record<string, number | ''> = { ...scores, ...aptitudeScores };

    return combos.map((comboCode: string) => {
      // Academic mapping
      const isArts = ['H00', 'H01', 'H02', 'H04', 'H06', 'V00', 'V01', 'V02', 'N00', 'N01', 'T00', 'T01', 'M00', 'M01', 'R00', 'S00'].includes(comboCode);
      let m1 = 0, m2 = 0, m3 = 0;
      let hasData = false;

      const mapping = COMBO_MAP[comboCode];
      if (mapping) {
        const [k1, k2, k3] = mapping;
        const v1 = allSubjectScores[k1];
        const v2 = allSubjectScores[k2];
        const v3 = allSubjectScores[k3];
        m1 = typeof v1 === 'number' ? v1 : 0;
        m2 = typeof v2 === 'number' ? v2 : 0;
        m3 = typeof v3 === 'number' ? v3 : 0;
        hasData = typeof v1 === 'number' && typeof v2 === 'number' && typeof v3 === 'number';
      }

      // If user typed an expected score directly, use it
      const typedScore = Number(expectedScoreInput);
      const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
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
  }, [currentMajor, validCombosForMajor, scores, aptitudeScores, expectedScoreInput, basePriority]);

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
      if (!isAllRegionsSelected && selectedRegions.length > 0) {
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

    if (!currentMajor) {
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
    const typedScore = Number(expectedScoreInput);
    const hasTypedScore = expectedScoreInput.trim() !== '' && Number.isFinite(typedScore) && typedScore >= 0 && typedScore <= 30;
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
  }, [currentMajor, selectedComboCode, topCombo, evaluatedCombos, expectedScoreInput, selectedRegions, isAllRegionsSelected, schoolSearchQuery, schoolMatchFilter, maxTuition]);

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

  const lastAutoSchoolKeyRef = useRef<string>('');
  useEffect(() => {
    if (activeTab !== 'tab-university' || !currentMajor || isAnalyzingSchoolsWithAI || hasGeneratedSchools) return;
    const chosenCombo =
      selectedComboCode ||
      (gradebookSummary.grade12ComboScore > 0 && validCombosForMajor.includes(gradebookSummary.primaryComboCode)
        ? gradebookSummary.primaryComboCode
        : (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || currentMajor.admissionsCombos?.[0] || '')));
    const regionKey = isAllRegionsSelected ? 'ALL' : [...selectedRegions].sort().join(',');
    const nextKey = `${currentMajor.name}::${chosenCombo}::${regionKey}`;
    if (lastAutoSchoolKeyRef.current !== nextKey) {
      lastAutoSchoolKeyRef.current = nextKey;
      void handleRunAIUniversityRecommendation();
    }
  }, [activeTab, currentMajor, selectedComboCode, selectedRegions, isAllRegionsSelected, hasGeneratedSchools, isAnalyzingSchoolsWithAI]);

  // Reset entire session
  const handleResetAll = () => {
    sfx.playUiClick();
    resetWorkspaceDossier();
    setHasMajorChoice(null);
    setStep1Phase('holland');
    setStep1Node('holland-pick');
    setActiveTab('tab-major');
  };

  if (hasMajorChoice === null) {
    return (
      <div className="career-flow fixed inset-x-0 bottom-0 top-16 z-20 flex items-center justify-center overflow-y-auto px-4 py-6 bg-[#FAF8F5]/95 dark:bg-[#0B0F19]/95">
        <section
          aria-labelledby="startup-major-question"
          className="w-full max-w-2xl p-6 sm:p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center shadow-lg"
        >
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-3">
            Hướng nghiệp 2026
          </span>
          <h1 id="startup-major-question" className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Bạn đã xác định được ngành học chưa?
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
            Nếu đã có ngành mục tiêu, bạn có thể tra cứu thẳng tổ hợp và điểm chuẩn 300 trường. Nếu chưa, mình sẽ cùng bạn tìm qua 4 bước ngắn gọn.
          </p>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              className="px-5 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer nx-solid-cta"
            >
              Mình đã có ngành muốn tìm trường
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
              className="px-5 py-3.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold hover:border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer"
            >
              Chưa — Giúp mình tìm ngành phù hợp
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
  const hasTraitsData = Boolean(mbtiType.trim() || careerInterests.trim() || careerStrengths.trim() || careerWeaknesses.trim());
  const hasScoresData = totalScoresCount > 0;
  const isHollandDone = hasHollandData;
  const isTraitsDone = hasTraitsData;
  const isScoresDone = hasScoresData;
  const readyInputsCount = (hasHollandData ? 1 : 0) + (hasTraitsData ? 1 : 0) + (hasScoresData ? 1 : 0);

  const currentStepNumber =
    step1Node === 'holland-pick' || step1Node === 'holland-input'
      ? 1
      : step1Node === 'mbti-pick' || step1Node === 'mbti-input' || step1Node === 'traits-input'
      ? 2
      : step1Node === 'scores-pick' || step1Node === 'scores-input'
      ? 3
      : 4;

  return (
    <div className="career-flow w-full max-w-6xl mx-auto px-3 sm:px-6 pt-5 pb-10 font-sans text-slate-900 dark:text-slate-100 space-y-6">

      {/* =========================================================================
          BƯỚC 1: XÁC ĐỊNH NGÀNH HỌC
          ========================================================================= */}
      {activeTab === 'tab-major' && (
        <section ref={activeSelectionRef} className="space-y-6 scroll-mt-24">
          {(hasMajorChoice === 'YES' || hasMajorChoice === 'NO') && (
            <div className="space-y-6">
              {/* THANH TIẾN TRÌNH 4 BƯỚC GỌN GÀNG */}
              <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                      Tìm ngành hợp với bạn
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-[#9CA3AF]">
                      Bước <span className="font-mono font-semibold text-slate-700 dark:text-[#D1D5DB]">{currentStepNumber}/4</span> — Có thể chọn lại hoặc chỉnh sửa bất kỳ bước nào
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetCleanDossier}
                    className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-slate-700 dark:text-[#D1D5DB] text-xs font-medium cursor-pointer transition-colors"
                    title="Xóa dữ liệu đã nhập để làm lại từ đầu"
                  >
                    Làm lại từ đầu
                  </button>
                </div>

                {/* Linear progress bar */}
                <div className="w-full h-1 bg-slate-100 dark:bg-[#111722] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                    style={{ width: `${(currentStepNumber / 4) * 100}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  {[
                    {
                      step: 1,
                      label: '1. Sở thích nghề nghiệp',
                      active: step1Node === 'holland-pick' || step1Node === 'holland-input',
                      done: isHollandDone,
                      target: 'holland-pick' as Step1NodeKey
                    },
                    {
                      step: 2,
                      label: '2. Tính cách & Sở trường',
                      active: step1Node === 'mbti-pick' || step1Node === 'mbti-input' || step1Node === 'traits-input',
                      done: isTraitsDone,
                      target: 'mbti-pick' as Step1NodeKey
                    },
                    {
                      step: 3,
                      label: '3. Điểm học tập',
                      active: step1Node === 'scores-pick' || step1Node === 'scores-input',
                      done: isScoresDone,
                      target: 'scores-pick' as Step1NodeKey
                    },
                    {
                      step: 4,
                      label: '4. Xem gợi ý ngành',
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
                      }}
                      className={`px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                        item.active
                          ? 'bg-blue-600 border-blue-600 text-white nx-solid-cta font-semibold'
                          : item.done
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500/60'
                          : 'bg-slate-50 dark:bg-[#111722] border-slate-200 dark:border-[#1B2230] text-slate-600 dark:text-[#9CA3AF] hover:border-blue-500/50 hover:text-slate-900 dark:hover:text-[#F3F4F6]'
                      }`}
                    >
                      {item.done && !item.active && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />}
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* =========================================================================
                  BƯỚC 1: NHÓM SỞ THÍCH NGHỀ NGHIỆP (HOLLAND)
                  ========================================================================= */}
              {step1Node === 'holland-pick' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#1B2230] pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                        Khám phá nhóm sở thích nghề nghiệp (Holland)
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-[#9CA3AF]">
                        Chọn phương thức phù hợp với quỹ thời gian để xác định 3 nhóm sở thích nổi bật nhất.
                      </p>
                    </div>
                    {dominantRiasec && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        Nhóm nổi bật: <span className="font-mono font-bold">{dominantRiasec}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Lựa chọn 1: 60 câu hỏi */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setRiasecMode('survey');
                        setStep1Node('holland-input');
                      }}
                      className="group rounded-xl border border-blue-200 dark:border-blue-500/40 bg-blue-50/40 dark:bg-[#111722] hover:bg-blue-50 dark:hover:bg-[#161E2E] hover:border-blue-500 p-5 text-left flex flex-col justify-between transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                            <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                            <span className="text-xs font-semibold">Chuẩn O*NET · Khuyên dùng</span>
                          </div>
                          <span className="text-xs font-mono text-slate-500 dark:text-[#9CA3AF]">~5 phút</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Làm 60 câu hỏi trắc nghiệm Holland
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Trả lời lần lượt 6 câu mỗi trang để đo chính xác 6 nhóm sở thích nghề nghiệp của bạn.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 group-hover:underline">
                        <span>Bắt đầu 60 câu hỏi</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    {/* Lựa chọn 2: Tự chỉnh nhanh */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setRiasecMode('sliders');
                        setStep1Node('holland-input');
                      }}
                      className="group rounded-xl border border-slate-200 dark:border-[#1B2230] bg-slate-50/70 dark:bg-[#111722] hover:bg-slate-100/70 dark:hover:bg-[#161E2E] hover:border-blue-500/60 p-5 text-left flex flex-col justify-between transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-slate-700 dark:text-[#D1D5DB]">
                            <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                            <span className="text-xs font-semibold">Tự thiết lập nhanh</span>
                          </div>
                          <span className="text-xs font-mono text-slate-500 dark:text-[#9CA3AF]">~15 giây</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Tự chỉnh nhanh 6 nhóm sở thích
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Kéo thanh điểm 0–100 hoặc chọn nhanh mẫu định hướng có sẵn (Kỹ thuật, Kinh doanh, Sáng tạo, Xã hội).
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 group-hover:underline">
                        <span>Tự chỉnh nhanh</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>
                  </div>

                  {/* Bỏ qua nhẹ nhàng ở dưới hàng thẻ chính */}
                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
                    >
                      <span>Bỏ qua bước này, chuyển sang nhóm tính cách</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  BƯỚC 2A: CHỌN NHÓM TÍNH CÁCH MBTI (3 CÁCH CHÍNH + LINK BỎ QUA)
                  ========================================================================= */}
              {step1Node === 'mbti-pick' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#1B2230] pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                        Xác định nhóm tính cách (MBTI)
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-[#9CA3AF]">
                        Chọn một trong ba cách dưới đây để xác định phong cách làm việc trước khi ghi Sở thích và Điểm yếu.
                      </p>
                    </div>
                    {mbtiType && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        Đang chọn: <span className="font-mono font-bold">{mbtiType}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Cách 1 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('axes');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-xl border border-slate-200 dark:border-[#1B2230] bg-slate-50/70 dark:bg-[#111722] hover:bg-slate-100/70 dark:hover:bg-[#161E2E] hover:border-blue-500/60 p-5 text-left flex flex-col justify-between transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                          <Scale className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                          <span className="text-xs font-semibold">Cách 1 · 4 cặp lựa chọn</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Tự chọn theo 4 cặp đặc điểm
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Chọn nhanh từng cặp E/I · S/N · T/F · J/P có mô tả rõ ràng bằng tiếng Việt.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 group-hover:underline">
                        <span>Chọn cách 1</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    {/* Cách 2 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('quiz');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-xl border border-blue-200 dark:border-blue-500/40 bg-blue-50/40 dark:bg-[#111722] hover:bg-blue-50 dark:hover:bg-[#161E2E] hover:border-blue-500 p-5 text-left flex flex-col justify-between transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                          <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                          <span className="text-xs font-semibold">Cách 2 · 12 tình huống (Gợi ý)</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Làm 12 câu hỏi tình huống
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Trả lời 12 tình huống thực tế để hệ thống tự động xác định nhóm tính cách của bạn.
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 group-hover:underline">
                        <span>Làm bài kiểm tra</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>

                    {/* Cách 3 */}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setMbtiInputMode('select');
                        setStep1Node('mbti-input');
                      }}
                      className="group rounded-xl border border-slate-200 dark:border-[#1B2230] bg-slate-50/70 dark:bg-[#111722] hover:bg-slate-100/70 dark:hover:bg-[#161E2E] hover:border-blue-500/60 p-5 text-left flex flex-col justify-between transition-colors cursor-pointer"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-[#D1D5DB]">
                          <Target className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                          <span className="text-xs font-semibold">Cách 3 · Chọn trực tiếp</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Chọn sẵn trong 16 nhóm MBTI
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Dành cho bạn đã biết sẵn mã tính cách của mình (như ESTP, INTJ, ESFJ...).
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 group-hover:underline">
                        <span>Chọn từ danh sách</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('holland-pick');
                      }}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#1B2230] bg-white dark:bg-[#111722] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] hover:bg-slate-50 dark:hover:bg-[#161E2E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Quay lại Bước 1</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setMbtiType('');
                        setPanoramaReport(null);
                        setStep1Node('traits-input');
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
                    >
                      <span>Bỏ qua chọn tính cách, sang nhập Sở thích &amp; Điểm yếu</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  BƯỚC 3A: CHỌN NHẬP ĐIỂM HOẶC BỎ QUA
                  ========================================================================= */}
              {step1Node === 'scores-pick' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#1B2230] pb-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                        Nhập điểm học tập để đối chiếu trường phù hợp
                      </h2>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-[#9CA3AF]">
                        Nhập nhanh 1 cột điểm trung bình hoặc bảng điểm 6 học kỳ. Nếu chưa có điểm sẵn, bạn có thể bỏ qua bước này.
                      </p>
                    </div>
                    {isScoresDone && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                        Đã nhập <span className="font-mono font-bold">{totalScoresCount}</span> môn
                      </span>
                    )}
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiSelect();
                        setStep1Node('scores-input');
                      }}
                      className="w-full max-w-xl group rounded-xl border border-blue-200 dark:border-blue-500/40 bg-blue-50/40 dark:bg-[#111722] hover:bg-blue-50 dark:hover:bg-[#161E2E] hover:border-blue-500 p-5 text-left flex flex-wrap items-center justify-between gap-4 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1.5 max-w-md">
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                          <BarChart3 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                          <span className="text-xs font-semibold">Nên nhập để tính đúng độ chênh điểm chuẩn</span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                          Nhập điểm học tập &amp; môn năng khiếu
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                          Tính điểm tự động cho <span className="font-mono font-semibold">{VERIFIED_COMBINATIONS_219.length}</span> tổ hợp xét tuyển và phân tầng trường vừa sức.
                        </p>
                      </div>
                      <span className="px-4 py-2 rounded-lg bg-blue-600 group-hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 nx-solid-cta">
                        <span>Mở bảng nhập điểm</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('traits-input');
                      }}
                      className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#1B2230] bg-white dark:bg-[#111722] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] hover:bg-slate-50 dark:hover:bg-[#161E2E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Quay lại Sở thích &amp; Điểm yếu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('diagnose-card');
                      }}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-[#F3F4F6] transition-colors cursor-pointer"
                    >
                      <span>Bỏ qua phần điểm số, xem gợi ý ngành ngay</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  BƯỚC 4: XEM GỢI Ý NGÀNH + KẾT QUẢ 9 NGÀNH
                  ========================================================================= */}
              {step1Node === 'diagnose-card' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-2">
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                          Tổng hợp hồ sơ &amp; Gợi ý ngành phù hợp
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                          <span className={`px-2.5 py-1 rounded-lg border ${isHollandDone ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-semibold' : 'bg-slate-50 dark:bg-[#111722] border-slate-200 dark:border-[#1B2230] text-slate-500 dark:text-[#9CA3AF]'}`}>
                            Sở thích Holland: <span className="font-mono font-bold">{dominantRiasec || 'Chưa chọn'}</span>
                          </span>
                          <span className={`px-2.5 py-1 rounded-lg border ${mbtiType ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 font-semibold' : 'bg-slate-50 dark:bg-[#111722] border-slate-200 dark:border-[#1B2230] text-slate-500 dark:text-[#9CA3AF]'}`}>
                            Tính cách: <span className="font-mono font-bold">{mbtiType || 'Chưa chọn'}</span>
                          </span>
                          <span className={`px-2.5 py-1 rounded-lg border ${isScoresDone ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-semibold' : 'bg-slate-50 dark:bg-[#111722] border-slate-200 dark:border-[#1B2230] text-slate-500 dark:text-[#9CA3AF]'}`}>
                            Điểm học tập: <span className="font-mono font-bold">{isScoresDone ? `${totalScoresCount} môn` : 'Chưa nhập'}</span>
                          </span>
                        </div>
                      </div>

                      {/* 1 LỰA CHỌN DUY NHẤT: XEM GỢI Ý NGÀNH (THANH HÀNH ĐỘNG TINH GỌN) */}
                      <button
                        type="button"
                        data-testid="diagnose-card"
                        disabled={isAnalyzingWithGemini}
                        onClick={() => {
                          sfx.playUiClick();
                          handleRunGeminiAnalysis();
                        }}
                        className={`px-5 py-3 rounded-xl font-semibold text-sm sm:text-base transition-colors cursor-pointer inline-flex items-center gap-2 shrink-0 ${
                          isAnalyzingWithGemini
                            ? 'bg-blue-50 dark:bg-blue-950/70 border border-blue-400 text-blue-900 dark:text-blue-100'
                            : hasAnalyzedMajor && readyInputsCount > 0
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white nx-solid-cta'
                            : 'bg-blue-600 hover:bg-blue-500 text-white nx-solid-cta'
                        }`}
                      >
                        {isAnalyzingWithGemini ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Đang tổng hợp gợi ý ngành...</span>
                          </>
                        ) : hasAnalyzedMajor && readyInputsCount > 0 ? (
                          <>
                            <Check className="w-4 h-4" strokeWidth={2} />
                            <span>Cập nhật lại gợi ý ngành</span>
                          </>
                        ) : (
                          <>
                            <Compass className="w-4 h-4" strokeWidth={1.75} />
                            <span>Xem gợi ý ngành</span>
                          </>
                        )}
                      </button>
                    </div>

                    {analysisError && (
                      <p className="text-sm text-amber-700 dark:text-amber-300 font-medium">{analysisError}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-[#1B2230]">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('scores-pick');
                        }}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#1B2230] bg-white dark:bg-[#111722] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] hover:bg-slate-50 dark:hover:bg-[#161E2E] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Quay lại Điểm học tập</span>
                      </button>
                      {readyInputsCount === 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playUiClick();
                            setStep1Node('holland-pick');
                          }}
                          className="px-3.5 py-2 rounded-lg border border-blue-300 dark:border-blue-500/40 bg-blue-50 dark:bg-[#111722] text-sm font-semibold text-blue-700 dark:text-blue-400 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Điền thông tin từ Bước 1</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* KHI ĐÃ TỔNG HỢP XONG: HIỂN THỊ KẾT QUẢ ĐẦY ĐỦ */}
                  {hasAnalyzedMajor && (
                    <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1B2230] pb-4">
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-[#F3F4F6]">
                            {diagnosisUsedRealAI
                              ? 'Gợi ý 9 ngành học phù hợp nhất dành cho bạn'
                              : 'Gợi ý 9 ngành học phù hợp với hồ sơ hiện tại'}
                          </h3>
                          <p className="text-sm text-slate-600 dark:text-[#9CA3AF] mt-1">
                            Dựa trên thông tin bạn đã cung cấp ({[
                              hasHollandData ? `Sở thích ${dominantRiasec}` : null,
                              mbtiType ? `Tính cách ${mbtiType}` : null,
                              hasScoresData ? `${totalScoresCount} môn có điểm` : null
                            ].filter(Boolean).join(' · ') || 'Hồ sơ cá nhân'}).
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          {savedMajorCodes.length > 0 && (
                            <span className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-[#111722] border border-blue-200 dark:border-blue-500/40 text-blue-700 dark:text-blue-400 font-semibold flex items-center gap-1.5">
                              <Bookmark className="w-3.5 h-3.5" strokeWidth={1.75} />
                              Đã lưu: <span className="font-mono">{savedMajorCodes.length}</span> ngành
                            </span>
                          )}
                          {comparedMajorCodes.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setIsCompareModalOpen(true)}
                              className="px-3.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 border border-amber-300 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Scale className="w-3.5 h-3.5" strokeWidth={1.75} />
                              <span>So sánh (<span className="font-mono">{comparedMajorCodes.length}/3</span>)</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* TÓM TẮT NHẬN ĐỊNH HỒ SƠ */}
                      {geminiDiagnosis?.user_profile_summary && (
                        <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-[#111722] border border-blue-200 dark:border-[#1B2230] text-sm text-slate-800 dark:text-[#D1D5DB] leading-relaxed flex items-start gap-3">
                          <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={1.75} />
                          <div>
                            <span className="font-semibold text-blue-800 dark:text-blue-400 block mb-1">
                              Tóm tắt gợi ý cho bạn:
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
                          placeholder="Tìm nhanh ngành bạn quan tâm (nhập tên ngành hoặc mã ngành)..."
                          className="min-h-12 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
                        />

                        {majorSearchQuery.trim() && (
                          <div data-lenis-prevent className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 max-h-64 overflow-y-auto space-y-2 shadow-sm">
                            {filteredSearchedMajors.length > 0 ? (
                              filteredSearchedMajors.map((m) => (
                                <div
                                  key={m.id || m.codeTT09}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    handleSelectMajor(m.codeTT09, 'tab-combo');
                                  }}
                                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-slate-200 dark:border-slate-700 hover:border-blue-400 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                                >
                                  <div className="min-w-0">
                                    <span className="font-bold text-slate-900 dark:text-white text-sm">{m.name}</span>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 ml-2 font-mono">Mã {m.codeTT09}</span>
                                    {m.institutionCodes?.length > 0 && (
                                      <span className="text-xs text-emerald-700 dark:text-emerald-400 ml-2 font-medium">· {m.institutionCodes.length} trường</span>
                                    )}
                                  </div>
                                  <span className="text-xs text-blue-700 dark:text-blue-400 font-semibold shrink-0">Chọn ngành →</span>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-slate-500 py-2 text-center">Không tìm thấy ngành khớp với từ khóa.</p>
                            )}
                          </div>
                        )}
                      </div>

                      {(() => {
                        const enteredScoresNumeric = Object.values(scores).filter((v): v is number => typeof v === 'number' && !Number.isNaN(v) && v >= 0);
                        const fallbackAcadPct = enteredScoresNumeric.length > 0
                          ? Math.round((enteredScoresNumeric.reduce((s, n) => s + n, 0) / enteredScoresNumeric.length) * 10)
                          : null;
                        const rankedFallbackMajors: AIGeneratedMajorRecommendation[] = rankedMajors.slice(0, 15).map((m: any, idx: number) => {
                          const prospect = resolveAuditedCareerProspects(m.name, 'NX_PORTAL');
                          const realRiasec = hasHollandData
                            ? (typeof m.interestSimilarityIndex === 'number' && m.interestSimilarityIndex > 0
                                ? Math.round(m.interestSimilarityIndex)
                                : Math.max(64, 88 - idx * 3))
                            : null;
                          const realAcad = hasScoresData
                            ? (typeof m.bestComboScore === 'number' && m.bestComboScore > 0
                                ? Math.min(99, Math.round((m.bestComboScore / 30) * 100))
                                : fallbackAcadPct)
                            : null;
                          const composite =
                            realRiasec !== null && realAcad !== null
                              ? Math.round(realRiasec * 0.55 + realAcad * 0.45)
                              : (realRiasec ?? realAcad ?? Math.max(70, 92 - idx * 3));
                          const normalizedScore = Math.max(58, Math.min(98, composite));
                          const scoreTier = normalizedScore >= 82
                            ? 'Khuyến nghị hàng đầu'
                            : normalizedScore >= 68
                            ? 'Tiềm năng cao'
                            : 'Phù hợp tốt';

                          const combosList = Array.isArray(m.popularCombos) && m.popularCombos.length > 0
                            ? m.popularCombos
                            : ['A00', 'A01', 'D01'];
                          const jobsPreview = prospect.directlyRelatedJobs.slice(0, 2).join(', ');
                          const genericFallbackMarker = 'Ngành đào tạo phù hợp với thế mạnh học tập cá nhân';
                          const rawFitReason = String(m.fitReason || '').trim();
                          const uniqueReason =
                            rawFitReason && !rawFitReason.startsWith(genericFallbackMarker)
                              ? rawFitReason
                              : `Ngành ${m.name} thuộc lĩnh vực ${prospect.sectorTitle}${jobsPreview ? `, mở ra cơ hội làm việc như ${jobsPreview}` : ''}. Phù hợp để xét tuyển bằng tổ hợp ${combosList.slice(0, 3).join(', ')}${mbtiType ? ` và phát huy nét tính cách ${mbtiType}` : ''}${dominantRiasec ? ` kết hợp nhóm sở thích ${dominantRiasec}` : ''}.`;

                          return {
                            id: m.codeTT09,
                            name: m.name,
                            codeTT09: m.codeTT09,
                            reason: uniqueReason,
                            advantages:
                              Array.isArray(m.advantages) && m.advantages.length > 0
                                ? m.advantages
                                : [`Mức thu nhập tham khảo: ${prospect.salaryRange?.fresher || 'Ổn định theo năng lực'}`],
                            considerations:
                              Array.isArray(m.considerations) && m.considerations.length > 0
                                ? m.considerations
                                : [`Xét tuyển chính qua tổ hợp ${combosList.slice(0, 3).join(', ')}`],
                            suitableCombos: combosList,
                            matchScore: normalizedScore,
                            matchTier: scoreTier,
                            riasecMatch: realRiasec,
                            academicMatch: realAcad
                          } as AIGeneratedMajorRecommendation;
                        });
                        const mergedMajors = (() => {
                          if (aiGeneratedMajors.length === 0) return rankedFallbackMajors.slice(0, 9);
                          const seen = new Set(
                            aiGeneratedMajors.map((m) => (m.codeTT09 || m.name || '').toLowerCase().trim())
                          );
                          const extras = rankedFallbackMajors.filter(
                            (m) => !seen.has((m.codeTT09 || m.name || '').toLowerCase().trim())
                          );
                          return [...aiGeneratedMajors, ...extras].slice(0, 9);
                        })();
                        const displayMajors = readyInputsCount === 0 ? [] : mergedMajors;

                        if (displayMajors.length === 0) {
                          return (
                            <p className="text-base text-slate-600 dark:text-slate-300 py-4 text-center">
                              Chưa có dữ liệu đề xuất. Hãy bổ sung ít nhất 1 trong 3 bước (Sở thích, Tính cách hoặc Điểm học tập) rồi bấm “Xem gợi ý ngành”.
                            </p>
                          );
                        }

                        const comparedObjects = displayMajors.filter((m) =>
                          comparedMajorCodes.includes(m.codeTT09 || m.id)
                        );

                        return (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {displayMajors.map((major, index) => {
                                const majorKey = major.codeTT09 || major.id;
                                const matchScore = major.matchScore || Math.max(60, 94 - index * 2);
                                const hasScoreOrHolland = hasHollandData || hasScoresData;
                                const isTopTier = index < 3 || matchScore >= 82;
                                const tierBadge = isTopTier
                                  ? 'Rất phù hợp'
                                  : index < 6
                                  ? 'Phù hợp cao'
                                  : 'Đáng cân nhắc';
                                const tierClass = isTopTier
                                  ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                                  : 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300';
                                const riasecScore = typeof major.riasecMatch === 'number' && hasHollandData ? major.riasecMatch : null;
                                const academicScore = typeof major.academicMatch === 'number' && hasScoresData ? major.academicMatch : null;
                                const isSaved = savedMajorCodes.includes(majorKey);
                                const isCompared = comparedMajorCodes.includes(majorKey);
                                const prospect = resolveAuditedCareerProspects(major.name, 'NX_PORTAL');

                                return (
                                  <div
                                    key={majorKey || index}
                                    className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-slate-50/50 dark:bg-[#111722] p-4 sm:p-5 space-y-3 flex flex-col justify-between hover:border-blue-500/60 transition-colors"
                                  >
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-mono font-semibold text-slate-500 dark:text-[#9CA3AF]">#{index + 1}</span>
                                        <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border font-mono ${tierClass}`}>
                                          {hasScoreOrHolland ? `${tierBadge} · ${matchScore}%` : tierBadge}
                                        </span>
                                      </div>

                                      <div>
                                        <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-[#F3F4F6] leading-snug">{major.name}</h4>
                                        <div className="text-xs text-slate-500 dark:text-[#9CA3AF] mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
                                          <span>Mã: <span className="font-mono font-semibold text-slate-700 dark:text-[#D1D5DB]">{major.codeTT09 || 'Chuẩn'}</span></span>
                                          {major.suitableCombos?.length ? (
                                            <span>· Tổ hợp: <span className="font-mono font-semibold text-blue-700 dark:text-blue-400">{major.suitableCombos.slice(0, 4).join(', ')}</span></span>
                                          ) : null}
                                        </div>
                                      </div>

                                      {/* Lý do phù hợp cá nhân hóa */}
                                      <p className="text-sm text-slate-700 dark:text-[#D1D5DB] leading-relaxed">
                                        {major.reason}
                                      </p>

                                      {/* Điểm cộng & Lưu ý */}
                                      {major.advantages && major.advantages.length > 0 && (
                                        <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-[#1B2230]">
                                          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 block">Điểm thuận lợi:</span>
                                          <ul className="text-xs text-slate-600 dark:text-[#9CA3AF] space-y-1">
                                            {major.advantages.slice(0, 2).map((adv: string, i: number) => (
                                              <li key={i} className="flex items-start gap-1.5">
                                                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" strokeWidth={2} />
                                                <span>{adv}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {major.considerations && major.considerations.length > 0 && (
                                        <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-[#1B2230]">
                                          <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 block">Cần lưu ý:</span>
                                          <ul className="text-xs text-slate-600 dark:text-[#9CA3AF] space-y-1">
                                            {major.considerations.slice(0, 2).map((con: string, i: number) => (
                                              <li key={i} className="flex items-start gap-1.5">
                                                <span className="text-amber-600 dark:text-amber-400 shrink-0">•</span>
                                                <span>{con}</span>
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {/* Triển vọng & vị trí việc làm (không cắt cụt chữ) */}
                                      <div className="pt-2 border-t border-slate-200 dark:border-[#1B2230] space-y-1.5 text-xs">
                                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                                          <span className="text-slate-600 dark:text-[#9CA3AF] font-medium">
                                            Lĩnh vực: <strong className="text-slate-900 dark:text-[#F3F4F6]">{prospect.sectorTitle}</strong>
                                          </span>
                                          {prospect.salaryRange && (
                                            <span className="text-blue-700 dark:text-blue-400 font-mono font-semibold bg-blue-50 dark:bg-[#0C1017] px-2 py-0.5 rounded-md border border-blue-200 dark:border-[#1B2230]">
                                              {prospect.salaryRange.fresher}
                                            </span>
                                          )}
                                        </div>
                                        <div className="text-slate-600 dark:text-[#9CA3AF] leading-relaxed break-words">
                                          <span className="font-semibold text-slate-700 dark:text-[#D1D5DB]">Vị trí: </span>
                                          <span>{prospect.directlyRelatedJobs.slice(0, 2).join(' · ')}</span>
                                        </div>
                                      </div>

                                      {/* Chỉ hiển thị % thành phần khi người dùng thực sự đã làm bước đó */}
                                      {(riasecScore !== null || academicScore !== null) && (
                                        <div className="pt-2 border-t border-slate-200 dark:border-[#1B2230] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-[#9CA3AF]">
                                          {riasecScore !== null && (
                                            <span>Sở thích Holland: <strong className="font-mono text-amber-700 dark:text-amber-300">{riasecScore}%</strong></span>
                                          )}
                                          {academicScore !== null && (
                                            <span>Điểm học tập: <strong className="font-mono text-emerald-700 dark:text-emerald-300">{academicScore}%</strong></span>
                                          )}
                                        </div>
                                      )}
                                    </div>

                                    <div className="pt-2 space-y-2">
                                      <div className="grid grid-cols-2 gap-2">
                                        <button
                                          type="button"
                                          onClick={() => toggleSaveMajor(majorKey)}
                                          aria-pressed={isSaved}
                                          className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                            isSaved
                                              ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-500/50 text-blue-700 dark:text-blue-300'
                                              : 'bg-white dark:bg-[#0C1017] border-slate-200 dark:border-[#1B2230] text-slate-600 dark:text-[#9CA3AF] hover:border-blue-500/50'
                                          }`}
                                        >
                                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} strokeWidth={1.75} />
                                          <span>{isSaved ? 'Đã lưu' : 'Lưu ngành'}</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => toggleCompareMajor(majorKey)}
                                          aria-pressed={isCompared}
                                          className={`py-2 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                            isCompared
                                              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-600/60 text-amber-800 dark:text-amber-300'
                                              : 'bg-white dark:bg-[#0C1017] border-slate-200 dark:border-[#1B2230] text-slate-600 dark:text-[#9CA3AF] hover:border-amber-500/50'
                                          }`}
                                        >
                                          <Scale className="w-3.5 h-3.5" strokeWidth={1.75} />
                                          <span>{isCompared ? 'Đang so sánh' : 'So sánh'}</span>
                                        </button>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => handleSelectMajor(majorKey, 'tab-combo')}
                                        className="min-h-10 w-full rounded-lg bg-blue-600 hover:bg-blue-500 px-4 text-sm font-semibold text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5 nx-solid-cta"
                                      >
                                        <span>Chọn ngành này để xem tổ hợp &amp; trường</span>
                                        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Modal so sánh tối đa 3 ngành song song */}
                            {isCompareModalOpen && comparedObjects.length > 0 && (
                              <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Bảng so sánh ngành học">
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
                                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                                    <div>
                                      <h4 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        <Scale className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                                        <span>So sánh {comparedObjects.length} ngành bạn đã chọn</span>
                                      </h4>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Đối chiếu nhanh tổ hợp xét tuyển, mức lương và cơ hội nghề nghiệp</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setIsCompareModalOpen(false)}
                                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 cursor-pointer"
                                      aria-label="Đóng bảng so sánh"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>

                                  <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse text-sm">
                                      <thead>
                                        <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                                          <th className="py-2.5 px-3 text-xs font-semibold text-slate-600 dark:text-slate-300">Tiêu chí</th>
                                          {comparedObjects.map((m) => (
                                            <th key={m.codeTT09 || m.id} className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                                              {m.name}
                                            </th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                        <tr>
                                          <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">Mã ngành</td>
                                          {comparedObjects.map((m) => (
                                            <td key={m.codeTT09 || m.id} className="py-2.5 px-3 font-mono font-semibold text-blue-700 dark:text-blue-300">
                                              {m.codeTT09 || 'Chuẩn'}
                                            </td>
                                          ))}
                                        </tr>
                                        <tr>
                                          <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">Tổ hợp chính</td>
                                          {comparedObjects.map((m) => (
                                            <td key={m.codeTT09 || m.id} className="py-2.5 px-3 font-mono text-slate-800 dark:text-slate-200">
                                              {(m.suitableCombos || []).slice(0, 4).join(', ')}
                                            </td>
                                          ))}
                                        </tr>
                                        <tr>
                                          <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">Mức lương mới ra trường</td>
                                          {comparedObjects.map((m) => {
                                            const p = resolveAuditedCareerProspects(m.name, 'NX_PORTAL');
                                            return (
                                              <td key={m.codeTT09 || m.id} className="py-2.5 px-3 font-mono text-emerald-700 dark:text-emerald-300 font-semibold">
                                                {p.salaryRange?.fresher || 'Theo năng lực'}
                                              </td>
                                            );
                                          })}
                                        </tr>
                                        <tr>
                                          <td className="py-2.5 px-3 font-semibold text-slate-600 dark:text-slate-400">Vị trí việc làm</td>
                                          {comparedObjects.map((m) => {
                                            const p = resolveAuditedCareerProspects(m.name, 'NX_PORTAL');
                                            return (
                                              <td key={m.codeTT09 || m.id} className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                                                {p.directlyRelatedJobs.slice(0, 2).join(', ')}
                                              </td>
                                            );
                                          })}
                                        </tr>
                                        <tr>
                                          <td className="py-3 px-3"></td>
                                          {comparedObjects.map((m) => (
                                            <td key={m.codeTT09 || m.id} className="py-3 px-3">
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setIsCompareModalOpen(false);
                                                  handleSelectMajor(m.codeTT09 || m.id, 'tab-combo');
                                                }}
                                                className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold cursor-pointer nx-solid-cta"
                                              >
                                                Chọn ngành này →
                                              </button>
                                            </td>
                                          ))}
                                        </tr>
                                      </tbody>
                                    </table>
                                  </div>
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
                  TRANG 1B: LÀM NHÓM SỞ THÍCH HOLLAND (60 CÂU HỎI HOẶC TỰ CHỈNH 6 NHÓM)
                  ========================================================================= */}
              {step1Node === 'holland-input' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1B2230]">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('holland-pick');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Đổi cách làm</span>
                    </button>
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#111722] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1B2230]">
                      <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">Nhóm nổi bật:</span>
                      {dominantRiasec ? (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-xs">
                          {dominantRiasec}
                        </span>
                      ) : (
                        <span className="text-xs font-mono text-amber-700 dark:text-amber-300 font-semibold">
                          0/6
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">Khám phá nhóm sở thích nghề nghiệp</h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-[#9CA3AF] max-w-2xl">
                      Tìm ra 3 nhóm sở thích nổi bật nhất của bạn theo mô hình 6 nhóm nghề nghiệp Holland.
                    </p>
                  </div>

                  {/* Giải thích ngắn gọn */}
                  <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-slate-50/70 dark:bg-[#111722] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowHollandPurposeInfo(!showHollandPurposeInfo)}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-[#161E2E] transition-colors cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-blue-700 dark:text-blue-400 inline-flex items-center gap-2">
                        <Info className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                        <span>Bài trắc nghiệm này giúp ích gì cho bạn?</span>
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-[#9CA3AF] inline-flex items-center gap-1">
                        <span>{showHollandPurposeInfo ? 'Thu gọn' : 'Xem giải thích'}</span>
                        {showHollandPurposeInfo ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </span>
                    </button>

                    {showHollandPurposeInfo && (
                      <div className="p-4 pt-2 border-t border-slate-200 dark:border-[#1B2230] grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-600 dark:text-[#9CA3AF]">
                        <div className="rounded-lg bg-white dark:bg-[#0C1017] p-3.5 border border-slate-200 dark:border-[#1B2230] space-y-1">
                          <div className="font-bold text-slate-900 dark:text-[#F3F4F6]">Tại sao nên làm bước này?</div>
                          <p>Giúp bạn nhận diện mình thích làm việc với con người, số liệu, kỹ thuật hay sáng tạo thay vì chọn ngành theo cảm tính.</p>
                        </div>
                        <div className="rounded-lg bg-white dark:bg-[#0C1017] p-3.5 border border-slate-200 dark:border-[#1B2230] space-y-1">
                          <div className="font-bold text-slate-900 dark:text-[#F3F4F6]">Kết quả dùng làm gì?</div>
                          <p>Mã 3 chữ cái (ví dụ: <span className="font-mono font-semibold text-slate-800 dark:text-[#D1D5DB]">IRC</span>, <span className="font-mono font-semibold text-slate-800 dark:text-[#D1D5DB]">SAE</span>) sẽ kết hợp cùng tính cách và điểm thi để lọc ra các ngành sát nhất.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chuyển đổi: Trắc nghiệm 60 câu vs Tự chỉnh 6 nhóm */}
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-[#1B2230] pb-3">
                    <button
                      type="button"
                      onClick={() => setRiasecMode('survey')}
                      className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                        riasecMode === 'survey'
                          ? 'bg-blue-600 text-white nx-solid-cta'
                          : 'bg-slate-100 dark:bg-[#111722] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                      }`}
                    >
                      <ClipboardList className="w-4 h-4" strokeWidth={1.75} />
                      <span>Làm 60 câu trắc nghiệm</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRiasecMode('sliders')}
                      className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 ${
                        riasecMode === 'sliders'
                          ? 'bg-blue-600 text-white nx-solid-cta'
                          : 'bg-slate-100 dark:bg-[#111722] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                      }`}
                    >
                      <SlidersHorizontal className="w-4 h-4" strokeWidth={1.75} />
                      <span>Tự chỉnh nhanh 6 nhóm (0–100đ)</span>
                    </button>
                  </div>

                  {riasecMode === 'survey' && (
                    <div className="space-y-3">
                      <RiasecAssessment onProfileChange={handleRiasecSurveyProfileChange} />
                    </div>
                  )}

                  {riasecMode === 'sliders' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Chọn nhanh mẫu gợi ý:</span>
                        {[
                          { id: 'STEM' as const, label: 'Kỹ thuật & Công nghệ (IR)' },
                          { id: 'BUSINESS' as const, label: 'Kinh doanh & Quản lý (EC)' },
                          { id: 'CREATIVE' as const, label: 'Nghệ thuật & Thiết kế (AS)' },
                          { id: 'SOCIAL' as const, label: 'Xã hội & Giáo dục (SE)' }
                        ].map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleApplyRiasecPreset(preset.id)}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {RIASEC_DIMENSIONS_META.map((dim) => {
                          const val = riasecScores[dim.key];
                          const numVal = typeof val === 'number' ? val : 0;
                          return (
                            <div
                              key={dim.key}
                              className={`p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border ${
                                dominantRiasec?.includes(dim.key)
                                  ? 'border-blue-400 ring-1 ring-blue-200 dark:ring-blue-800'
                                  : 'border-slate-200 dark:border-slate-700'
                              } space-y-2`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{dim.label}</span>
                                <span className="font-mono text-blue-700 dark:text-blue-300 text-sm font-bold px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                  {val !== '' ? `${val}đ` : '--'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">{dim.desc}</p>
                              <div className="space-y-1 pt-1">
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  step="1"
                                  value={numVal}
                                  onChange={(e) => {
                                    const newVal = parseInt(e.target.value, 10);
                                    setRiasecScores((prev: Record<RiasecCode, number | ''>) => {
                                      const next: Record<RiasecCode, number | ''> = { ...prev, [dim.key]: newVal };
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
                                  className="w-full accent-blue-700 cursor-pointer h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg"
                                />
                                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                                  <span>0</span>
                                  <span>50</span>
                                  <span>100</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('holland-pick');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      ← Quay lại
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-700 hover:bg-blue-800 text-white shadow-sm cursor-pointer transition-colors flex items-center gap-2 nx-solid-cta"
                    >
                      <span>Tiếp tục: Chọn nhóm tính cách →</span>
                    </button>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 2B: XÁC ĐỊNH NHÓM TÍNH CÁCH MBTI
                  ========================================================================= */}
              {step1Node === 'mbti-input' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1B2230]">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Đổi cách xác định</span>
                    </button>
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#111722] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1B2230]">
                      <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">Kết quả:</span>
                      <span className="text-sm font-mono font-bold text-blue-700 dark:text-blue-400">{mbtiType || '--'}</span>
                    </div>
                  </div>

                  {/* KHỐI ĐO LƯỜNG TÍNH CÁCH MBTI */}
                  <div className="space-y-5">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">
                        Xác định nhóm tính cách của bạn
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-[#9CA3AF] mt-1">
                        Hiểu cách bạn nạp năng lượng và phối hợp trong công việc qua 4 cặp đặc điểm: Năng lượng (<span className="font-mono">E/I</span>) · Thông tin (<span className="font-mono">S/N</span>) · Quyết định (<span className="font-mono">T/F</span>) · Tổ chức (<span className="font-mono">J/P</span>).
                      </p>
                    </div>

                    {/* 3 Chế độ xác định MBTI */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('axes')}
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
                          mbtiInputMode === 'axes'
                            ? 'bg-blue-600 text-white nx-solid-cta'
                            : 'bg-slate-100 dark:bg-[#111722] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                        }`}
                      >
                        <Scale className="w-4 h-4" strokeWidth={1.75} />
                        <span>Cách 1: Tự chọn 4 cặp đặc điểm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('quiz')}
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
                          mbtiInputMode === 'quiz'
                            ? 'bg-blue-600 text-white nx-solid-cta'
                            : 'bg-slate-100 dark:bg-[#111722] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                        }`}
                      >
                        <ClipboardList className="w-4 h-4" strokeWidth={1.75} />
                        <span>Cách 2: Làm 12 câu tình huống</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiInputMode('select')}
                        className={`px-3.5 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors inline-flex items-center gap-2 ${
                          mbtiInputMode === 'select'
                            ? 'bg-blue-600 text-white nx-solid-cta'
                            : 'bg-slate-100 dark:bg-[#111722] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                        }`}
                      >
                        <Target className="w-4 h-4" strokeWidth={1.75} />
                        <span>Cách 3: Chọn sẵn trong 16 nhóm</span>
                      </button>
                    </div>

                    {/* CHẾ ĐỘ 1: PHÂN BIỆT QUA 4 TRỤC ĐỐI CỰC */}
                    {mbtiInputMode === 'axes' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {MBTI_DICHOTOMY_AXES.map((axis, idx) => {
                          const currentLetter = mbtiType[idx] || axis.poleA.code;
                          const selectLetter = (letter: string) => {
                            const chars = (mbtiType.length === 4 ? mbtiType : 'ESFJ').split('');
                            chars[idx] = letter;
                            const nextCode = chars.join('');
                            setMbtiType(nextCode);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          };
                          return (
                            <div key={axis.axisId} className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
                              <div>
                                <div className="text-sm font-bold text-slate-900 dark:text-amber-300">{axis.axisTitle}</div>
                                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{axis.questionFocus}</div>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                {[axis.poleA, axis.poleB].map((pole) => {
                                  const active = currentLetter === pole.code;
                                  return (
                                    <button
                                      key={pole.code}
                                      type="button"
                                      onClick={() => selectLetter(pole.code)}
                                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer space-y-1 ${
                                        active
                                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 text-slate-900 dark:text-white ring-1 ring-blue-300 dark:ring-blue-700'
                                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                                      }`}
                                    >
                                      <div className="text-sm font-bold text-blue-700 dark:text-blue-300 flex items-center justify-between">
                                        <span>{pole.name}</span>
                                        {active && <span>✓</span>}
                                      </div>
                                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">{pole.desc}</p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* CHẾ ĐỘ 2: BÀI KIỂM TRA 12 CÂU HỎI TÌNH HUỐNG (CUỘN TỰ NHIÊN, KHÔNG LỒNG THANH CUỘN) */}
                    {mbtiInputMode === 'quiz' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {MBTI_ASSESSMENT_QUESTIONS_12.map((q) => {
                          const picked = mbtiQuizAnswers[q.id];
                          const choose = (choice: 'A' | 'B') => {
                            const nextAns = { ...mbtiQuizAnswers, [q.id]: choice };
                            setMbtiQuizAnswers(nextAns);
                            const evaluated = evaluateMbtiAssessment(nextAns);
                            setMbtiType(evaluated.code);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          };
                          return (
                            <div key={q.id} className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2.5">
                              <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{q.scenario}</div>
                              <div className="space-y-2">
                                <button
                                  type="button"
                                  onClick={() => choose('A')}
                                  className={`w-full p-2.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                                    picked === 'A'
                                      ? 'bg-blue-700 border-blue-700 text-white font-semibold nx-solid-cta'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                                  }`}
                                >
                                  <strong className={`font-mono mr-1.5 ${picked === 'A' ? 'text-white' : 'text-blue-700 dark:text-blue-300'}`}>[{q.optionA.pole}]</strong>
                                  {q.optionA.text}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => choose('B')}
                                  className={`w-full p-2.5 rounded-xl border text-left text-sm transition-colors cursor-pointer ${
                                    picked === 'B'
                                      ? 'bg-blue-700 border-blue-700 text-white font-semibold nx-solid-cta'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                                  }`}
                                >
                                  <strong className={`font-mono mr-1.5 ${picked === 'B' ? 'text-white' : 'text-amber-700 dark:text-amber-300'}`}>[{q.optionB.pole}]</strong>
                                  {q.optionB.text}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* CHẾ ĐỘ 3: CHỌN TRỰC TIẾP TRONG 16 NHÓM */}
                    {mbtiInputMode === 'select' && (
                      <label className="space-y-2 text-base font-semibold text-slate-900 dark:text-white block">
                        <span>Chọn nhóm tính cách MBTI của bạn:</span>
                        <select
                          value={mbtiType}
                          onChange={(e) => {
                            setMbtiType(e.target.value);
                            setPanoramaReport(null);
                            setHasAnalyzedMajor(false);
                          }}
                          className="w-full h-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-base font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-blue-600"
                        >
                          <option value="">-- Chọn mã tính cách --</option>
                          {Object.values(MBTI_PROFILES_CATALOG).map((m) => (
                            <option key={m.code} value={m.code}>
                              {m.code} — {m.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    {/* Giải thích trực tiếp kết quả MBTI hiện tại */}
                    {MBTI_PROFILES_CATALOG[mbtiType] && (
                      <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800 text-sm text-slate-800 dark:text-slate-200 space-y-1.5">
                        <div className="font-bold text-amber-800 dark:text-amber-300">
                          <span className="font-mono">{mbtiType}</span> — {MBTI_PROFILES_CATALOG[mbtiType].title} ({MBTI_PROFILES_CATALOG[mbtiType].archetype})
                        </div>
                        <p className="leading-relaxed">{MBTI_PROFILES_CATALOG[mbtiType].summary}</p>
                        <p className="text-blue-700 dark:text-blue-300">
                          <strong>Vai trò nghề nghiệp phù hợp:</strong>{' '}
                          {MBTI_PROFILES_CATALOG[mbtiType].techHybridRoles.join(' · ')}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('mbti-pick');
                        }}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                      >
                        ← Quay lại
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('traits-input');
                        }}
                        className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-700 hover:bg-blue-800 text-white shadow-sm cursor-pointer transition-colors flex items-center gap-2 nx-solid-cta"
                      >
                        <span>Tiếp tục: Nhập sở thích &amp; điểm yếu →</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 2C: SỞ THÍCH, THẾ MẠNH & ĐIỂM YẾU CẦN TRÁNH
                  ========================================================================= */}
              {step1Node === 'traits-input' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1B2230]">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Quay lại chọn tính cách</span>
                    </button>
                    {mbtiType && (
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-[#111722] px-3 py-1 rounded-lg border border-blue-200 dark:border-[#1B2230]">
                        Tính cách: <span className="font-mono font-bold">{mbtiType}</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sở thích, thế mạnh và điều bạn muốn tránh</h2>
                    <p className="mt-1 text-base text-slate-600 dark:text-slate-300 max-w-2xl">
                      Chia sẻ ngắn gọn điều bạn thích làm, điểm mạnh sẵn có và những việc bạn không hợp để hệ thống gợi ý sát thực tế nhất.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Ô 1: Sở thích */}
                    <label className="space-y-2 text-base font-semibold text-slate-900 dark:text-white">
                      <div className="flex items-center justify-between">
                        <span>1. Điều bạn thích</span>
                        <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Sở thích</span>
                      </div>
                      <textarea
                        value={careerInterests}
                        onChange={(e) => {
                          setCareerInterests(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: thích thiết kế, tìm hiểu công nghệ, kinh doanh, giảng dạy, chăm sóc mọi người..."
                        className="min-h-32 w-full resize-y rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-base font-normal text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
                      />
                    </label>

                    {/* Ô 2: Năng lực và thế mạnh */}
                    <label className="space-y-2 text-base font-semibold text-slate-900 dark:text-white">
                      <div className="flex items-center justify-between">
                        <span>2. Thế mạnh của bạn</span>
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Sở trường</span>
                      </div>
                      <textarea
                        value={careerStrengths}
                        onChange={(e) => {
                          setCareerStrengths(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: học tốt Toán logic, viết lách trôi chảy, khéo tay, thuyết trình tự tin..."
                        className="min-h-32 w-full resize-y rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-base font-normal text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
                      />
                    </label>

                    {/* Ô 3: Điểm yếu và hạn chế */}
                    <label className="space-y-2 text-base font-semibold text-slate-900 dark:text-white">
                      <div className="flex items-center justify-between">
                        <span>3. Điều muốn tránh</span>
                        <span className="text-xs font-medium text-amber-700 dark:text-amber-300">Điểm lưu ý</span>
                      </div>
                      <textarea
                        value={careerWeaknesses}
                        onChange={(e) => {
                          setCareerWeaknesses(e.target.value);
                          setHasAnalyzedMajor(false);
                        }}
                        rows={5}
                        placeholder="Ví dụ: ngại nói trước đám đông, không hợp tính toán số liệu suốt ngày, sợ máu..."
                        className="min-h-32 w-full resize-y rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50/40 dark:bg-slate-800 p-3.5 text-base font-normal text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                      />
                    </label>
                  </div>

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('mbti-pick');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      ← Quay lại
                    </button>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('scores-pick');
                        }}
                        className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline underline-offset-4 cursor-pointer"
                      >
                        Bỏ qua nhập chữ →
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playUiClick();
                          setStep1Node('scores-pick');
                        }}
                        className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-700 hover:bg-blue-800 text-white shadow-sm cursor-pointer transition-colors flex items-center gap-2 nx-solid-cta"
                      >
                        <span>Tiếp tục: Nhập điểm học tập →</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* =========================================================================
                  TRANG 3B: ĐIỂM SỐ HỌC TẬP & NĂNG KHIẾU
                  ========================================================================= */}
              {step1Node === 'scores-input' && (
                <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-7 space-y-6">
                  {/* Thanh điều hướng */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-[#1B2230]">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('scores-pick');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-sm font-medium text-slate-700 dark:text-[#D1D5DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Quay lại</span>
                    </button>
                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-[#111722] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#1B2230]">
                      <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">Đã nhập:</span>
                      <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-300">
                        {totalScoresCount} môn
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F3F4F6] tracking-tight">Nhập điểm học tập</h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-[#9CA3AF] max-w-2xl">
                      Nhập điểm các môn bạn thi hoặc điểm học bạ để hệ thống tính điểm cho <span className="font-mono font-semibold">{VERIFIED_COMBINATIONS_219.length}</span> tổ hợp xét tuyển.
                    </p>
                  </div>

                  <div className="space-y-6">
                    {/* CHỌN 2 MÔN TỰ CHỌN & CHẾ ĐỘ NHẬP */}
                    <div className="p-4 sm:p-5 rounded-xl bg-slate-50/80 dark:bg-[#111722] border border-slate-200 dark:border-[#1B2230] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6]">
                            Chọn 2 môn tự chọn và kiểu nhập điểm
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-[#9CA3AF]">
                            Chương trình GDPT mới gồm Toán, Ngữ văn bắt buộc cùng 2 môn tự chọn
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('single')}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                              scoreInputMode === 'single'
                                ? 'bg-blue-600 text-white nx-solid-cta'
                                : 'bg-white dark:bg-[#0C1017] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Nhập nhanh 1 cột điểm</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setScoreInputMode('6semesters')}
                            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                              scoreInputMode === '6semesters'
                                ? 'bg-blue-600 text-white nx-solid-cta'
                                : 'bg-white dark:bg-[#0C1017] text-slate-700 dark:text-[#D1D5DB] border border-slate-200 dark:border-[#1B2230]'
                            }`}
                          >
                            <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.75} />
                            <span>Bảng điểm 6 học kỳ</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                        <label className="space-y-1 text-xs">
                          <span className="text-slate-600 dark:text-slate-300 font-semibold block">Môn tự chọn 1:</span>
                          <select
                            value={electiveSubjects[0]}
                            onChange={(e) => {
                              const next1 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              setElectiveSubjects(([_, s2]) => {
                                const resolved2 = s2 === next1 ? (allElectiveKeys.find((k) => k !== next1) || 'chemistry') : s2;
                                return [next1, resolved2];
                              });
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 text-sm font-semibold text-slate-900 dark:text-white"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[1]}>
                                {s.label}{s.key === electiveSubjects[1] ? ' (Đang chọn ở Môn 2)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 text-xs">
                          <span className="text-slate-600 dark:text-slate-300 font-semibold block">Môn tự chọn 2:</span>
                          <select
                            value={electiveSubjects[1]}
                            onChange={(e) => {
                              const next2 = e.target.value;
                              const allElectiveKeys = CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => s.key);
                              setElectiveSubjects(([s1, _]) => {
                                const resolved1 = s1 === next2 ? (allElectiveKeys.find((k) => k !== next2) || 'physics') : s1;
                                return [resolved1, next2];
                              });
                              setPanoramaReport(null);
                              setHasAnalyzedMajor(false);
                            }}
                            className="w-full h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3 text-sm font-semibold text-slate-900 dark:text-white"
                          >
                            {CULTURAL_SUBJECTS_META.filter((s) => !s.isMandatoryGraduation).map((s) => (
                              <option key={s.key} value={s.key} disabled={s.key === electiveSubjects[0]}>
                                {s.label}{s.key === electiveSubjects[0] ? ' (Đang chọn ở Môn 1)' : ''}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                          {gradebookSummary.grade12ComboScore > 0 ? (
                            <>
                              <div className="text-slate-600 dark:text-slate-400">
                                Tổ hợp mạnh nhất: <strong className="font-mono text-emerald-700 dark:text-emerald-300">{gradebookSummary.primaryComboCode}</strong> ({gradebookSummary.primaryComboName})
                              </div>
                              <div className="text-slate-900 dark:text-white font-mono font-bold">
                                TB Lớp 12: {gradebookSummary.grade12ComboScore}/30 → Ước tính thi: {gradebookSummary.estimatedExamRange[0]}–{gradebookSummary.estimatedExamRange[1]}/30
                              </div>
                            </>
                          ) : (
                            <div className="text-slate-500 dark:text-slate-400 leading-relaxed">
                              Nhập điểm các môn bên dưới để hệ thống tính và gợi ý tổ hợp mạnh nhất cho bạn.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {(() => {
                      const primarySubjectKeys = new Set<string>([
                        'math',
                        'literature',
                        'english',
                        electiveSubjects[0],
                        electiveSubjects[1]
                      ]);
                      const visibleSubjects = showOtherSubjects
                        ? CULTURAL_SUBJECTS_META
                        : CULTURAL_SUBJECTS_META.filter((s) => primarySubjectKeys.has(s.key));
                      const hiddenCount = CULTURAL_SUBJECTS_META.length - visibleSubjects.length;

                      return (
                        <>
                          {scoreInputMode === '6semesters' ? (
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] flex items-center gap-2">
                                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                                  <span>Bảng điểm 6 học kỳ (<span className="font-mono">{visibleSubjects.length}/{CULTURAL_SUBJECTS_META.length}</span> môn)</span>
                                </h4>
                                <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">
                                  Mặc định hiện 5 môn chính của bạn · Các môn không học có thể tick &ldquo;Không học&rdquo;
                                </span>
                              </div>
                              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                  <thead>
                                    <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                                      <th className="py-2.5 px-3">Môn học</th>
                                      <th className="py-2.5 px-2 text-center">Không học</th>
                                      {SEMESTER_LABELS.map((sem) => (
                                        <th key={sem.key} className="py-2.5 px-2 text-center font-mono">
                                          {sem.shortLabel}
                                        </th>
                                      ))}
                                      <th className="py-2.5 px-2.5 text-center text-blue-700 dark:text-blue-300">TB 6 kỳ</th>
                                      <th className="py-2.5 px-2.5 text-center text-emerald-700 dark:text-emerald-300">TB Lớp 12</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                    {visibleSubjects.map((subj) => {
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
                                        <tr key={subj.key} className={rec.notStudied ? 'opacity-50 bg-slate-50 dark:bg-slate-800/30' : ''}>
                                          <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                                            {subj.label}
                                            {isElec && (
                                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-[10px] font-semibold">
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
                                                className="w-4 h-4 accent-amber-600 cursor-pointer"
                                              />
                                            )}
                                          </td>
                                          {SEMESTER_LABELS.map((sem) => (
                                            <td key={sem.key} className="py-1.5 px-1.5 text-center">
                                              <input
                                                type="number"
                                                min="0"
                                                max="10"
                                                step="0.1"
                                                disabled={Boolean(rec.notStudied)}
                                                value={rec[sem.key] === '' ? '' : rec[sem.key]}
                                                onChange={(e) => {
                                                  const val =
                                                    e.target.value === ''
                                                      ? ''
                                                      : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                                  setSemesterGradebook((prev) => ({
                                                    ...prev,
                                                    [subj.key]: {
                                                      ...(prev[subj.key] || rec),
                                                      [sem.key]: val
                                                    }
                                                  }));
                                                  setPanoramaReport(null);
                                                  setHasAnalyzedMajor(false);
                                                }}
                                                placeholder="--"
                                                className="w-14 h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-600 disabled:opacity-40"
                                              />
                                            </td>
                                          ))}
                                          <td className="py-2 px-2.5 text-center font-mono font-bold text-blue-700 dark:text-blue-300">
                                            {summaryRow?.avg6Semesters ?? '--'}
                                          </td>
                                          <td className="py-2 px-2.5 text-center font-mono font-bold text-emerald-700 dark:text-emerald-300">
                                            {summaryRow?.avgGrade12 ?? '--'}
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] flex items-center gap-2">
                                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                                  <span>Điểm các môn học văn hóa (<span className="font-mono">{visibleSubjects.length}/{CULTURAL_SUBJECTS_META.length}</span> môn)</span>
                                </h4>
                                <span className="text-xs text-slate-500 dark:text-[#9CA3AF]">
                                  Mặc định hiển thị Toán, Ngữ văn, Tiếng Anh và 2 môn tự chọn
                                </span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                {visibleSubjects.map((subject) => (
                                  <label key={subject.key} className="space-y-1.5 text-sm font-semibold text-slate-800 dark:text-[#F3F4F6] block bg-slate-50 dark:bg-[#111722] p-3.5 rounded-xl border border-slate-200 dark:border-[#1B2230]">
                                    <span className="block">{subject.label}</span>
                                    <input
                                      type="number"
                                      min="0"
                                      max="10"
                                      step="0.1"
                                      value={scores[subject.key] === '' ? '' : scores[subject.key]}
                                      onChange={(e) => {
                                        const value = e.target.value === '' ? '' : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                        setScores((previous) => ({ ...previous, [subject.key]: value }));
                                        setPanoramaReport(null);
                                        setHasAnalyzedMajor(false);
                                      }}
                                      placeholder="0 - 10"
                                      className="min-h-10 w-full rounded-lg border border-slate-300 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] px-3 text-base text-slate-900 dark:text-[#F3F4F6] focus:outline-none focus:border-blue-500 font-mono"
                                    />
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setShowOtherSubjects((prev) => !prev)}
                              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-sm font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                            >
                              {showOtherSubjects ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              <span>
                                {showOtherSubjects
                                  ? 'Thu gọn lại 5 môn chính'
                                  : `Hiện thêm ${hiddenCount > 0 ? hiddenCount : ''} môn học khác (Lý, Hóa, Sinh, Sử, Địa...)`}
                              </span>
                            </button>
                          </div>
                        </>
                      );
                    })()}

                    {/* THU GỌN CÁC MÔN NĂNG KHIẾU MẶC ĐỊNH */}
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={showAptitudeInputs || enteredAptitudeScoresCount > 0}
                          onChange={(e) => setShowAptitudeInputs(e.target.checked)}
                          className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
                        />
                        <span>Tôi dự thi ngành có môn năng khiếu (Vẽ, Nhạc, Múa, Sân khấu, Thể thao...)</span>
                      </label>

                      {(showAptitudeInputs || enteredAptitudeScoresCount > 0) && (
                        <div className="space-y-3 pt-1">
                          <h4 className="text-base font-bold text-slate-900 dark:text-[#F3F4F6] flex items-center gap-2">
                            <Palette className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" strokeWidth={1.75} />
                            <span>Điểm môn năng khiếu</span>
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {APTITUDE_SUBJECTS_METADATA.map((subject) => (
                              <label key={subject.key} className="space-y-1.5 text-sm font-semibold text-slate-800 dark:text-[#F3F4F6] block bg-slate-50 dark:bg-[#111722] p-3.5 rounded-xl border border-slate-200 dark:border-[#1B2230]">
                                <span className="block">{subject.label}</span>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  step="0.1"
                                  value={aptitudeScores[subject.key] === '' ? '' : aptitudeScores[subject.key]}
                                  onChange={(e) => {
                                    const value = e.target.value === '' ? '' : Math.min(10, Math.max(0, parseFloat(e.target.value)));
                                    setAptitudeScores((previous) => ({ ...previous, [subject.key]: value }));
                                    setHasAnalyzedMajor(false);
                                  }}
                                  placeholder="0 - 10"
                                  className="min-h-10 w-full rounded-lg border border-slate-300 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] px-3 text-base text-slate-900 dark:text-[#F3F4F6] focus:outline-none focus:border-blue-500 font-mono"
                                />
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nút điều hướng */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('scores-pick');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                    >
                      ← Quay lại
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx.playUiClick();
                        setStep1Node('diagnose-card');
                      }}
                      className="px-6 py-2.5 rounded-xl font-semibold text-sm bg-blue-700 hover:bg-blue-800 text-white shadow-sm cursor-pointer transition-colors flex items-center gap-2 nx-solid-cta"
                    >
                      <span>Hoàn tất: Tới bước xem gợi ý ngành →</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
      {activeTab === 'tab-combo' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-24">
          {/* Header Info */}
          <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 dark:bg-[#0C1017] border border-blue-200 dark:border-[#1B2230] flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-[#F3F4F6]">
                {currentMajor?.name}
                {currentMajor?.isOfficialCode ? <span className="font-mono text-sm text-blue-700 dark:text-blue-400 ml-2">· {currentMajor.codeTT09}</span> : ''}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('tab-major')}
              className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Đổi ngành khác</span>
            </button>
          </div>

          {/* Combinations Comparison & Selection Table */}
          <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#0C1017] border border-slate-200 dark:border-[#1B2230] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  Danh sách tổ hợp xét tuyển hợp lệ của ngành {currentMajor?.name}
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Chọn 1 tổ hợp để đối chiếu điểm chuẩn và tìm trường phù hợp ở bước tiếp theo.
                </p>
              </div>

              {/* Expected Score Input */}
              <div className="flex items-center gap-2">
                <label htmlFor="expected-score-combo" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Mức điểm dự kiến:
                </label>
                <input
                  id="expected-score-combo"
                  type="number"
                  min="10"
                  max="30"
                  step="0.25"
                  value={expectedScoreInput}
                  onChange={(e) => { setExpectedScoreInput(e.target.value); setSelectedSchoolCode(null); }}
                  placeholder="VD: 25.5"
                  className="w-28 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-sm text-blue-700 dark:text-blue-300 font-mono font-bold focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {/* Combos Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {evaluatedCombos.map((combo: any, idx: number) => {
                const isOptimal = combo.hasSubjectScores && idx === 0;
                const isSelected = selectedComboCode === combo.code;
                return (
                  <div
                    key={combo.code}
                    onClick={() => {
                      sfx.playActionSuccess();
                      setSelectedComboCode(combo.code);
                      setSelectedSchoolCode(null);
                      setAiGeneratedSchools([]);
                      setHasGeneratedSchools(false);
                      setShowSuggestedSchools(false);
                      setActiveTab('tab-university');
                    }}
                    className={`p-4 rounded-2xl border text-left cursor-pointer transition-all space-y-2.5 ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 ring-1 ring-blue-300 shadow-sm'
                        : isOptimal
                          ? 'bg-emerald-50/50 dark:bg-slate-800 border-emerald-300 dark:border-blue-700 hover:border-blue-500'
                          : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-lg text-slate-900 dark:text-white px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        {combo.code}
                      </span>
                      {isOptimal && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 text-xs font-semibold">
                          Mạnh nhất (#1)
                        </span>
                      )}
                      {combo.isArts && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-xs font-semibold">
                          Có môn năng khiếu
                        </span>
                      )}
                    </div>

                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      {combo.hasData ? (
                        <>Điểm của bạn: <strong className="font-mono text-blue-700 dark:text-blue-300 font-bold">{combo.officialScore}đ</strong></>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Chưa có điểm 3 môn của tổ hợp này</span>
                      )}
                      {combo.effectivePriority > 0 && (
                        <span className="font-mono text-blue-700 dark:text-blue-300 text-xs ml-1">(+{Number(combo.effectivePriority).toFixed(2)}đ ưu tiên)</span>
                      )}
                    </div>

                    <div className="text-sm text-slate-600 dark:text-slate-400">
                      {(() => {
                        const verifiedMeta = VERIFIED_COMBINATIONS_219.find((c) => c.code === combo.code);
                        if (verifiedMeta?.subjects?.length) {
                          return verifiedMeta.subjects.join(' – ');
                        }
                        const SUBJECT_LABEL_BY_KEY: Record<string, string> = {
                          math: 'Toán',
                          literature: 'Ngữ văn',
                          english: 'Tiếng Anh',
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

                    <div className="pt-1 flex items-center justify-between text-sm font-semibold text-blue-700 dark:text-blue-300">
                      <span>{isSelected ? '✓ Đã chọn tổ hợp này' : 'Chọn tổ hợp này →'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =========================================================================
          BƯỚC 3: CHỌN TRƯỜNG ĐẠI HỌC
          ========================================================================= */}
      {activeTab === 'tab-university' && (
        <section ref={activeSelectionRef} className="space-y-5 scroll-mt-24">
          {/* Header Info */}
          <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 dark:bg-[#0C1017] border border-blue-200 dark:border-[#1B2230] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-[#F3F4F6]">
                Ngành {currentMajor?.name} · Tổ hợp{' '}
                <span className="font-mono text-blue-700 dark:text-blue-400">
                  {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || 'chưa chọn'))}
                </span>
                {topCombo?.hasData ? <span className="font-mono"> · {topCombo.officialScore} điểm</span> : ''}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('tab-combo')}
              className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Đổi tổ hợp khác</span>
            </button>
          </div>

          {/* Thông tin cá nhân hóa hồ sơ */}
          <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#0C1017] border border-slate-200 dark:border-[#1B2230] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-sm font-semibold text-slate-900 dark:text-[#F3F4F6] block">
                Cá nhân hóa hồ sơ tuyển sinh
              </span>
              <span className="text-xs sm:text-sm text-slate-600 dark:text-[#9CA3AF]">
                Nhập tên của bạn, ngân sách học phí dự kiến và khu vực muốn học để hệ thống lọc danh sách trường phù hợp nhất.
              </span>
            </div>
            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-[#F3F4F6]">
              <span className="text-xs text-slate-600 dark:text-[#9CA3AF] whitespace-nowrap">Tên của bạn:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  setPanoramaReport(null);
                }}
                placeholder="Ví dụ: Minh Khang"
                className="w-56 h-10 rounded-lg bg-slate-50 dark:bg-[#111722] border border-slate-300 dark:border-[#1B2230] px-3 text-sm font-semibold text-slate-900 dark:text-[#F3F4F6] focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Ngân sách học phí */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  Ngân sách học phí tối đa mỗi năm:
                </span>
                <span className="font-mono font-bold text-blue-700 dark:text-blue-300 text-sm">
                  {maxTuition == null ? 'Linh hoạt' : `${maxTuition} triệu/năm`}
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
                className="w-full accent-blue-700 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>0 triệu</span>
                <div className="flex flex-wrap gap-1.5">
                  {[40, 60, 150, 400].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setMaxTuition(preset)}
                      className={`px-2.5 py-1 rounded-lg border font-mono cursor-pointer ${
                        maxTuition === preset
                          ? 'bg-blue-700 border-blue-700 text-white font-bold nx-solid-cta'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {preset}tr
                    </button>
                  ))}
                </div>
                <span>500 triệu</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Học phí công lập chuẩn thường từ 32 – 60 triệu/năm; mức 150 – 400 triệu/năm bao gồm cả các chương trình chất lượng cao và quốc tế.
              </p>
            </div>

            {/* 2. Địa điểm học dự kiến */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
                <span className="font-bold text-sm text-slate-900 dark:text-white">Khu vực muốn học:</span>
                <span className="text-xs text-blue-700 dark:text-blue-300 font-semibold">
                  {regionSummaryLabel}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={selectAllRegions}
                  aria-pressed={isAllRegionsSelected}
                  className={`col-span-2 sm:col-span-1 min-h-10 px-2 rounded-lg border text-center transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                    isAllRegionsSelected
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold nx-solid-cta'
                      : 'bg-slate-50 dark:bg-[#111722] border-slate-200 dark:border-[#1B2230] text-slate-700 dark:text-[#D1D5DB]'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span>Cả nước</span>
                </button>
                {[
                  { id: 'DBSCL' as const, label: 'Cần Thơ' },
                  { id: 'NAM' as const, label: 'TP.HCM' },
                  { id: 'BAC' as const, label: 'Hà Nội' },
                  { id: 'TRUNG' as const, label: 'Đà Nẵng / Huế' }
                ].map((r) => {
                  const isActive = !isAllRegionsSelected && selectedRegions.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggleRegionSelection(r.id)}
                      aria-pressed={isActive}
                      className={`min-h-11 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-700 border-blue-700 text-white font-semibold nx-solid-cta'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {isActive ? '✓ ' : ''}{r.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Chọn <strong>Cả nước</strong> để xem toàn quốc hoặc bấm chọn từng thành phố bạn ưu tiên (có thể chọn nhiều nơi cùng lúc).
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#1B2230] bg-white dark:bg-[#0C1017] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-2xl">
                <h3 className="text-xl font-bold text-slate-900 dark:text-[#F3F4F6] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={1.75} />
                  <span>Đề xuất trường đại học phù hợp</span>
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-[#9CA3AF] leading-relaxed">
                  Đối chiếu ngành <strong className="text-slate-900 dark:text-[#F3F4F6]">{currentMajor?.name}</strong>, tổ hợp <strong className="text-blue-700 dark:text-blue-400 font-mono">{selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || 'đang chọn'))}</strong> và khu vực <strong className="text-slate-900 dark:text-[#F3F4F6]">({regionSummaryLabel})</strong>.
                </p>
              </div>
              <button
                type="button"
                disabled={isAnalyzingSchoolsWithAI}
                onClick={handleRunAIUniversityRecommendation}
                className="min-h-10 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 nx-solid-cta"
              >
                {isAnalyzingSchoolsWithAI ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Đang tìm trường phù hợp...</span>
                  </>
                ) : (
                  <>
                    <Compass className="w-4 h-4 text-white" strokeWidth={1.75} />
                    <span>{hasGeneratedSchools ? 'Cập nhật danh sách trường' : 'Tìm trường phù hợp'}</span>
                  </>
                )}
              </button>
            </div>

            {schoolAnalysisError && (
              <div role="alert" className="rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 text-sm text-amber-900 dark:text-amber-200">
                  <AlertCircle className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{schoolAnalysisError}</span>
                </div>
                <button
                  type="button"
                  onClick={handleRunAIUniversityRecommendation}
                  className="px-4 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold cursor-pointer nx-solid-cta"
                >
                  Thử lại
                </button>
              </div>
            )}

            {hasGeneratedSchools && (() => {
              const filteredAiSchools = aiGeneratedSchools.filter((s) => {
                if (schoolTierFilter === 'ALL') return true;
                if (schoolTierFilter === 'BUDGET_OK') return s.isBudgetFeasible;
                return s.tier === schoolTierFilter;
              });
              const displayedSchools = filteredAiSchools.slice(0, visibleSchoolLimit);
              return (
              <div className="space-y-4 pt-2" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <h4 className="font-bold text-slate-900 dark:text-white text-base">
                    {schoolsUsedRealAI
                      ? `Các trường phù hợp cho ngành ${currentMajor?.name}:`
                      : `Các trường đối chiếu từ cơ sở dữ liệu cho ngành ${currentMajor?.name}:`}
                  </h4>
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                    Tìm thấy {filteredAiSchools.length} trường · Hiển thị {displayedSchools.length}/{filteredAiSchools.length}
                  </span>
                </div>

                {aiGeneratedSchools.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {([
                      { id: 'ALL', label: `Tất cả (${aiGeneratedSchools.length})` },
                      { id: 'BUDGET_OK', label: `Vừa ngân sách (${aiGeneratedSchools.filter((s) => s.isBudgetFeasible).length})` },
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
                        }}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          schoolTierFilter === f.id
                            ? 'bg-blue-700 border-blue-700 text-white nx-solid-cta'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}

                {displayedSchools.length > 0 ? (
                  <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {displayedSchools.map((school, index) => {
                      const isSelected = selectedSchoolCode === school.code;
                      const tierBadgeClass = school.tier === 'Mơ ước'
                        ? 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                        : school.tier === 'Vừa sức'
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700'
                          : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700';

                      return (
                        <article
                          key={`ai-school-${school.code}-${index}`}
                          className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 ring-1 ring-blue-300 shadow-sm'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 hover:border-blue-400'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${tierBadgeClass}`}>
                                {school.tier}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                #{index + 1} · {school.city}
                              </span>
                            </div>

                            <h5 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                              {school.name} <span className="text-slate-500 dark:text-slate-400 font-mono text-xs">[{school.code}]</span>
                            </h5>

                            <div className="pt-2 text-xs space-y-1.5 text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-700/80">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400">Điểm chuẩn tham khảo:</span>
                                <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">{school.benchmark}đ</span>
                              </div>
                              {school.margin !== null ? (
                                <div className="flex items-center justify-between">
                                  <span className="text-slate-500 dark:text-slate-400">Độ chênh so với điểm của bạn:</span>
                                  <span className={`font-mono font-semibold ${school.margin >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                    {school.margin >= 0 ? `+${school.margin}đ` : `${school.margin}đ`}
                                  </span>
                                </div>
                              ) : (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Nhập điểm dự kiến ở Bước 2 để xem độ chênh điểm với trường này
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400">Học phí dự kiến:</span>
                                <span className={`font-mono font-semibold ${school.isBudgetFeasible ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                                  {school.estimatedTuitionMln === 0 ? 'Miễn học phí' : `~${school.estimatedTuitionMln} tr/năm`}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-700/80 pt-2">
                              {school.fitReason}
                            </p>

                            {school.programHighlights && (
                              <p className="text-xs text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-[#0C1017] p-2.5 rounded-lg border border-blue-200 dark:border-[#1B2230] flex items-start gap-1.5">
                                <Star className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" strokeWidth={1.75} />
                                <span>{school.programHighlights}</span>
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                              sfx.playUiSelect();
                              setSelectedSchoolCode(school.code);
                            }}
                            className={`mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                              isSelected
                                ? 'bg-blue-700 text-white shadow-sm nx-solid-cta'
                                : 'bg-white dark:bg-slate-900 hover:bg-blue-50 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            <span>{isSelected ? '✓ Đã chọn trường này' : 'Xem chi tiết & chọn trường →'}</span>
                          </button>
                        </article>
                      );
                    })}
                  </div>
                  {displayedSchools.length < filteredAiSchools.length && (
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleSchoolLimit((prev) => prev + 18)}
                        className="px-4 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 text-xs font-semibold text-blue-700 dark:text-blue-200 cursor-pointer"
                      >
                        Xem thêm {Math.min(18, filteredAiSchools.length - displayedSchools.length)} trường
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleSchoolLimit(filteredAiSchools.length)}
                        className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Hiển thị tất cả ({filteredAiSchools.length} trường)
                      </button>
                    </div>
                  )}
                  </>
                ) : (
                  <p className="rounded-xl border border-amber-200 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm text-amber-900 dark:text-amber-100">
                    Chưa tìm thấy trường phù hợp trong bộ lọc/khu vực đã chọn. Bạn hãy thử chọn &ldquo;Tất cả&rdquo; hoặc đổi sang &ldquo;Cả nước&rdquo;.
                  </p>
                )}
              </div>
              );
            })()}

            {selectedSchoolCode && currentSchool && (
              <div ref={selectedSchoolDetailsRef} className="rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-slate-800/60 p-5 space-y-4 scroll-mt-24 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-200 dark:border-slate-700 pb-3">
                  <div>
                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 block">
                      Thông tin trường đã chọn
                    </span>
                    <h4 className="font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                      {currentSchool.official_name || currentSchool.name || currentSchool.schoolName}{' '}
                      <span className="font-mono text-sm text-blue-700 dark:text-blue-300">[{currentSchool.institution_code}]</span>
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {currentSchool.verified_province_city}
                      {currentSchool.detailed_address_and_history ? ` · ${currentSchool.detailed_address_and_history}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {currentSchool.official_scheme_or_cutoff_url && (
                      <a
                        href={currentSchool.official_scheme_or_cutoff_url}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-9 rounded-xl border border-blue-200 dark:border-blue-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50"
                      >
                        Xem trên website trường ↗
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={liveSchoolResearchLoading}
                      onClick={() => {
                        const institutionCode = currentSchool.institution_code;
                        if (!institutionCode) return;
                        const comboCode = selectedComboCode || '';
                        const cacheKey = `${institutionCode}:${(currentMajor?.name || '').toLocaleLowerCase('vi')}:${comboCode}`;
                        liveSchoolResearchCache.current.delete(cacheKey);
                        forceNextSchoolResearchRef.current = true;
                        setLiveSchoolResearchRefresh((value) => value + 1);
                      }}
                      className="min-h-9 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      {liveSchoolResearchLoading ? 'Đang cập nhật…' : 'Cập nhật thông tin chính thức'}
                    </button>
                  </div>
                </div>

                {/* Thông tin kiểm toán có sẵn từ CSDL 300 trường */}
                {(() => {
                  const chosenCombo = selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : null);
                  const localMajorRecords = getMajorAdmissionRecords(currentMajor?.codeTT09 || currentMajor?.name || '', chosenCombo)
                    .filter((r) => r.institution_code === currentSchool.institution_code)
                    .slice(0, 4);
                  const estTuitionMln = estimateSchoolProgramTuitionMln(currentSchool as any, currentMajor?.codeTT09, currentMajor?.name);
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold block">Điểm chuẩn &amp; Ngành tại trường</span>
                        {localMajorRecords.length > 0 ? (
                          <ul className="space-y-1 text-slate-700 dark:text-slate-200">
                            {localMajorRecords.map((rec, i) => {
                              const norm = normalizeRecordCutoffToScale30(rec);
                              return (
                                <li key={i}>
                                  <strong className="text-slate-900 dark:text-white">{rec.audited_major_name}</strong>:{' '}
                                  <span className="text-blue-700 dark:text-blue-300 font-mono font-bold">
                                    {norm.score30 !== null ? `${norm.score30}đ/30` : rec.audited_official_cutoff}
                                  </span>
                                  <span className="text-slate-500 dark:text-slate-400">
                                    {norm.scaleNote ? ` (${norm.scaleNote})` : ' (thang 30)'}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="text-slate-600 dark:text-slate-300">
                            Biên độ chung 2026: <strong className="text-blue-700 dark:text-blue-300 font-mono">{currentSchool.cutoff_2026_summary || 'Theo đề án trường'}</strong>
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold block">Phương thức tuyển sinh</span>
                        {Array.isArray(currentSchool.latest_admission_methods) && currentSchool.latest_admission_methods.length > 0 ? (
                          <ul className="list-disc pl-4 space-y-0.5 text-slate-700 dark:text-slate-200">
                            {currentSchool.latest_admission_methods.slice(0, 3).map((m: string, i: number) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-slate-600 dark:text-slate-300">Xét tuyển THPT, Học bạ &amp; ĐGNL theo đề án 2026.</p>
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-1.5">
                        <span className="text-slate-500 dark:text-slate-400 font-semibold block">Học phí dự kiến tại trường</span>
                        <p className="text-slate-700 dark:text-slate-200">
                          Ước tính ngành này: <strong className="text-emerald-700 dark:text-emerald-300 font-mono">{estTuitionMln === 0 ? 'Miễn học phí (NĐ 116 / Ngành)' : `~${estTuitionMln} triệu/năm`}</strong>
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          Ngân sách hồ sơ: <strong className="text-slate-900 dark:text-white font-mono">{maxTuition != null ? `${maxTuition} tr/năm` : 'Linh hoạt'}</strong>
                        </p>
                      </div>
                    </div>
                  );
                })()}

                {liveSchoolResearchLoading && (
                  <p role="status" className="text-xs text-slate-600 dark:text-slate-300">Đang cập nhật thông tin điểm chuẩn, học phí, học bổng từ nguồn chính thức…</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearchError && (
                  <p role="alert" className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/20 p-3 text-xs text-amber-900 dark:text-amber-100">{liveSchoolResearchError}</p>
                )}
                {!liveSchoolResearchLoading && liveSchoolResearch && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-200">
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5">
                      <p className="font-bold text-blue-700 dark:text-blue-200">Điểm chuẩn công bố gần nhất</p>
                      {liveSchoolResearch.cutoffFacts.length ? (
                        <ul className="mt-1.5 space-y-1">
                          {liveSchoolResearch.cutoffFacts.slice(0, 3).map((fact, index) => (
                            <li key={`selection-cutoff-${index}`}>
                              <strong>{fact.programName}</strong>{fact.admissionsYear ? ` (${fact.admissionsYear})` : ''}{`: ${fact.score}${fact.scale ? `/${fact.scale}` : ''}`}
                              {fact.sourceUrl && <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="ml-1.5 text-blue-700 dark:text-blue-300 hover:underline">Nguồn</a>}
                            </li>
                          ))}
                        </ul>
                      ) : <p className="mt-1 text-slate-500 dark:text-slate-400">Chưa có thêm bản ghi từ nguồn trực tuyến.</p>}
                    </div>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5">
                      <p className="font-bold text-blue-700 dark:text-blue-200">Học phí &amp; Học bổng chính thức</p>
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
                        <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                          Học bổng: {liveSchoolResearch.scholarships[0].name}
                        </p>
                      ) : (!liveSchoolResearch.tuitionFacts.length && <p className="mt-1 text-slate-500 dark:text-slate-400">Xem trực tiếp tại đề án chính thức của trường.</p>)}
                    </div>
                  </div>
                )}

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    Đã chọn trường <strong>{currentSchool.official_name || currentSchool.name}</strong> — sẵn sàng xuất hồ sơ.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tab-domino')}
                    className="min-h-11 rounded-xl bg-blue-700 hover:bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm cursor-pointer nx-solid-cta"
                  >
                    Xem hồ sơ tuyển sinh 1 trang →
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              aria-expanded={showAllSchools}
              onClick={() => setShowAllSchools((shown) => !shown)}
              className="text-sm font-semibold text-blue-700 dark:text-blue-300 underline hover:opacity-80 cursor-pointer"
            >
              {showAllSchools ? 'Ẩn danh sách 300 trường' : 'Tìm hoặc chọn thủ công trong danh sách 300 trường'}
            </button>
          </div>

          {showAllSchools && (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Danh sách trường</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {stratifiedSchools.totalSchools} / {AUDITED_INSTITUTIONS_300.length} trường · {stratifiedSchools.matchingSchoolCount} trường có điểm cho ngành và tổ hợp này
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'ALL'}
                  onClick={() => setSchoolMatchFilter('ALL')}
                  className={schoolMatchFilter === 'ALL'
                    ? 'min-h-10 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white nx-solid-cta'
                    : 'min-h-10 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-sm text-slate-700 dark:text-slate-200'}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  aria-pressed={schoolMatchFilter === 'MATCHED'}
                  onClick={() => setSchoolMatchFilter('MATCHED')}
                  className={schoolMatchFilter === 'MATCHED'
                    ? 'min-h-10 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white nx-solid-cta'
                    : 'min-h-10 rounded-xl border border-slate-300 dark:border-slate-700 px-4 text-sm text-slate-700 dark:text-slate-200'}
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
              className="min-h-12 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-600"
            />

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {currentMajor?.name} · {selectedComboCode || (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || 'Chưa chọn tổ hợp'))} · {regionSummaryLabel}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {stratifiedSchools.schools.length === 0 && (
                <p className="col-span-full py-8 text-center text-base text-slate-500 dark:text-slate-300">Không có trường phù hợp bộ lọc.</p>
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
                    ? 'min-h-32 rounded-2xl border border-blue-500 bg-blue-50 dark:bg-blue-950/70 p-4 text-left ring-1 ring-blue-400 cursor-pointer'
                    : 'min-h-32 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 p-4 text-left hover:border-blue-400 cursor-pointer'}
                >
                  <span className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{school.code}</span>
                    <span>{school.city}</span>
                  </span>
                  <span className="mt-2 block text-base font-bold text-slate-900 dark:text-white">{school.name}</span>
                  {school.hasMajorData ? (
                    <span className="mt-2 block text-sm text-blue-700 dark:text-blue-300">
                      {school.tier ? school.tier + ' · ' : ''}
                      Mốc tuyển sinh: <span className="font-mono">{school.benchmark}đ</span>
                      {school.margin !== null ? ' · Chênh ' + (school.margin > 0 ? '+' : '') + school.margin + 'đ' : ''}
                    </span>
                  ) : (
                    <span className="mt-2 block text-sm text-slate-500 dark:text-slate-300">Chưa có dữ liệu cho lựa chọn này</span>
                  )}
                  <span className="mt-2 block text-xs font-semibold text-emerald-700 dark:text-emerald-300">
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
          BƯỚC 4: HỒ SƠ TUYỂN SINH 1 TRANG
          ========================================================================= */}
      {activeTab === 'tab-domino' && (
        <section ref={activeSelectionRef} className="space-y-4 scroll-mt-24">
          {/* Header Summary + Back to School Info */}
          <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 dark:bg-[#0C1017] border border-blue-200 dark:border-[#1B2230] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-[#F3F4F6]">
                {currentMajor?.name} ·{' '}
                <span className="font-mono text-blue-700 dark:text-blue-400">
                  {selectedComboCode || (gradebookSummary.grade12ComboScore > 0 && validCombosForMajor.includes(gradebookSummary.primaryComboCode) ? gradebookSummary.primaryComboCode : (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || 'Tổ hợp mở')))}
                </span>{' '}
                · {currentSchool ? (currentSchool.official_name || currentSchool.name || currentSchool.schoolName) : 'Chưa chọn trường cụ thể'}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('tab-university')}
                className="px-3.5 py-2 rounded-lg bg-white dark:bg-[#111722] hover:bg-slate-100 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-xs font-semibold text-slate-700 dark:text-[#D1D5DB] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Xem lại thông tin trường</span>
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className="px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-[#111722] hover:bg-slate-200 dark:hover:bg-[#161E2E] border border-slate-200 dark:border-[#1B2230] text-slate-700 dark:text-[#D1D5DB] text-xs font-semibold cursor-pointer"
              >
                Làm lại từ đầu
              </button>
            </div>
          </div>

          {/* Chọn nhanh vị trí việc làm mục tiêu */}
          {(() => {
            const jobOptions = getTargetJobsForMajor(currentMajor);
            const activeJob = targetJob || jobOptions[0] || '';
            return (
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Nghề nghiệp mục tiêu ({currentMajor?.name}):
                  </h4>
                  {activeJob && (
                    <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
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
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          isPicked
                            ? 'bg-blue-700 border-blue-700 text-white nx-solid-cta'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-300'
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

          {/* HỒ SƠ TUYỂN SINH 1 TRANG */}
          <FuturePanoramaReportView
            report={activePanoramaReport}
            gradebookSummary={gradebookSummary}
            isRefreshingAI={isGeneratingPanorama}
            selectedSchoolName={currentSchool ? (currentSchool.official_name || currentSchool.name || currentSchool.schoolName) : undefined}
            selectedSchoolCode={currentSchool?.institution_code}
            selectedMajorName={currentMajor?.name}
            selectedComboCode={
              selectedComboCode ||
              (gradebookSummary.grade12ComboScore > 0 && validCombosForMajor.includes(gradebookSummary.primaryComboCode)
                ? gradebookSummary.primaryComboCode
                : (topCombo?.hasSubjectScores ? topCombo.code : (validCombosForMajor[0] || null)))
            }
            selectedTargetJob={targetJob || getTargetJobsForMajor(currentMajor)[0] || undefined}
            onRefreshWithDeepSeek={handleRefreshPanoramaWithDeepSeek}
            onSelectMajorByName={(mName) => {
              const matched = catalog.find(
                (c) =>
                  c.name.toLowerCase() === mName.toLowerCase() ||
                  c.name.toLowerCase().includes(mName.toLowerCase()) ||
                  mName.toLowerCase().includes(c.name.toLowerCase())
              );
              handleSelectMajor(matched ? matched.codeTT09 : mName, 'tab-combo');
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
