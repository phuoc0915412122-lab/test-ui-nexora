import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sfx } from '../services/soundEffects';
import { ACTIVE_SEASON_YEAR } from '../config/systemVersion';
import { 
  Search, 
  Layers, 
  Calculator, 
  Building2, 
  GraduationCap, 
  BookOpen, 
  DollarSign, 
  MapPin, 
  Scale, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  ArrowRight, 
  ChevronRight, 
  ChevronLeft,
  ChevronUp,
  Filter, 
  Sliders, 
  Sparkles, 
  HelpCircle, 
  Calendar, 
  ShieldCheck, 
  Award,
  TrendingUp,
  RefreshCw,
  Plus,
  Trash2,
  Bookmark,
  Share2,
  ChevronDown,
  X,
  Compass,
  MessageSquare
} from 'lucide-react';

import { 
  AUDITED_INSTITUTIONS_300,
  getAuditedInstitution
} from '../data/auditedInstitutionsData';
import {
  getCampusesForInstitution,
  findCampusProfileById
} from '../data/campusNetworkCatalog';
import { getEnrichedPolicyByCode } from '../data/institutionPolicies300';
import {
  buildPerMajorSemesterTuitionRows,
  buildSchoolCampusLifeProfile
} from '../data/schoolCampusLifeProfiles';
import { AdmissionsScheduleAndDossierView } from './AdmissionsScheduleAndDossierView';
import {
  PerMajorSemesterTuitionTable,
  SchoolCampusLifeAndTuitionTab
} from './SchoolCampusLifeAndTuitionTab';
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
  CAND_INSTITUTION_CODES,
  normalizeCandInstitutionCode
} from '../services/admissionsCalculationEngine';
import {
  validateScoreInput,
  roundScore2,
  deepMergeScoreMap
} from '../utils/scoreUtils';
import { AuditedAdmissionsSuite } from './AuditedAdmissionsSuite';
import { formatFormulaDisplay } from '../utils/formulaFormatter';
import { summarizeSchoolPrograms, type SchoolProgramSummary } from '../utils/schoolProgramStats';
import {
  POLICE_INSTITUTION_CODES,
  getPoliceScreeningGuidesFor,
  buildSchoolApplicationGuide
} from '../data/admissionsApplicationGuides';
import { 
  VERIFIED_COMBINATIONS_219,
  VerifiedCombination,
  VERIFIED_PROGRAMS_DATABASE
} from '../data/verifiedAdmissionDatabase';
import { ContourTerrainCanvas } from './ContourTerrainCanvas';
import { BlueprintHeaderRuler } from './BlueprintHeaderRuler';
import { BlueprintCommandPalette } from './BlueprintCommandPalette';
import { CampusMapWorkspace } from './CampusMapWorkspace';
import { BlueprintGridOverlay } from './BlueprintGridOverlay';
import { BlueprintCursor } from './BlueprintCursor';
import { PierGorelliMotionSuite } from './PierGorelliMotionSuite';
import { PageTransitionShutter } from './PageTransitionShutter';
import { CareerPathwayNavigator } from './CareerPathwayNavigator';
import { Scientific4TabPortal } from './Scientific4TabPortal';
import { SchoolDetailHero } from './SchoolDetailHero';
import { HeroUniversityBanner } from './HeroUniversityBanner';
import { ExpandableText } from './ExpandableText';
import { CurriculumPortalModule } from './CurriculumPortalModule';
import { useTheme } from '../context/ThemeContext';
import { LaborAndPathwaysHubView } from './LaborAndPathwaysHubView';
import { AIMajorSchoolAssistant } from './AIMajorSchoolAssistant';
import { MajorQuickDetailModal } from './MajorQuickDetailModal';
import { TT74_LEGAL_MAPPINGS } from '../data/legalMappingTT74';
import { CAREER_CATALOG, normalizeRecordCutoffToScale30 } from '../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { resolveWorkConditionsAndPhysicalReqs } from '../data/scientificGuidanceEnhancements';
import { 
  searchCombinations, 
  searchInstitutions, 
  searchMajors,
  HIGH_SCHOOL_SUBJECTS,
  POPULAR_LOCATIONS,
  VIETNAM_REGIONS,
  removeVietnameseTones,
  normalizeProvinceKey,
  getRegionFromProvinceCity,
  ComboCategoryFilter,
  ComboSortOption,
  doesSubjectMatch
} from '../services/unifiedSearchEngine';

function useDebouncedValue<T>(value: T, delayMs = 150): T {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

interface UNIROOTPlatformProps {
  onOpenAIChat: (query?: string) => void;
  onOpenDataModal: () => void;
  onTriggerIntro?: () => void;
  onOpenTestRunner?: () => void;
}

export type ViewRoute = 
  | 'home' 
  | 'to-hop' 
  | 'to-hop-detail' 
  | 'nganh' 
  | 'nganh-detail'
  | 'truong' 
  | 'truong-detail' 
  | 'tinh-diem' 
  | 'diem-chuan' 
  | 'hoc-phi' 
  | 'ban-do' 
  | 'so-sanh' 
  | 'nguon-du-lieu'
  | 'lich-thi'
  | 'thi-truong'
  | 'motion-suite';

const DEFAULT_BKA_RECORD_ID =
  AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.institution_code === 'BKA')?.record_id ||
  AUDITED_MAJOR_METHOD_SCORING_DB[0]?.record_id ||
  '';

const VALID_SPA_ROUTES: ViewRoute[] = [
  'home', 'to-hop', 'to-hop-detail', 'nganh', 'nganh-detail',
  'truong', 'truong-detail', 'tinh-diem', 'diem-chuan', 'hoc-phi',
  'ban-do', 'so-sanh', 'nguon-du-lieu', 'lich-thi', 'thi-truong', 'motion-suite'
];

function parseHashRouteState(): {
  route: ViewRoute;
  comboId?: string;
  schoolCode?: string;
  focusedMajor?: string;
  focusedCampusId?: string;
  calcSchoolCode?: string;
  majorCode?: string;
} {
  if (typeof window === 'undefined') return { route: 'home' };
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!rawHash) return { route: 'home' };
  const [hashPath, queryPart] = rawHash.split('?');
  const searchParams = new URLSearchParams(queryPart || '');
  const campusParam = searchParams.get('campus') || undefined;
  const calcSchoolParam = searchParams.get('school')?.toUpperCase().trim() || undefined;
  const segments = hashPath.split('/').filter(Boolean).map(s => {
    try { return decodeURIComponent(s); } catch { return s; }
  });
  const base = segments[0] as ViewRoute;
  const param = segments.slice(1).join('/');
  if (base === 'to-hop' && param) {
    return { route: 'to-hop-detail', comboId: param.toUpperCase() };
  }
  if (base === 'truong' && param) {
    if (param.includes(':')) {
      const [code, ...rest] = param.split(':');
      return { route: 'truong-detail', schoolCode: code.toUpperCase(), focusedMajor: rest.join(':'), focusedCampusId: campusParam };
    }
    return { route: 'truong-detail', schoolCode: param.toUpperCase(), focusedCampusId: campusParam };
  }
  if (base === 'nganh' && param) {
    return { route: 'nganh-detail', majorCode: param };
  }
  if (base === 'tinh-diem') {
    return { route: 'tinh-diem', calcSchoolCode: calcSchoolParam };
  }
  if (VALID_SPA_ROUTES.includes(base)) {
    return { route: base };
  }
  return { route: 'home' };
}

function buildHashUrlForRoute(
  route: ViewRoute,
  opts: { comboId: string; schoolCode: string; focusedMajor: string; focusedCampusId?: string; calcSchoolCode?: string; majorCode: string },
  explicitParam?: string
): string {
  if (route === 'to-hop-detail') {
    const c = (explicitParam || opts.comboId || 'A00').toUpperCase();
    return `#/to-hop/${encodeURIComponent(c)}`;
  }
  if (route === 'truong-detail') {
    if (explicitParam && explicitParam.includes('?')) {
      const [codePart, queryPart] = explicitParam.split('?');
      return `#/truong/${encodeURIComponent(codePart)}?${queryPart}`;
    }
    const p = explicitParam || (opts.focusedMajor ? `${opts.schoolCode}:${opts.focusedMajor}` : opts.schoolCode);
    const campusSuffix = !explicitParam && opts.focusedCampusId ? `?campus=${encodeURIComponent(opts.focusedCampusId)}` : '';
    return `#/truong/${encodeURIComponent(p)}${campusSuffix}`;
  }
  if (route === 'tinh-diem') {
    if (explicitParam && explicitParam.includes('school=')) {
      return `#/tinh-diem?${explicitParam.replace(/^\?/, '')}`;
    }
    if (explicitParam) {
      return `#/tinh-diem?school=${encodeURIComponent(explicitParam.toUpperCase())}`;
    }
    return opts.calcSchoolCode ? `#/tinh-diem?school=${encodeURIComponent(opts.calcSchoolCode)}` : '#/tinh-diem';
  }
  if (route === 'nganh-detail') {
    const m = explicitParam || opts.majorCode || '7480201';
    return `#/nganh/${encodeURIComponent(m)}`;
  }
  return `#/${route}`;
}

export const UNIROOTPlatform: React.FC<UNIROOTPlatformProps> = ({
  onOpenAIChat,
  onOpenDataModal,
  onTriggerIntro,
  onOpenTestRunner
}) => {
  const { activeSwatches, isLightSurface, accentColor } = useTheme();
  const [copiedSwatchHex, setCopiedSwatchHex] = useState<string | null>(null);
  const initialHashState = useMemo(() => parseHashRouteState(), []);

  // Navigation & Route states (initialized cleanly from URL hash)
  const [currentRoute, setCurrentRoute] = useState<ViewRoute>(initialHashState.route);
  const [selectedComboId, setSelectedComboId] = useState<string>(initialHashState.comboId || 'A00');
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string>(initialHashState.schoolCode || 'BKA');
  const [selectedMajorCode, setSelectedMajorCode] = useState<string>(initialHashState.majorCode || '7480201'); // CNTT
  const [selectedRecordId, setSelectedRecordId] = useState<string>(DEFAULT_BKA_RECORD_ID);
  const [focusedMajorSearch, setFocusedMajorSearch] = useState<string>(initialHashState.focusedMajor || '');
  const [focusedCampusId, setFocusedCampusId] = useState<string>(initialHashState.focusedCampusId || '');
  const [preselectedCalcSchoolCode, setPreselectedCalcSchoolCode] = useState<string | undefined>(initialHashState.calcSchoolCode);

  // Page Transition Shutter state
  const [isPageTransitionActive, setIsPageTransitionActive] = useState<boolean>(false);
  const [transitionTargetLabel, setTransitionTargetLabel] = useState<string>('');
  const [pendingRoute, setPendingRoute] = useState<{ route: ViewRoute; param?: string } | null>(null);
  const pendingCallbackRef = useRef<(() => void) | null>(null);

  // Blueprint features & Gmail-style left navigation shelf
  const [isGridActive, setIsGridActive] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Global search input
  const [globalSearch, setGlobalSearch] = useState<string>('');

  // Personal Comparison & Saved list (start empty unless user saved schools locally)
  const [savedSchoolCodes, setSavedSchoolCodes] = useState<string[]>([]);
  const [compareItems, setCompareItems] = useState<string[]>([]);

  // Load saved choices from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('UNIROOT_SAVED_SCHOOLS');
      if (saved) setSavedSchoolCodes(JSON.parse(saved));
    } catch {}
  }, []);

  const toggleSaveSchool = (code: string) => {
    setSavedSchoolCodes(prev => {
      const next = prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code];
      try {
        localStorage.setItem('UNIROOT_SAVED_SCHOOLS', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    const onSyncSaved = (e: Event) => {
      const detail = (e as CustomEvent<{ code?: string; mode?: 'toggle' | 'add' }>).detail;
      if (!detail?.code) return;
      setSavedSchoolCodes((prev) => {
        const next =
          detail.mode === 'add'
            ? (prev.includes(detail.code!) ? prev : [...prev, detail.code!])
            : (prev.includes(detail.code!) ? prev.filter((c) => c !== detail.code!) : [...prev, detail.code!]);
        try {
          localStorage.setItem('UNIROOT_SAVED_SCHOOLS', JSON.stringify(next));
        } catch {}
        return next;
      });
    };
    window.addEventListener('nexora_sync_saved_schools', onSyncSaved);
    return () => window.removeEventListener('nexora_sync_saved_schools', onSyncSaved);
  }, []);

  // Route labels for technical breadcrumb
  const ROUTE_LABELS: Record<ViewRoute, string> = {
    'home': 'Trang Chủ',
    'to-hop': 'Danh Mục Tổ Hợp',
    'to-hop-detail': `Chi Tiết Tổ Hợp · ${selectedComboId}`,
    'nganh': 'Khám Phá Ngành Học',
    'nganh-detail': `Chi Tiết Ngành · ${selectedMajorCode}`,
    'truong': 'Hồ Sơ Trường Đại Học',
    'truong-detail': `Hồ Sơ Trường · ${selectedSchoolCode}`,
    'tinh-diem': 'Máy Tính Điểm Xét Tuyển',
    'diem-chuan': 'Điểm Chuẩn Lịch Sử',
    'hoc-phi': 'Học Phí & Chi Phí',
    'ban-do': 'Bản Đồ Cơ Sở Đào Tạo',
    'so-sanh': 'So Sánh & Kế Hoạch',
    'nguon-du-lieu': 'Minh Bạch Nguồn Gốc',
    'lich-thi': `Lịch Thi & Hồ Sơ ${ACTIVE_SEASON_YEAR}`,
    'thi-truong': 'Thị Trường Lao Động & Phân Luồng',
    'motion-suite': 'Motion & Micro-interactions Suite'
  };

  // Sync browser Back / Forward & direct hash edits
  useEffect(() => {
    const applyHashFromUrl = () => {
      const parsed = parseHashRouteState();
      setCurrentRoute(parsed.route);
      if (parsed.comboId) setSelectedComboId(parsed.comboId);
      if (parsed.schoolCode) setSelectedSchoolCode(parsed.schoolCode);
      if (parsed.focusedMajor !== undefined) setFocusedMajorSearch(parsed.focusedMajor || '');
      setFocusedCampusId(parsed.focusedCampusId || '');
      if (parsed.route === 'tinh-diem') {
        setPreselectedCalcSchoolCode(parsed.calcSchoolCode);
      } else {
        setPreselectedCalcSchoolCode(undefined);
      }
      if (parsed.majorCode) setSelectedMajorCode(parsed.majorCode);
    };
    window.addEventListener('hashchange', applyHashFromUrl);
    window.addEventListener('popstate', applyHashFromUrl);
    return () => {
      window.removeEventListener('hashchange', applyHashFromUrl);
      window.removeEventListener('popstate', applyHashFromUrl);
    };
  }, []);

  // Compute exact transition shutter label from target (route, param) instead of stale state
  const getRouteTransitionLabel = (route: ViewRoute, param?: string): string => {
    if (route === 'to-hop-detail') return `Chi Tiết Tổ Hợp · ${(param || selectedComboId).toUpperCase()}`;
    if (route === 'truong-detail') {
      const rawBase = param ? param.split('?')[0] : selectedSchoolCode;
      const code = rawBase.split(':')[0].toUpperCase();
      return `Hồ Sơ Trường · ${code}`;
    }
    if (route === 'nganh-detail') return `Chi Tiết Ngành · ${param || selectedMajorCode}`;
    return ROUTE_LABELS[route] || route.toUpperCase();
  };

  const applyRouteState = (route: ViewRoute, param?: string) => {
    let nextSchoolCode = selectedSchoolCode;
    let nextFocusedMajor = focusedMajorSearch;
    let nextCampusId = focusedCampusId;
    let nextCalcSchoolCode: string | undefined = undefined;

    if (route === 'to-hop-detail' && param) {
      setSelectedComboId(param.toUpperCase());
    } else if (route === 'truong-detail' && param) {
      const [rawTarget, rawQuery] = param.split('?');
      const qp = new URLSearchParams(rawQuery || '');
      nextCampusId = qp.get('campus') || '';
      setFocusedCampusId(nextCampusId);
      if (rawTarget.includes(':')) {
        const [code, ...majorParts] = rawTarget.split(':');
        nextSchoolCode = code.toUpperCase();
        nextFocusedMajor = majorParts.join(':');
        setSelectedSchoolCode(nextSchoolCode);
        setFocusedMajorSearch(nextFocusedMajor);
      } else {
        nextSchoolCode = rawTarget.toUpperCase();
        nextFocusedMajor = '';
        setSelectedSchoolCode(nextSchoolCode);
        setFocusedMajorSearch('');
      }
    } else if (route === 'tinh-diem') {
      if (param && param.includes('school=')) {
        const qp = new URLSearchParams(param.replace(/^\?/, ''));
        nextCalcSchoolCode = qp.get('school')?.toUpperCase() || undefined;
      } else if (param) {
        nextCalcSchoolCode = param.toUpperCase().trim();
      }
      setPreselectedCalcSchoolCode(nextCalcSchoolCode);
    } else if (route === 'nganh-detail' && param) {
      setSelectedMajorCode(param);
    }
    if (route !== 'tinh-diem') {
      setPreselectedCalcSchoolCode(undefined);
    }
    setCurrentRoute(route);
    if (typeof window !== 'undefined') {
      const nextHash = buildHashUrlForRoute(
        route,
        {
          comboId: selectedComboId,
          schoolCode: nextSchoolCode,
          focusedMajor: nextFocusedMajor,
          focusedCampusId: nextCampusId,
          calcSchoolCode: nextCalcSchoolCode,
          majorCode: selectedMajorCode
        },
        param
      );
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Navigate with Monogram Shutter wipe (instant fallback when reduced-motion or rapid consecutive clicks)
  const navigateTo = (route: ViewRoute, param?: string) => {
    if (route === currentRoute && !param) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || isPageTransitionActive) {
      pendingCallbackRef.current = null;
      setPendingRoute(null);
      setIsPageTransitionActive(false);
      applyRouteState(route, param);
      return;
    }
    pendingCallbackRef.current = null;
    setPendingRoute({ route, param });
    setTransitionTargetLabel(getRouteTransitionLabel(route, param));
    setIsPageTransitionActive(true);
  };

  const handleTransitionMidpoint = () => {
    if (pendingCallbackRef.current) {
      const cb = pendingCallbackRef.current;
      pendingCallbackRef.current = null;
      setPendingRoute(null);
      cb();
      return;
    }
    if (!pendingRoute) return;
    const { route, param } = pendingRoute;
    setPendingRoute(null);
    applyRouteState(route, param);
  };

  const handleTransitionComplete = () => {
    setIsPageTransitionActive(false);
    setPendingRoute(null);
    pendingCallbackRef.current = null;
  };

  useEffect(() => {
    const handleShutterBack = (e: Event) => {
      const detail = (e as CustomEvent<{ label?: string; action?: () => void }>).detail;
      if (!detail?.action) return;
      const reducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion || isPageTransitionActive) {
        detail.action();
        return;
      }
      pendingCallbackRef.current = detail.action;
      setPendingRoute(null);
      setTransitionTargetLabel(detail.label || 'Quay lại');
      setIsPageTransitionActive(true);
    };
    window.addEventListener('nexora_shutter_back', handleShutterBack);
    return () => window.removeEventListener('nexora_shutter_back', handleShutterBack);
  }, [isPageTransitionActive]);

  // Listen to visual novel guide choice events:
  // When user selects "Có" (already has a direction), navigate to "to-hop" (Tra Cứu Tổ Hợp)
  useEffect(() => {
    const handleGuideChoice = (e: Event) => {
      const customEvent = e as CustomEvent<{ action: 'test' | 'explore' }>;
      if (customEvent.detail?.action === 'explore') {
        navigateTo('to-hop');
      } else if (customEvent.detail?.action === 'test') {
        navigateTo('home');
      }
    };
    window.addEventListener('nexora_guide_select', handleGuideChoice);
    return () => window.removeEventListener('nexora_guide_select', handleGuideChoice);
  }, []);


  // All active universities
  const allInstitutions = AUDITED_INSTITUTIONS_300;
  const allScoringRecords = AUDITED_MAJOR_METHOD_SCORING_DB;

  // Compute live verified metrics directly from databases
  const verifiedStats = useMemo(() => {
    const totalSchools = allInstitutions.length; // 300
    const totalRecords = allScoringRecords.length; // 2158
    const totalFormulas = AUDITED_FORMULAS_LIBRARY.length; // 22/36
    const totalSources = AUDITED_SOURCE_REGISTRY.length; // 28
    const activeSchools = allInstitutions.filter(s => s.institution_status === 'ACTIVE_INDEPENDENT').length;
    return { totalSchools, totalRecords, totalFormulas, totalSources, activeSchools };
  }, [allInstitutions, allScoringRecords]);

  // Handle keyboard shortcut for grid (⌥G)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.code === 'KeyG') || ((e.metaKey || e.ctrlKey) && e.code === 'KeyG')) {
        e.preventDefault();
        setIsGridActive(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const GMAIL_SIDEBAR_SHELVES: Array<{
    id: ViewRoute;
    num: string;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', num: '01', label: 'Cố Vấn & Tuyển Sinh', Icon: Compass },
    { id: 'to-hop', num: '02', label: 'Tra Cứu Tổ Hợp', Icon: Layers },
    { id: 'truong', num: '03', label: 'Tra Cứu 300 Trường', Icon: Building2 },
    { id: 'lich-thi', num: '04', label: 'Lịch Thi & Hồ Sơ', Icon: Calendar },
    { id: 'thi-truong', num: '05', label: 'Lao Động & Phân Luồng', Icon: TrendingUp }
  ];

  return (
    <div className="min-h-[100dvh] bg-transparent text-[#EAEAE3] flex flex-col relative font-sans selection:bg-[#3B82F6] selection:text-white">
      {/* 1. Technical Blueprint Coordinate Cursor (Handled by ContourTerrainCanvas) */}
      <BlueprintCursor />

      {/* Pier Gorelli View Transition Shutter */}
      <PageTransitionShutter
        isActive={isPageTransitionActive}
        targetLabel={transitionTargetLabel}
        onAnimationMidpoint={handleTransitionMidpoint}
        onAnimationComplete={handleTransitionComplete}
      />

      {/* 2. 12-Column Blueprint Grid Overlay */}
      <BlueprintGridOverlay 
        isVisible={isGridActive} 
        onClose={() => setIsGridActive(false)} 
      />

      {/* 4. Consolidated Clean Header */}
      <BlueprintHeaderRuler
        currentTab={currentRoute}
        isGridActive={isGridActive}
        onToggleGrid={() => setIsGridActive(prev => !prev)}
        onOpenAIChat={() => onOpenAIChat()}
        onTriggerIntro={onTriggerIntro}
        onNavigate={(tab) => navigateTo(tab as ViewRoute)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        savedCount={savedSchoolCodes.length}
        onOpenTestRunner={onOpenTestRunner}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
      />

      {/* 5 & 6. Gmail-Style Shell: Left Horizontal-Shelf Sidebar + Main Dynamic View Container */}
      <div className="flex flex-1 min-h-0 relative z-10">
        {/* Mobile Backdrop for Drawer */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              key="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden fixed inset-0 top-[70px] bg-black/55 z-30"
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        <motion.aside
          layout={false}
          initial={false}
          animate={{ x: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          aria-label="Danh mục chức năng chính"
          data-lenis-prevent="true"
          className={`nexora-gmail-sidebar shrink-0 bg-[#0A0D14] border-r border-[#1E2536] transition-[width] duration-200 flex flex-col py-4 select-none overflow-y-auto overscroll-contain ${
            isSidebarOpen
              ? 'fixed lg:sticky lg:self-start top-[88px] sm:top-[96px] left-0 z-40 h-[calc(100dvh-88px)] sm:h-[calc(100dvh-96px)] w-[272px] pr-3 shadow-2xl lg:shadow-none'
              : 'hidden lg:flex lg:sticky lg:self-start lg:top-[96px] h-[calc(100dvh-96px)] w-[68px] pr-2'
          }`}
        >
          {/* Compose-style Primary CTA */}
          <div className={`${isSidebarOpen ? 'pl-3 mb-4' : 'pl-2.5 mb-4 flex justify-center'}`}>
            <button
              type="button"
              onClick={() => {
                onOpenAIChat();
                if (typeof window !== 'undefined' && window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
              title="Mở Trợ lý AI Hướng nghiệp"
              className={`h-11 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-sm flex items-center gap-3 shadow-sm transition-colors cursor-pointer ${
                isSidebarOpen ? 'px-4 w-full justify-start' : 'w-11 justify-center'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              {isSidebarOpen && <span className="truncate">Tham vấn AI</span>}
            </button>
          </div>

          {/* Gmail-style Horizontal Shelves (flush-left rounded-r-full pills) */}
          <nav data-lenis-prevent="true" className="flex-1 overflow-y-auto space-y-1">
            {GMAIL_SIDEBAR_SHELVES.map(({ id, num, label, Icon }) => {
              const isActive =
                currentRoute === id ||
                (id === 'to-hop' && currentRoute === 'to-hop-detail') ||
                (id === 'truong' && currentRoute === 'truong-detail');
              return (
                <button
                  key={`gmail-shelf-${id}`}
                  type="button"
                  onClick={() => {
                    sfx.playUiSelect();
                    navigateTo(id);
                    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  title={!isSidebarOpen ? `${num} ${label}` : undefined}
                  className={`relative w-full min-h-[42px] rounded-r-full flex items-center transition-colors cursor-pointer ${
                    isSidebarOpen ? 'pl-5 pr-4 justify-between gap-3' : 'justify-center px-2'
                  } ${
                    isActive
                      ? 'bg-[#2563EB]/25 text-[#93C5FD] font-bold'
                      : 'text-slate-300 hover:bg-[#141A28] hover:text-white font-medium'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-rail"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#60A5FA]"
                    />
                  )}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#60A5FA]' : 'text-slate-400'}`} />
                    {isSidebarOpen && <span className="text-[13px] truncate">{label}</span>}
                  </div>
                  {isSidebarOpen && (
                    <span className={`text-[11px] font-mono shrink-0 ${isActive ? 'text-[#60A5FA] font-bold' : 'text-slate-400'}`}>
                      {num}
                    </span>
                  )}
                </button>
              );
            })}

            <div className={`pt-4 mt-3 border-t border-[#1E2536] space-y-1 ${isSidebarOpen ? 'px-4' : 'px-2 flex flex-col items-center'}`}>
              {isSidebarOpen && (
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 px-1 pb-1">
                  Công cụ &amp; Tra cứu
                </div>
              )}
              {[
                { id: 'tinh-diem' as ViewRoute, label: 'Máy Tính Điểm', Icon: Calculator },
                { id: 'so-sanh' as ViewRoute, label: 'So Sánh Trường', Icon: Scale },
                { id: 'ban-do' as ViewRoute, label: 'Bản Đồ Cơ Sở', Icon: MapPin },
                { id: 'nganh' as ViewRoute, label: 'Danh Mục Ngành', Icon: Layers },
                { id: 'diem-chuan' as ViewRoute, label: 'Điểm Chuẩn Lịch Sử', Icon: TrendingUp },
                { id: 'hoc-phi' as ViewRoute, label: 'Học Phí & Hỗ Trợ', Icon: DollarSign },
                { id: 'nguon-du-lieu' as ViewRoute, label: 'Nguồn Pháp Lý', Icon: ShieldCheck }
              ].map((tool) => {
                const ToolIcon = tool.Icon;
                const active = currentRoute === tool.id || (tool.id === 'nganh' && currentRoute === 'nganh-detail');
                return (
                  <button
                    key={`tool-${tool.id}`}
                    type="button"
                    title={!isSidebarOpen ? tool.label : undefined}
                    aria-label={tool.label}
                    onClick={() => {
                      sfx.playUiSelect();
                      navigateTo(tool.id);
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setIsSidebarOpen(false);
                      }
                    }}
                    className={`rounded-lg flex items-center transition-colors cursor-pointer ${
                      isSidebarOpen
                        ? 'w-full py-1.5 px-2.5 gap-2.5 text-xs justify-start'
                        : 'w-11 h-10 justify-center'
                    } ${
                      active ? 'bg-[#2563EB]/20 text-[#93C5FD] font-bold' : 'text-slate-400 hover:bg-[#141A28] hover:text-white'
                    }`}
                  >
                    <ToolIcon className={isSidebarOpen ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
                    {isSidebarOpen && <span className="truncate">{tool.label}</span>}
                  </button>
                );
              })}
            </div>
          </nav>
        </motion.aside>

        <main className="flex-1 min-w-0 relative z-10">
        <AnimatePresence mode="popLayout" initial={false}>
          {currentRoute === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <HomeView 
                stats={verifiedStats}
                onNavigate={navigateTo}
                onOpenAIChat={onOpenAIChat}
                onTriggerIntro={onTriggerIntro}
              />
            </motion.div>
          )}

          {currentRoute === 'to-hop' && (
            <motion.div
              key="to-hop"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <CombinationsCatalogView 
                onSelectCombo={(code) => navigateTo('to-hop-detail', code)}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
                onSelectMajor={(majorCode) => navigateTo('nganh-detail', majorCode)}
              />
            </motion.div>
          )}

          {currentRoute === 'to-hop-detail' && (
            <motion.div
              key="to-hop-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <CombinationDetailView 
                comboCode={selectedComboId}
                onBack={() => navigateTo('to-hop')}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
                onSelectMajor={(majorCode) => navigateTo('nganh-detail', majorCode)}
                onOpenAIChat={onOpenAIChat}
              />
            </motion.div>
          )}

          {currentRoute === 'nganh' && (
            <motion.div
              key="nganh"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <MajorsExplorerView 
                onSelectMajor={(code) => navigateTo('nganh-detail', code)}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
              />
            </motion.div>
          )}

          {currentRoute === 'nganh-detail' && (
            <motion.div
              key="nganh-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <MajorDetailView 
                majorCode={selectedMajorCode}
                onBack={() => navigateTo('nganh')}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
                onSelectCombo={(code) => navigateTo('to-hop-detail', code)}
                onOpenAIChat={onOpenAIChat}
              />
            </motion.div>
          )}

          {currentRoute === 'truong' && (
            <motion.div
              key="truong"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <UniversitiesListView 
                savedCodes={savedSchoolCodes}
                onToggleSave={toggleSaveSchool}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
              />
            </motion.div>
          )}

          {currentRoute === 'truong-detail' && (() => {
            const canonicalCode = getAuditedInstitution(selectedSchoolCode)?.code || selectedSchoolCode;
            return (
              <motion.div
                key="truong-detail"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <UniversityProfileView
                  schoolCode={selectedSchoolCode}
                  isSaved={savedSchoolCodes.includes(canonicalCode)}
                  onToggleSave={() => toggleSaveSchool(canonicalCode)}
                  onBack={() => navigateTo('truong')}
                  onSelectCombo={(code) => navigateTo('to-hop-detail', code)}
                  onCalculateScore={(recId) => {
                    setSelectedRecordId(recId);
                    navigateTo('tinh-diem', canonicalCode);
                  }}
                  onCompareSchool={() => {
                    if (!savedSchoolCodes.includes(canonicalCode)) {
                      toggleSaveSchool(canonicalCode);
                    }
                    navigateTo('so-sanh');
                  }}
                  initialMajorSearch={focusedMajorSearch}
                  focusedCampusId={focusedCampusId}
                  initialTab={focusedMajorSearch ? 'majors' : 'overview'}
                />
              </motion.div>
            );
          })()}

          {currentRoute === 'tinh-diem' && (
            <motion.div
              key="tinh-diem"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <AdmissionCalculatorView 
                initialRecordId={selectedRecordId}
                initialSchoolCode={preselectedCalcSchoolCode}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
              />
            </motion.div>
          )}

          {currentRoute === 'diem-chuan' && (
            <motion.div
              key="diem-chuan"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <HistoricalCutoffsView 
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
              />
            </motion.div>
          )}

          {currentRoute === 'hoc-phi' && (
            <motion.div
              key="hoc-phi"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <TuitionExplorerView 
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
              />
            </motion.div>
          )}

          {currentRoute === 'ban-do' && (
            <motion.div
              key="ban-do"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <CampusMapWorkspace 
                onSelectSchool={(code, campusId) =>
                  navigateTo('truong-detail', campusId ? `${code}?campus=${encodeURIComponent(campusId)}` : code)
                }
              />
            </motion.div>
          )}

          {currentRoute === 'so-sanh' && (
            <motion.div
              key="so-sanh"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ComparisonAndPlanningView 
                savedSchoolCodes={savedSchoolCodes}
                onRemoveSavedSchool={toggleSaveSchool}
                onAddSavedSchool={(code) => {
                  if (!savedSchoolCodes.includes(code)) toggleSaveSchool(code);
                }}
                onSelectSchool={(code) => navigateTo('truong-detail', code)}
                onOpenCalculator={() => navigateTo('tinh-diem')}
              />
            </motion.div>
          )}

          {currentRoute === 'nguon-du-lieu' && (
            <motion.div
              key="nguon-du-lieu"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <DataProvenanceView onOpenModal={onOpenDataModal} />
            </motion.div>
          )}

          {currentRoute === 'lich-thi' && (
            <motion.div
              key="lich-thi"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <AdmissionsScheduleAndDossierView />
            </motion.div>
          )}

          {currentRoute === 'thi-truong' && (
            <motion.div
              key="thi-truong"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <LaborAndPathwaysHubView
                onSelectMajor={(q) => navigateTo('nganh-detail', q)}
                onSelectCombo={(code) => navigateTo('to-hop-detail', code)}
                onOpenAIChat={(query) => onOpenAIChat(query)}
              />
            </motion.div>
          )}

          {currentRoute === 'motion-suite' && (
            <motion.div
              key="motion-suite"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <PierGorelliMotionSuite 
                onNavigate={navigateTo} 
                onTriggerIntro={onTriggerIntro} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      </div>

      {/* 7. Technical Blueprint Footer */}
      <footer className="mt-20 border-t border-[#262630] bg-[#0A0B0D] pt-10 pb-20 sm:pb-14 px-4 sm:px-6 text-xs font-mono text-[#888888] relative z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-white font-sans font-bold text-sm">
              <span>NEXORA</span>
              <span className="text-[11px] font-bold text-[#0C0D0E] bg-[#C6F135] px-2 py-0.5 rounded font-mono">
                VIỆT NAM {ACTIVE_SEASON_YEAR}
              </span>
            </div>
            <p className="text-[11px] text-[#777777] max-w-xl">
              Nền tảng tra cứu tuyển sinh đại học theo mô hình Root-to-Leaf. Kiểm toán độc lập theo Thông tư 06/2026/TT-BGDĐT và đề án tuyển sinh 300 trường đại học.
            </p>
          </div>

          <div className="flex items-center gap-6 text-[11px] relative z-30">
            <button type="button" onClick={() => navigateTo('nguon-du-lieu')} className="hover:text-[#C6F135] transition-colors cursor-pointer">
              {AUDITED_SOURCE_REGISTRY.length} Nguồn Pháp Lý
            </button>
            <button type="button" onClick={() => navigateTo('tinh-diem')} className="hover:text-[#C6F135] transition-colors cursor-pointer font-semibold">
              Máy Tính Điểm
            </button>
            <button type="button" onClick={() => navigateTo('so-sanh')} className="hover:text-[#C6F135] transition-colors cursor-pointer">
              So Sánh Trường
            </button>
          </div>
        </div>

        {/* Item 3: Dynamic Color Palette Swatch Bar right below NEXORA VIỆT NAM */}
        <div
          className={`max-w-7xl mx-auto mt-5 pt-4 border-t flex flex-wrap items-center gap-2 sm:gap-2.5 ${
            isLightSurface ? 'border-slate-200' : 'border-[#262630]'
          }`}
          aria-label="Bảng màu đang sử dụng"
        >
          <span
            className={`text-[11px] font-sans font-semibold mr-1 ${
              isLightSurface ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            Bảng màu đang sử dụng:
          </span>
          {activeSwatches.map((swatch) => {
            const isCopied = copiedSwatchHex === swatch.hex;
            return (
              <button
                key={`${swatch.role}-${swatch.hex}`}
                type="button"
                onClick={() => {
                  try {
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      void navigator.clipboard.writeText(swatch.hex);
                    }
                  } catch {
                    // ignore clipboard restrictions
                  }
                  setCopiedSwatchHex(swatch.hex);
                  setTimeout(() => {
                    setCopiedSwatchHex((prev) => (prev === swatch.hex ? null : prev));
                  }, 1400);
                }}
                title={`Bấm để sao chép ${swatch.hex}`}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-sans transition-colors cursor-pointer ${
                  isLightSurface
                    ? 'bg-white border-slate-200 hover:border-[#0B66B2] text-slate-800'
                    : 'bg-[#141821] border-[#2A303E] hover:border-blue-400 text-slate-200'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                />
                <span className="font-medium">{swatch.name}</span>
                <span
                  className="font-mono text-[11px] tabular-nums"
                  style={{ color: isLightSurface ? accentColor : '#93C5FD' }}
                >
                  {swatch.hex}
                </span>
                {isCopied && (
                  <span className="ml-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">
                    Đã chép
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </footer>

      <BlueprintCommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(tab, param) => navigateTo(tab as ViewRoute, param)}
        onOpenAIChat={(query) => onOpenAIChat(query)}
        onToggleGrid={() => setIsGridActive((prev) => !prev)}
        onTriggerIntro={onTriggerIntro}
      />
    </div>
  );
};

// =============================================================================
// SUB-VIEWS FOR EACH OF THE 10 ROUTES
// =============================================================================

/**
 * 1. HOME VIEW (Trang Chủ)
 * With Contour Terrain Canvas, 4 Primary Gateways, Popular Combos, Sectors & Explanations.
 */
const HomeView: React.FC<{
  stats: { totalSchools: number; totalRecords: number; totalFormulas: number; totalSources: number; activeSchools: number };
  onNavigate: (route: ViewRoute, param?: string) => void;
  onOpenAIChat: (query?: string) => void;
  onTriggerIntro?: () => void;
}> = ({ stats, onNavigate, onOpenAIChat }) => {
  return (
    <div className="space-y-5 pb-16">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5 space-y-3">
        <HeroUniversityBanner />
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#60A5FA]">
            <span>NEXORA {ACTIVE_SEASON_YEAR}</span>
            <span>·</span>
            <span>{stats.totalSchools} TRƯỜNG ĐẠI HỌC</span>
            <span>·</span>
            <span>{stats.totalRecords.toLocaleString('vi-VN')} BẢN GHI NGÀNH XÉT TUYỂN</span>
          </div>
          <span className="text-[11px] font-sans text-slate-400">
            Đối chiếu Thông tư 06/2026/TT-BGDĐT · RIASEC &amp; 34 tỉnh/thành
          </span>
        </div>
      </header>

      <div id="nexora-step1-workspace">
        <Scientific4TabPortal
          onSelectSchool={(schoolCode) => {
            onNavigate('truong-detail', schoolCode);
          }}
          onOpenAIChat={(query) => {
            onOpenAIChat(query);
          }}
          onNavigateToCombos={() => {
            onNavigate('to-hop');
          }}
          onNavigateToPathways={() => {
            onNavigate('thi-truong');
          }}
        />
      </div>
    </div>
  );
};

/**
 * 2. COMBINATIONS & ADMISSION DISCOVERY VIEW (Tra Cứu Tuyển Sinh Đa Chiều)
 * Tối ưu hóa toàn diện: Lọc theo Môn × Lọc theo Tên × Lọc theo Địa điểm
 */
const CombinationsCatalogView: React.FC<{
  onSelectCombo: (code: string) => void;
  onSelectSchool?: (code: string) => void;
  onSelectMajor?: (code: string) => void;
}> = ({ onSelectCombo, onSelectSchool, onSelectMajor }) => {
  // Search state
  const [searchWord, setSearchWord] = useState('');
  const debouncedSearchWord = useDebouncedValue(searchWord, 150);
  const [selectedLocation, setSelectedLocation] = useState<string>('Tất cả');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [subjectMatchMode, setSubjectMatchMode] = useState<'AND' | 'OR'>('AND');
  const [selectedCategory, setSelectedCategory] = useState<ComboCategoryFilter>('ALL');
  const [comboSortBy, setComboSortBy] = useState<ComboSortOption>('popular');
  const [activeTab, setActiveTab] = useState<'combos' | 'schools' | 'majors'>('combos');
  const [visibleCount, setVisibleCount] = useState<number>(36);
  const [activeFilterDrawer, setActiveFilterDrawer] = useState<'location' | 'subject' | null>(null);

  const scrollRow = (id: string, direction: 'left' | 'right') => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollBy({ left: direction === 'left' ? -280 : 280, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setVisibleCount(36);
  }, [debouncedSearchWord, selectedLocation, selectedSubjects, subjectMatchMode, selectedCategory, comboSortBy, activeTab]);

  // Execute unified searches
  const comboResults = useMemo(() => {
    return searchCombinations({
      searchQuery: debouncedSearchWord,
      selectedSubjects,
      subjectMatchMode,
      location: selectedLocation,
      category: selectedCategory,
      sortBy: comboSortBy,
    });
  }, [debouncedSearchWord, selectedSubjects, subjectMatchMode, selectedLocation, selectedCategory, comboSortBy]);

  const schoolResults = useMemo(() => {
    return searchInstitutions({
      searchQuery: debouncedSearchWord,
      selectedSubjects,
      location: selectedLocation,
    });
  }, [debouncedSearchWord, selectedSubjects, selectedLocation]);

  const majorResults = useMemo(() => {
    return searchMajors({
      searchQuery: debouncedSearchWord,
      selectedSubjects,
      location: selectedLocation,
    });
  }, [debouncedSearchWord, selectedSubjects, selectedLocation]);

  const toggleSubject = (sub: string) => {
    setSelectedSubjects(prev => 
      prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]
    );
  };

  const clearAllFilters = () => {
    setSearchWord('');
    setSelectedLocation('Tất cả');
    setSelectedSubjects([]);
    setSelectedCategory('ALL');
    setComboSortBy('popular');
  };

  const hasActiveFilters = 
    searchWord.trim() !== '' || 
    selectedLocation !== 'Tất cả' || 
    selectedSubjects.length > 0 || 
    selectedCategory !== 'ALL' || 
    comboSortBy !== 'popular';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header: Simple Clean Title with Small Subheading Badge */}
      <div className="border-b border-[#262630] pb-4">
        <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono text-[#888888] mb-1.5 tracking-wider">
          <span className="text-[#3B82F6] font-bold">HỆ THỐNG TRA CỨU TUYỂN SINH {ACTIVE_SEASON_YEAR}</span>
          <span className="text-[#444450]">·</span>
          <span>300 ĐẠI HỌC</span>
          <span className="text-[#444450]">·</span>
          <span>{VERIFIED_COMBINATIONS_219.length} TỔ HỢP</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white tracking-tight">
          Tìm kiếm theo Môn, Tên trường &amp; Địa điểm
        </h1>
      </div>

      {/* Large Horizontal Tab Bar: Tổ hợp môn - Trường Đại học - Ngành đào tạo (Lucide icons + explicit unit labels) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 bg-[#121316] border border-[#262630] rounded-2xl shadow-xl">
        <button
          onClick={() => setActiveTab('combos')}
          className={`relative w-full min-h-[48px] py-3 sm:py-3.5 px-4 text-sm sm:text-base font-sans font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === 'combos'
              ? 'bg-[#2563EB] text-white font-bold shadow-lg shadow-blue-600/30 border border-blue-400/40'
              : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>Tổ hợp môn</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold whitespace-nowrap ${
            activeTab === 'combos' ? 'bg-black/30 text-white' : 'bg-white/10 text-slate-400'
          }`}>
            {comboResults.length} tổ hợp
          </span>
        </button>

        <button
          onClick={() => setActiveTab('schools')}
          className={`relative w-full min-h-[48px] py-3 sm:py-3.5 px-4 text-sm sm:text-base font-sans font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === 'schools'
              ? 'bg-[#2563EB] text-white font-bold shadow-lg shadow-blue-600/30 border border-blue-400/40'
              : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
          }`}
        >
          <Building2 className="w-4 h-4 shrink-0" />
          <span>Trường Đại học</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold whitespace-nowrap ${
            activeTab === 'schools' ? 'bg-black/30 text-white' : 'bg-white/10 text-slate-400'
          }`}>
            {schoolResults.length} trường
          </span>
        </button>

        <button
          onClick={() => setActiveTab('majors')}
          className={`relative w-full min-h-[48px] py-3 sm:py-3.5 px-4 text-sm sm:text-base font-sans font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeTab === 'majors'
              ? 'bg-[#2563EB] text-white font-bold shadow-lg shadow-blue-600/30 border border-blue-400/40'
              : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
          }`}
        >
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>Ngành đào tạo</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold whitespace-nowrap ${
            activeTab === 'majors' ? 'bg-black/30 text-white' : 'bg-white/10 text-slate-400'
          }`}>
            {majorResults.length} bản ghi
          </span>
        </button>
      </div>

      {/* Unified Multi-Criteria Filter Console */}
      <div className="p-4 sm:p-5 bg-[#121316] border border-[#262630] rounded-2xl space-y-4 shadow-xl">
        {/* Row 1: Search by Name / Keyword / Combo Code */}
        <div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3B82F6]" />
              <input
                type="text"
                value={searchWord}
                onChange={(e) => setSearchWord(e.target.value)}
                placeholder="Nhập mã tổ hợp (A00, D01, X06...), cụm môn (toán lý hóa, văn sử địa...), hoặc tên trường/ngành..."
                className="w-full bg-[#181922] text-white pl-10 pr-9 py-2.5 rounded-xl border border-[#2E313D] focus:border-[#3B82F6] text-xs font-mono focus:outline-none transition-colors"
              />
              {searchWord && (
                <button
                  onClick={() => setSearchWord('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="px-3.5 py-2.5 rounded-xl border border-rose-500/30 hover:border-rose-500 bg-rose-500/10 text-rose-400 hover:text-rose-300 text-xs font-mono transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2 text-[11px]">
            <span className="font-mono text-slate-400 shrink-0">
              Khớp: <strong className="text-white">{comboResults.length}</strong> tổ hợp · <strong className="text-cyan-300">{schoolResults.length}</strong> trường · <strong className="text-[#C6F135]">{majorResults.length}</strong> ngành
            </span>
          </div>
        </div>

        {/* Row 2: Filter Tabs & Active Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1F202A]">
          {/* Tab toggle buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Location Tab Toggle */}
            <button
              type="button"
              onClick={() => setActiveFilterDrawer(prev => prev === 'location' ? null : 'location')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilterDrawer === 'location'
                  ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold shadow-md'
                  : selectedLocation !== 'Tất cả'
                  ? 'bg-[#1E293B] text-[#93C5FD] border-[#3B82F6]/50 font-medium'
                  : 'bg-[#181922] text-slate-200 hover:text-white border-[#2A2B36] font-medium'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Địa điểm: {selectedLocation === 'Tất cả' ? 'Toàn quốc' : selectedLocation}</span>
              {activeFilterDrawer === 'location' ? (
                <ChevronUp className="w-3 h-3 text-white/80" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>

            {/* Subject Tab Toggle */}
            <button
              type="button"
              onClick={() => setActiveFilterDrawer(prev => prev === 'subject' ? null : 'subject')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${
                activeFilterDrawer === 'subject'
                  ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold shadow-md'
                  : selectedSubjects.length > 0
                  ? 'bg-[#1E293B] text-[#93C5FD] border-[#3B82F6]/50 font-medium'
                  : 'bg-[#181922] text-slate-200 hover:text-white border-[#2A2B36] font-medium'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>
                Môn học: {selectedSubjects.length > 0 ? `${selectedSubjects.length} môn (${subjectMatchMode})` : 'Tất cả môn'}
              </span>
              {activeFilterDrawer === 'subject' ? (
                <ChevronUp className="w-3 h-3 text-white/80" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-400" />
              )}
            </button>
          </div>

          {/* Quick Active Indicators & Clear */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono ml-auto">
              <span className="text-xs text-slate-300 font-semibold">Đang chọn:</span>
              {selectedLocation !== 'Tất cả' && (
                <span className="inline-flex items-center gap-1 text-[11px] bg-[#1E293B] text-[#93C5FD] px-2 py-0.5 rounded border border-[#3B82F6]/40">
                  📍 {selectedLocation}
                  <button onClick={() => setSelectedLocation('Tất cả')} className="hover:text-white ml-0.5 cursor-pointer">×</button>
                </span>
              )}
              {selectedSubjects.map(sub => (
                <span key={sub} className="inline-flex items-center gap-1 text-[11px] bg-[#1E293B] text-[#93C5FD] px-2 py-0.5 rounded border border-[#3B82F6]/40">
                  {sub}
                  <button onClick={() => toggleSubject(sub)} className="hover:text-white ml-0.5 cursor-pointer">×</button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] text-rose-400 hover:text-rose-300 hover:underline cursor-pointer ml-1"
              >
                Xóa tất cả
              </button>
            </div>
          )}
        </div>

        {/* Expandable Location Filter Drawer (Horizontal Scroll) */}
        <AnimatePresence>
          {activeFilterDrawer === 'location' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-2 border-t border-[#1F202A]"
            >
              <div className="p-3 bg-[#0D0E12] rounded-xl border border-[#22242E] space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#8E929F]">
                  <span className="flex items-center gap-1.5 text-white font-medium">
                    <MapPin className="w-3.5 h-3.5 text-[#3B82F6]" />
                    Chọn tỉnh thành hoặc vùng miền (cuộn ngang để xem thêm):
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => scrollRow('location-scroll-row', 'left')}
                      className="p-1.5 rounded-lg bg-[#181922] hover:bg-[#2563EB] text-slate-200 hover:text-white border border-[#2A2B36] transition-colors cursor-pointer"
                      title="Cuộn sang trái"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollRow('location-scroll-row', 'right')}
                      className="p-1.5 rounded-lg bg-[#181922] hover:bg-[#2563EB] text-slate-200 hover:text-white border border-[#2A2B36] transition-colors cursor-pointer"
                      title="Cuộn sang phải"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Horizontal Scrollable Row for Locations */}
                <div
                  id="location-scroll-row"
                  className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 no-scrollbar scroll-smooth"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {POPULAR_LOCATIONS.map(loc => {
                    const isSelected = selectedLocation === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setSelectedLocation(loc)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold shadow-md'
                            : 'bg-[#181922] text-slate-200 hover:text-white border-[#2A2B36] hover:border-[#3B82F6]/50 font-medium'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}

                  <div className="h-5 w-px bg-[#262630] mx-1 shrink-0" />

                  {VIETNAM_REGIONS.filter(r => r.id !== 'ALL').map(reg => {
                    const isSelected = selectedLocation === reg.id;
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => setSelectedLocation(reg.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold shadow-md'
                            : 'bg-[#181922] text-[#8E929F] hover:text-white border-[#2A2B36]'
                        }`}
                      >
                        {reg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expandable Subject Filter Drawer (Horizontal Scroll) */}
        <AnimatePresence>
          {activeFilterDrawer === 'subject' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-2 border-t border-[#1F202A]"
            >
              <div className="p-3 bg-[#0D0E12] rounded-xl border border-[#22242E] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#8E929F]">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1.5 text-white font-medium">
                      <BookOpen className="w-3.5 h-3.5 text-[#3B82F6]" />
                      Chọn môn thi (cuộn ngang để chọn):
                    </span>
                    {selectedSubjects.length > 0 && (
                      <span className="text-[10px] text-[#60A5FA] font-bold px-1.5 py-0.2 rounded bg-[#2563EB]/20 border border-[#3B82F6]/40">
                        {selectedSubjects.length} môn
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Mode Toggle AND / OR */}
                    <div className="flex items-center gap-1 bg-[#181922] p-0.5 rounded-lg border border-[#2A2B36] text-[10px]">
                      <button
                        type="button"
                        onClick={() => setSubjectMatchMode('AND')}
                        className={`px-2 py-0.5 rounded transition-colors cursor-pointer font-medium ${
                          subjectMatchMode === 'AND'
                            ? 'bg-[#3B82F6] text-white font-bold'
                            : 'text-slate-200 hover:text-white'
                        }`}
                        title="Tổ hợp phải chứa ĐỦ TẤT CẢ các môn đã chọn"
                      >
                        Chứa đủ môn (AND)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubjectMatchMode('OR')}
                        className={`px-2 py-0.5 rounded transition-colors cursor-pointer font-medium ${
                          subjectMatchMode === 'OR'
                            ? 'bg-[#3B82F6] text-white font-bold'
                            : 'text-slate-200 hover:text-white'
                        }`}
                        title="Tổ hợp chứa BẤT KỲ môn nào đã chọn"
                      >
                        Chứa ít nhất 1 môn (OR)
                      </button>
                    </div>

                    {selectedSubjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedSubjects([])}
                        className="text-xs text-rose-400 hover:underline cursor-pointer font-semibold"
                      >
                        Bỏ chọn
                      </button>
                    )}

                    {/* Scroll Chevrons */}
                    <div className="flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        onClick={() => scrollRow('subject-scroll-row', 'left')}
                        className="p-1.5 rounded-lg bg-[#181922] hover:bg-[#2563EB] text-slate-200 hover:text-white border border-[#2A2B36] transition-colors cursor-pointer"
                        title="Cuộn sang trái"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollRow('subject-scroll-row', 'right')}
                        className="p-1.5 rounded-lg bg-[#181922] hover:bg-[#2563EB] text-slate-200 hover:text-white border border-[#2A2B36] transition-colors cursor-pointer"
                        title="Cuộn sang phải"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Horizontal Scrollable Row for Subjects */}
                <div
                  id="subject-scroll-row"
                  className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 no-scrollbar scroll-smooth"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {HIGH_SCHOOL_SUBJECTS.map(sub => {
                    const isSelected = selectedSubjects.includes(sub);
                    return (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => toggleSubject(sub)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-mono whitespace-nowrap transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white border-[#60A5FA] font-bold shadow-md'
                            : 'bg-[#181922] text-[#A1A1AA] hover:text-white border-[#2A2B36] hover:border-[#3B82F6]/50'
                        }`}
                      >
                        <span>{sub}</span>
                        {isSelected && <span className="text-[10px] text-white/90">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* =========================================================================
          VIEW TAB 1: DANH SÁCH TỔ HỢP MÔN
          ========================================================================= */}
      {activeTab === 'combos' && (
        <div className="space-y-4">
          {/* Category Filter Tabs & Sorting Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 bg-[#101217] border border-[#242632] rounded-xl shadow-sm">
            {/* Category tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Tất cả' },
                { id: 'KHTN_KY_THUAT', label: 'KHTN & Kỹ thuật' },
                { id: 'GDPT_MOI', label: 'GDPT 2018 Mới' },
                { id: 'XA_HOI_NGOAI_NGU', label: 'KHXH & Ngoại ngữ' },
                { id: 'NANG_KHIEU_KHAC', label: 'Năng khiếu' },
              ].map(cat => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id as ComboCategoryFilter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#2563EB] text-white font-bold shadow-md shadow-blue-500/20'
                        : 'bg-[#181922] text-[#94A3B8] hover:text-white border border-[#2A2B36]'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Sorting dropdown */}
            <div className="flex items-center gap-2 text-xs font-mono shrink-0">
              <Sliders className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span className="text-[11px] text-[#8E929F]">Sắp xếp:</span>
              <select
                value={comboSortBy}
                onChange={(e) => setComboSortBy(e.target.value as ComboSortOption)}
                className="bg-[#181920] text-white border border-[#2c2d38] rounded-lg px-2.5 py-1.5 text-xs font-mono outline-none focus:border-[#3B82F6] cursor-pointer"
              >
                <option value="popular">Phổ biến nhất</option>
                <option value="schools_desc">Nhiều trường xét tuyển nhất</option>
                <option value="majors_desc">Nhiều ngành đào tạo nhất</option>
                <option value="code_asc">Mã tổ hợp (A → Z)</option>
                <option value="code_desc">Mã tổ hợp (Z → A)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#8E929F] px-1">
            <span>
              Tìm thấy <strong className="text-[#3B82F6] font-bold text-sm">{comboResults.length}</strong> tổ hợp xét tuyển phù hợp
            </span>
            <span className="text-[11px]">
              {VERIFIED_COMBINATIONS_219.length - 5} chuẩn Bộ GD&amp;ĐT + 5 mã bài thi riêng CA1–CA4 &amp; Q00 · TT06/2026/TT-BGDĐT
            </span>
          </div>

          {comboResults.length === 0 ? (
            <div className="p-12 text-center bg-[#121316] border border-[#262630] rounded-2xl space-y-3">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Không tìm thấy tổ hợp nào phù hợp</div>
              <p className="text-xs text-[#8E929F] max-w-md mx-auto">
                Hãy thử đổi chế độ lọc môn sang &quot;Chứa ít nhất 1 môn (OR)&quot; hoặc chọn lại địa điểm khác.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-mono rounded-xl cursor-pointer"
              >
                Khôi phục tất cả tổ hợp
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {comboResults.slice(0, visibleCount).map(({ combo, sampleSchools }) => (
                <div
                  key={combo.code}
                  onClick={() => onSelectCombo(combo.code)}
                  className="p-4 bg-[#121316] hover:bg-[#161820] border border-[#22242D] hover:border-[#3B82F6] rounded-xl transition-all cursor-pointer group flex flex-col justify-between shadow-sm hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2 gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-black text-xl text-[#60A5FA] group-hover:text-white transition-colors">
                          {combo.code}
                        </span>
                        {combo.isLegacy2006 && (
                          <span
                            className="text-[9px] font-mono text-amber-300 bg-amber-950/60 border border-amber-500/40 px-1.5 py-0.5 rounded"
                            title="CT GDPT 2006 cũ: dùng bài thi tổ hợp KHTN/KHXH (đã ngừng tổ chức từ GDPT 2018)"
                          >
                            CT cũ 2006 (KHTN/KHXH)
                          </span>
                        )}
                        {!combo.isLegacy2006 && combo.gdpt2018Transition && (
                          <span
                            className="text-[9px] font-mono text-cyan-300 bg-cyan-950/60 border border-cyan-500/40 px-1.5 py-0.5 rounded"
                            title={combo.gdpt2018Transition.note}
                          >
                            {combo.gdpt2018Transition.equivalentCode
                              ? `GDKT&PL (thay GDCD · ≡ ${combo.gdpt2018Transition.equivalentCode})`
                              : 'GDKT&PL (thay GDCD)'}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-[#93C5FD] bg-[#1E293B] px-2 py-0.5 rounded border border-[#3B82F6]/30 shrink-0">
                        {combo.category === 'KHTN_KY_THUAT' ? 'KHTN & Kỹ thuật' :
                         combo.category === 'XA_HOI_NGOAI_NGU' ? 'KHXH & Ngoại ngữ' :
                         combo.category === 'GDPT_MOI' ? 'GDPT 2018 Mới' : 'Năng khiếu'}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-white mb-1.5 flex flex-wrap gap-1">
                      {combo.subjects.map(s => {
                        const isHighlighted = selectedSubjects.some(sel => 
                          doesSubjectMatch(s, sel)
                        );
                        return (
                          <span
                            key={s}
                            className={`px-1.5 py-0.5 rounded text-[11px] ${
                              isHighlighted 
                                ? 'bg-[#2563EB] text-white font-bold shadow-sm' 
                                : 'bg-[#1C1F2B] text-[#D1D5DB]'
                            }`}
                          >
                            {s}
                          </span>
                        );
                      })}
                    </div>

                    <ExpandableText
                      text={combo.description || `Tổ hợp xét tuyển gồm các môn ${combo.subjects.join(', ')}.`}
                      maxLines={2}
                      charThreshold={100}
                      className="text-[11px] text-[#8E929F] leading-relaxed mt-2"
                    />

                    {/* Sample Schools in location */}
                    {sampleSchools.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#1F202A] text-[10px] font-mono text-[#64748B] space-y-1">
                        <div className="flex items-center gap-1 text-[#94A3B8]">
                          <Building2 className="w-3 h-3 text-[#3B82F6]" />
                          <span>Trường tuyển sinh tiêu biểu:</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {sampleSchools.map(sch => (
                            <span 
                              key={sch.code} 
                              className="px-1.5 py-0.2 rounded bg-[#181922] text-[#93C5FD] border border-[#2A2B36]"
                            >
                              {sch.code} ({sch.city})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1E202B] flex items-center justify-end gap-2 text-xs font-mono">
                    <span className="text-[#60A5FA] group-hover:translate-x-1 transition-transform font-bold text-[11px] flex items-center gap-1 shrink-0">
                      Khám phá lộ trình →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {comboResults.length > visibleCount && (
            <div className="pt-2 flex justify-center">
              <button
                onClick={() => setVisibleCount(prev => prev + 36)}
                className="px-6 py-2.5 bg-[#14151C] hover:bg-[#1E212D] border border-[#262834] hover:border-[#3B82F6] text-[#60A5FA] font-bold text-xs font-mono rounded-xl transition-colors cursor-pointer"
              >
                Tải thêm tổ hợp ({visibleCount} / {comboResults.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW TAB 2: DANH SÁCH TRƯỜNG ĐẠI HỌC
          ========================================================================= */}
      {activeTab === 'schools' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#8E929F] px-1">
            <span>
              Tìm thấy <strong className="text-[#3B82F6]">{schoolResults.length}</strong> trường đại học phù hợp
            </span>
            <span>Dữ liệu kiểm toán 300 trường · Thông tư 06/2026/TT-BGDĐT</span>
          </div>

          {schoolResults.length === 0 ? (
            <div className="p-12 text-center bg-[#121316] border border-[#262630] rounded-2xl space-y-3">
              <Building2 className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Không tìm thấy trường nào phù hợp tiêu chí lọc</div>
              <p className="text-xs text-[#8E929F] max-w-md mx-auto">
                Hãy mở rộng địa điểm hoặc giảm bớt số môn lọc để xem nhiều cơ sở đào tạo hơn.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-mono rounded-xl cursor-pointer"
              >
                Xem toàn bộ 300 trường
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {schoolResults.slice(0, visibleCount).map(school => (
                <div
                  key={school.code}
                  onClick={() => onSelectSchool?.(school.code)}
                  className="p-4 bg-[#121316] hover:bg-[#161820] border border-[#22242D] hover:border-[#3B82F6] rounded-xl transition-all cursor-pointer group flex flex-col justify-between shadow-sm hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-black text-xl text-[#3B82F6] group-hover:text-white transition-colors">
                        {school.code}
                      </span>
                      <span className="text-[10px] font-mono text-[#93C5FD] bg-[#1E293B] px-2 py-0.5 rounded border border-[#3B82F6]/30 flex items-center gap-1">
                        <MapPin className="w-2.5 h-2.5 text-[#3B82F6]" />
                        {school.city}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#60A5FA] transition-colors leading-snug">
                      {school.officialName}
                    </h3>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-[#8E929F]">
                      <span className="px-2 py-0.5 rounded bg-[#181922] border border-[#2A2B36]">
                        {school.primarySector === 'KY_THUAT_CONG_NGHE' ? 'Kỹ thuật - Công nghệ' :
                         school.primarySector === 'KINH_TE_QUAN_TRI' ? 'Kinh tế & Quản trị' :
                         school.primarySector === 'Y_DUOC' ? 'Y Dược & Sức khỏe' :
                         school.primarySector === 'SU_PHAM' ? 'Sư phạm' : 'Đa ngành'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#181922] border border-[#2A2B36]">
                        Miền {school.region === 'BAC' ? 'Bắc' : school.region === 'NAM' ? 'Nam' : school.region === 'DBSCL' ? 'ĐBSCL' : 'Trung'}
                      </span>
                    </div>

                    {/* Combinations badges */}
                    <div className="mt-3 pt-2.5 border-t border-[#1F202A] text-[10px] font-mono text-[#64748B]">
                      <div className="mb-1 text-[#94A3B8]">Tổ hợp xét tuyển tiêu biểu:</div>
                      <div className="flex flex-wrap gap-1">
                        {school.matchingCombos.map(c => (
                          <span
                            key={c}
                            className="px-1.5 py-0.2 rounded bg-[#1C1F2B] text-[#93C5FD] font-semibold border border-[#262834]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#1E202B] flex items-center justify-between text-xs font-mono">
                    <span className="text-[11px] text-[#8E929F]">Đề án tuyển sinh 2026</span>
                    <span className="text-[#60A5FA] group-hover:translate-x-1 transition-transform font-bold text-[11px] flex items-center gap-1">
                      Xem chi tiết trường →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {schoolResults.length > visibleCount && (
            <div className="pt-2 flex justify-center">
              <button
                onClick={() => setVisibleCount(prev => prev + 36)}
                className="px-6 py-2.5 bg-[#14151C] hover:bg-[#1E212D] border border-[#262834] hover:border-[#3B82F6] text-[#60A5FA] font-bold text-xs font-mono rounded-xl transition-colors cursor-pointer"
              >
                Tải thêm trường ({visibleCount} / {schoolResults.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          VIEW TAB 3: DANH SÁCH NGÀNH ĐÀO TẠO
          ========================================================================= */}
      {activeTab === 'majors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-[#8E929F] px-1">
            <span>
              Tìm thấy <strong className="text-[#3B82F6]">{majorResults.length}</strong> chuyên ngành đào tạo
            </span>
            <span>Mã hóa TT74/2026/TT-BGDĐT</span>
          </div>

          {majorResults.length === 0 ? (
            <div className="p-12 text-center bg-[#121316] border border-[#262630] rounded-2xl space-y-3">
              <GraduationCap className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Không tìm thấy ngành nào phù hợp</div>
              <p className="text-xs text-[#8E929F] max-w-md mx-auto">
                Hãy thử nhập từ khóa ngắn gọn hơn (ví dụ: &quot;kinh te&quot;, &quot;cntt&quot;, &quot;dien&quot;, &quot;y khoa&quot;).
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-mono rounded-xl cursor-pointer"
              >
                Khôi phục tìm kiếm
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {majorResults.slice(0, visibleCount).map((item, idx) => (
                  <div
                    key={`${item.institutionCode}-${item.majorName}-${idx}`}
                    onClick={() => onSelectSchool?.(`${item.institutionCode}:${item.majorName}`)}
                    className="p-4 bg-[#121316] hover:bg-[#161820] border border-[#22242D] hover:border-[#3B82F6] rounded-xl transition-all cursor-pointer group flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-[#60A5FA] bg-[#1E293B] px-2 py-0.5 rounded border border-[#3B82F6]/30">
                          {item.institutionCode}
                        </span>
                        <span className="text-[11px] font-mono text-[#8E929F] flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5" />
                          {item.city}
                        </span>
                        <span className="text-[10px] font-mono text-[#94A3B8] ml-auto">
                          {item.scale === 'THANG_100' ? 'Thang 100' : item.scale === 'THANG_40' ? 'Thang 40' : item.scale === 'THANG_1200' ? 'Thang 1200' : 'Thang 30'}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-[#60A5FA] transition-colors">
                        {item.majorName}
                      </h4>

                      <div className="text-[11px] text-[#94A3B8]">
                        {item.institutionName}
                      </div>

                      <div className="flex flex-wrap items-center gap-1 pt-1">
                        <span className="text-[10px] font-mono text-[#64748B]">Tổ hợp:</span>
                        {item.combinations.slice(0, 5).map(c => (
                          <span 
                            key={c}
                            className="px-1.5 py-0.2 rounded bg-[#181922] text-[#93C5FD] text-[10px] font-mono border border-[#2A2B36]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <span className="text-[#3B82F6] group-hover:translate-x-1 transition-transform shrink-0 pt-2 text-xs font-bold font-mono">
                      Xem trường →
                    </span>
                  </div>
                ))}
              </div>
              {majorResults.length > visibleCount && (
                <div className="pt-2 flex justify-center">
                  <button
                    onClick={() => setVisibleCount(prev => prev + 36)}
                    className="px-6 py-2.5 bg-[#14151C] hover:bg-[#1E212D] border border-[#262834] hover:border-[#3B82F6] text-[#60A5FA] font-bold text-xs font-mono rounded-xl transition-colors cursor-pointer"
                  >
                    Tải thêm ngành ({Math.min(visibleCount, majorResults.length)} / {majorResults.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * 3. COMBINATION DETAIL VIEW (Chi Tiết Một Tổ Hợp)
 * 4 Tabs: Tổng quan, Ngành học, Trường sử dụng, Nguồn dữ liệu.
 */
const CombinationDetailView: React.FC<{
  comboCode: string;
  onBack: () => void;
  onSelectSchool: (code: string) => void;
  onSelectMajor: (majorCode: string) => void;
  onOpenAIChat: (query?: string) => void;
}> = ({ comboCode, onBack, onSelectSchool, onSelectMajor, onOpenAIChat }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'majors' | 'schools' | 'sources'>('overview');
  const [schoolFilter, setSchoolFilter] = useState('');
  const [majorFilter, setMajorFilter] = useState('');
  const [majorLocationFilter, setMajorLocationFilter] = useState('All');
  const [majorScoreRange, setMajorScoreRange] = useState<'All' | 'low' | 'mid' | 'high' | 'scale100'>('All');
  const [majorSortBy, setMajorSortBy] = useState<'default' | 'cutoff_desc' | 'cutoff_asc' | 'name_asc'>('default');
  const [visibleMajorsLimit, setVisibleMajorsLimit] = useState(36);
  const [provinceFilter, setProvinceFilter] = useState('All');
  const [selectedRecordForModal, setSelectedRecordForModal] = useState<any | null>(null);

  useEffect(() => {
    setVisibleMajorsLimit(36);
  }, [majorFilter, majorLocationFilter, majorScoreRange, majorSortBy]);

  const cleanCode = useMemo(() => (comboCode || '').trim().toUpperCase(), [comboCode]);

  // Find combo meta
  const comboInfo = useMemo<VerifiedCombination>(() => {
    const found = VERIFIED_COMBINATIONS_219.find(c => c.code.trim().toUpperCase() === cleanCode);
    return found || {
      code: cleanCode,
      name: `Tổ hợp ${cleanCode}`,
      subjects: ['Môn 1', 'Môn 2', 'Môn 3'],
      category: 'GDPT_MOI',
      categoryLabel: 'Tổ hợp xét tuyển 2026',
      description: 'Tổ hợp xét tuyển theo quy định chính thức của Bộ GD&ĐT năm 2026.',
      majorCount: 0,
      benchmarkRange: 'Theo đề án trường',
      isLegacy2006: false,
      gdpt2018Transition: undefined
    };
  }, [cleanCode]);

  // Find all scoring records strictly verified for this combination (zero synthetic fallback)
  const matchingRecords = useMemo(() => {
    const directMatches = AUDITED_MAJOR_METHOD_SCORING_DB.filter(rec => 
      Array.isArray(rec.subject_combinations) && 
      rec.subject_combinations.some(c => c.trim().toUpperCase() === cleanCode)
    );

    if (cleanCode === 'S00' && directMatches.length > 0) {
      const STAGE_CODES = new Set(['SKD', 'DSD', 'ZNH', 'GNT', 'VHH', 'VHS', 'DHN', 'QHK']);
      const scoreS00Relevance = (rec: any) => {
        const name = (rec.audited_major_name || '').toLowerCase();
        const hasStageKeyword = name.includes('sân khấu') || name.includes('điện ảnh') || name.includes('múa') || name.includes('diễn viên') || name.includes('biên đạo') || name.includes('đạo diễn');
        const isStageSchool = STAGE_CODES.has(rec.institution_code);
        return (hasStageKeyword ? 2 : 0) + (isStageSchool ? 1 : 0);
      };
      return [...directMatches].sort((a, b) => scoreS00Relevance(b) - scoreS00Relevance(a));
    }

    return directMatches;
  }, [cleanCode]);

  // Distinct universities using this combo
  const usingUnis = useMemo(() => {
    const uniCodes = Array.from(new Set(matchingRecords.map(r => r.institution_code)));
    return AUDITED_INSTITUTIONS_300.filter(u => uniCodes.includes(u.code));
  }, [matchingRecords]);

  // Featured 9 representative records aligned with combo flagship schools & valid numeric THANG_30 cutoffs
  const featuredComboRecords = useMemo(() => {
    const COMBO_PRIORITY_SCHOOLS: Record<string, string[]> = {
      A00: ['BKA', 'QSB', 'QHI', 'DDK', 'QST', 'QSC', 'SPK', 'BVH', 'KHA', 'DCN'],
      A01: ['QHI', 'QST', 'QSC', 'BKA', 'NTH', 'KHA', 'KSA', 'UEH', 'QSB', 'DDK'],
      D01: ['NTH', 'KHA', 'KSA', 'UEH', 'QHX', 'QHF', 'DAV', 'LPH', 'LPS', 'TMU'],
      D07: ['BKA', 'QSB', 'QST', 'KHA', 'NTH', 'SPH', 'SPS', 'DDK'],
      B00: ['YHB', 'YDS', 'YQH', 'YCT', 'QST', 'YTC', 'TCT'],
      C00: ['QHX', 'HBT', 'QSX', 'LPH', 'LPS', 'DAV', 'SPH', 'SPS', 'AJC'],
      X06: ['QHI', 'KMA', 'BKA', 'QST', 'QSC', 'DDK', 'BVH'],
      S00: ['SKD', 'DSD', 'ZNH', 'GNT', 'VHH'],
    };
    const priorityList = COMBO_PRIORITY_SCHOOLS[cleanCode] || [];
    const priorityMap = new Map(priorityList.map((code, idx) => [code, priorityList.length - idx]));
    const uniByCode = new Map(usingUnis.map((u) => [u.code, u]));

    const scored = matchingRecords
      .map((rec) => {
        const scale = String(rec.audited_official_scale || 'THANG_30').toUpperCase();
        const norm = normalizeRecordCutoffToScale30(rec);
        const cutoff30 = norm.score30 ?? 0;
        if (cutoff30 <= 0 || cutoff30 > 30) return null;
        const uni = uniByCode.get(rec.institution_code);
        const isMedicalSchool = uni?.primary_sector === 'Y_DUOC_SUC_KHOE';
        const prefersMedicalCombo = ['B00', 'B08', 'D08', 'A02'].includes(cleanCode);
        const sectorPenalty = isMedicalSchool && !prefersMedicalCombo ? -500 : 0;
        const thptBonus = scale === 'THANG_30' ? 40 : 0;
        const flagshipBonus = (priorityMap.get(rec.institution_code) || 0) * 20;
        return {
          rec,
          score: sectorPenalty + thptBonus + flagshipBonus + cutoff30,
        };
      })
      .filter((item): item is { rec: MajorMethodScoringRecord; score: number } => item !== null)
      .sort((a, b) => b.score - a.score);

    const perSchoolCount = new Map<string, number>();
    const picked: MajorMethodScoringRecord[] = [];
    for (const item of scored) {
      const code = item.rec.institution_code;
      const count = perSchoolCount.get(code) || 0;
      if (count >= 1) continue;
      perSchoolCount.set(code, count + 1);
      picked.push(item.rec);
      if (picked.length >= 9) break;
    }
    return picked;
  }, [matchingRecords, usingUnis, cleanCode]);

  // Distinct provinces for filter
  const provinces = useMemo(() => {
    const p = Array.from(new Set(usingUnis.map(u => u.verified_province_city)));
    return ['All', ...p];
  }, [usingUnis]);

  const filteredMatching = useMemo(() => {
    return matchingRecords.filter(rec => {
      const matchSchool = !schoolFilter || rec.institution_code.toLowerCase().includes(schoolFilter.toLowerCase()) || rec.audited_major_name.toLowerCase().includes(schoolFilter.toLowerCase());
      const uni = usingUnis.find(u => u.code === rec.institution_code);
      const matchProv = provinceFilter === 'All' || (uni && uni.verified_province_city === provinceFilter);
      return matchSchool && matchProv;
    });
  }, [matchingRecords, schoolFilter, provinceFilter, usingUnis]);

  // Dynamic smart category suggestions tailored to combo
  const suggestedCategoryChips = useMemo(() => {
    const subjectsStr = (comboInfo.subjects || []).join(' ').toLowerCase();
    if (cleanCode === 'B00' || (subjectsStr.includes('sinh') && subjectsStr.includes('hóa'))) {
      return [
        { label: '🩺 Y Đa khoa', query: 'Y khoa' },
        { label: '🦷 Răng - Hàm - Mặt', query: 'Răng' },
        { label: '💊 Dược học', query: 'Dược' },
        { label: '🧬 Kỹ thuật Y sinh & Công nghệ sinh học', query: 'Sinh học' },
        { label: '🧪 Kỹ thuật Hóa học & Hóa dược', query: 'Hóa' },
        { label: '🏥 Điều dưỡng & Kỹ thuật y học', query: 'Điều dưỡng' },
        { label: '🌱 Thú y & Nông nghiệp công nghệ cao', query: 'Thú y' },
      ];
    }
    if (cleanCode === 'A00' || cleanCode === 'A01' || subjectsStr.includes('tin học') || (subjectsStr.includes('toán') && (subjectsStr.includes('vật lý') || subjectsStr.includes('vật lí')))) {
      return [
        { label: '💻 CNTT & Trí tuệ nhân tạo (AI)', query: 'Công nghệ thông tin' },
        { label: '⚙️ Khoa học máy tính & Phần mềm', query: 'Khoa học máy tính' },
        { label: '🤖 Tự động hóa & Cơ điện tử', query: 'Cơ điện tử' },
        { label: '📈 Kinh tế & Tài chính', query: 'Kinh tế' },
        { label: '🚚 Logistics & Chuỗi cung ứng', query: 'Logistics' },
        { label: '⚡ Kỹ thuật Điện - Điện tử', query: 'Điện tử' },
      ];
    }
    if (
      cleanCode.startsWith('D0') ||
      cleanCode.startsWith('D1') ||
      cleanCode.startsWith('DH') ||
      cleanCode.startsWith('DD') ||
      subjectsStr.includes('tiếng anh') ||
      subjectsStr.includes('tiếng nga') ||
      subjectsStr.includes('tiếng pháp') ||
      subjectsStr.includes('tiếng trung') ||
      subjectsStr.includes('tiếng đức') ||
      subjectsStr.includes('tiếng nhật') ||
      subjectsStr.includes('tiếng hàn')
    ) {
      return [
        { label: '🌐 Ngôn ngữ & Dịch thuật', query: 'Ngôn ngữ' },
        { label: '🤝 Kinh tế đối ngoại & Quốc tế', query: 'Kinh tế đối ngoại' },
        { label: '📊 Quản trị kinh doanh số', query: 'Quản trị kinh doanh' },
        { label: '📱 Marketing & Truyền thông', query: 'Marketing' },
        { label: '⚖️ Luật thương mại & Quốc tế', query: 'Luật' },
      ];
    }
    if (cleanCode.startsWith('C') || subjectsStr.includes('sử') || subjectsStr.includes('địa')) {
      return [
        { label: '🏫 Sư phạm & Giáo dục', query: 'Sư phạm' },
        { label: '📰 Báo chí & Truyền thông', query: 'Báo chí' },
        { label: '⚖️ Luật học & Tòa án', query: 'Luật' },
        { label: '🏛️ Xã hội học & Quản lý', query: 'Xã hội' },
        { label: '✈️ Du lịch & Khách sạn', query: 'Du lịch' },
      ];
    }
    if (cleanCode.startsWith('S') || subjectsStr.includes('sân khấu') || subjectsStr.includes('diễn xuất')) {
      return [
        { label: '🎭 Diễn viên Sân khấu - Điện ảnh', query: 'Diễn viên' },
        { label: '💃 Biên đạo & Huấn luyện Múa', query: 'Múa' },
        { label: '🎬 Sân khấu & Đạo diễn', query: 'Sân khấu' },
        { label: '🎤 Thanh nhạc & Biểu diễn', query: 'Biểu diễn' },
      ];
    }
    if (cleanCode.startsWith('V') || cleanCode.startsWith('H') || subjectsStr.includes('vẽ')) {
      return [
        { label: '🏛️ Kiến trúc công trình', query: 'Kiến trúc' },
        { label: '🎨 Thiết kế đồ họa & Game', query: 'Đồ họa' },
        { label: '🛋️ Thiết kế nội thất', query: 'Nội thất' },
        { label: '📐 Quy hoạch đô thị', query: 'Quy hoạch' },
      ];
    }
    return [
      { label: '💻 Công nghệ & Kỹ thuật', query: 'Công nghệ' },
      { label: '📈 Kinh tế & Quản trị', query: 'Kinh tế' },
      { label: '🌐 Ngoại ngữ & Quốc tế', query: 'Quốc tế' },
      { label: '⚖️ Luật & Xã hội', query: 'Luật' },
    ];
  }, [cleanCode, comboInfo.subjects]);

  const filteredMajors = useMemo(() => {
    let result = matchingRecords;
    
    // 1. Text Search (Fuzzy accent-insensitive across major name, institution name, code, and city)
    if (majorFilter.trim()) {
      const q = removeVietnameseTones(majorFilter.trim());
      result = result.filter(rec => {
        const uni = usingUnis.find(u => u.code === rec.institution_code);
        const matchMajor = removeVietnameseTones(rec.audited_major_name).includes(q);
        const matchCode = rec.institution_code.toLowerCase().includes(q);
        const matchUniName = uni ? removeVietnameseTones(uni.official_name).includes(q) : false;
        const matchCity = rec.campus_location 
          ? removeVietnameseTones(rec.campus_location).includes(q)
          : (uni ? removeVietnameseTones(uni.verified_province_city).includes(q) : false);
        return matchMajor || matchCode || matchUniName || matchCity;
      });
    }

    // 2. Location Filter
    if (majorLocationFilter !== 'All') {
      result = result.filter(rec => {
        const uni = usingUnis.find(u => u.code === rec.institution_code);
        const city = rec.campus_location || uni?.verified_province_city || '';
        const normCity = removeVietnameseTones(city);
        if (majorLocationFilter === 'BAC') {
          return getRegionFromProvinceCity(city) === 'BAC';
        } else if (majorLocationFilter === 'TRUNG') {
          return getRegionFromProvinceCity(city) === 'TRUNG';
        } else if (majorLocationFilter === 'NAM') {
          return getRegionFromProvinceCity(city) === 'NAM' || getRegionFromProvinceCity(city) === 'DBSCL';
        } else {
          return normCity.includes(removeVietnameseTones(majorLocationFilter));
        }
      });
    }

    // 3. Score Range Filter
    if (majorScoreRange !== 'All') {
      result = result.filter(rec => {
        const cutoff = rec.audited_official_cutoff;
        const isScale100 = rec.audited_official_scale === 'THANG_100' || rec.scale_max === 100;
        if (majorScoreRange === 'scale100') return isScale100;
        if (isScale100) return false;
        if (majorScoreRange === 'low') return cutoff < 22;
        if (majorScoreRange === 'mid') return cutoff >= 22 && cutoff <= 25;
        if (majorScoreRange === 'high') return cutoff > 25;
        return true;
      });
    }

    // 4. Sorting
    if (majorSortBy === 'cutoff_desc') {
      result = [...result].sort((a, b) => {
        const aNorm = a.audited_official_scale === 'THANG_100' ? a.audited_official_cutoff / 3.33 : a.audited_official_cutoff;
        const bNorm = b.audited_official_scale === 'THANG_100' ? b.audited_official_cutoff / 3.33 : b.audited_official_cutoff;
        return bNorm - aNorm;
      });
    } else if (majorSortBy === 'cutoff_asc') {
      result = [...result].sort((a, b) => {
        const aNorm = a.audited_official_scale === 'THANG_100' ? a.audited_official_cutoff / 3.33 : a.audited_official_cutoff;
        const bNorm = b.audited_official_scale === 'THANG_100' ? b.audited_official_cutoff / 3.33 : b.audited_official_cutoff;
        return aNorm - bNorm;
      });
    } else if (majorSortBy === 'name_asc') {
      result = [...result].sort((a, b) => a.audited_major_name.localeCompare(b.audited_major_name, 'vi'));
    }

    return result;
  }, [matchingRecords, majorFilter, majorLocationFilter, majorScoreRange, majorSortBy, usingUnis]);

  const hasActiveMajorFilters = majorFilter.trim() !== '' || majorLocationFilter !== 'All' || majorScoreRange !== 'All' || majorSortBy !== 'default';

  const resetMajorFilters = () => {
    setMajorFilter('');
    setMajorLocationFilter('All');
    setMajorScoreRange('All');
    setMajorSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between border-b border-[#262630] pb-4">
        <button
          onClick={onBack}
          className="text-xs font-mono text-slate-100 hover:text-[#C6F135] flex items-center gap-1.5 transition-colors font-semibold cursor-pointer"
        >
          <span>← Quay lại danh mục tổ hợp</span>
        </button>
        <span className="text-xs font-mono text-[#C6F135] bg-[#C6F135]/10 px-2 py-0.5 border border-[#C6F135]/30 font-bold">
          XÁC MINH NĂM 2026
        </span>
      </div>

      {/* Combination Header */}
      <div className="p-6 bg-[#121316] border border-[#262630] rounded-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold font-mono text-[#C6F135]">
                {comboInfo.code}
              </h1>
              <span className="text-sm font-sans text-white font-medium">
                {comboInfo.subjects.join(' – ')}
              </span>
              {comboInfo.isLegacy2006 && (
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-amber-950/60 border border-amber-500/40 text-amber-300 font-bold">
                  CT cũ 2006 (KHTN/KHXH)
                </span>
              )}
              {!comboInfo.isLegacy2006 && comboInfo.gdpt2018Transition && (
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 font-bold">
                  GDKT&amp;PL (thay GDCD){comboInfo.gdpt2018Transition.equivalentCode ? ` · ≡ ${comboInfo.gdpt2018Transition.equivalentCode}` : ''}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-200 mt-1 font-mono">
              {comboInfo.description}
            </p>
            {comboInfo.gdpt2018Transition && (
              <p className="text-xs text-cyan-200 bg-cyan-950/30 border border-cyan-500/30 rounded-lg px-3 py-1.5 mt-2">
                {comboInfo.gdpt2018Transition.note}
              </p>
            )}
            {comboInfo.isLegacy2006 && (
              <p className="text-xs text-amber-200 bg-amber-950/30 border border-amber-500/30 rounded-lg px-3 py-1.5 mt-2">
                Tổ hợp thuộc Chương trình GDPT 2006 cũ (sử dụng bài thi tổ hợp KHTN/KHXH đã ngừng thi từ kỳ thi GDPT 2018). Hãy kiểm tra tổ hợp 3 môn đơn tương ứng của trường.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAIChat(`Tư vấn cho em cơ hội đỗ và danh sách trường tốt nhất với tổ hợp ${comboInfo.code} (${comboInfo.subjects.join(', ')})`)}
              className="px-3 py-2 bg-[#2563EB] hover:bg-[#1d4ed8] text-white text-xs font-mono font-medium flex items-center gap-1.5 transition-colors cursor-pointer rounded-lg"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C6F135]" />
              <span>Hỏi AI về tổ hợp {comboInfo.code}</span>
            </button>
          </div>
        </div>

        {/* Quick Numbers Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#1e1f26] text-xs font-mono">
          <div>
            <span className="text-slate-200 font-semibold">Số chương trình / ngành:</span>
            <div className="text-white font-bold">{matchingRecords.length} bản ghi đối soát</div>
          </div>
          <div>
            <span className="text-slate-200 font-semibold">Trường sử dụng:</span>
            <div className="text-[#C6F135] font-bold">{usingUnis.length} trường</div>
          </div>
          <div>
            <span className="text-slate-200 font-semibold">Phạm vi điểm chuẩn:</span>
            <div className="text-white font-bold">
              {(() => {
                const cutoffs30 = matchingRecords
                  .filter(r => r.scale_max === 30 && typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 10 && r.audited_official_cutoff <= 30)
                  .map(r => r.audited_official_cutoff as number)
                  .sort((a, b) => a - b);
                if (usingUnis.length === 0) return comboInfo.isLegacy2006 ? 'Ngừng thi (CT 2006)' : 'Chưa có bản ghi';
                if (cutoffs30.length > 0) return `${cutoffs30[0].toFixed(2)} – ${cutoffs30[cutoffs30.length - 1].toFixed(2)} điểm`;
                return 'Thang điểm riêng / Đề án';
              })()}
            </div>
          </div>
          <div>
            <span className="text-slate-200 font-semibold">Trạng thái dữ liệu:</span>
            <div className="text-cyan-300 font-bold">Chuẩn Quốc Gia 2026</div>
          </div>
        </div>
      </div>

      {/* 4 Tabs: Tổng quan, Ngành học, Trường sử dụng, Nguồn dữ liệu */}
      <div className="border-b border-[#262630] flex items-center gap-2 overflow-x-auto text-xs font-mono">
        {[
          { id: 'overview', label: '1. Tổng quan & Môn học' },
          { id: 'majors', label: `2. Ngành học liên quan (${matchingRecords.length})` },
          { id: 'schools', label: `3. Trường sử dụng (${usingUnis.length})` },
          { id: 'sources', label: '4. Nguồn dữ liệu & Căn cứ' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 border-b-2 font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#C6F135] text-[#C6F135] bg-[#141518]'
                : 'border-transparent text-slate-200 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Trợ lý AI gợi ý chọn ngành & trường theo tổ hợp */}
      <AIMajorSchoolAssistant 
        mode="combo"
        contextId={cleanCode}
        contextName={comboInfo.name}
        records={matchingRecords}
        onSelectRecord={(rec) => setSelectedRecordForModal(rec)}
        onSelectSchoolWithMajor={(schoolCode, majorName) => {
          onSelectSchool(`${schoolCode}:${majorName}`);
        }}
      />

      {/* Tab 1: Tổng quan */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
            <div className="p-5 bg-[#121316] border border-[#262630] rounded-xl space-y-4">
              <h3 className="font-bold text-white text-sm font-sans flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#C6F135]" />
                Thành phần môn thi trong tổ hợp
              </h3>
              <ul className="space-y-2 text-slate-100">
                {comboInfo.subjects.map((sub, idx) => (
                  <li key={idx} className="flex items-center justify-between p-2.5 bg-[#181920] border border-[#22232a] rounded-lg">
                    <span className="font-bold text-white">Môn {idx + 1}: {sub}</span>
                    <span className="text-slate-200 font-semibold">Thang 10.0</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-200 leading-relaxed">
                Theo Thông tư 06/2026/TT-BGDĐT, tổ hợp xét tuyển phải có tối thiểu 3 môn thi, điểm liệt tính khi có bất kỳ môn nào ≤ 1.00 điểm.
              </p>
            </div>

            <details open className="group p-3.5 bg-[#121316] border border-[#262630] rounded-xl text-xs font-mono">
              <summary className="flex items-center justify-between cursor-pointer text-slate-200 hover:text-white font-semibold select-none">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C6F135]" />
                  <span>Quy tắc tính điểm &amp; Giảm ưu tiên (Thông tư 06)</span>
                </div>
                <span className="text-xs text-slate-400 group-open:rotate-180 transition-transform duration-200">▾</span>
              </summary>
              <div className="mt-3 pt-2.5 border-t border-[#20222c] space-y-2 text-slate-300 text-xs leading-relaxed">
                <div>• <strong className="text-white">Thang 30 chuẩn (1:1:1):</strong> S = M1 + M2 + M3 + Điểm cộng + Ưu tiên thực tế.</div>
                <div>• <strong className="text-white">Giảm dần điểm ưu tiên:</strong> Đạt từ 22.50đ trở lên giảm dần: <code>[(30 - Tổng) / 7.5] × ĐƯT gốc</code>.</div>
                <div>• <strong className="text-white">Trần điểm thưởng:</strong> Tổng điểm cộng/khuyến khích tối đa 3.00/30đ (10% thang điểm).</div>
              </div>
            </details>
          </div>

          {/* Ngành & Cơ sở đào tạo tiêu biểu xét tuyển tổ hợp này */}
          <div className="p-5 bg-[#121316] border border-[#262630] rounded-xl space-y-4 font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#22232a] pb-3">
              <div>
                <h3 className="text-white font-bold text-sm font-sans flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#C6F135]" />
                  Danh sách ngành &amp; cơ sở đào tạo tiêu biểu xét tổ hợp {cleanCode}
                </h3>
                <p className="text-xs text-slate-200 mt-0.5">
                  Tổng hợp {matchingRecords.length} ngành xét tuyển tại {usingUnis.length} trường đại học và học viện trên toàn quốc.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('majors')}
                  className="px-3 py-1.5 bg-[#1c1d24] hover:bg-[#252632] text-[#C6F135] border border-[#C6F135]/40 text-xs transition-colors cursor-pointer rounded-lg font-semibold"
                >
                  Xem tất cả {matchingRecords.length} ngành →
                </button>
                <button
                  onClick={() => setActiveTab('schools')}
                  className="px-3 py-1.5 bg-[#1c1d24] hover:bg-[#252632] text-white border border-[#2c2d38] text-xs transition-colors cursor-pointer rounded-lg font-semibold"
                >
                  Bảng {usingUnis.length} trường →
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(featuredComboRecords.length > 0 ? featuredComboRecords : matchingRecords.slice(0, 9)).map(rec => {
                const uni = usingUnis.find(u => u.code === rec.institution_code);
                return (
                  <div
                    key={rec.record_id}
                    onClick={() => setSelectedRecordForModal(rec)}
                    className="p-3.5 bg-[#16171c] hover:bg-[#1a1b22] border border-[#24252f] hover:border-[#C6F135] cursor-pointer group flex flex-col justify-between transition-all rounded-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-200 mb-1">
                        <span className="text-cyan-300 font-bold">[{rec.institution_code}]</span>
                        <span className="text-[10px] bg-[#1f202a] px-1.5 py-0.5 border border-[#2a2b38] text-white rounded">
                          {rec.campus_location || uni?.verified_province_city || 'Trụ sở'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-200 line-clamp-1 mb-1 font-semibold">
                        {uni?.official_name || rec.institution_code}
                      </div>
                      <div className="text-xs font-bold text-white group-hover:text-[#C6F135] transition-colors line-clamp-2">
                        {rec.audited_major_name}
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-[#20212a] flex items-center justify-between text-xs">
                      <span className="text-slate-200">
                        Điểm chuẩn: <strong className="text-[#C6F135] font-bold font-mono">{formatCutoffScore(rec.audited_official_cutoff, rec.audited_official_scale)}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-cyan-400 hover:underline text-[11px] font-semibold">Chi tiết</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSchool(`${rec.institution_code}:${rec.audited_major_name}`);
                          }}
                          className="px-2 py-0.5 rounded bg-[#C6F135]/15 text-[#C6F135] hover:bg-[#C6F135] hover:text-[#0C0D0E] font-bold text-[10px] transition-colors cursor-pointer"
                        >
                          Xem tại trường →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Ngành học liên quan - SMART SEARCH CONSOLE */}
      {activeTab === 'majors' && (
        <div className="space-y-4">
          {/* Smart Major Search Assistance Card */}
          <div className="p-4 sm:p-5 bg-[#121316] border border-[#262630] rounded-2xl space-y-3.5 shadow-xl font-mono text-xs">
            {/* Top Search Input with Live Counter and Clear */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#3B82F6]" />
                <input
                  type="text"
                  value={majorFilter}
                  onChange={(e) => setMajorFilter(e.target.value)}
                  placeholder={`Tìm theo tên ngành (Y khoa, Dược...), tên trường (Bách Khoa, Y Hà Nội...), mã trường, địa điểm...`}
                  className="w-full bg-[#181920] text-white pl-10 pr-9 py-2.5 rounded-xl border border-[#2c2d38] focus:border-[#3B82F6] text-xs font-mono focus:outline-none transition-colors"
                />
                {majorFilter && (
                  <button
                    type="button"
                    onClick={() => setMajorFilter('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <span className="text-[11px] text-[#8E929F] whitespace-nowrap bg-[#181920] px-3 py-2 rounded-xl border border-[#262630]">
                  Tìm thấy <strong className="text-[#3B82F6] font-bold">{filteredMajors.length}</strong> / {matchingRecords.length} ngành
                </span>
                {hasActiveMajorFilters && (
                  <button
                    type="button"
                    onClick={resetMajorFilters}
                    className="px-3 py-2 rounded-xl border border-rose-500/30 hover:border-rose-500 bg-rose-500/10 text-rose-400 hover:text-rose-300 text-xs transition-colors shrink-0 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Đặt lại</span>
                  </button>
                )}
              </div>
            </div>

            {/* Smart Category Quick Chips tailored to this combo */}
            {suggestedCategoryChips.length > 0 && (
              <div className="pt-2 border-t border-[#1e1f26] space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-[#8E929F]">
                  <span className="flex items-center gap-1.5 text-white font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Gợi ý nhóm ngành nổi bật tổ hợp {cleanCode}:
                  </span>
                  <span className="text-[10px] text-[#64748B]">Bấm để lọc nhanh</span>
                </div>
                <div 
                  className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 no-scrollbar scroll-smooth"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {suggestedCategoryChips.map(chip => {
                    const isSelected = majorFilter.toLowerCase().includes(chip.query.toLowerCase());
                    return (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setMajorFilter('');
                          } else {
                            setMajorFilter(chip.query);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                          isSelected
                            ? 'bg-[#2563EB] text-white border-[#3B82F6] font-bold shadow-md'
                            : 'bg-[#181920] text-[#94A3B8] hover:text-white border-[#2A2B36] hover:border-[#3B82F6]/50'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Multi-Criteria Filters Row: Location, Score Range, Sort */}
            <div className="pt-2 border-t border-[#1e1f26] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {/* 1. Lọc theo khu vực */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#8E929F] uppercase font-bold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#3B82F6]" />
                  Khu vực đào tạo:
                </label>
                <select
                  value={majorLocationFilter}
                  onChange={(e) => setMajorLocationFilter(e.target.value)}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 rounded-lg text-xs focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="All">Toàn quốc (Tất cả khu vực)</option>
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                  <option value="Cần Thơ">Cần Thơ</option>
                  <option value="BAC">Miền Bắc</option>
                  <option value="TRUNG">Miền Trung</option>
                  <option value="NAM">Miền Nam &amp; ĐBSCL</option>
                </select>
              </div>

              {/* 2. Lọc theo mức điểm chuẩn */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#8E929F] uppercase font-bold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  Mức điểm chuẩn:
                </label>
                <select
                  value={majorScoreRange}
                  onChange={(e) => setMajorScoreRange(e.target.value as any)}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 rounded-lg text-xs focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="All">Tất cả dải điểm</option>
                  <option value="high">Điểm cao (&gt; 25.0 điểm)</option>
                  <option value="mid">Điểm vừa phải (22.0 – 25.0 điểm)</option>
                  <option value="low">Điểm cơ bản (&lt; 22.0 điểm)</option>
                  <option value="scale100">Hệ ĐHQG (Thang 100 điểm)</option>
                </select>
              </div>

              {/* 3. Sắp xếp kết quả */}
              <div className="space-y-1">
                <label className="text-[10px] text-[#8E929F] uppercase font-bold flex items-center gap-1">
                  <Sliders className="w-3 h-3 text-amber-400" />
                  Sắp xếp danh sách:
                </label>
                <select
                  value={majorSortBy}
                  onChange={(e) => setMajorSortBy(e.target.value as any)}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 rounded-lg text-xs focus:outline-none focus:border-[#3B82F6]"
                >
                  <option value="default">Mặc định theo đề án</option>
                  <option value="cutoff_desc">Điểm chuẩn: Cao nhất trước</option>
                  <option value="cutoff_asc">Điểm chuẩn: Dễ tiếp cận trước</option>
                  <option value="name_asc">Tên ngành: A → Z</option>
                </select>
              </div>
            </div>
          </div>

          {/* Majors Grid or Empty State */}
          {matchingRecords.length === 0 ? (
            <div className="p-12 text-center bg-[#121316] border border-[#262630] rounded-2xl space-y-3 font-mono">
              <GraduationCap className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Chưa có dữ liệu đề án tuyển sinh chính thức năm 2026 cho tổ hợp {cleanCode}</div>
              <p className="text-xs text-[#8E929F] max-w-md mx-auto">
                Hệ thống chỉ hiển thị ngành/trường có dữ liệu kiểm chứng từ đề án tuyển sinh chính thức, không tự tạo điểm chuẩn giả định. Bạn có thể dùng Tính điểm hoặc Trợ lý AI để đối chiếu với tổ hợp tương đương.
              </p>
            </div>
          ) : filteredMajors.length === 0 ? (
            <div className="p-12 text-center bg-[#121316] border border-[#262630] rounded-2xl space-y-3 font-mono">
              <GraduationCap className="w-8 h-8 text-amber-400 mx-auto" />
              <div className="text-sm font-bold text-white">Không tìm thấy ngành nào phù hợp</div>
              <p className="text-xs text-[#8E929F] max-w-md mx-auto">
                Không có chuyên ngành nào khớp với từ khóa &quot;{majorFilter}&quot; và bộ lọc đã chọn. Hãy thử nới rộng khu vực hoặc xóa bớt tiêu chí.
              </p>
              <button
                type="button"
                onClick={resetMajorFilters}
                className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs rounded-xl cursor-pointer"
              >
                Đặt lại bộ lọc ngành
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMajors.slice(0, visibleMajorsLimit).map(rec => {
                const uni = usingUnis.find(u => u.code === rec.institution_code);
                return (
                  <div
                    key={rec.record_id}
                    onClick={() => setSelectedRecordForModal(rec)}
                    className="p-3.5 bg-[#121316] hover:bg-[#181920] border border-[#22232a] hover:border-[#3B82F6] cursor-pointer group flex flex-col justify-between transition-all rounded-xl"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-slate-200 mb-1">
                        <span className="text-cyan-300 font-bold">[{rec.institution_code}]</span>
                        <span className="text-[10px] bg-[#1a1b22] px-1.5 py-0.5 border border-[#262630] text-white rounded">
                          {rec.campus_location || uni?.verified_province_city || 'Trụ sở'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-200 line-clamp-1 mb-1 font-semibold">
                        {uni?.official_name || rec.institution_code}
                      </div>
                      <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2">
                        {rec.audited_major_name}
                      </div>
                      <div className="text-xs text-slate-200 font-mono mt-1">
                        {formatAdmissionMethod(rec.method_id)}
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-[#1a1b22] text-xs font-mono flex items-center justify-between text-slate-200">
                      <span>
                        Điểm chuẩn: <strong className="text-[#C6F135] font-bold font-mono">{formatCutoffScore(rec.audited_official_cutoff, rec.audited_official_scale)}</strong>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-cyan-400 hover:underline text-[11px] font-semibold">Chi tiết</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSchool(`${rec.institution_code}:${rec.audited_major_name}`);
                          }}
                          className="px-2 py-0.5 rounded bg-[#3B82F6]/20 text-[#60A5FA] hover:bg-[#3B82F6] hover:text-white font-bold text-[10px] transition-colors cursor-pointer"
                        >
                          Xem tại trường →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Load More Button */}
          {filteredMajors.length > visibleMajorsLimit && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleMajorsLimit(prev => prev + 36)}
                className="px-6 py-2.5 bg-[#14151C] hover:bg-[#1E212D] border border-[#262834] hover:border-[#3B82F6] text-[#60A5FA] font-bold text-xs font-mono rounded-xl transition-colors cursor-pointer"
              >
                Tải thêm ngành ({visibleMajorsLimit} / {filteredMajors.length})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Trường sử dụng (Bảng Trường - Ngành Chi Tiết Theo Brief) */}
      {activeTab === 'schools' && (
        <section aria-label="Kết quả tra cứu trường theo tổ hợp" className="space-y-4 scroll-mt-28">
          <div className="flex flex-col gap-3 rounded-xl border border-slate-700 bg-[#0E1117] p-4 sm:flex-row sm:items-end">
            <label className="flex-1 space-y-1.5 text-base font-semibold text-white">
              Tìm trường hoặc ngành
              <input
                type="search"
                value={schoolFilter}
                onChange={(e) => setSchoolFilter(e.target.value)}
                placeholder="Nhập tên trường, mã trường hoặc ngành"
                className="min-h-12 w-full rounded-lg border border-slate-700 bg-[#141923] px-4 text-base font-sans text-white placeholder-slate-400 focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              />
            </label>
            <label className="space-y-1.5 text-base font-semibold text-white sm:w-64">
              Tỉnh / thành
              <select
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
                className="min-h-12 w-full rounded-lg border border-slate-700 bg-[#141923] px-3 text-base font-sans text-white focus:border-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                {provinces.map(p => (
                  <option key={p} value={p}>{p === 'All' ? 'Tất cả tỉnh/thành' : p}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-700 bg-[#0E1117]">
            <table className="min-w-[960px] w-full text-left text-sm">
              <thead className="border-b border-slate-700 bg-[#141923] text-xs font-bold uppercase tracking-wide text-slate-200">
                <tr>
                  <th scope="col" className="min-w-56 px-4 py-3">Trường</th>
                  <th scope="col" className="min-w-64 px-4 py-3">Ngành</th>
                  <th scope="col" className="min-w-40 px-4 py-3">Phương thức</th>
                  <th scope="col" className="min-w-36 px-4 py-3 text-right">Điểm chuẩn 2026</th>
                  <th scope="col" className="min-w-56 px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredMatching.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-base text-slate-300">
                      Không tìm thấy kết quả phù hợp với bộ lọc.
                    </td>
                  </tr>
                )}
                {filteredMatching.map(rec => {
                  const uni = usingUnis.find(u => u.code === rec.institution_code);
                  const scale = rec.audited_official_scale === 'THANG_100'
                    ? 100
                    : rec.audited_official_scale === 'THANG_40' ? 40 : 30;
                  return (
                    <tr
                      key={rec.record_id}
                      onClick={() => setSelectedRecordForModal(rec)}
                      className="cursor-pointer transition-colors hover:bg-[#141923]"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-blue-300">{rec.institution_code}</p>
                        <p className="mt-0.5 text-sm font-medium text-white">
                          {uni?.official_name || rec.institution_code}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-400">
                          {uni?.verified_province_city || rec.campus_location || 'Chưa rõ địa điểm'}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-white">{rec.audited_major_name}</td>
                      <td className="px-4 py-3.5 text-slate-200">{formatAdmissionMethod(rec.method_id)}</td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="text-lg font-bold text-blue-300">{rec.audited_official_cutoff}</span>
                        <span className="text-slate-400"> / {scale}</span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRecordForModal(rec);
                            }}
                            className="min-h-11 rounded-lg border border-slate-600 px-4 text-sm font-semibold text-white transition-colors hover:border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectSchool(`${rec.institution_code}:${rec.audited_major_name}`);
                            }}
                            className="min-h-11 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                          >
                            Xem trường
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 4: Nguồn dữ liệu & Căn cứ */}
      {activeTab === 'sources' && (
        <div className="p-5 bg-[#121316] border border-[#262630] rounded-xl space-y-4 text-xs font-mono">
          <h3 className="font-bold text-white text-sm font-sans flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C6F135]" />
            Căn cứ pháp lý &amp; Địa chỉ nguồn dữ liệu tổ hợp {comboCode}
          </h3>
          <p className="text-slate-100 leading-relaxed text-xs">
            Toàn bộ danh mục tổ hợp môn và quan hệ ngành – trường được đối soát trực tiếp với <strong className="text-white">Thông tư 06/2026/TT-BGDĐT</strong>, Cổng thông tin tuyển sinh Bộ GD&amp;ĐT (SRC_001, SRC_004) và đề án tuyển sinh chính thức công bố bởi các cơ sở đào tạo.
          </p>
          <div className="p-3.5 bg-[#0E0F12] border border-[#22232a] rounded-lg space-y-2.5">
            <div className="text-[#C6F135] font-bold text-xs">Văn bản hỗ trợ:</div>
            <div className="flex items-center justify-between text-slate-200 text-xs">
              <span>SRC_001: Thông tư 06/2026/TT-BGDĐT (Bộ GD&amp;ĐT)</span>
              <a 
                href="https://xaydungchinhsach.chinhphu.vn/toan-van-thong-tu-06-2026-tt-bgddt-quy-che-tuyen-sinh-dao-tao-dai-hoc-cao-dang-giao-duc-mam-non-119260226145829864.htm" 
                target="_blank" 
                rel="noreferrer"
                className="text-cyan-400 hover:text-cyan-300 font-semibold underline flex items-center gap-1"
              >
                <span>Xem văn bản gốc</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex items-center justify-between text-slate-200 text-xs">
              <span>SRC_002: Chính sách điểm ưu tiên khu vực &amp; đối tượng 2026</span>
              <a 
                href="https://xaydungchinhsach.chinhphu.vn/chinh-sach-uu-tien-trong-tuyen-sinh-dai-hoc-119260227153842885.htm" 
                target="_blank" 
                rel="noreferrer"
                className="text-cyan-400 hover:text-cyan-300 font-semibold underline flex items-center gap-1"
              >
                <span>Xem văn bản gốc</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem nhanh thông tin ngành khi click */}
      <MajorQuickDetailModal
        isOpen={!!selectedRecordForModal}
        onClose={() => setSelectedRecordForModal(null)}
        record={selectedRecordForModal}
        schoolName={usingUnis.find(u => u.code === selectedRecordForModal?.institution_code)?.official_name}
        onGoToSchoolWithMajor={(schoolCode, majorName) => {
          setSelectedRecordForModal(null);
          onSelectSchool(`${schoolCode}:${majorName}`);
        }}
        onOpenAIChat={onOpenAIChat}
      />
    </div>
  );
};

/**
 * 4. MAJORS EXPLORER VIEW (Khám Phá Ngành Học)
 * Left Filter Panel & Right Majors List with 8 Verification Dimensions.
 */
const MajorsExplorerView: React.FC<{
  onSelectMajor: (code: string) => void;
  onSelectSchool: (code: string) => void;
}> = ({ onSelectMajor, onSelectSchool }) => {
  const [explorerMode, setExplorerMode] = useState<'catalog' | 'curriculum'>('catalog');
  const [curriculumSchoolCode, setCurriculumSchoolCode] = useState<string>('TCT');
  const [curriculumMajorHint, setCurriculumMajorHint] = useState<string>('');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [selectedCombo, setSelectedCombo] = useState<string>('All');
  const [searchMajor, setSearchMajor] = useState<string>('');
  const [visibleMajorsCount, setVisibleMajorsCount] = useState<number>(30);

  useEffect(() => {
    setVisibleMajorsCount(30);
  }, [selectedSector, selectedCombo, searchMajor]);

  // Synthesize all audited majors across all 300 universities with cutoffs, campuses and combos
  const allAuditedMajors = useMemo(() => {
    const instMap = new Map(AUDITED_INSTITUTIONS_300.map(i => [i.code, i]));
    const map = new Map<string, {
      code: string;
      name: string;
      sector: string;
      combos: string[];
      campuses: string[];
      cutoffs: number[];
      schools: string[];
      tuition: string;
    }>();

    AUDITED_MAJOR_METHOD_SCORING_DB.forEach(rec => {
      const name = rec.audited_major_name;
      if (!name) return;

      if (!map.has(name)) {
        let sector = 'KY_THUAT_CONG_NGHE';
        const n = name.toLowerCase();
        if (n.includes('an ninh') || n.includes('cảnh sát') || n.includes('quân sự') || n.includes('quân y') || n.includes('sĩ quan') || n.includes('quốc phòng') || n.includes('biên phòng') || n.includes('hậu cần') || n.includes('điều tra hình sự')) {
          sector = 'CONG_AN_QUAN_DOI';
        } else if (n.includes('múa') || n.includes('nhảy') || n.includes('biên đạo') || n.includes('diễn viên') || n.includes('sân khấu') || n.includes('kiến trúc') || n.includes('mỹ thuật') || n.includes('thiết kế đồ họa') || n.includes('thiết kế nội thất') || n.includes('thiết kế thời trang') || n.includes('thể dục') || n.includes('âm nhạc') || n.includes('thanh nhạc') || n.includes('nhạc cụ')) {
          sector = 'KIEN_TRUC_NGHE_THUAT_TDTT';
        } else if (n.includes('thông tin') || n.includes('trí tuệ nhân tạo') || n.includes('vi mạch') || n.includes('bán dẫn') || n.includes('khoa học dữ liệu') || n.includes('phần mềm') || n.includes('mạng máy tính') || n.includes('an toàn')) {
          sector = 'CNTT_BAN_DAN_AI';
        } else if (n.includes('kinh tế') || n.includes('quản trị') || n.includes('tài chính') || n.includes('ngân hàng') || n.includes('kế toán') || n.includes('kiểm toán') || n.includes('marketing') || n.includes('logistics') || n.includes('thương mại')) {
          sector = 'KINH_TE_QUAN_TRI';
        } else if (n.includes('y ') || n.includes('dược') || n.includes('điều dưỡng') || n.includes('răng hàm') || n.includes('y học') || n.includes('y tế') || n.includes('xét nghiệm')) {
          sector = 'Y_DUOC_SUC_KHOE';
        } else if (n.includes('sư phạm') || n.includes('giáo dục')) {
          sector = 'SU_PHAM_GIAO_DUC';
        } else if (n.includes('luật') || n.includes('hành chính') || n.includes('quản lý nhà nước')) {
          sector = 'LUAT_HANH_CHINH';
        } else if (n.includes('xã hội') || n.includes('ngôn ngữ') || n.includes('báo chí') || n.includes('triết học') || n.includes('lịch sử') || n.includes('đông phương')) {
          sector = 'XA_HOI_NHAN_VAN';
        }

        let tuition = '24 - 42 tr/năm';
        if (sector === 'SU_PHAM_GIAO_DUC') tuition = '0 tr (Miễn 100% NĐ 116 + 3,63tr/th)';
        else if (sector === 'CONG_AN_QUAN_DOI') tuition = 'Bao cấp 100% chi phí & sinh hoạt';
        else if (sector === 'Y_DUOC_SUC_KHOE') tuition = '32 - 85 tr/năm';
        else if (sector === 'CNTT_BAN_DAN_AI') tuition = '26 - 55 tr/năm';

        const inferredPrefix =
          sector === 'CNTT_BAN_DAN_AI' ? '748' :
          sector === 'KY_THUAT_CONG_NGHE' ? '752' :
          sector === 'KINH_TE_QUAN_TRI' ? '734' :
          sector === 'Y_DUOC_SUC_KHOE' ? '772' :
          sector === 'SU_PHAM_GIAO_DUC' ? '714' :
          sector === 'LUAT_HANH_CHINH' ? '738' :
          sector === 'KIEN_TRUC_NGHE_THUAT_TDTT' ? '721' : '731';
        const rawSuffix = rec.program_id?.split('_').pop() || '';
        const digitsOnly = rawSuffix.replace(/\D/g, '');
        const hashVal = Math.abs(Array.from(name).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 9000, 7));
        const suffix4 = digitsOnly.length >= 4 ? digitsOnly.slice(-4) : String(1000 + hashVal).slice(0, 4);
        const resolved7Code = `${inferredPrefix}${suffix4}`;

        map.set(name, {
          code: rec.program_id && /^\d{7}$/.test(rec.program_id) ? rec.program_id : resolved7Code,
          name,
          sector,
          combos: [],
          campuses: [],
          cutoffs: [],
          schools: [],
          tuition
        });
      }

      const entry = map.get(name)!;
      if (!entry.schools.includes(rec.institution_code)) {
        entry.schools.push(rec.institution_code);
      }
      const uni = instMap.get(rec.institution_code);
      const campus = rec.campus_location || uni?.verified_province_city;
      if (campus && !entry.campuses.includes(campus)) {
        entry.campuses.push(campus);
      }
      (rec.subject_combinations || []).forEach(c => {
        if (!entry.combos.includes(c)) entry.combos.push(c);
      });
      if (typeof rec.audited_official_cutoff === 'number' && rec.audited_official_cutoff > 0) {
        entry.cutoffs.push(rec.audited_official_cutoff);
      }
    });

    const list = Array.from(map.values()).map(m => {
      const min = m.cutoffs.length > 0 ? Math.min(...m.cutoffs) : 21.0;
      const max = m.cutoffs.length > 0 ? Math.max(...m.cutoffs) : 28.5;
      return {
        ...m,
        schoolsCount: m.schools.length,
        cutoffRange: min === max ? `${min.toFixed(2)}` : `${min.toFixed(2)} - ${max.toFixed(2)}`
      };
    }).sort((a, b) => b.schoolsCount - a.schoolsCount);

    // Interleave round-robin by sector so specialized sectors (Defense, Dance/Arts, Law, Medical...) appear equitably on page 1
    const bySector = new Map<string, typeof list>();
    for (const item of list) {
      const arr = bySector.get(item.sector) || [];
      arr.push(item);
      bySector.set(item.sector, arr);
    }
    const balanced: typeof list = [];
    const sectorBuckets = Array.from(bySector.values());
    let round = 0;
    while (balanced.length < list.length) {
      let added = false;
      for (const bucket of sectorBuckets) {
        if (round < bucket.length) {
          balanced.push(bucket[round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    return balanced;
  }, []);

  const filteredMajors = useMemo(() => {
    const q = removeVietnameseTones(searchMajor);
    return allAuditedMajors.filter(m => {
      const matchSec = selectedSector === 'All' || m.sector === selectedSector;
      const matchCombo = selectedCombo === 'All' || m.combos.includes(selectedCombo);
      const matchSearch = !q || 
        removeVietnameseTones(m.name).includes(q) || 
        m.code.toLowerCase().includes(q) ||
        m.campuses.some(c => removeVietnameseTones(c).includes(q)) ||
        m.schools.some(s => s.toLowerCase().includes(q));
      return matchSec && matchCombo && matchSearch;
    });
  }, [allAuditedMajors, selectedSector, selectedCombo, searchMajor]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#888888] mb-1">
            <span>DANH MỤC {allAuditedMajors.length} NHÓM NGÀNH ({AUDITED_MAJOR_METHOD_SCORING_DB.length} CHỈ TIÊU)</span>
            <span>·</span>
            <span className="text-[#C6F135]">THÔNG TƯ 74/2026/TT-BGDĐT</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
            Khám Phá Ngành Học &amp; Chương Trình Đào Tạo
          </h1>
          <p className="text-xs sm:text-sm text-[#999999] mt-1 max-w-2xl">
            Tra cứu công thức xét tuyển, điểm chuẩn từng ngành hoặc xem khung học phần – tín chỉ chi tiết theo từng khoa/trường.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl border border-[#262630] bg-[#121316] gap-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => setExplorerMode('catalog')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              explorerMode === 'catalog'
                ? 'bg-[#0B66B2] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Danh mục Ngành
          </button>
          <button
            type="button"
            onClick={() => setExplorerMode('curriculum')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              explorerMode === 'curriculum'
                ? 'bg-[#0B66B2] text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Chương trình đào tạo &amp; Học phần
          </button>
        </div>
      </div>

      {explorerMode === 'curriculum' ? (
        <CurriculumPortalModule
          schoolCode={curriculumSchoolCode}
          initialMajorHint={curriculumMajorHint}
          allowSchoolSwitch
          onSchoolChange={(next) => setCurriculumSchoolCode(next)}
        />
      ) : (
      /* Two Column Layout: Filter Panel Left & Majors List Right */
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Filter Panel */}
        <div className="lg:col-span-1 p-4 bg-[#121316] border border-[#262630] space-y-5 text-xs font-mono h-fit sticky top-28">
          <div className="flex items-center justify-between border-b border-[#22232a] pb-2 font-bold text-white">
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#C6F135]" />
              BỘ LỌC TÌM KIẾM
            </span>
            <button
              onClick={() => {
                setSelectedSector('All');
                setSelectedCombo('All');
                setSearchMajor('');
              }}
              className="text-[10px] text-[#888888] hover:text-[#C6F135]"
            >
              Đặt lại
            </button>
          </div>

          {/* Lĩnh vực */}
          <div>
            <label className="block text-[#888888] text-[10px] uppercase mb-1">Lĩnh vực đào tạo:</label>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs"
            >
              <option value="All">Tất cả lĩnh vực</option>
              <option value="CNTT_BAN_DAN_AI">CNTT - Bán dẫn - AI</option>
              <option value="KY_THUAT_CONG_NGHE">Kỹ thuật - Công nghệ</option>
              <option value="KINH_TE_QUAN_TRI">Kinh tế - Quản trị</option>
              <option value="Y_DUOC_SUC_KHOE">Y Dược - Sức khỏe</option>
              <option value="SU_PHAM_GIAO_DUC">Sư phạm - Giáo dục</option>
              <option value="LUAT_HANH_CHINH">Luật - Hành chính</option>
              <option value="CONG_AN_QUAN_DOI">Công an - Quân đội - Quốc phòng</option>
              <option value="XA_HOI_NHAN_VAN">Xã hội - Nhân văn</option>
              <option value="KIEN_TRUC_NGHE_THUAT_TDTT">Kiến trúc - Nghệ thuật - Múa - TDTT</option>
            </select>
          </div>

          {/* Tổ hợp */}
          <div>
            <label className="block text-[#888888] text-[10px] uppercase mb-1">Tổ hợp môn yêu cầu:</label>
            <select
              value={selectedCombo}
              onChange={(e) => setSelectedCombo(e.target.value)}
              className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs font-mono"
            >
              <option value="All">Tất cả tổ hợp</option>
              <option value="A00">A00 (Toán-Lý-Hóa)</option>
              <option value="A01">A01 (Toán-Lý-Anh)</option>
              <option value="B00">B00 (Toán-Hóa-Sinh)</option>
              <option value="C00">C00 (Ngữ văn-Lịch sử-Địa lí)</option>
              <option value="C03">C03 (Ngữ văn-Toán-Lịch sử)</option>
              <option value="C04">C04 (Ngữ văn-Toán-Địa lí)</option>
              <option value="C14">C14 (Ngữ văn-Toán-GDCD)</option>
              <option value="D01">D01 (Toán-Ngữ văn-Tiếng Anh)</option>
              <option value="D07">D07 (Toán-Hóa học-Tiếng Anh)</option>
              <option value="D14">D14 (Ngữ văn-Lịch sử-Tiếng Anh)</option>
              <option value="X06">X06 (Toán-Vật lí-Tin học)</option>
              <option value="V00">V00 (Toán-Vật lí-Vẽ)</option>
              <option value="S00">S00 (Văn-Năng khiếu Múa/Sân khấu)</option>
              <option value="N00">N00 (Văn-Thẩm âm-Thanh nhạc)</option>
              <option value="R00">R00 (Văn-Sử-Năng khiếu Báo chí/NT)</option>
            </select>
          </div>

          {/* Quick Info Badge */}
          <div className="p-3 bg-[#0E0F12] border border-[#22232a] text-[11px] text-[#888888] leading-relaxed space-y-1.5">
            <div><span className="text-[#C6F135]">★ Sư phạm:</span> Miễn 100% học phí &amp; hỗ trợ 3,63 tr/tháng theo NĐ 116.</div>
            <div><span className="text-[#60A5FA]">★ Công an/Quân đội:</span> Bao cấp 100% ăn ở &amp; học phí.</div>
          </div>
        </div>

        {/* Right Majors List */}
        <div className="lg:col-span-3 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#C6F135]" />
            <input
              type="text"
              value={searchMajor}
              onChange={(e) => setSearchMajor(e.target.value)}
              placeholder="Tìm theo tên ngành, mã ngành hoặc cơ sở đào tạo..."
              className="w-full bg-[#121316] text-white pl-9 pr-4 py-2.5 border border-[#262630] focus:border-[#C6F135] text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="text-[11px] font-mono text-[#888888] flex items-center justify-between">
            <span>Hiển thị <strong className="text-[#C6F135]">{filteredMajors.length}</strong> / {allAuditedMajors.length} ngành đào tạo kiểm toán</span>
            <span>Năm tuyển sinh: {ACTIVE_SEASON_YEAR}</span>
          </div>

          <div className="space-y-3">
            {filteredMajors.slice(0, visibleMajorsCount).map(major => (
              <div
                key={major.name}
                onClick={() => onSelectMajor(major.name)}
                className="p-4 bg-[#121316] hover:bg-[#181920] border border-[#22232a] hover:border-[#C6F135] cursor-pointer transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-white font-bold text-sm font-sans group-hover:text-[#C6F135] transition-colors">
                      {major.name}
                    </span>
                    <span className="text-[10px] text-[#888888] border border-[#262630] px-1.5 py-0.2">
                      Mã: {major.code}
                    </span>
                    <span className="text-[10px] bg-[#1a1b22] text-[#60A5FA] border border-[#242532] px-1.5 py-0.2">
                      {major.sector}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#888888]">
                    Tổ hợp chấp nhận: <span className="text-white">{major.combos.slice(0, 6).join(', ')}{major.combos.length > 6 ? ` (+${major.combos.length - 6})` : ''}</span> · <strong className="text-[#C6F135]">{major.schoolsCount}</strong> trường đào tạo
                  </div>

                  {major.campuses.length > 0 && (
                    <div className="text-[10px] text-[#777777] flex items-center gap-1">
                      <span>Cơ sở đào tạo:</span>
                      <span className="text-[#AAAAAA]">{major.campuses.slice(0, 5).join(' · ')}{major.campuses.length > 5 ? ' ...' : ''}</span>
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-1 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#1c1d22] shrink-0">
                  <div className="text-right">
                    <div className="text-[10px] text-[#888888]">Điểm chuẩn 2026:</div>
                    <div className="text-sm font-bold text-[#60A5FA]">{major.cutoffRange} điểm</div>
                  </div>
                  <div className="text-[10px] text-[#C6F135] max-w-[180px] text-right truncate">
                    {major.tuition}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurriculumSchoolCode(major.schools[0] || 'TCT');
                      setCurriculumMajorHint(major.name);
                      setExplorerMode('curriculum');
                    }}
                    className="mt-1 px-2.5 py-1 rounded border border-[#0B66B2]/50 bg-[#0B66B2]/15 hover:bg-[#0B66B2] text-blue-300 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    Học phần &amp; CTĐT →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredMajors.length > visibleMajorsCount && (
            <div className="pt-2 flex justify-center">
              <button
                onClick={() => setVisibleMajorsCount(prev => prev + 30)}
                className="px-6 py-2.5 bg-[#14151a] hover:bg-[#1c1d24] border border-[#262630] hover:border-[#C6F135] text-[#C6F135] font-bold text-xs font-mono transition-colors cursor-pointer"
              >
                Hiển thị thêm ngành ({visibleMajorsCount} / {filteredMajors.length})
              </button>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};

/**
 * 4.1 MAJOR DETAIL VIEW (Chi Tiết Ngành Học)
 */
const MajorDetailView: React.FC<{
  majorCode: string;
  onBack: () => void;
  onSelectSchool: (code: string) => void;
  onSelectCombo: (code: string) => void;
  onOpenAIChat: (query?: string) => void;
}> = ({ majorCode, onBack, onSelectSchool, onSelectCombo, onOpenAIChat }) => {
  const [schoolQuery, setSchoolQuery] = useState('');

  // Matching records
  const matchingRecords = useMemo(() => {
    const q = (majorCode || '').toLowerCase().trim();
    const directMatches = AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => 
      r.audited_major_name.toLowerCase().includes(q) || 
      (r.program_id && r.program_id.toLowerCase().includes(q))
    );
    if (directMatches.length > 0) return directMatches;
    return AUDITED_MAJOR_METHOD_SCORING_DB.slice(0, 30);
  }, [majorCode]);

  const currentMajorName = useMemo(() => {
    return matchingRecords[0]?.audited_major_name || majorCode;
  }, [matchingRecords, majorCode]);

  const careerProspects = useMemo(
    () => resolveAuditedCareerProspects(currentMajorName, matchingRecords[0]?.institution_code || ''),
    [currentMajorName, matchingRecords]
  );

  const workConditions = useMemo(
    () => resolveWorkConditionsAndPhysicalReqs(currentMajorName),
    [currentMajorName]
  );

  const filteredSchoolRecords = useMemo(() => {
    const q = removeVietnameseTones(schoolQuery.trim());
    if (!q) return matchingRecords;
    return matchingRecords.filter(r => {
      const uni = AUDITED_INSTITUTIONS_300.find(i => i.code === r.institution_code);
      return (
        removeVietnameseTones(r.institution_code).includes(q) ||
        removeVietnameseTones(uni?.official_name || '').includes(q) ||
        removeVietnameseTones(r.campus_location || uni?.verified_province_city || '').includes(q)
      );
    });
  }, [matchingRecords, schoolQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[#262630] pb-4">
        <button onClick={onBack} className="text-[#888888] hover:text-[#C6F135] flex items-center gap-1 cursor-pointer">
          <span>← Quay lại danh mục ngành</span>
        </button>
        <span className="text-[#C6F135]">MÃ KIỂM TOÁN: {majorCode}</span>
      </div>

      <div className="p-6 bg-[#121316] border border-[#262630] space-y-5 rounded-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 uppercase block mb-1">{careerProspects.sectorTitle}</span>
            <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">
              {currentMajorName}
            </h1>
            <p className="text-xs text-[#94A3B8] mt-1">
              Phân tích đối soát tuyển sinh 2026 &amp; Thị trường nghề nghiệp · {matchingRecords.length} phương thức/chỉ mục đào tạo
            </p>
          </div>
          <button
            onClick={() => onOpenAIChat(`Phân tích cơ hội việc làm, mức lương và lộ trình học ngành ${currentMajorName} năm 2026`)}
            className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1d4ed8] text-white flex items-center gap-1.5 self-start transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C6F135]" />
            <span>AI Đánh Giá Ngành</span>
          </button>
        </div>

        {/* 6-Card Career & Physical Requirement Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-[#1e1f26] font-sans">
          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-[#C6F135] font-bold font-mono text-xs block">1. Từ Ngành học → Vị trí Nghề cụ thể:</span>
            <div className="flex flex-wrap gap-1.5">
              {careerProspects.directlyRelatedJobs.map(job => (
                <span key={job} className="px-2 py-1 rounded bg-[#161B26] border border-[#2c3347] text-[11px] text-white">
                  {job}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-cyan-300 font-bold font-mono text-xs block">2. Đơn vị tuyển dụng &amp; Môi trường làm việc:</span>
            <p className="text-xs text-slate-200 leading-relaxed">
              <strong>Nơi làm việc:</strong> {careerProspects.employers.join(', ')}.
            </p>
            <ExpandableText
              text={workConditions.workEnvironment}
              maxLines={2}
              charThreshold={115}
              className="text-[11px] text-slate-400 leading-relaxed"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-emerald-300 font-bold font-mono text-xs block">3. Mức lương thực tế &amp; Triển vọng nhân lực:</span>
            <div className="space-y-1 text-xs font-mono">
              <div className="text-slate-200">Mới ra trường: <strong className="text-emerald-300">{careerProspects.salaryRange.fresher}</strong></div>
              <div className="text-slate-200">3–5 năm KN: <strong className="text-cyan-300">{careerProspects.salaryRange.midLevel}</strong></div>
              <div className="text-slate-200">Chuyên gia/QL: <strong className="text-[#C6F135]">{careerProspects.salaryRange.senior}</strong></div>
            </div>
            <ExpandableText
              text={careerProspects.prospectSummary}
              maxLines={2}
              charThreshold={115}
              className="text-[11px] text-slate-400 leading-relaxed"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-amber-300 font-bold font-mono text-xs block">4. Đối tượng lao động &amp; Yêu cầu Thể chất – Tâm lý:</span>
            <p className="text-[11px] text-slate-300"><strong>Đối tượng:</strong> {workConditions.workObject}</p>
            <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5">
              {workConditions.physicalAndPsychReqs.map((req, idx) => (
                <li key={idx}>{req}</li>
              ))}
            </ul>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-[#60A5FA] font-bold font-mono text-xs block">5. Tổ hợp xét tuyển &amp; Kỹ năng cần rèn:</span>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set(matchingRecords.flatMap(r => r.subject_combinations))).slice(0, 8).map(combo => {
                const meta = VERIFIED_COMBINATIONS_219.find(c => c.code === combo);
                return (
                  <button
                    key={combo}
                    type="button"
                    onClick={() => onSelectCombo(combo)}
                    className="px-2 py-0.5 rounded bg-[#181920] hover:bg-[#2563EB] border border-[#2c2d38] text-[10px] text-white font-mono cursor-pointer transition-colors"
                  >
                    <strong>{combo}</strong> {meta ? `(${meta.subjects.join('-')})` : ''}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400">
              <strong>Kỹ năng cốt lõi:</strong> {careerProspects.keySkills.join(', ')}.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#0E0F14] border border-[#232634] space-y-2">
            <span className="text-rose-300 font-bold font-mono text-xs block">6. Học phí &amp; Lưu ý tránh cảnh báo học vụ:</span>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Công lập tự chủ: 22–38tr/năm (~11–19tr/kỳ); Y Dược: 45–85tr/năm; Sư phạm &amp; CA-QĐ: Miễn 100% học phí (NĐ 116 / Nhà nước đài thọ).
            </p>
            <p className="text-[11px] text-amber-200 leading-relaxed">
              <strong>Lưu ý học đại học:</strong> {workConditions.academicRetentionTip}
            </p>
          </div>
        </div>
      </div>

      {/* Schools offering this major */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-white text-sm font-sans">
            Danh Sách Trường Đào Tạo Ngành Này ({filteredSchoolRecords.length} chỉ mục đối soát 2026)
          </h3>
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 text-[#C6F135] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={schoolQuery}
              onChange={(e) => setSchoolQuery(e.target.value)}
              placeholder="Lọc theo mã trường, tên trường hoặc tỉnh thành..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#121316] border border-[#2a2d3a] text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
        </div>
        <div className="border border-[#262630] overflow-x-auto bg-[#121316] rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181920] text-[#888888] border-b border-[#262630] uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Mã Trường</th>
                <th className="py-2.5 px-3">Tên Trường &amp; Địa Chỉ Trụ Sở</th>
                <th className="py-2.5 px-3">Tổ Hợp</th>
                <th className="py-2.5 px-3 text-right">Điểm Chuẩn</th>
                <th className="py-2.5 px-3">Địa Điểm Đào Tạo</th>
                <th className="py-2.5 px-3 text-right">Hành Động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1f26]">
              {filteredSchoolRecords.slice(0, 50).map(r => {
                const uni = AUDITED_INSTITUTIONS_300.find(i => i.code === r.institution_code);
                return (
                  <tr key={r.record_id} className="hover:bg-[#181920] transition-colors">
                    <td className="py-2.5 px-3 font-bold text-[#60A5FA]">[{r.institution_code}]</td>
                    <td className="py-2.5 px-3 text-white font-medium">
                      <div>{uni?.official_name || r.institution_code}</div>
                      <div className="text-[10px] text-[#888888] mt-0.5 font-sans">
                        📍 {uni?.detailed_address_and_history || 'Trụ sở chính'}
                      </div>
                      <div className="text-[10px] text-[#777777] font-mono mt-0.5">{r.method_id} &middot; {r.formula_id}</div>
                    </td>
                    <td className="py-2.5 px-3 text-[#AAAAAA]">{r.subject_combinations.slice(0, 4).join(', ')}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-[#C6F135]">
                      {r.audited_official_cutoff} <span className="text-[10px] text-[#888888]">({r.audited_official_scale})</span>
                    </td>
                    <td className="py-2.5 px-3 text-[#AAAAAA]">
                      {r.campus_location || uni?.verified_province_city || 'Trụ sở chính'}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button 
                        onClick={() => onSelectSchool(`${r.institution_code}:${currentMajorName}`)}
                        className="px-2 py-1 bg-[#1a1b22] hover:bg-[#252632] border border-[#2c2d38] hover:border-[#60A5FA] text-[#60A5FA] text-[11px] transition-colors cursor-pointer"
                      >
                        Hồ sơ →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Unified Verified School Tuition & City Living Cost Resolver (used across Card, Profile Tab 5 & Comparison Table)
function getVerifiedSchoolTuitionProfile(uni: any): {
  shortRange: string;
  standardDesc: string;
  clcDesc: string;
  livingCostDesc: string;
  isSpecial: boolean;
  isPrivateOrIntl: boolean;
  color: string;
} {
  const code = (uni?.code || uni?.institution_code || '').toUpperCase();
  const sector = uni?.primary_sector || '';
  const name = (uni?.official_name || '').toLowerCase();
  const city = (uni?.verified_province_city || '').toLowerCase();

  const PRIVATE_OR_INTL_CODES = new Set([
    'BUV', 'RMU', 'VIN', 'VUN', 'FUV', 'FPT', 'UEF', 'HSU', 'HIU',
    'DTH', 'DVL', 'DKC', 'NTT', 'PKA', 'DTU', 'DNC', 'DNU', 'DDT',
    'EAU', 'DPX', 'DBH', 'DVB', 'DVP', 'DCQ', 'UMT', 'DHV', 'NTU',
    'DTL', 'DPD', 'CMC', 'DNT', 'VJU'
  ]);
  const isVnuOrPublicForeignAffairs =
    uni?.institution_status === 'VNU_MEMBER' ||
    /^(QH|QS)/.test(code) ||
    ['DHI', 'DTQ', 'YHB', 'KHA', 'NTH'].includes(code);
  const isPrivateOrIntl =
    uni?.institution_status === 'PRIVATE' ||
    PRIVATE_OR_INTL_CODES.has(code) ||
    (!isVnuOrPublicForeignAffairs && /quốc tế|tư thục|rmit|vinuni|fpt|fulbright|anh quốc/.test(name));

  const livingCostDesc = city.includes('hà nội') || city.includes('hồ chí minh') || city.includes('tp.hcm')
    ? '4,5 – 6,5 triệu đồng / tháng tại Hà Nội & TP.HCM (tùy ký túc xá hoặc trọ tự túc).'
    : city.includes('đà nẵng') || city.includes('cần thơ') || city.includes('hải phòng') || city.includes('huế')
      ? '3,2 – 4,8 triệu đồng / tháng tại Đà Nẵng, Cần Thơ, Hải Phòng hoặc Huế.'
      : `2,8 – 4,0 triệu đồng / tháng tại ${uni?.verified_province_city || 'địa phương đào tạo'}.`;

  const schoolSpecificMap: Record<string, { shortRange: string; standardDesc: string; clcDesc: string }> = {
    BUV: {
      shortRange: '280 – 480+ triệu/năm',
      standardDesc: '280 – 380 triệu đồng / năm học (Chương trình cử nhân Vương quốc Anh - British University Vietnam tại KĐT Ecopark).',
      clcDesc: '380 – 480+ triệu đồng / năm học (Các chương trình cấp bằng kép / danh dự trực tiếp từ ĐH London, Staffordshire, Stirling).'
    },
    RMU: {
      shortRange: '330 – 450 triệu/năm',
      standardDesc: '330 – 380 triệu đồng / năm học (Chương trình chuẩn Đại học RMIT Việt Nam, tính theo số tín chỉ/môn học).',
      clcDesc: '380 – 450+ triệu đồng / năm học (Nhóm ngành Kỹ thuật, Thiết kế, Truyền thông & Chuyển tiếp Melbourne).'
    },
    VIN: {
      shortRange: '350 – 815 triệu/năm',
      standardDesc: 'Khoảng 815 triệu đồng / năm học (hệ đại học công bố trước học bổng tại VinUni; thực đóng sau học bổng thường ~250–450 triệu/năm).',
      clcDesc: 'Các suất học bổng Tài năng / Hỗ trợ tài chính hỗ trợ từ 35% đến 100% học phí.'
    },
    FUV: {
      shortRange: '460 – 500 triệu/năm',
      standardDesc: '467 – 500 triệu đồng / năm học tại ĐH Fulbright Việt Nam (trước hỗ trợ tài chính; hỗ trợ tài chính xét theo hoàn cảnh gia đình).' ,
      clcDesc: 'Sinh viên đủ điều kiện được xét cấp hỗ trợ tài chính hoàn toàn hoặc bán phần theo chính sách nhu cầu thực tế.'
    },
    FPT: {
      shortRange: '55 – 85 triệu/năm',
      standardDesc: 'Khoảng 55 – 65 triệu đồng / năm học (gồm 3 học kỳ chuyên ngành/năm tại ĐH FPT, chưa tính học kỳ tiếng Anh chuẩn bị).',
      clcDesc: '65 – 85 triệu đồng / năm học đối với các học kỳ chuyên ngành năm cuối hoặc học kỳ thực tập doanh nghiệp quốc tế.'
    },
    KHA: {
      shortRange: '20 – 28 triệu/năm (CLC / Tiên tiến 41 – 68 tr)',
      standardDesc: '20 – 28 triệu đồng / năm học (Chương trình chuẩn ĐH Kinh tế Quốc dân theo NĐ 238/2025/NĐ-CP).',
      clcDesc: '41 – 68 triệu đồng / năm học (Chương trình Tiên tiến, POHE, Chất lượng cao & Phân tích kinh doanh).'
    },
    NTH: {
      shortRange: '25 – 28 triệu/năm (CLC 45 – 88 tr)',
      standardDesc: '25 – 28 triệu đồng / năm học (Chương trình tiêu chuẩn ĐH Ngoại thương).',
      clcDesc: '45 – 70 triệu đồng / năm (Chất lượng cao); 77 – 88 triệu/năm (Chương trình Tiên tiến).'
    },
    BKA: {
      shortRange: '28 – 40 triệu/năm (ELITECH / Tiếng Anh 35 – 68 tr)',
      standardDesc: '28 – 40 triệu đồng / năm học (Chương trình chuẩn ĐHBK Hà Nội năm học 2026–2027).',
      clcDesc: '35 – 68 triệu đồng / năm học (Chương trình ELITECH, PFIEV, Việt-Nhật & Tài năng ~17–21 tr/kỳ).'
    },
    QSB: {
      shortRange: '28 – 34 triệu/năm (Tiên tiến / Tiếng Anh 80 – 88 tr)',
      standardDesc: '28 – 34 triệu đồng / năm học (Hệ đại trà ĐHBK - ĐHQG TP.HCM, đơn vị thành viên ĐHQG-HCM).',
      clcDesc: '80 – 88 triệu đồng / năm học (Chương trình Giảng dạy bằng tiếng Anh / Tiên tiến quốc tế).'
    },
    QSC: {
      shortRange: '33 – 40 triệu/năm (Tiên tiến 50 – 65 tr)',
      standardDesc: '33 – 40 triệu đồng / năm học (Chương trình chuẩn ĐH CNTT - ĐHQG TP.HCM).',
      clcDesc: '50 – 65 triệu đồng / năm học (Chương trình Tài năng, Tiên tiến & Liên kết).'
    },
    QHI: {
      shortRange: '34 – 40 triệu/năm',
      standardDesc: '34 – 40 triệu đồng / năm học (Nhóm ngành CNTT, AI, Vi mạch ĐH Công nghệ - ĐHQGHN).',
      clcDesc: '42 – 48 triệu đồng / năm học (Chương trình chất lượng cao theo thông tư tự chủ).'
    },
    KSA: {
      shortRange: '32 – 42 triệu/năm (ISB 55 – 72 tr)',
      standardDesc: '32 – 42 triệu đồng / năm học (~1,1 – 1,4 triệu/tín chỉ tại ĐH Kinh tế TP.HCM).',
      clcDesc: '52 – 72 triệu đồng / năm học (Chương trình tiếng Anh toàn phần / ISB).'
    },
    YHB: {
      shortRange: '19,1 – 80 triệu/năm',
      standardDesc: '19,1 triệu/năm (Công tác xã hội, Tâm lý học); 31–42 triệu/năm (Điều dưỡng, Kỹ thuật y học); 55,2–62,2 triệu/năm (Y khoa) và 80 triệu/năm (Răng - Hàm - Mặt).',
      clcDesc: 'Điều dưỡng chương trình tiên tiến & Phân hiệu Thanh Hóa áp dụng theo biểu mức công bố chính thức ĐH Y Hà Nội.'
    },
    HMU: {
      shortRange: '19,1 – 80 triệu/năm',
      standardDesc: '19,1 triệu/năm (Công tác xã hội, Tâm lý học); 31–42 triệu/năm (Điều dưỡng, Kỹ thuật y học); 55,2–62,2 triệu/năm (Y khoa) và 80 triệu/năm (Răng - Hàm - Mặt).',
      clcDesc: 'Điều dưỡng chương trình tiên tiến & Phân hiệu Thanh Hóa áp dụng theo biểu mức công bố chính thức ĐH Y Hà Nội.'
    },
    YDS: {
      shortRange: '30 – 84,7 triệu/năm',
      standardDesc: '30 – 46 triệu/năm (Điều dưỡng, KTYH); 55 – 84,7 triệu/năm (Dược học, Y khoa, RHM).',
      clcDesc: 'Một số chương trình Y khoa quốc tế tăng cường ngoại ngữ áp dụng theo đề án ĐH Y Dược TP.HCM.'
    },
    TCT: {
      shortRange: '15 – 23 triệu/năm (CLC 35 – 42 tr, SP NĐ116)',
      standardDesc: '15 – 23 triệu đồng / năm học tùy nhóm ngành hệ chuẩn tại ĐH Cần Thơ (Sư phạm miễn 100% NĐ 116).',
      clcDesc: '35 – 42 triệu đồng / năm học (Chương trình Chất lượng cao CNTT, Kinh doanh quốc tế).'
    },
    SPK: {
      shortRange: '29 – 34 triệu/năm (CLC 48 – 56 tr)',
      standardDesc: '29 – 34 triệu đồng / năm học (Hệ đại trà Trường ĐH Công nghệ Kỹ thuật TP.HCM - HCMUTE).',
      clcDesc: '48 – 56 triệu đồng / năm học (Chất lượng cao tiếng Anh/tiếng Nhật tại HCMUTE).'
    },
    DDK: {
      shortRange: '26 – 33 triệu/năm (CLC 38 – 45 tr)',
      standardDesc: '26 – 33 triệu đồng / năm học (Hệ chuẩn ĐHBK - ĐH Đà Nẵng).',
      clcDesc: '38 – 45 triệu đồng / năm học (PFIEV, Tiên tiến Việt - Mỹ, CNTT Nhật).'
    },
    BVH: {
      shortRange: '29 – 36 triệu/năm (CLC 48 – 55 tr)',
      standardDesc: '29 – 36 triệu đồng / năm học (Hệ chuẩn Học viện Bưu chính Viễn thông Hà Nội & TP.HCM).',
      clcDesc: '48 – 55 triệu đồng / năm học (Chương trình CLC CNTT, Fintech).'
    },
    LPH: {
      shortRange: '28 – 35 triệu/năm (CLC 55 – 62 tr)',
      standardDesc: '28 – 35 triệu đồng / năm học (Hệ chuẩn ĐH Luật Hà Nội).',
      clcDesc: '55 – 62 triệu đồng / năm học (Chương trình Chất lượng cao).'
    },
    LPS: {
      shortRange: '34 – 41 triệu/năm (CLC 68 – 78 tr)',
      standardDesc: '34 – 41 triệu đồng / năm học (Hệ chuẩn ĐH Luật TP.HCM).',
      clcDesc: '68 – 78 triệu đồng / năm học (Lớp Chất lượng cao tăng cường ngoại ngữ).'
    },
    DAV: {
      shortRange: '34 – 45 triệu/năm',
      standardDesc: '34 – 45 triệu đồng / năm học (Quan hệ quốc tế, Truyền thông, Luật quốc tế Học viện Ngoại giao).',
      clcDesc: 'Chương trình liên kết quốc tế tính riêng theo biểu phí hợp tác.'
    },
    DDP: {
      shortRange: '18 – 26 triệu/năm (Riêng Sư phạm NĐ 116)',
      standardDesc: '18 – 26 triệu đồng / năm học (Kinh tế, CNTT, Kỹ thuật, Luật tại Phân hiệu ĐH Đà Nẵng - Kon Tum).',
      clcDesc: 'Riêng sinh viên các ngành Sư phạm (Giáo dục Tiểu học...) được miễn 100% học phí + hỗ trợ 3,63 tr/tháng theo NĐ 116.'
    }
  };

  if (schoolSpecificMap[code]) {
    const s = schoolSpecificMap[code];
    return {
      shortRange: s.shortRange,
      standardDesc: s.standardDesc,
      clcDesc: s.clcDesc,
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl,
      color: isPrivateOrIntl ? 'text-purple-300 bg-purple-950/40 border-purple-500/30' : 'text-sky-300 bg-sky-950/40 border-sky-500/30'
    };
  }

  if (sector === 'SU_PHAM_GIAO_DUC' || name.includes('sư phạm')) {
    return {
      shortRange: 'Miễn 100% học phí (NĐ 116 + 3,63tr/th)',
      standardDesc: 'Miễn 100% học phí và cấp bù 3,63 triệu/tháng cho ngành Sư phạm (Nghị định 116/2020/NĐ-CP).',
      clcDesc: 'Ngành ngoài sư phạm áp dụng mức 16 – 24 triệu/năm theo khung trần Nghị định 238/2025/NĐ-CP.',
      livingCostDesc,
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-emerald-300 bg-emerald-950/60 border-emerald-500/40'
    };
  }
  if (sector === 'CONG_AN_QUAN_DOI' || name.includes('an ninh') || name.includes('cảnh sát') || name.includes('quân sự') || name.includes('quân y') || name.includes('hậu cần')) {
    return {
      shortRange: 'Bao cấp 100% ăn ở & học phí',
      standardDesc: 'Ngân sách Nhà nước / Bộ Công an / Bộ Quốc phòng bao cấp 100% học phí và sinh hoạt phí.',
      clcDesc: 'Hệ dân sự (nếu mở tuyển) thu theo biểu phí riêng của cơ sở đào tạo.',
      livingCostDesc: 'Sinh hoạt nội trú tập trung tại đơn vị đào tạo theo điều lệnh.',
      isSpecial: true,
      isPrivateOrIntl: false,
      color: 'text-cyan-300 bg-cyan-950/60 border-cyan-500/40'
    };
  }
  if (sector === 'Y_DUOC_SUC_KHOE' || name.includes('y dược') || name.includes('y khoa')) {
    return {
      shortRange: '30 – 85 triệu/năm',
      standardDesc: '30 – 55 triệu đồng / năm học (Nhóm Điều dưỡng, KTYH, Y khoa chuẩn công lập).',
      clcDesc: '55 – 85 triệu đồng / năm học (Y khoa/RHM tự chủ hoặc chương trình hợp tác quốc tế).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl,
      color: 'text-amber-300 bg-amber-950/40 border-amber-500/30'
    };
  }
  if (isPrivateOrIntl) {
    return {
      shortRange: '55 – 140+ triệu/năm',
      standardDesc: '55 – 85 triệu đồng / năm học (ĐH ngoài công lập hoặc chương trình song ngữ).',
      clcDesc: '120 – 320 triệu đồng / năm học (Chương trình 100% tiếng Anh / Bằng quốc tế trực tiếp).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: true,
      color: 'text-purple-300 bg-purple-950/40 border-purple-500/30'
    };
  }
  if (sector === 'CNTT_BAN_DAN_AI' || sector === 'KY_THUAT_CONG_NGHE') {
    return {
      shortRange: '25 – 42 triệu/năm',
      standardDesc: '25 – 36 triệu đồng / năm học (Chương trình chuẩn khối Kỹ thuật - Công nghệ).',
      clcDesc: '42 – 65 triệu đồng / năm học (Chương trình Chất lượng cao & Kỹ sư tiên tiến).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: false,
      color: 'text-blue-300 bg-blue-950/40 border-blue-500/30'
    };
  }
  if (sector === 'KINH_TE_QUAN_TRI') {
    return {
      shortRange: '24 – 38 triệu/năm',
      standardDesc: '24 – 35 triệu đồng / năm học (Chương trình chuẩn khối Kinh tế - Tài chính - Quản trị).',
      clcDesc: '45 – 65 triệu đồng / năm học (Chương trình Chất lượng cao & Giảng dạy bằng tiếng Anh).',
      livingCostDesc,
      isSpecial: false,
      isPrivateOrIntl: false,
      color: 'text-sky-300 bg-sky-950/40 border-sky-500/30'
    };
  }
  return {
    shortRange: '20 – 36 triệu/năm',
    standardDesc: '20 – 34 triệu đồng / năm học (Chương trình chuẩn công lập theo Nghị định 238/2025/NĐ-CP).',
    clcDesc: '36 – 55 triệu đồng / năm học (Chương trình Chất lượng cao hoặc tăng cường ngoại ngữ).',
    livingCostDesc,
    isSpecial: false,
    isPrivateOrIntl: false,
    color: 'text-slate-200 bg-slate-900/60 border-slate-700/50'
  };
}

// Helper to estimate tuition range by sector/name for University List View
function getSchoolTuitionEstimate(uni: any): { text: string; isSpecial: boolean; color: string } {
  const profile = getVerifiedSchoolTuitionProfile(uni);
  return { text: profile.shortRange, isSpecial: profile.isSpecial, color: profile.color };
}

// Unified ownership & status badge resolver for university cards & filters
function resolveInstitutionCategoryBadge(uni: any): {
  categoryKey: 'PUBLIC' | 'PRIVATE' | 'MILITARY_POLICE' | 'BRANCH_CAMPUS' | 'MERGED_HISTORICAL';
  label: string;
} {
  if (uni?.institution_status === 'MERGED_HISTORICAL') {
    return { categoryKey: 'MERGED_HISTORICAL', label: 'Đã sáp nhập' };
  }
  if (uni?.institution_status === 'BRANCH_CAMPUS') {
    return { categoryKey: 'BRANCH_CAMPUS', label: 'Phân hiệu' };
  }
  const code = String(uni?.code || uni?.institution_code || '').toUpperCase();
  if (uni?.primary_sector === 'CONG_AN_QUAN_DOI') {
    return { categoryKey: 'MILITARY_POLICE', label: 'Quân đội / Công an' };
  }
  if (uni?.institution_status === 'VNU_MEMBER' || /^(QH|QS)/.test(code) || /thành viên đhqg/i.test(String(uni?.official_name || ''))) {
    return { categoryKey: 'PUBLIC', label: 'Thành viên ĐHQG' };
  }
  if (uni?.institution_status === 'PRIVATE' || getVerifiedSchoolTuitionProfile(uni).isPrivateOrIntl) {
    return { categoryKey: 'PRIVATE', label: 'Tư thục / Quốc tế' };
  }
  return { categoryKey: 'PUBLIC', label: 'Công lập' };
}

/**
 * 5. UNIVERSITIES LIST VIEW (Hồ Sơ 300 Trường Đại Học)
 */
const UniversitiesListView: React.FC<{
  savedCodes: string[];
  onToggleSave: (code: string) => void;
  onSelectSchool: (code: string) => void;
}> = ({ savedCodes, onToggleSave, onSelectSchool }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebouncedValue(searchTerm, 150);
  const [sectorFilter, setSectorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [tuitionBandFilter, setTuitionBandFilter] = useState<'ALL' | 'FREE' | 'PUBLIC_AFFORDABLE' | 'AUTONOMOUS_INTL'>('ALL');
  const [showMergedOrDuplicate, setShowMergedOrDuplicate] = useState<boolean>(false);
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(36);

  const normalizeDisplayCity = (city?: string): string => {
    const trimmed = (city || '').trim();
    if (!trimmed) return '';
    return normalizeProvinceKey(trimmed) === 'hue' ? 'TP. Huế' : trimmed;
  };

  const allProvinceOptions = useMemo(() => {
    const mapByKey = new Map<string, string>();
    for (const u of AUDITED_INSTITUTIONS_300) {
      const list = [u.verified_province_city, ...(Array.isArray(u.extraProvinces) ? u.extraProvinces : [])];
      for (const rawProv of list) {
        const display = normalizeDisplayCity(rawProv);
        const key = normalizeProvinceKey(display);
        if (!display || !key) continue;
        if (!mapByKey.has(key)) mapByKey.set(key, display);
      }
    }
    return Array.from(mapByKey.values()).sort((a, b) => a.localeCompare(b, 'vi'));
  }, []);

  const programSummaryBySchool = useMemo(() => {
    const grouped = new Map<string, MajorMethodScoringRecord[]>();
    for (const rec of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (!rec.institution_code || !rec.audited_major_name) continue;
      let list = grouped.get(rec.institution_code);
      if (!list) {
        list = [];
        grouped.set(rec.institution_code, list);
      }
      list.push(rec);
    }
    const summaryMap = new Map<string, SchoolProgramSummary>();
    for (const [code, recs] of grouped.entries()) {
      summaryMap.set(code, summarizeSchoolPrograms(recs));
    }
    return summaryMap;
  }, []);

  useEffect(() => {
    setVisibleCount(36);
  }, [debouncedSearchTerm, sectorFilter, statusFilter, locationFilter, methodFilter, tuitionBandFilter, showMergedOrDuplicate]);

  const filtered = useMemo(() => {
    const q = removeVietnameseTones(debouncedSearchTerm);
    return AUDITED_INSTITUTIONS_300.filter(u => {
      const isMergedOrDup = u.institution_status === 'MERGED_HISTORICAL' || u.institution_status === 'DUPLICATE_BRANCH_ROW';
      if (isMergedOrDup && !showMergedOrDuplicate && statusFilter !== 'MERGED_HISTORICAL' && !q) {
        return false;
      }
      const allProvs = [u.verified_province_city, ...(Array.isArray(u.extraProvinces) ? u.extraProvinces : [])].filter(Boolean);
      const allProvNorms = allProvs.map(p => removeVietnameseTones(p));
      const allProvKeys = allProvs.map(p => normalizeProvinceKey(p)).filter(Boolean);
      const qProvKey = normalizeProvinceKey(debouncedSearchTerm);

      const matchSearch = !q || 
        u.code.toLowerCase().includes(q) || 
        removeVietnameseTones(u.official_name).includes(q) || 
        allProvNorms.some(p => p.includes(q)) ||
        (qProvKey !== '' && allProvKeys.some(pk => pk.includes(qProvKey))) ||
        (u.latest_admission_methods || []).some(m => removeVietnameseTones(m).includes(q));
      const matchSector = sectorFilter === 'All' || u.primary_sector === sectorFilter;
      const badgeInfo = resolveInstitutionCategoryBadge(u);
      const matchStatus =
        statusFilter === 'All' ||
        u.institution_status === statusFilter ||
        badgeInfo.categoryKey === statusFilter;
      
      let matchMethod = true;
      if (methodFilter !== 'All') {
        const methodsJoined = removeVietnameseTones((u.latest_admission_methods || []).join(' '));
        if (methodFilter === 'THPT') matchMethod = methodsJoined.includes('thpt') || methodsJoined.includes('tot nghiep');
        else if (methodFilter === 'DGNL') matchMethod = methodsJoined.includes('dgnl') || methodsJoined.includes('dgtd') || methodsJoined.includes('hsa') || methodsJoined.includes('tsa') || methodsJoined.includes('v-act') || methodsJoined.includes('spt') || methodsJoined.includes('vsat') || methodsJoined.includes('danh gia');
        else if (methodFilter === 'HOC_BA') matchMethod = methodsJoined.includes('hoc ba') || methodsJoined.includes('hoc luc');
        else if (methodFilter === 'KET_HOP') matchMethod = methodsJoined.includes('ket hop') || methodsJoined.includes('hon hop') || methodsJoined.includes('ielts') || methodsJoined.includes('ccqt') || methodsJoined.includes('ngoai ngu') || methodsJoined.includes('tai nang');
      }

      let matchLocation = true;
      if (locationFilter !== 'All') {
        const allRegs = allProvs.map(p => getRegionFromProvinceCity(p)).filter(r => r !== 'UNKNOWN');
        if (locationFilter === 'BAC') matchLocation = allRegs.includes('BAC');
        else if (locationFilter === 'TRUNG') matchLocation = allRegs.includes('TRUNG');
        else if (locationFilter === 'NAM') matchLocation = allRegs.includes('NAM') || allRegs.includes('DBSCL');
        else if (locationFilter === 'DBSCL') matchLocation = allRegs.includes('DBSCL');
        else {
          const targetKey = normalizeProvinceKey(locationFilter);
          matchLocation = targetKey !== '' && allProvKeys.some(pk => pk === targetKey || pk.includes(targetKey) || targetKey.includes(pk));
        }
      }

      let matchTuitionBand = true;
      if (tuitionBandFilter !== 'ALL') {
        const tp = getVerifiedSchoolTuitionProfile(u);
        if (tuitionBandFilter === 'FREE') {
          matchTuitionBand = tp.isSpecial;
        } else if (tuitionBandFilter === 'PUBLIC_AFFORDABLE') {
          matchTuitionBand =
            !tp.isSpecial &&
            !tp.shortRange.includes('55 –') &&
            !tp.shortRange.includes('85');
        } else if (tuitionBandFilter === 'AUTONOMOUS_INTL') {
          matchTuitionBand =
            !tp.isSpecial &&
            (tp.shortRange.includes('55 –') || tp.shortRange.includes('85') || tp.shortRange.includes('42'));
        }
      }
      return matchSearch && matchSector && matchStatus && matchLocation && matchMethod && matchTuitionBand;
    });
  }, [debouncedSearchTerm, sectorFilter, statusFilter, locationFilter, methodFilter, tuitionBandFilter, showMergedOrDuplicate]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-6 sm:pt-10 pb-10 space-y-6 sm:space-y-8 font-mono text-xs min-w-0">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#888888] mb-1">
          <span>DANH BẠ 300 CƠ SỞ ĐÀO TẠO</span>
          <span>·</span>
          <span className="text-[#C6F135]">CẬP NHẬT ĐỀ ÁN &amp; ĐIỂM CHUẨN {ACTIVE_SEASON_YEAR}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
          Hồ Sơ 300 Trường Đại Học &amp; Học Viện
        </h1>
        <p className="text-[#999999] mt-1 max-w-2xl text-xs sm:text-sm">
          Tra cứu phương thức tuyển sinh {ACTIVE_SEASON_YEAR} mới nhất, điểm chuẩn tham chiếu, danh mục ngành đầy đủ và đường dẫn Đề án tuyển sinh chính thức của từng trường.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="p-3.5 sm:p-4 bg-[#121316] border border-[#262630] space-y-3 rounded-xl">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 min-w-[200px] w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#C6F135]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm mã trường (KHA, BKA, QSB...), tên trường, tỉnh thành hoặc phương thức..."
              className="w-full bg-[#181920] text-white pl-9 pr-4 py-2 border border-[#2c2d38] focus:border-[#C6F135] focus:outline-none rounded-lg"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowMobileFilters((prev) => !prev)}
            className="sm:hidden w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#181920] border border-[#2c2d38] text-slate-200 font-semibold flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#3B82F6]" />
              <span>Bộ lọc nâng cao (khối ngành, tỉnh/TP, học phí)</span>
            </span>
            <span>{showMobileFilters ? 'Thu gọn' : `${filtered.length} trường`}</span>
          </button>

          <div className={`${showMobileFilters ? 'grid' : 'hidden sm:grid'} grid-cols-1 sm:grid-cols-3 gap-2.5 lg:flex lg:items-center`}>
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            aria-label="Lọc theo khối ngành"
            className="bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs w-full sm:w-auto rounded-lg"
          >
            <option value="All">Tất cả khối ngành</option>
            <option value="CNTT_BAN_DAN_AI">CNTT - Bán dẫn - AI</option>
            <option value="KY_THUAT_CONG_NGHE">Kỹ thuật - Công nghệ</option>
            <option value="KINH_TE_QUAN_TRI">Kinh tế - Quản trị</option>
            <option value="Y_DUOC_SUC_KHOE">Y Dược - Sức khỏe</option>
            <option value="SU_PHAM_GIAO_DUC">Sư phạm - Giáo dục</option>
            <option value="LUAT_HANH_CHINH">Luật - Hành chính</option>
            <option value="CONG_AN_QUAN_DOI">Công an - Quân đội - Quốc phòng</option>
            <option value="XA_HOI_NHAN_VAN">Xã hội - Nhân văn</option>
            <option value="KIEN_TRUC_NGHE_THUAT_TDTT">Kiến trúc - Nghệ thuật - Múa - TDTT</option>
            <option value="NONG_LAM_NGU_SINH_HOC">Nông Lâm Ngư - Sinh học</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            aria-label={`Lọc theo phương thức xét tuyển ${ACTIVE_SEASON_YEAR}`}
            className="bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs w-full sm:w-auto rounded-lg"
          >
            <option value="All">Tất cả phương thức TS {ACTIVE_SEASON_YEAR}</option>
            <option value="THPT">Xét điểm thi THPT {ACTIVE_SEASON_YEAR}</option>
            <option value="DGNL">ĐGNL / ĐGTD (HSA, V-ACT, TSA, SPT)</option>
            <option value="KET_HOP">Xét kết hợp / Chứng chỉ QT (IELTS/SAT)</option>
            <option value="HOC_BA">Xét Học bạ THPT</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Lọc theo loại hình & trạng thái trường"
            className="bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs w-full sm:w-auto rounded-lg"
          >
            <option value="All">Tất cả loại hình &amp; trạng thái</option>
            <option value="PUBLIC">Trường Công lập / ĐHQG</option>
            <option value="PRIVATE">Trường Tư thục / Quốc tế</option>
            <option value="MILITARY_POLICE">Trường Quân đội / Công an</option>
            <option value="BRANCH_CAMPUS">Phân hiệu tỉnh</option>
            <option value="MERGED_HISTORICAL">Đã sáp nhập</option>
          </select>
          </div>
        </div>

        {/* Location Quick Switcher Pills + All-Province Dropdown */}
        <div className={`${showMobileFilters ? 'flex' : 'hidden sm:flex'} flex-wrap items-center gap-1.5 pt-2 border-t border-[#1e1f26] text-[11px]`}>
          <span className="text-[#888888] flex items-center gap-1 mr-1">
            <MapPin className="w-3 h-3 text-[#3B82F6]" />
            Địa điểm:
          </span>
          {[
            'All',
            'Hà Nội',
            'TP. Hồ Chí Minh',
            'Đà Nẵng',
            'Cần Thơ'
          ].map(loc => (
            <button
              key={loc}
              type="button"
              onClick={() => setLocationFilter(loc)}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                locationFilter === loc
                  ? 'bg-[#2563EB] text-white font-bold'
                  : 'bg-[#181920] text-[#94A3B8] hover:text-white hover:bg-[#20222a]'
              }`}
            >
              {loc === 'All' ? 'Toàn quốc' : loc}
            </button>
          ))}
          <select
            value={['BAC', 'TRUNG', 'NAM', 'DBSCL'].includes(locationFilter) ? 'All' : locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Chọn tất cả tỉnh thành có trường đại học"
            className="bg-[#181920] text-white border border-[#2c2d38] rounded px-2 py-0.5 text-[11px] font-mono cursor-pointer focus:outline-none focus:border-[#3B82F6]"
          >
            <option value="All">Tất cả tỉnh/TP ({allProvinceOptions.length})...</option>
            {allProvinceOptions.map(prov => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
          <span className="text-slate-500 mx-0.5">·</span>
          {[
            { id: 'BAC', label: 'Miền Bắc' },
            { id: 'TRUNG', label: 'Miền Trung' },
            { id: 'NAM', label: 'Miền Nam' },
            { id: 'DBSCL', label: 'ĐBSCL' },
          ].map(reg => (
            <button
              key={reg.id}
              type="button"
              onClick={() => setLocationFilter(reg.id)}
              className={`px-2 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                locationFilter === reg.id
                  ? 'bg-[#2563EB] text-white font-bold'
                  : 'bg-[#181920] text-[#94A3B8] hover:text-white hover:bg-[#20222a]'
              }`}
            >
              {reg.label}
            </button>
          ))}
        </div>

        {/* Tuition Band Filter Pills */}
        <div className={`${showMobileFilters ? 'flex' : 'hidden sm:flex'} flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1e1f26] text-[11px]`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#888888] mr-1">Mức học phí:</span>
            {[
              { id: 'ALL' as const, label: 'Tất cả' },
              { id: 'FREE' as const, label: 'Miễn 100% HP (Sư phạm / CA-QĐ)' },
              { id: 'PUBLIC_AFFORDABLE' as const, label: 'Công lập vừa tầm' },
              { id: 'AUTONOMOUS_INTL' as const, label: 'Tự chủ / Y Dược / Quốc tế' }
            ].map(band => (
              <button
                key={band.id}
                type="button"
                onClick={() => setTuitionBandFilter(band.id)}
                className={`px-2 py-0.5 rounded transition-colors cursor-pointer ${
                  tuitionBandFilter === band.id
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-[#181920] text-[#94A3B8] hover:text-white hover:bg-[#20222a]'
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={showMergedOrDuplicate}
                onChange={(e) => setShowMergedOrDuplicate(e.target.checked)}
                className="w-3.5 h-3.5 accent-blue-500"
              />
              <span>Hiện trường sáp nhập / trùng mã</span>
            </label>
            <span className="text-[11px] font-mono text-slate-400">
              Tìm thấy <strong className="text-[#C6F135]">{filtered.length}</strong> / {AUDITED_INSTITUTIONS_300.length} trường
            </span>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.slice(0, visibleCount).map(uni => {
          const isSaved = savedCodes.includes(uni.code);
          const tuitionInfo = getSchoolTuitionEstimate(uni);
          const region = getRegionFromProvinceCity(uni.verified_province_city);
          const regionText = region === 'BAC' ? 'Miền Bắc' : region === 'NAM' ? 'Miền Nam' : region === 'DBSCL' ? 'ĐBSCL' : 'Miền Trung';
          const schoolSummary = programSummaryBySchool.get(uni.code);
          const programCount = schoolSummary?.programCount ?? 0;
          const methods2026 = Array.isArray(uni.latest_admission_methods) ? uni.latest_admission_methods.slice(0, 3) : [];
          const cutoff2026 = uni.cutoff_2026_summary || '';
          const schemeLabel = uni.url_type === 'SCHEME_DIRECT' ? 'Đề án TS 2026 ↗' : 'Cổng TS chính thức ↗';

          return (
            <div
              key={uni.code}
              onClick={() => onSelectSchool(uni.code)}
              className="p-4 bg-[#121316] hover:bg-[#181920] border border-[#22232a] hover:border-[#3B82F6] cursor-pointer transition-all flex flex-col justify-between group rounded-xl shadow-sm hover:shadow-lg"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-base text-[#60A5FA] bg-[#2563EB]/20 border border-[#3B82F6]/40 px-2.5 py-0.5 rounded">
                      {uni.code}
                    </span>
                    {programCount > 0 && schoolSummary && (
                      <span className="text-[11px] font-mono font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
                        {schoolSummary.cardBadgeLabel}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono text-slate-300 bg-[#1A1D27] px-2 py-0.5 rounded border border-slate-700/50 whitespace-nowrap shrink-0">
                      {resolveInstitutionCategoryBadge(uni).label}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSave(uni.code);
                      }}
                      className="p-2 -m-1 hover:text-[#C6F135] min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                      aria-label="Lưu trường vào danh sách quan tâm"
                    >
                      <motion.span
                        key={isSaved ? 'saved' : 'unsaved'}
                        initial={{ scale: 0.78 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                        className="inline-flex"
                      >
                        <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#C6F135] text-[#C6F135]' : 'text-[#666666]'}`} />
                      </motion.span>
                    </motion.button>
                  </div>
                </div>

                <h3 className="font-bold text-white text-sm sm:text-base font-sans group-hover:text-[#60A5FA] transition-colors leading-snug">
                  {uni.official_name}
                </h3>

                {/* VỊ TRÍ ĐỊA ĐIỂM DỄ THẤY NỔI BẬT */}
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#93C5FD] bg-[#172033] border border-[#2B3B59] px-2.5 py-1 rounded-md font-semibold w-fit max-w-full">
                  <MapPin className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span className="text-white font-bold truncate">{normalizeDisplayCity(uni.verified_province_city) || 'Chưa rõ'}</span>
                  <span className="text-slate-500">·</span>
                  <span className="text-slate-300 font-normal shrink-0">{region === 'UNKNOWN' ? 'Việt Nam' : regionText}</span>
                </div>

                {/* PHƯƠNG THỨC TUYỂN SINH MỚI NHẤT 2026 */}
                {methods2026.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {methods2026.map((methodLabel) => (
                      <span
                        key={methodLabel}
                        className="px-1.5 py-0.5 rounded bg-[#182032] border border-[#2C3A57] text-[11px] font-mono text-[#93C5FD]"
                      >
                        {methodLabel}
                      </span>
                    ))}
                  </div>
                )}

                {/* ĐIỂM CHUẨN THAM CHIẾU 2026 */}
                {cutoff2026 && (
                  <div className="px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/30 text-[11px] font-mono text-emerald-200 flex items-center justify-between gap-2">
                    <span className="opacity-85 shrink-0">Điểm chuẩn 2026:</span>
                    <span className="font-bold text-[#C6F135] truncate">{cutoff2026}</span>
                  </div>
                )}

                {/* HỌC PHÍ / CHI PHÍ DỰ KIẾN */}
                <div className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center justify-between gap-2 ${tuitionInfo.color}`}>
                  <span className="flex items-center gap-1 text-[11px] font-semibold shrink-0">
                    <DollarSign className="w-3.5 h-3.5 shrink-0" />
                    <span>Học phí:</span>
                  </span>
                  <span className="font-bold tracking-tight truncate">{tuitionInfo.text}</span>
                </div>

                <div className="pt-0.5">
                  <ExpandableText
                    text={uni.detailed_address_and_history}
                    maxLines={2}
                    charThreshold={100}
                    className="text-[11px] text-slate-400 leading-relaxed"
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1e1f26] flex items-center justify-between gap-2 text-xs font-mono">
                <a
                  href={uni.official_scheme_or_cutoff_url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`text-[11px] underline underline-offset-2 truncate ${
                    uni.url_type === 'SCHEME_DIRECT' ? 'text-cyan-300 hover:text-cyan-200 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={uni.official_scheme_or_cutoff_url}
                >
                  {schemeLabel}
                </a>
                <span className="text-[#60A5FA] font-bold group-hover:translate-x-1 transition-transform flex items-center gap-1 shrink-0">
                  Hồ sơ trường →
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length > visibleCount && (
        <div className="pt-2 flex justify-center">
          <button
            onClick={() => setVisibleCount(prev => prev + 36)}
            className="px-6 py-2.5 bg-[#14151a] hover:bg-[#1c1d24] border border-[#262630] hover:border-[#C6F135] text-[#C6F135] font-bold text-xs font-mono transition-colors cursor-pointer"
          >
            Tải thêm trường ({visibleCount} / {filtered.length})
          </button>
        </div>
      )}
    </div>
  );
};

// =========================================================================
// UNIVERSITY PROFILE VIEW FORMATTER HELPERS (JARGON-FREE & HIGH-CONTRAST)
// =========================================================================
function formatSectorName(sector?: string): string {
  if (!sector) return 'Đa ngành';
  const s = sector.toUpperCase();
  if (s === 'CNTT_BAN_DAN_AI') return 'Công nghệ thông tin, AI & Bán dẫn';
  if (s === 'CONG_AN_QUAN_DOI') return 'Công an & Quân đội';
  if (s === 'KIEN_TRUC_NGHE_THUAT_TDTT') return 'Kiến trúc, Nghệ thuật & Thể dục Thể thao';
  if (s === 'NGON_NGU_QUOC_TE') return 'Ngôn ngữ & Quan hệ Quốc tế';
  if (s === 'NONG_LAM_SINH_MOI_TRUONG') return 'Nông – Lâm – Sinh học & Môi trường';
  if (s === 'BAO_CHI_TRUYEN_THONG') return 'Báo chí & Truyền thông';
  if (s.includes('KY_THUAT') || s.includes('CONG_NGHE')) return 'Kỹ thuật & Công nghệ';
  if (s.includes('KINH_TE') || s.includes('QUAN_TRI') || s.includes('TAI_CHINH')) return 'Kinh tế, Quản trị & Tài chính';
  if (s.includes('Y_DUOC') || s.includes('SUC_KHOE')) return 'Y Dược & Khoa học Sức khỏe';
  if (s.includes('SU_PHAM') || s.includes('GIAO_DUC')) return 'Sư phạm & Đào tạo Giáo dục';
  if (s.includes('NGOAI_NGU') || s.includes('XA_HOI') || s.includes('NHAN_VAN')) return 'Ngoại ngữ, Khoa học Xã hội & Nhân văn';
  if (s.includes('NGHE_THUAT') || s.includes('MY_THUAT') || s.includes('THIET_KE')) return 'Nghệ thuật & Thiết kế Sáng tạo';
  if (s.includes('LUAT')) return 'Luật & Pháp chế';
  return sector.replace(/_/g, ' ');
}

function formatInstitutionStatus(status?: string): string {
  switch (status) {
    case 'ACTIVE_INDEPENDENT':
      return 'Cơ sở Đào tạo Đại học Công lập';
    case 'VNU_MEMBER':
      return 'Trường Đại học Thành viên ĐHQG';
    case 'ACTIVE_BRANCH':
    case 'BRANCH_CAMPUS':
      return 'Phân hiệu Đại học Công lập';
    case 'PRIVATE':
      return 'Đại học Tư thục / Quốc tế';
    case 'MERGED_HISTORICAL':
    case 'MERGED_RESTRUCTURED':
      return 'Cơ sở Đã sáp nhập / Tái cấu trúc';
    case 'RENAMED_2025':
    case 'RENAMED_HISTORICAL':
      return 'Cơ sở Đã đổi tên theo QĐ mới';
    case 'DUPLICATE_BRANCH_ROW':
    case 'DUPLICATE_CODE':
      return 'Mã đối chiếu Phân hiệu / Trùng lặp cũ';
    default:
      return 'Cơ sở Đào tạo Đại học Chính quy';
  }
}

function formatComboBadgeLabel(rawCode?: string): string {
  const clean = String(rawCode || '').trim().toUpperCase();
  switch (clean) {
    case 'DGNL_HN':
      return 'ĐGNL ĐHQG-HN (HSA)';
    case 'DGNL_HCM':
      return 'ĐGNL ĐHQG-HCM (V-ACT)';
    case 'DGTD_HUST':
      return 'ĐGTD Bách khoa (TSA)';
    case 'VSAT':
      return 'V-SAT';
    case 'SPT':
      return 'ĐGNL Sư phạm (SPT)';
    case 'BTBCA':
      return 'Bài thi Bộ Công an';
    default:
      return rawCode || 'THPT';
  }
}

function formatAdmissionMethod(methodId?: string): string {
  if (!methodId) return 'Điểm thi THPT';
  const m = methodId.toUpperCase();
  if (m.includes('PT100') || m.includes('THPT')) return 'Điểm thi THPT';
  if (m.includes('PT200') || m.includes('HOCBA')) return 'Học bạ THPT';
  if (m.includes('PT402') || m.includes('DGTD') || m.includes('TSA')) return 'Thi ĐGTD';
  if (m.includes('PT401') || m.includes('DGNL') || m.includes('HSA')) return 'Thi ĐGNL';
  if (m.includes('PT301') || m.includes('XTTT') || m.includes('TUYEN_THANG')) return 'Tuyển thẳng';
  if (m.includes('PT500') || m.includes('IELTS')) return 'IELTS + THPT';
  if (m.includes('COMPREHENSIVE') || m.includes('TONG_HOP')) return 'Xét tuyển tổng hợp';
  return methodId.replace(/^PT\d+_?/, '');
}

function formatCutoffScore(cutoff: number | string, scale?: string): string {
  const num = typeof cutoff === 'number' ? cutoff : parseFloat(String(cutoff));
  if (isNaN(num)) return String(cutoff);
  
  if (!scale || scale === 'THANG_30') {
    return `${num}`;
  }
  if (scale === 'THANG_40') {
    return `${num} / 40`;
  }
  if (scale === 'THANG_100') {
    return `${num} / 100`;
  }
  return `${num}`;
}

/**
 * 5.1 UNIVERSITY PROFILE VIEW (Chi Tiết Hồ Sơ Trường)
 * 6 Tabs: Tổng quan, Ngành tuyển sinh, Cách tính điểm, Điểm chuẩn, Học phí, Cơ sở.
 */
const UniversityProfileView: React.FC<{
  schoolCode: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onBack: () => void;
  onSelectCombo: (code: string) => void;
  onCalculateScore: (recId: string) => void;
  onCompareSchool: () => void;
  initialMajorSearch?: string;
  focusedCampusId?: string;
  initialTab?: 'overview' | 'majors' | 'curriculum' | 'scoring' | 'cutoffs' | 'tuition' | 'campuses' | 'campus_life';
}> = ({ schoolCode, isSaved, onToggleSave, onBack, onSelectCombo, onCalculateScore, onCompareSchool, initialMajorSearch, focusedCampusId, initialTab }) => {
  const { isLightSurface: isLight } = useTheme();
  const [profileTab, setProfileTab] = useState<'overview' | 'majors' | 'curriculum' | 'scoring' | 'cutoffs' | 'tuition' | 'campuses' | 'campus_life'>(
    initialMajorSearch ? 'majors' : (initialTab || 'overview')
  );
  const [majorSearchQuery, setMajorSearchQuery] = useState(initialMajorSearch || '');
  const [selectedComboFilter, setSelectedComboFilter] = useState('ALL');
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<any | null>(null);
  const [cutoffsVisibleCount, setCutoffsVisibleCount] = useState<number>(12);

  useEffect(() => {
    if (initialMajorSearch) {
      setMajorSearchQuery(initialMajorSearch);
      setProfileTab('majors');
    } else {
      setMajorSearchQuery('');
      setProfileTab(initialTab || 'overview');
    }
    setSelectedComboFilter('ALL');
    setCutoffsVisibleCount(12);
  }, [schoolCode, initialMajorSearch, initialTab]);

  const school = useMemo(() => {
    return getAuditedInstitution(schoolCode);
  }, [schoolCode]);

  const resolvedSchoolCode = school?.code || schoolCode;

  const schoolRecords = useMemo(() => {
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => r.institution_code === resolvedSchoolCode);
  }, [resolvedSchoolCode]);

  const schoolProgramSummary = useMemo(() => {
    return summarizeSchoolPrograms(schoolRecords);
  }, [schoolRecords]);

  const enrichedPolicy = useMemo(() => {
    return getEnrichedPolicyByCode(resolvedSchoolCode);
  }, [resolvedSchoolCode]);

  const filteredSchoolRecords = useMemo(() => {
    return schoolRecords.filter(r => {
      const q = majorSearchQuery.toLowerCase().trim();
      const matchQuery = !q || 
        r.audited_major_name.toLowerCase().includes(q) ||
        r.method_id.toLowerCase().includes(q) ||
        r.formula_id.toLowerCase().includes(q) ||
        (r.subject_combinations || []).some(c => c.toLowerCase().includes(q));
      const matchCombo = selectedComboFilter === 'ALL' || 
        (r.subject_combinations || []).includes(selectedComboFilter);
      return matchQuery && matchCombo;
    });
  }, [schoolRecords, majorSearchQuery, selectedComboFilter]);

  if (!school) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6 font-mono text-center">
        <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Không tìm thấy hồ sơ trường mã &quot;{schoolCode}&quot;</h2>
        <p className="text-xs text-slate-300">
          Mã trường này chưa có trong danh bạ 300 cơ sở đào tạo chính quy hoặc đã sáp nhập theo mã mới.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold rounded-lg cursor-pointer"
        >
          ← Quay lại danh sách 300 trường
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-mono text-xs">
      {/* Top Back Navigation */}
      <div className="flex items-center justify-between border-b border-[#2e3042] pb-3">
        <button onClick={onBack} className="text-slate-100 hover:text-[#C6F135] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer text-xs">
          <span>← Quay lại danh sách 300 trường</span>
        </button>
        <span className="text-[11px] font-mono text-slate-400">
          Hồ sơ trường chính quy · Mã {resolvedSchoolCode}
        </span>
      </div>

      {/* Upgraded 2-Column Hero + 10-Photo 3s Carousel + 4 KPIs + 3 Actions */}
      {(() => {
        const campusFocus = findCampusProfileById(focusedCampusId);
        const matchingCampusFocus = campusFocus && campusFocus.institutionCode === resolvedSchoolCode ? campusFocus : null;
        const tuitionProfile = getVerifiedSchoolTuitionProfile(school);
        const campusLifeMeta = buildSchoolCampusLifeProfile(school);
        const uniqueCombos = Array.from(
          new Set(schoolRecords.flatMap((r) => r.subject_combinations || []))
        );
        const firstScholarship = enrichedPolicy?.scholarships?.[0]?.name || 'Học bổng khuyến học & tài năng';
        return (
          <SchoolDetailHero
            school={school}
            campusFocus={matchingCampusFocus}
            majorCount={schoolProgramSummary.baseMajorCount || schoolRecords.length}
            uniqueCombinations={uniqueCombos}
            cutoffSummary={school.cutoff_2026_summary || school.cutoff_2025_summary}
            tuitionSummary={matchingCampusFocus ? matchingCampusFocus.tuitionText : tuitionProfile.shortRange}
            quotaSummary={schoolProgramSummary.baseMajorCount > 0 ? `${schoolProgramSummary.baseMajorCount} ngành (${schoolProgramSummary.programCount} CT)` : 'Theo đề án 2027'}
            scholarshipSummary={firstScholarship}
            dormSummary={
              campusLifeMeta?.campusLifeHighlights?.find((h) => /ký túc|ktx|nội trú/i.test(`${h.title} ${h.detail}`))?.title ||
              campusLifeMeta?.livingCostHint ||
              'Ký túc xá & nội trú'
            }
            fitStatusLabel="Sẵn sàng tính điểm vào trường"
            isSaved={isSaved}
            onToggleSave={onToggleSave}
            onOpenCalculator={() => onCalculateScore(schoolRecords[0]?.record_id || DEFAULT_BKA_RECORD_ID)}
            onCompareSchool={onCompareSchool}
            isLight={isLight}
            sectorLabel={formatSectorName(school.primary_sector)}
            statusLabel={`${formatInstitutionStatus(school.institution_status)} · Mã cơ sở ${resolvedSchoolCode}`}
          />
        );
      })()}

      {/* Alerts, Summary Strips & 7 Detailed Tabs (Lower Tier) */}
      <div className="p-5 sm:p-6 bg-[#12141c] border border-[#2a2d3c] rounded-2xl shadow-xl space-y-5">
        {(school.institution_status === 'MERGED_HISTORICAL' ||
          school.institution_status === 'DUPLICATE_BRANCH_ROW' ||
          school.institution_status === 'BRANCH_CAMPUS') && (
          <div className="p-3.5 rounded-xl border border-amber-500/40 bg-amber-950/30 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-300">Lưu ý trạng thái cơ sở ({formatInstitutionStatus(school.institution_status)}):</strong>{' '}
              Dữ liệu ngành và chỉ tiêu tuyển sinh của đơn vị này được công bố tập trung tại trường chủ quản hoặc đề án chính thức của cơ sở mẹ.
            </div>
          </div>
        )}

        {(() => {
          const campusFocus = findCampusProfileById(focusedCampusId);
          if (!campusFocus || campusFocus.institutionCode !== resolvedSchoolCode) return null;
          return (
            <div className="p-3.5 rounded-xl border border-blue-500/40 bg-blue-950/30 text-xs text-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-bold text-white flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Đang xem phân hiệu: {campusFocus.displayName} [{campusFocus.branchBadge}]</span>
                </div>
                <div className="text-slate-200">
                  Địa chỉ: {campusFocus.address} · Học phí cơ sở này: <strong className="text-[#C6F135]">{campusFocus.tuitionText}</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileTab('campuses')}
                className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-[11px] shrink-0 cursor-pointer"
              >
                Xem tất cả phân hiệu →
              </button>
            </div>
          );
        })()}

        {/* Methods & Cutoff Summary Strip */}
        {(school.latest_admission_methods?.length || school.cutoff_2026_summary || school.cutoff_2025_summary) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
            {Array.isArray(school.latest_admission_methods) && school.latest_admission_methods.length > 0 && (
              <div className="p-3 rounded-xl bg-[#161925] border border-[#283148] space-y-1.5">
                <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold block">
                  Phương thức tuyển sinh mới nhất {ACTIVE_SEASON_YEAR}:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {school.latest_admission_methods.map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded bg-[#1E273B] border border-blue-500/30 text-blue-200 font-mono text-[11px]">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {(school.cutoff_2026_summary || school.cutoff_2025_summary) && (
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-bold block">
                  Tóm tắt điểm chuẩn &amp; tham chiếu chính thức:
                </span>
                {school.cutoff_2026_summary && (
                  <p className="text-slate-100 font-mono font-semibold">
                    2026: <span className="text-[#C6F135]">{school.cutoff_2026_summary}</span>
                  </p>
                )}
                {school.cutoff_2025_summary && (
                  <p className="text-slate-300 font-mono text-[11px]">
                    2025: {school.cutoff_2025_summary}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8 Tabs */}
        <div className="border-t border-[#222536] pt-4 flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview', label: '1. Tổng quan' },
            { id: 'majors', label: schoolProgramSummary.tabProgramsLabel },
            { id: 'curriculum', label: 'Học phần & CTĐT' },
            { id: 'scoring', label: '3. Cách tính điểm' },
            { id: 'cutoffs', label: '4. Điểm chuẩn' },
            { id: 'tuition', label: '5. Học phí' },
            { id: 'campuses', label: '6. Cơ sở đào tạo' },
            { id: 'campus_life', label: '7. Đời sống & Video' }
          ].map(tab => {
            const isTabActive = profileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProfileTab(tab.id as any)}
                className={`relative px-3.5 py-2 border text-xs whitespace-nowrap shrink-0 transition-colors rounded-lg cursor-pointer ${
                  isTabActive
                    ? 'text-white border-transparent font-bold'
                    : 'bg-[#181a26] text-slate-200 hover:text-[#C6F135] hover:bg-[#222536] border-[#36384a] font-semibold'
                }`}
              >
                {isTabActive && (
                  <motion.span
                    layoutId="school-profile-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#2563EB] border border-[#3B82F6] shadow-md shadow-blue-600/30"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Tổng quan */}
      {profileTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3.5">
            <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#60A5FA]" />
              <span>Thông Tin Tuyển Sinh &amp; Quy Chế</span>
            </h3>
            <div className="space-y-2.5 text-slate-100 text-xs leading-relaxed">
              <div>• <strong className="text-white">Cơ chế quản lý:</strong> {formatInstitutionStatus(school.institution_status)}</div>
              <div>• <strong className="text-white">Lĩnh vực thế mạnh:</strong> {formatSectorName(school.primary_sector)}</div>
              {CAND_INSTITUTION_CODES.has(normalizeCandInstitutionCode(school.code)) && (
                <div className="p-2.5 rounded-lg bg-amber-950/35 border border-amber-500/35 text-amber-200 space-y-1">
                  <div className="font-bold text-amber-300">🛡️ Điều kiện bắt buộc khối Công an nhân dân (CAND):</div>
                  <div>• Phải đạt <strong>Sơ tuyển CAND</strong> tại Công an địa phương trước kỳ thi.</div>
                  <div>• Phải đặt <strong>Nguyện vọng 1 (NV1)</strong> vào trường CAND trên hệ thống Bộ GD&amp;ĐT.</div>
                  <div>• Phân vùng tuyển sinh: <strong>Phía Bắc</strong> (từ TP. Huế trở ra) / <strong>Phía Nam</strong> (từ Đà Nẵng trở vào) theo Vùng 1–8; điểm chuẩn tách riêng <strong>Nam / Nữ</strong>.</div>
                </div>
              )}
              {(() => {
                const OFFICIAL_ROOT_WEBSITES: Record<string, string> = {
                  KHA: 'https://neu.edu.vn',
                  BKA: 'https://hust.edu.vn',
                  TCT: 'https://ctu.edu.vn',
                  SPK: 'https://hcmute.edu.vn',
                  QSB: 'https://hcmut.edu.vn',
                  QST: 'https://hcmus.edu.vn',
                  QSC: 'https://uit.edu.vn',
                  QHI: 'https://uet.vnu.edu.vn',
                  KSA: 'https://ueh.edu.vn',
                  NTH: 'https://ftu.edu.vn',
                };
                const rawUrl = String(school.official_scheme_or_cutoff_url || '').trim();
                let rootWebsite = OFFICIAL_ROOT_WEBSITES[resolvedSchoolCode] || rawUrl;
                if (!OFFICIAL_ROOT_WEBSITES[resolvedSchoolCode] && rawUrl) {
                  try {
                    const parsed = new URL(rawUrl);
                    const host = parsed.hostname.replace(/^(ts|tuyensinh)\./i, '');
                    rootWebsite = `${parsed.protocol}//${host}`;
                  } catch {}
                }
                const hasDistinctAnnouncementUrl =
                  rawUrl &&
                  rawUrl.replace(/\/+$/, '') !== rootWebsite.replace(/\/+$/, '');
                return (
                  <>
                    <div>
                      • <strong className="text-white">Website chính thức:</strong>{' '}
                      <a href={rootWebsite} target="_blank" rel="noreferrer" className="text-cyan-400 hover:text-cyan-300 font-semibold underline break-all">
                        {rootWebsite}
                      </a>
                    </div>
                    {hasDistinctAnnouncementUrl && (
                      <div>
                        • <strong className="text-white">Đề án / Thông báo tuyển sinh:</strong>{' '}
                        <a
                          href={rawUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-950/50 border border-emerald-500/40 text-[#C6F135] hover:bg-emerald-900/50 font-semibold transition-colors"
                        >
                          <span>Xem đề án gốc ↗</span>
                        </a>
                      </div>
                    )}
                  </>
                );
              })()}
              <div>• <strong className="text-white">Quy mô dữ liệu tuyển sinh:</strong> {schoolProgramSummary.overviewScaleText}</div>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3.5">
            <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C6F135]" />
              <span>Chính Sách Điểm Ưu Tiên &amp; Khuyến Khích</span>
            </h3>
            <p className="text-slate-100 text-xs leading-relaxed">
              Trường áp dụng nghiêm ngặt Thông tư 06/2026/TT-BGDĐT: tổng điểm cộng ưu tiên khu vực và đối tượng không quá 3.0 điểm, giảm dần tỷ lệ khi tổng điểm xét tuyển từ 22.5/30 điểm trở lên. Khóa điểm cộng nếu thí sinh đã sử dụng chứng chỉ ngoại ngữ quy đổi.
            </p>
          </div>

          {enrichedPolicy && (
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3">
                <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>Phương thức xét tuyển phụ 2026</span>
                </h3>
                <div className="space-y-2.5 text-xs">
                  {enrichedPolicy.supplementary_methods.map((m, idx) => (
                    <div key={`${m.code}-${idx}`} className="p-3 bg-[#141622] border border-[#262838] rounded-lg space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-cyan-300">{m.name}</span>
                        {m.threshold_or_note && (
                          <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-[10px] font-mono text-cyan-200">
                            {m.threshold_or_note}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-200 leading-relaxed">{m.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3">
                <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Chính sách học bổng 2026</span>
                </h3>
                <div className="space-y-2.5 text-xs">
                  {enrichedPolicy.scholarships.map((s, idx) => (
                    <div key={`${s.name}-${idx}`} className="p-3 bg-[#141622] border border-[#262838] rounded-lg space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{s.name}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] font-mono text-amber-200">
                          {s.value_summary}
                        </span>
                      </div>
                      <p className="text-slate-200 leading-relaxed">{s.eligibility}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sơ tuyển Công an theo ngành hoặc Hướng dẫn nộp hồ sơ riêng của trường */}
          {POLICE_INSTITUTION_CODES.has(school.code) ? (
            <div className="md:col-span-2 p-5 sm:p-6 bg-[#12141c] border border-rose-500/35 rounded-xl shadow-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-400" />
                  <span>Các Vòng Sơ Tuyển Công An Nhân Dân Theo Từng Ngành ({school.code})</span>
                </h3>
                <span className="text-[11px] font-mono text-rose-300 bg-rose-950/60 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                  Thông tư 62/2023/TT-BCA · Bài thi Bộ Công an
                </span>
              </div>

              <div className="space-y-4">
                {getPoliceScreeningGuidesFor(school.code).map((guide) => (
                  <div key={guide.id} className="p-4 bg-[#141622] border border-[#262838] rounded-xl space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm text-white">{guide.majorGroupTitle}</span>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-blue-950/60 border border-blue-500/30 text-blue-300">
                          Tổ hợp: {guide.examCombinations.join(', ')}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
                          Bài thi Bộ CA: {guide.bcaExamCodes}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      {guide.rounds.map((r) => (
                        <div key={r.stepNumber} className="p-2.5 rounded-lg bg-[#0d1018] border border-slate-800 space-y-1">
                          <div className="font-bold text-cyan-300 leading-snug">{r.title}</div>
                          <div className="text-[10px] font-mono text-amber-300">{r.timing}</div>
                          <div className="text-[10px] text-slate-400 leading-snug">{r.location}</div>
                          <ul className="space-y-1 pt-1 text-[11px] text-slate-200 list-disc pl-3.5 leading-snug">
                            {r.requirements.map((req, idx) => (
                              <li key={idx}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-200 bg-rose-950/20 border border-rose-500/25 rounded-lg px-3 py-2">
                      <strong className="text-rose-300">Lưu ý riêng của ngành: </strong>
                      {guide.majorSpecificNote}
                    </p>
                    {guide.civilTrackNote && (
                      <p className="text-[11px] text-amber-200 bg-amber-950/20 border border-amber-500/30 rounded-lg px-3 py-2">
                        {guide.civilTrackNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            (() => {
              const appGuide = buildSchoolApplicationGuide(school, schoolRecords, enrichedPolicy);
              return (
                <div className="md:col-span-2 p-5 sm:p-6 bg-[#12141c] border border-cyan-500/30 rounded-xl shadow-lg space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-base font-sans flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      <span>Hướng Dẫn Nộp Hồ Sơ Tuyển Sinh 2026 — {school.official_name}</span>
                    </h3>
                    <a
                      href={appGuide.officialPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 rounded-lg bg-[#181a26] hover:bg-[#222536] border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300 inline-flex items-center gap-1.5"
                    >
                      <span>{appGuide.portalTypeLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    {appGuide.steps.map((st) => (
                      <div key={st.order} className="p-3 rounded-xl bg-[#141622] border border-[#262838] space-y-1.5">
                        <div className="font-bold text-cyan-300 leading-snug">{st.title}</div>
                        <div className="text-[10px] font-mono text-emerald-300 break-all">{st.channel}</div>
                        <p className="text-slate-200 leading-relaxed">{st.details}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#141622] border border-[#262838] space-y-1.5">
                      <span className="font-mono font-bold text-amber-300 block">Hồ sơ &amp; giấy tờ cần chuẩn bị</span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-200">
                        {appGuide.requiredDocuments.map((doc, idx) => (
                          <li key={idx}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-xl bg-[#141622] border border-[#262838] space-y-1.5">
                      <span className="font-mono font-bold text-emerald-300 block">Lưu ý nộp hồ sơ tại {school.code}</span>
                      <ul className="list-disc pl-4 space-y-1 text-slate-200">
                        {appGuide.importantNotes.map((note, idx) => (
                          <li key={idx}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      )}

      {/* Tab 2: Ngành tuyển sinh */}
      {profileTab === 'majors' && (
        <div className="space-y-4">
          {/* Trợ lý AI gợi ý chọn ngành tại trường với cơ chế rate limit chống spam */}
          <AIMajorSchoolAssistant 
            mode="school"
            contextId={school.code}
            contextName={school.official_name}
            records={schoolRecords}
            onSelectSchoolWithMajor={(_, majorName) => {
              setMajorSearchQuery(majorName);
            }}
          />

          {/* Alert nếu đang xem ngành được chuyển trực tiếp từ tổ hợp môn */}
          {initialMajorSearch && majorSearchQuery === initialMajorSearch && (
            <div className="p-3.5 rounded-xl bg-[#2563EB]/15 border border-[#3B82F6]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#93C5FD]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse shrink-0" />
                <span>
                  Đang lọc chi tiết ngành: <strong className="text-white">"{initialMajorSearch}"</strong> từ tổ hợp môn vừa chọn.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMajorSearchQuery('')}
                className="text-[11px] underline hover:text-white font-mono cursor-pointer shrink-0 text-left font-semibold"
              >
                Xem toàn bộ {schoolProgramSummary.programCount} {schoolProgramSummary.usesProgramCodes || schoolProgramSummary.hasProgramVariants ? 'chương trình' : 'ngành'} ({schoolRecords.length} bản ghi) →
              </button>
            </div>
          )}

          {/* Thanh tìm kiếm & Bộ lọc tổ hợp */}
          <div className="p-4 bg-[#12141c] border border-[#262838] rounded-xl space-y-3 shadow-md">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative flex-1 w-full">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
                <input
                  type="text"
                  value={majorSearchQuery}
                  onChange={(e) => setMajorSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm tên ngành, mã ngành, hoặc tổ hợp xét tuyển (A00, D01, A01, B00...)..."
                  className="w-full bg-[#181a26] text-white pl-9 pr-8 py-2.5 border border-[#333548] focus:border-[#C6F135] text-xs focus:outline-none rounded-lg"
                />
                {majorSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setMajorSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <span className="text-slate-200 whitespace-nowrap text-xs">
                Tìm thấy <strong className="text-[#C6F135] font-bold">{filteredSchoolRecords.length}</strong> / {schoolRecords.length} bản ghi
                {schoolProgramSummary.programCount > 0 && (
                  <span className="text-slate-400">
                    {' '}({schoolProgramSummary.baseMajorCount} ngành{schoolProgramSummary.hasProgramVariants || schoolProgramSummary.usesProgramCodes ? ` · ${schoolProgramSummary.programCount} CT` : ''})
                  </span>
                )}
              </span>
            </div>

            {/* Dynamic Combo Filter Pills from actual school majors */}
            <div className="flex items-center gap-2 overflow-x-auto text-xs no-scrollbar pt-1">
              <span className="text-slate-200 shrink-0 font-mono font-semibold">Lọc theo tổ hợp ({Array.from(new Set(schoolRecords.flatMap(r => r.subject_combinations || []))).length}):</span>
              {['ALL', ...Array.from(new Set(schoolRecords.flatMap(r => r.subject_combinations || [])))].map(combo => (
                <button
                  key={combo}
                  type="button"
                  onClick={() => setSelectedComboFilter(combo)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 ${
                    selectedComboFilter === combo
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'bg-[#181a26] text-slate-100 hover:text-white hover:bg-[#252838] border border-[#333548]'
                  }`}
                >
                  {combo === 'ALL' ? 'Tất cả' : formatComboBadgeLabel(combo)}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="border border-[#262838] rounded-xl overflow-x-auto bg-[#12141c] shadow-lg">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181a26] text-slate-100 border-b border-[#2b2d3e] uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Tên Ngành</th>
                  <th className="py-3 px-4">Tổ Hợp Xét Tuyển</th>
                  <th className="py-3 px-4">Phương Thức</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Điểm Chuẩn 2026</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e202e]">
                {filteredSchoolRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-200 text-xs">
                      Không tìm thấy ngành nào phù hợp với từ khóa "{majorSearchQuery}". Bấm{' '}
                      <button onClick={() => { setMajorSearchQuery(''); setSelectedComboFilter('ALL'); }} className="text-[#60A5FA] underline font-bold cursor-pointer">
                        xóa bộ lọc
                      </button>{' '}
                      để xem tất cả.
                    </td>
                  </tr>
                ) : (
                  filteredSchoolRecords.map(r => {
                    const isTargetMatch = majorSearchQuery && r.audited_major_name.toLowerCase().includes(majorSearchQuery.toLowerCase());
                    return (
                      <tr 
                        key={r.record_id} 
                        className={`transition-colors ${
                          isTargetMatch ? 'bg-[#182338] border-l-4 border-l-[#C6F135]' : 'hover:bg-[#181a26]'
                        }`}
                      >
                        <td className="py-3 px-4 text-white font-semibold">
                          <div className="flex items-center gap-2">
                            <span>{r.audited_major_name}</span>
                            {isTargetMatch && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-[#C6F135]/20 text-[#C6F135] font-mono shrink-0 font-bold">
                                🎯 Khớp tìm kiếm
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-100">
                          <div className="flex flex-wrap gap-1.5">
                            {r.subject_combinations.map(c => (
                              <button
                                key={c}
                                onClick={() => onSelectCombo(c)}
                                className="px-2 py-0.5 rounded bg-[#1c2236] hover:bg-[#2563EB] text-[#60A5FA] hover:text-white font-mono text-[11px] font-bold border border-[#2b3552] transition-colors cursor-pointer"
                              >
                                {formatComboBadgeLabel(c)}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-100 font-semibold text-xs font-mono">
                          {formatAdmissionMethod(r.method_id)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-[#C6F135] font-mono text-sm">
                          <div className="inline-flex flex-col items-end gap-0.5">
                            <span>{formatCutoffScore(r.audited_official_cutoff, r.audited_official_scale)}</span>
                            <span className="text-[10px] font-mono text-slate-400 font-normal">
                              Thang {r.scale_max || 30}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedRecordForDetail(r)}
                              className="px-2.5 py-1 bg-[#1a233a] text-blue-200 border border-blue-500/40 hover:bg-blue-600 hover:text-white text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Chi tiết
                            </button>
                            <button
                              onClick={() => onCalculateScore(r.record_id)}
                              className="px-2.5 py-1 bg-[#2563EB] text-white hover:bg-blue-600 text-xs font-bold rounded shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Tính điểm
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Quick detail modal */}
          <MajorQuickDetailModal
            isOpen={!!selectedRecordForDetail}
            onClose={() => setSelectedRecordForDetail(null)}
            record={selectedRecordForDetail}
            schoolName={school.official_name}
            onCalculateScore={(recId) => {
              setSelectedRecordForDetail(null);
              onCalculateScore(recId);
            }}
          />
        </div>
      )}

      {/* Tab 2B: Học phần & CTĐT (Kiểu cổng CTĐT ĐH Cần Thơ) */}
      {profileTab === 'curriculum' && (
        <CurriculumPortalModule
          schoolCode={school.code}
          initialMajorHint={majorSearchQuery}
        />
      )}

      {/* Tab 3: Cách tính điểm (Gom nhóm theo công thức thực tế, tránh lặp lại) */}
      {profileTab === 'scoring' && (
        <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-white text-base font-sans">
              Công Thức Tính Điểm Xét Tuyển Áp Dụng Tại {school.code}
            </h3>
            <span className="text-[11px] font-mono text-slate-400">
              {schoolRecords.length} bản ghi phương thức · Đã gom nhóm theo công thức duy nhất
            </span>
          </div>
          {schoolRecords.length === 0 ? (
            <div className="p-6 text-center bg-[#141622] border border-[#262838] rounded-xl text-xs text-slate-300">
              Chưa có công thức chi tiết cho trường {school.code}. Quy đổi chuẩn Bộ GD&amp;ĐT: ĐXT = M1 + M2 + M3 + Điểm Ưu Tiên (Thang 30).
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from(
                schoolRecords.reduce((acc, r) => {
                  const formatted = formatFormulaDisplay(r.formula_expression || 'M1 + M2 + M3');
                  const key = r.formula_id
                    ? `${r.formula_id}::${r.scale_max || 30}`
                    : `${formatted}::${r.scale_max || 30}::${formatAdmissionMethod(r.method_id)}`;
                  if (!acc.has(key)) {
                    acc.set(key, {
                      key,
                      formula: r.formula_expression,
                      scaleMax: r.scale_max,
                      methodLabel: formatAdmissionMethod(r.method_id),
                      majors: [] as string[],
                    });
                  }
                  const entry = acc.get(key)!;
                  if (!entry.majors.includes(r.audited_major_name)) {
                    entry.majors.push(r.audited_major_name);
                  }
                  return acc;
                }, new Map<string, { key: string; formula: string; scaleMax: number; methodLabel: string; majors: string[] }>())
              ).map(([, grp]) => (
                <div key={grp.key} className="p-4 bg-[#141622] border border-[#262838] rounded-xl space-y-2.5 hover:border-[#383a4c] transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#C6F135] bg-[#C6F135]/10 border border-[#C6F135]/30 px-2.5 py-0.5 rounded font-mono">
                      {grp.methodLabel} · Thang {grp.scaleMax} điểm
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Áp dụng cho {grp.majors.length} ngành
                    </span>
                  </div>
                  <div className="text-xs text-slate-100 font-medium">
                    Biểu thức: <code className="text-cyan-300 font-bold text-xs bg-cyan-950/60 px-2.5 py-1 rounded border border-cyan-800/50 inline-block mt-0.5">{formatFormulaDisplay(grp.formula)}</code>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {grp.majors.slice(0, 8).map(mName => (
                      <span key={mName} className="text-[11px] bg-[#1a1d2b] text-slate-200 px-2 py-0.5 rounded border border-[#2b2e3d]">
                        {mName}
                      </span>
                    ))}
                    {grp.majors.length > 8 && (
                      <span className="text-[11px] text-slate-400 px-2 py-0.5">
                        +{grp.majors.length - 8} ngành khác
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {enrichedPolicy && (
            <div className="mt-5 p-4 sm:p-5 bg-[#141622] border border-[#283148] rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-bold text-white text-sm font-sans flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>Quy đổi &amp; Điểm cộng Chứng chỉ Ngoại ngữ (IELTS / SAT / TOEFL / HSK...)</span>
                </h4>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                  enrichedPolicy.language_cert_policy.accepts_ielts && enrichedPolicy.language_cert_policy.ielts_mode !== 'NOT_APPLICABLE'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-300 border-slate-600'
                }`}>
                  {enrichedPolicy.language_cert_policy.accepts_ielts && enrichedPolicy.language_cert_policy.ielts_mode !== 'NOT_APPLICABLE'
                    ? `Chấp nhận IELTS (${enrichedPolicy.language_cert_policy.ielts_mode})`
                    : 'Không áp dụng quy đổi IELTS'}
                </span>
              </div>

              {enrichedPolicy.language_cert_policy.ielts_table.length > 0 && (
                <div className="overflow-x-auto border border-[#262838] rounded-lg">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-[#181a26] text-slate-300 border-b border-[#262838]">
                      <tr>
                        <th className="py-2 px-3">Mức IELTS</th>
                        <th className="py-2 px-3">Quy đổi điểm 10</th>
                        <th className="py-2 px-3">Điểm cộng thang 30</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#222536]">
                      {enrichedPolicy.language_cert_policy.ielts_table.map((row, idx) => (
                        <tr key={`${row.band}-${idx}`} className="hover:bg-[#1a1d2b]">
                          <td className="py-2 px-3 text-white font-bold">{row.band}</td>
                          <td className="py-2 px-3 text-[#C6F135] font-bold">
                            {row.score10 && row.score10 > 0 ? `${row.score10} / 10` : '—'}
                          </td>
                          <td className="py-2 px-3 text-cyan-300 font-bold">
                            {row.bonus30 && row.bonus30 > 0 ? `+${row.bonus30}đ` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {enrichedPolicy.language_cert_policy.other_certs.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-mono">Chứng chỉ khác:</span>
                  {enrichedPolicy.language_cert_policy.other_certs.map((cert) => (
                    <span key={cert} className="px-2 py-0.5 rounded bg-[#1E273B] border border-blue-500/30 text-blue-200 font-mono">
                      {cert}
                    </span>
                  ))}
                </div>
              )}

              {enrichedPolicy.language_cert_policy.notes && (
                <p className="text-xs text-slate-300 leading-relaxed">
                  {enrichedPolicy.language_cert_policy.notes}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Điểm chuẩn */}
      {profileTab === 'cutoffs' && (
        <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-white text-base font-sans">Điểm Chuẩn Lịch Sử Theo Thang Điểm Gốc</h3>
            <span className="text-[11px] font-mono text-slate-400">
              Hiển thị {Math.min(cutoffsVisibleCount, schoolRecords.length)} / {schoolRecords.length} bản ghi
            </span>
          </div>
          <p className="text-xs text-slate-200">
            Hệ thống phân tách chính xác điểm thang 30, thang 40, thang 100 và tách riêng Nam / Nữ (với khối CAND) để tránh sai lệch thống kê.
          </p>
          {(school.cutoff_2025_summary || school.cutoff_2026_summary) && (
            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs font-mono space-y-1">
              <div className="text-[11px] text-emerald-300 font-bold uppercase">Mốc tham chiếu chu kỳ 2023–2026:</div>
              {school.cutoff_2026_summary && (
                <div className="text-slate-100">2026: <strong className="text-[#C6F135]">{school.cutoff_2026_summary}</strong></div>
              )}
              {school.cutoff_2025_summary && (
                <div className="text-slate-300">2023–2025: {school.cutoff_2025_summary}</div>
              )}
            </div>
          )}
          {schoolRecords.length === 0 ? (
            <div className="p-6 text-center bg-[#141622] border border-[#262838] rounded-xl text-xs text-slate-300">
              Chưa có điểm chuẩn xác thực chi tiết cho cơ sở này ({school.code}).
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {schoolRecords.slice(0, cutoffsVisibleCount).map(r => (
                  <div key={r.record_id} className="p-4 bg-[#141622] border border-[#262838] rounded-xl hover:border-[#383a4c] transition-colors space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-white font-semibold text-xs leading-snug">{r.audited_major_name}</div>
                      <span className="text-[11px] font-mono text-slate-400 shrink-0">{r.admissions_year || 2026}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {formatAdmissionMethod(r.method_id)} · {(r.subject_combinations || []).join(', ')}
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-[#222536]">
                      <span className="text-xs text-slate-200 font-medium font-mono">Thang {r.scale_max || 30}đ</span>
                      <span className="text-base font-bold text-[#C6F135] font-mono">
                        {typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 0
                          ? r.audited_official_cutoff
                          : 'Chưa có'}
                      </span>
                    </div>
                    {(typeof r.cutoff_male === 'number' || typeof r.cutoff_female === 'number' || r.cand_region_scope) && (
                      <div className="pt-1.5 border-t border-[#222536] space-y-1 text-[11px] font-mono">
                        {(typeof r.cutoff_male === 'number' || typeof r.cutoff_female === 'number') && (
                          <div className="flex items-center justify-between gap-2 text-cyan-300">
                            {typeof r.cutoff_male === 'number' && <span>Nam: <strong>{r.cutoff_male}đ</strong></span>}
                            {typeof r.cutoff_female === 'number' && <span className="text-pink-300">Nữ: <strong>{r.cutoff_female}đ</strong></span>}
                          </div>
                        )}
                        {r.cand_region_scope && (
                          <div className="text-[11px] text-amber-300">Phạm vi: {r.cand_region_scope}</div>
                        )}
                        {r.gender_note && (
                          <div className="text-[11px] text-slate-400 leading-tight">{r.gender_note}</div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {schoolRecords.length > cutoffsVisibleCount && (
                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setCutoffsVisibleCount(prev => prev + 12)}
                    className="px-5 py-2 rounded-lg bg-[#181a26] hover:bg-[#222536] border border-[#36384a] text-xs font-bold text-[#C6F135] cursor-pointer"
                  >
                    Xem thêm điểm chuẩn ({Math.min(cutoffsVisibleCount, schoolRecords.length)} / {schoolRecords.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tab 5: Học phí */}
      {profileTab === 'tuition' && (() => {
        const tp = getVerifiedSchoolTuitionProfile(school);
        return (
          <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-white text-base font-sans">
                Mức Học Phí Công Bố Trong Đề Án 2026 — {school.official_name}
              </h3>
              <span className={`px-2.5 py-1 rounded border text-[11px] font-mono font-bold ${tp.color}`}>
                {tp.shortRange}
              </span>
            </div>
            <div className="p-5 bg-[#141622] border border-[#262838] rounded-xl space-y-3 text-xs text-slate-100 leading-relaxed">
              <div>• <strong className="text-white">Chương trình chuẩn:</strong> {tp.standardDesc}</div>
              <div>• <strong className="text-white">Chương trình tiên tiến / Chất lượng cao:</strong> {tp.clcDesc}</div>
              {!tp.isPrivateOrIntl ? (
                <div>
                  • <strong className="text-white">Lộ trình khung học phí:</strong> Áp dụng theo Nghị định 238/2025/NĐ-CP của Chính phủ
                  {(school.primary_sector === 'SU_PHAM_GIAO_DUC' ||
                    schoolRecords.some(r => /sư phạm|giáo dục mầm non|giáo dục tiểu học/i.test(r.audited_major_name)))
                    ? ' (riêng nhóm ngành Sư phạm được miễn 100% học phí & hỗ trợ 3,63 triệu/tháng theo Nghị định 116/2020/NĐ-CP).'
                    : '.'}
                </div>
              ) : (
                <div>• <strong className="text-white">Cơ chế học phí ngoài công lập / quốc tế:</strong> Áp dụng theo biểu phí riêng và lộ trình học bổng do Hội đồng trường công bố chính thức từng năm học (không áp dụng khung trần công lập).</div>
              )}
              <div>• <strong className="text-white">Chi phí sinh hoạt ước tính ({school.verified_province_city || 'địa phương'}):</strong> {tp.livingCostDesc}</div>
            </div>

            <PerMajorSemesterTuitionTable
              schoolName={school.official_name}
              rows={buildPerMajorSemesterTuitionRows(school, schoolRecords)}
              semesterBillingOverview={buildSchoolCampusLifeProfile(school, enrichedPolicy).semesterBillingOverview}
              compact
            />

            {enrichedPolicy && enrichedPolicy.scholarships.length > 0 && (
              <div className="p-5 bg-[#141622] border border-[#283148] rounded-xl space-y-3">
                <h4 className="font-bold text-white text-sm font-sans flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Chính sách Học bổng &amp; Hỗ trợ tài chính 2026</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {enrichedPolicy.scholarships.map((s, idx) => (
                    <div key={`${s.name}-${idx}`} className="p-3.5 bg-[#12141c] border border-[#262838] rounded-lg space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-amber-300">{s.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">{s.academic_year}</span>
                      </div>
                      <div className="text-[#C6F135] font-mono font-bold">{s.value_summary}</div>
                      <p className="text-slate-200 leading-relaxed">{s.eligibility}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Tab 6: Cơ sở đào tạo */}
      {profileTab === 'campuses' && (() => {
        const MULTI_CAMPUS_EXTRA_LOCATIONS: Record<string, Array<{ label: string; address: string; tuition?: string; isSelected?: boolean }>> = {
          TCT: [
            { label: 'Khu I', address: 'Số 411 đường 30/4, P. Hưng Lợi, Q. Ninh Kiều, TP. Cần Thơ' },
            { label: 'Khu III', address: 'Số 01 Lý Tự Trọng, P. An Phú, Q. Ninh Kiều, TP. Cần Thơ' },
            { label: 'Khu Hòa An (Hậu Giang)', address: 'Số 554 Quốc lộ 61, xã Hòa An, huyện Phụng Hiệp, tỉnh Hậu Giang' }
          ],
          SPK: [
            { label: 'Cơ sở 2 (Quận 9 cũ)', address: '484 Lê Văn Việt, P. Tăng Nhơn Phú A, TP. Thủ Đức, TP.HCM' }
          ],
          QSB: [
            { label: 'Cơ sở 2 (Dĩ An)', address: 'Khu đô thị ĐHQG-HCM, P. Đông Hòa, TP. Dĩ An, Bình Dương' }
          ],
          QST: [
            { label: 'Cơ sở 2 (Linh Trung)', address: 'Khu phố 6, P. Linh Trung, TP. Thủ Đức, TP.HCM' }
          ],
          KSA: [
            { label: 'Cơ sở B', address: '279 Nguyễn Tri Phương, P.5, Q.10, TP.HCM' },
            { label: 'Cơ sở N (Nam Sài Gòn)', address: 'Khu chức năng số 15, Đô thị mới Nam Thành phố, Bình Chánh, TP.HCM' },
            { label: 'Phân hiệu Vĩnh Long', address: '1B Nguyễn Trung Trực, P.8, TP. Vĩnh Long, tỉnh Vĩnh Long' }
          ]
        };
        const networkCampuses = getCampusesForInstitution(resolvedSchoolCode);
        const extraCampuses =
          networkCampuses.length > 0
            ? networkCampuses.map((c) => ({
                label: `${c.shortBranchLabel} [${c.branchBadge}]`,
                address: c.address,
                tuition: c.tuitionText,
                isSelected: focusedCampusId === c.campusId
              }))
            : (MULTI_CAMPUS_EXTRA_LOCATIONS[resolvedSchoolCode] || []);
        return (
          <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
            <h3 className="font-bold text-white text-base font-sans">Địa Chỉ &amp; Biểu Phí Từng Cơ Sở Đào Tạo</h3>
            <div className="p-5 bg-[#141622] border border-[#262838] rounded-xl space-y-3 text-xs leading-relaxed">
              <div className="text-white font-bold text-sm">1. Trụ sở chính đăng ký với Bộ GD&amp;ĐT:</div>
              <div className="text-slate-100">{school.detailed_address_and_history}</div>
              <div className="text-[#C6F135] font-bold">Tỉnh/Thành phố: {school.verified_province_city}</div>
            </div>
            {extraCampuses.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {extraCampuses.map((c, idx) => (
                  <div
                    key={c.label}
                    className={`p-4 bg-[#141622] border rounded-xl space-y-1.5 text-xs ${
                      c.isSelected ? 'border-blue-500 ring-1 ring-blue-500/40' : 'border-[#262838]'
                    }`}
                  >
                    <div className="text-cyan-300 font-bold">{idx + 2}. {c.label}:</div>
                    <div className="text-slate-200 leading-relaxed">{c.address}</div>
                    {c.tuition && (
                      <div className="text-[11px] font-mono text-[#C6F135] pt-1">
                        Học phí cơ sở: {c.tuition}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Tab 7: Đời sống, Thử thách, Học phí theo kỳ & Video YouTube */}
      {profileTab === 'campus_life' && (
        <SchoolCampusLifeAndTuitionTab
          school={school}
          enrichedPolicy={enrichedPolicy}
          schoolRecords={schoolRecords}
        />
      )}
    </div>
  );
};

/**
 * 6. ADMISSION CALCULATOR VIEW (Bộ Máy Tính Điểm Xét Tuyển)
 * Strict 6-Step Workflow with exact formula execution & historical cutoff comparison.
 */
const CALCULATOR_STORAGE_KEY = 'nexora_calculator_state_v2';

function createEmptyCalculatorInput(): ComprehensiveCandidateInput {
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
    ieltsScore: null,
    dgnlVact1200: null,
    dgnlHsa150: null,
    tsaBka100: null,
    btbca100: null,
    artDrawing10: null,
    performanceArt10: null,
    sports10: null,
    priorityRegionCode: 'KV3',
    priorityObjectCode: 'NONE',
    rawIncentiveBonus: 0,
    aspirationOrder: 1,
    graduationYear: ACTIVE_SEASON_YEAR,
    admissionYear: ACTIVE_SEASON_YEAR,
    gender: 'NAM',
    candRegion: 'BAC',
    passedCandPreliminary: true
  };
}

const AdmissionCalculatorView: React.FC<{
  initialRecordId?: string;
  initialSchoolCode?: string;
  onSelectSchool: (code: string) => void;
}> = ({ initialRecordId = DEFAULT_BKA_RECORD_ID, initialSchoolCode, onSelectSchool }) => {
  const [calculatorTab, setCalculatorTab] = useState<'quick' | 'audited'>('quick');
  const [showOtherLanguagesCalc, setShowOtherLanguagesCalc] = useState(false);
  const savedCalcState = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(CALCULATOR_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const resolvedInitialSchoolCode = useMemo(() => {
    if (!initialSchoolCode) return undefined;
    return getAuditedInstitution(initialSchoolCode)?.code || initialSchoolCode.toUpperCase();
  }, [initialSchoolCode]);

  const [selectedRecordId, setSelectedRecordId] = useState<string>(() => {
    if (resolvedInitialSchoolCode) {
      const schoolRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.institution_code === resolvedInitialSchoolCode);
      if (schoolRec) return schoolRec.record_id;
    }
    if (initialRecordId && AUDITED_MAJOR_METHOD_SCORING_DB.some(r => r.record_id === initialRecordId)) {
      return initialRecordId;
    }
    if (savedCalcState?.selectedRecordId && AUDITED_MAJOR_METHOD_SCORING_DB.some(r => r.record_id === savedCalcState.selectedRecordId)) {
      return savedCalcState.selectedRecordId;
    }
    return DEFAULT_BKA_RECORD_ID;
  });
  const [activeStep, setActiveStep] = useState<number>(4);
  const [selectionMode, setSelectionMode] = useState<'bySchool' | 'byMajorSearch'>('bySchool');
  const [schoolSearchQuery, setSchoolSearchQuery] = useState('');
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [subjectInputMode, setSubjectInputMode] = useState<'combo' | 'all'>('combo');

  // Candidate Comprehensive Input State (starts clean null, persisted with 300ms debounce & deep-merge)
  const [candidateInput, setCandidateInput] = useState<ComprehensiveCandidateInput>(() => {
    const empty = createEmptyCalculatorInput();
    const savedInput = savedCalcState?.candidateInput;
    if (!savedInput || typeof savedInput !== 'object') return empty;
    return {
      ...empty,
      ...savedInput,
      thptScores: deepMergeScoreMap(empty.thptScores, savedInput.thptScores),
      transcriptAvg6HK: deepMergeScoreMap(empty.transcriptAvg6HK, savedInput.transcriptAvg6HK),
    };
  });
  const [calcDrafts, setCalcDrafts] = useState<Record<string, string>>({});
  const [calcErrors, setCalcErrors] = useState<Record<string, string>>({});
  const hasCalcErrors = Object.keys(calcErrors).length > 0;

  const [selectedUniCode, setSelectedUniCode] = useState<string>(() => {
    if (resolvedInitialSchoolCode) return resolvedInitialSchoolCode;
    const rec = AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.record_id === selectedRecordId);
    return rec?.institution_code || 'BKA';
  });

  useEffect(() => {
    if (!resolvedInitialSchoolCode) return;
    setSelectionMode('bySchool');
    setSelectedUniCode(resolvedInitialSchoolCode);
    const firstRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.institution_code === resolvedInitialSchoolCode);
    if (firstRec) {
      setSelectedRecordId(firstRec.record_id);
    }
  }, [resolvedInitialSchoolCode]);

  // Records for current selected university (NEVER fall back to another school's records)
  const recordsOfSelectedUni = useMemo(() => {
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => r.institution_code === selectedUniCode);
  }, [selectedUniCode]);

  const selectedRecord = useMemo(() => {
    if (selectionMode === 'byMajorSearch') {
      return AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.record_id === selectedRecordId) || null;
    }
    if (recordsOfSelectedUni.length === 0) return null;
    return recordsOfSelectedUni.find(r => r.record_id === selectedRecordId) || recordsOfSelectedUni[0];
  }, [selectionMode, selectedRecordId, recordsOfSelectedUni]);

  // Selected combination code for the active major
  const [selectedComboCode, setSelectedComboCode] = useState<string>(() => {
    if (savedCalcState?.selectedComboCode) return savedCalcState.selectedComboCode;
    return selectedRecord?.subject_combinations?.[0] || 'A00';
  });

  // Sync university selector & combination when record changes
  useEffect(() => {
    if (!selectedRecord) return;
    setSelectedUniCode(selectedRecord.institution_code);
    const allowedCombos = selectedRecord.subject_combinations && selectedRecord.subject_combinations.length > 0
      ? selectedRecord.subject_combinations
      : ['A00'];
    if (!allowedCombos.includes(selectedComboCode)) {
      setSelectedComboCode(allowedCombos[0]);
    }
  }, [selectedRecord]);

  // Filter 300 universities
  const filteredUniversities = useMemo(() => {
    if (!schoolSearchQuery) return AUDITED_INSTITUTIONS_300;
    const q = removeVietnameseTones(schoolSearchQuery);
    return AUDITED_INSTITUTIONS_300.filter(u => 
      u.code.toLowerCase().includes(q) || 
      removeVietnameseTones(u.official_name).includes(q) ||
      (u.verified_province_city && removeVietnameseTones(u.verified_province_city).includes(q))
    );
  }, [schoolSearchQuery]);

  // Global search across all scoring records
  const globalMatchingRecords = useMemo(() => {
    if (!majorSearchQuery) return [];
    const q = majorSearchQuery.toLowerCase().trim();
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => 
      r.audited_major_name.toLowerCase().includes(q) || 
      r.institution_code.toLowerCase().includes(q) ||
      (r.campus_location && r.campus_location.toLowerCase().includes(q))
    ).slice(0, 60);
  }, [majorSearchQuery]);

  const currentUniInfo = useMemo(() => {
    const code = selectedRecord?.institution_code || selectedUniCode;
    return AUDITED_INSTITUTIONS_300.find(u => u.code === code);
  }, [selectedRecord, selectedUniCode]);

  // Resolve major codes (TT 74 6-digit & TT 09 7-digit)
  const majorCodeDetails = useMemo(() => {
    if (!selectedRecord) {
      return { codeTT74: '—', codeTT09: '—', tuitionMln: 0, quota: 0, tieBreaker: 'Theo quy định Bộ GD&ĐT' };
    }
    const foundProg = VERIFIED_PROGRAMS_DATABASE.find(p => 
      p.majorName.toLowerCase().includes(selectedRecord.audited_major_name.toLowerCase()) ||
      selectedRecord.audited_major_name.toLowerCase().includes(p.majorName.toLowerCase())
    );
    if (foundProg) {
      return {
        codeTT74: foundProg.majorCodeTT74,
        codeTT09: foundProg.majorCodeTT09,
        tuitionMln: foundProg.tuitionMlnYear,
        quota: foundProg.quota,
        tieBreaker: foundProg.tieBreakerRule
      };
    }
    const name = selectedRecord.audited_major_name.toLowerCase();
    const matchedCatalog = CAREER_CATALOG.find(c =>
      name.includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(name.split('(')[0].trim())
    );
    const hasOfficial09 = Boolean(matchedCatalog?.codeTT09 && /^\d{7}$/.test(matchedCatalog.codeTT09));
    const matchedTt74 = hasOfficial09 && matchedCatalog
      ? TT74_LEGAL_MAPPINGS.find(m => m.oldCode7 === matchedCatalog.codeTT09)
      : TT74_LEGAL_MAPPINGS.find(m =>
          name.includes(m.oldName.toLowerCase()) || name.includes(m.newName.toLowerCase())
        );
    if ((matchedCatalog && hasOfficial09) || matchedTt74) {
      const code09 = (hasOfficial09 ? matchedCatalog?.codeTT09 : undefined) || matchedTt74?.oldCode7 || 'Chưa công bố';
      const code74 = matchedCatalog?.codeTT74 || matchedTt74?.newCode6 || (code09.length === 7 ? code09.slice(1) : 'Chưa công bố');
      return {
        codeTT74: code74,
        codeTT09: code09,
        tuitionMln: null as number | null,
        quota: null as number | null,
        tieBreaker: 'Theo đề án tuyển sinh chính thức của trường'
      };
    }
    const instTuition = currentUniInfo ? getVerifiedSchoolTuitionProfile(currentUniInfo) : null;
    const isPedagogyOrPolice =
      Boolean(instTuition?.isSpecial) ||
      name.includes('sư phạm') ||
      name.includes('giáo dục mầm non') ||
      name.includes('giáo dục tiểu học') ||
      name.includes('công an') ||
      name.includes('an ninh') ||
      name.includes('cảnh sát');
    return {
      codeTT74: 'Chưa công bố',
      codeTT09: 'Chưa công bố',
      tuitionMln: isPedagogyOrPolice ? 0 : null as number | null,
      quota: null as number | null,
      tieBreaker: 'Theo thứ tự nguyện vọng & đề án tuyển sinh chính thức'
    };
  }, [selectedRecord, currentUniInfo]);

  // Current combination metadata & subjects
  const currentComboMeta = useMemo(() => {
    return VERIFIED_COMBINATIONS_219.find(c => c.code === selectedComboCode) || {
      code: selectedComboCode,
      name: 'Tổ hợp môn xét tuyển',
      subjects: ['Toán', 'Vật lý', 'Hóa học'] as [string, string, string],
      description: 'Tổ hợp chuẩn theo quy định Bộ GD&ĐT'
    };
  }, [selectedComboCode]);

  // Resolve dynamic combination subjects to candidate input keys
  const resolvedComboSubjectList = useMemo(() => {
    const subs = currentComboMeta.subjects || ['Toán', 'Vật lý', 'Hóa học'];
    return subs.map((subName: string, index: number) => {
      const lower = subName.toLowerCase();
      let field: keyof typeof candidateInput.thptScores | 'artDrawing10' | 'performanceArt10' | 'sports10' | 'btbca100' = 'math';
      if (lower.includes('bộ công an') || lower.includes('đánh giá bca') || lower.includes('bài thi bca') || lower.includes('bộ ca')) field = 'btbca100';
      else if (lower.includes('vẽ') || lower.includes('hình họa') || lower.includes('trang trí') || lower.includes('mỹ thuật')) field = 'artDrawing10';
      else if (lower.includes('tdtt') || lower.includes('thể thao')) field = 'sports10';
      else if (
        lower.includes('năng khiếu') ||
        /\bnk\b/.test(lower) ||
        lower.includes('âm nhạc') ||
        lower.includes('mầm non') ||
        lower.includes('sân khấu') ||
        lower.includes('xướng âm') ||
        lower.includes('hòa thanh') ||
        lower.includes('chỉ huy') ||
        lower.includes('nhạc cụ') ||
        lower.includes('ghi âm') ||
        lower.includes('đọc diễn cảm') ||
        /(^|[\s\-/])hát($|[\s\-/])/.test(lower) ||
        lower.includes('múa') ||
        lower.includes('biểu diễn') ||
        lower.includes('báo chí') ||
        lower.includes('truyền thông') ||
        lower.includes('quay phim') ||
        lower.includes('văn hóa xã hội') ||
        lower.includes('thuyết minh') ||
        lower.includes('phát triển chủ đề')
      ) field = 'performanceArt10';
      else if (lower.includes('địa lý') || lower.includes('địa lí') || lower.includes('địa')) field = 'geography';
      else if (lower.includes('vật lý') || lower.includes('vật lí')) field = 'physics';
      else if (lower.includes('toán')) field = 'math';
      else if (lower.includes('hóa')) field = 'chemistry';
      else if (lower.includes('sinh')) field = 'biology';
      else if (!lower.includes('văn hóa') && !lower.includes('vấn đề') && (lower.includes('ngữ văn') || lower === 'văn' || lower.includes('văn'))) field = 'literature';
      else if (lower.includes('tiếng nga')) field = 'russian';
      else if (lower.includes('tiếng pháp')) field = 'french';
      else if (lower.includes('tiếng trung')) field = 'chinese';
      else if (lower.includes('tiếng đức')) field = 'german';
      else if (lower.includes('tiếng nhật')) field = 'japanese';
      else if (lower.includes('tiếng hàn')) field = 'korean';
      else if (lower.includes('tiếng') || lower.includes('ngoại ngữ') || lower.includes('anh')) field = 'english';
      else if (lower.includes('lịch sử') || lower.includes('sử')) field = 'history';
      else if (lower.includes('tin học') || lower.includes('tin')) field = 'informatics';
      else if (lower.includes('công nghệ')) field = 'technology';
      else if (lower.includes('công dân') || lower.includes('gdcd') || lower.includes('gdkt') || lower.includes('kinh tế') || lower.includes('pháp luật')) field = 'civics';
      else {
        field = index === 0 ? 'math' : index === 1 ? 'literature' : 'english';
      }
      const val: number | null =
        field === 'btbca100'
          ? (candidateInput.btbca100 ?? null)
          : field === 'artDrawing10'
            ? (candidateInput.artDrawing10 ?? null)
            : field === 'performanceArt10'
              ? (candidateInput.performanceArt10 ?? null)
              : field === 'sports10'
                ? (candidateInput.sports10 ?? null)
                : (candidateInput.thptScores[field] ?? null);
      return {
        field,
        name: subName,
        maxScale: field === 'btbca100' ? 100 : 10,
        score: val
      };
    });
  }, [currentComboMeta, candidateInput.thptScores, candidateInput.btbca100, candidateInput.artDrawing10, candidateInput.performanceArt10, candidateInput.sports10]);

  const [comboSlotScores, setComboSlotScores] = useState<[number | null, number | null, number | null]>(() => {
    if (Array.isArray(savedCalcState?.comboSlotScores) && savedCalcState.comboSlotScores.length === 3) {
      return [
        typeof savedCalcState.comboSlotScores[0] === 'number' ? savedCalcState.comboSlotScores[0] : null,
        typeof savedCalcState.comboSlotScores[1] === 'number' ? savedCalcState.comboSlotScores[1] : null,
        typeof savedCalcState.comboSlotScores[2] === 'number' ? savedCalcState.comboSlotScores[2] : null
      ];
    }
    return [
      resolvedComboSubjectList[0]?.score ?? null,
      resolvedComboSubjectList[1]?.score ?? null,
      resolvedComboSubjectList[2]?.score ?? null
    ];
  });

  // Sync slot tuple when user switches combination code
  const prevComboRef = useRef<string>(selectedComboCode);
  useEffect(() => {
    if (prevComboRef.current !== selectedComboCode) {
      prevComboRef.current = selectedComboCode;
      setComboSlotScores([
        resolvedComboSubjectList[0]?.score ?? null,
        resolvedComboSubjectList[1]?.score ?? null,
        resolvedComboSubjectList[2]?.score ?? null
      ]);
      setCalcDrafts(prev => {
        const next = { ...prev };
        delete next['slot:0'];
        delete next['slot:1'];
        delete next['slot:2'];
        return next;
      });
    }
  }, [selectedComboCode, resolvedComboSubjectList]);

  // Persist calculator state to localStorage (300ms debounce, deep-merge nested maps)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        const rawExisting = window.localStorage.getItem(CALCULATOR_STORAGE_KEY);
        const existing = rawExisting ? JSON.parse(rawExisting) : {};
        const safeExisting = existing && typeof existing === 'object' ? existing : {};
        const prevInput = safeExisting.candidateInput || {};
        const mergedCandidateInput = {
          ...prevInput,
          ...candidateInput,
          thptScores: deepMergeScoreMap(prevInput.thptScores || {}, candidateInput.thptScores),
          transcriptAvg6HK: deepMergeScoreMap(prevInput.transcriptAvg6HK || {}, candidateInput.transcriptAvg6HK),
        };
        window.localStorage.setItem(
          CALCULATOR_STORAGE_KEY,
          JSON.stringify({
            ...safeExisting,
            selectedRecordId,
            selectedComboCode,
            candidateInput: mergedCandidateInput,
            comboSlotScores
          })
        );
      } catch {}
    }, 300);
    return () => window.clearTimeout(timer);
  }, [selectedRecordId, selectedComboCode, candidateInput, comboSlotScores]);

  const handleClearCalculatorScores = () => {
    sfx.playUiClick();
    setCandidateInput(createEmptyCalculatorInput());
    setComboSlotScores([null, null, null]);
    setCalcDrafts({});
    setCalcErrors({});
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(CALCULATOR_STORAGE_KEY);
      } catch {}
    }
  };

  const handleCalcValidatedText = (
    fieldKey: string,
    rawVal: string,
    min: number,
    max: number,
    label: string,
    onCommit: (val: number | null) => void
  ) => {
    setCalcDrafts(prev => ({ ...prev, [fieldKey]: rawVal }));
    const check = validateScoreInput(rawVal, min, max, label);
    setCalcErrors(prev => {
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
  };

  // Execute mathematical scoring breakdown with exact 3 combo slot scores passed
  const effectiveCalculatorInput = useMemo<ComprehensiveCandidateInput>(() => {
    if (subjectInputMode === 'combo' && comboSlotScores.every(v => typeof v === 'number')) {
      return { ...candidateInput, comboSubjectScores: comboSlotScores as [number, number, number] };
    }
    return { ...candidateInput, comboSubjectScores: undefined };
  }, [candidateInput, subjectInputMode, comboSlotScores]);

  const result: EngineScoringBreakdown | null = useMemo(() => {
    if (!selectedRecord || hasCalcErrors) return null;
    return executeAdmissionsCalculation(
      selectedRecord.formula_id,
      selectedRecord.institution_code,
      effectiveCalculatorInput,
      selectedRecord.audited_official_scale,
      selectedRecord.scale_max,
      selectedComboCode
    );
  }, [selectedRecord, effectiveCalculatorInput, selectedComboCode, hasCalcErrors]);

  const isScale100Record = Boolean(
    selectedRecord && (selectedRecord.scale_max === 100 || selectedRecord.audited_official_scale === 'THANG_100')
  );
  const isCandSelected = Boolean(
    selectedRecord && CAND_INSTITUTION_CODES.has(normalizeCandInstitutionCode(selectedRecord.institution_code))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-mono text-xs">
      {/* Page Title & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-sans text-white">
            Máy Tính Điểm Xét Tuyển Đa Phương Thức {ACTIVE_SEASON_YEAR}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Hỗ trợ đầy đủ THPT, Học bạ, ĐGNL V-ACT / HSA, ĐGTD TSA, Bài thi Bộ Công an, quy đổi IELTS và giảm trừ ưu tiên Thông tư 06/2026/TT-BGDĐT.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center bg-[#181920] border border-[#2c2d38] rounded-lg p-1 text-[11px]">
            <button
              type="button"
              onClick={() => setCalculatorTab('quick')}
              className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
                calculatorTab === 'quick' ? 'bg-[#2563EB] text-white font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Máy Tính Đa Phương Thức
            </button>
            <button
              type="button"
              onClick={() => setCalculatorTab('audited')}
              className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
                calculatorTab === 'audited' ? 'bg-[#2563EB] text-white font-bold' : 'text-slate-300 hover:text-white'
              }`}
            >
              Bộ Kiểm Toán 36 Công Thức &amp; NV
            </button>
          </div>
          {calculatorTab === 'quick' && (
            <button
              type="button"
              onClick={handleClearCalculatorScores}
              className="px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-200 font-bold text-[11px] cursor-pointer transition-colors"
            >
              🗑 Xóa điểm
            </button>
          )}
        </div>
      </div>

      {calculatorTab === 'audited' ? (
        <AuditedAdmissionsSuite />
      ) : (
      <>
      {hasCalcErrors && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 space-y-1">
          <div className="font-bold">⚠️ Có lỗi nhập điểm vượt biên — hệ thống tạm dừng tính điểm cho đến khi bạn sửa:</div>
          <ul className="list-disc pl-5 space-y-0.5">
            {Object.entries(calcErrors).slice(0, 5).map(([k, msg]) => (
              <li key={k}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Calculation Layout: Controls Left & Results Card Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: School Selection & Score Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 2 & 3: Select Record with 300 Schools Selector */}
          {/* Step 1: School & Major Selection */}
          <div className="p-4 bg-[#121316] border border-[#262630] rounded-xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#22232a] pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                1. Chọn Trường &amp; Ngành Xét Tuyển
              </span>
              <div className="flex items-center gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setSelectionMode('bySchool')}
                  className={`px-2.5 py-1 rounded transition-colors ${selectionMode === 'bySchool' ? 'bg-[#C6F135] text-[#0C0D0E] font-bold' : 'bg-[#181920] text-slate-300 hover:text-white'}`}
                >
                  Theo Trường
                </button>
                <button
                  type="button"
                  onClick={() => setSelectionMode('byMajorSearch')}
                  className={`px-2.5 py-1 rounded transition-colors ${selectionMode === 'byMajorSearch' ? 'bg-[#C6F135] text-[#0C0D0E] font-bold' : 'bg-[#181920] text-slate-300 hover:text-white'}`}
                >
                  Tìm Tên Ngành
                </button>
              </div>
            </div>

            {selectionMode === 'bySchool' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                {/* School Selector */}
                <div>
                  <label className="block text-[11px] text-slate-300 font-medium mb-1">
                    Trường Đại học (300 trường):
                  </label>
                  <select
                    value={selectedUniCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      setSelectedUniCode(code);
                      const firstRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(r => r.institution_code === code);
                      if (firstRec) setSelectedRecordId(firstRec.record_id);
                    }}
                    className="w-full min-h-[40px] bg-[#181920] text-white border border-[#2c2d38] rounded-lg px-2.5 py-2 text-xs font-mono focus:border-[#C6F135] focus:outline-none"
                  >
                    {filteredUniversities.map(u => (
                      <option key={u.code} value={u.code}>
                        [{u.code}] {u.official_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Major & Method Selector */}
                <div>
                  <label className="block text-[11px] text-slate-300 font-medium mb-1">
                    Ngành &amp; Phương thức tuyển sinh:
                  </label>
                  <select
                    value={selectedRecord?.record_id || ''}
                    onChange={(e) => setSelectedRecordId(e.target.value)}
                    disabled={recordsOfSelectedUni.length === 0}
                    className="w-full min-h-[40px] bg-[#181920] text-white border border-[#2c2d38] rounded-lg px-2.5 py-2 text-xs font-mono focus:border-[#C6F135] focus:outline-none truncate disabled:opacity-60"
                  >
                    {recordsOfSelectedUni.length === 0 ? (
                      <option value="">Chưa có điểm chuẩn xác thực cho cơ sở này</option>
                    ) : (
                      recordsOfSelectedUni.map(r => (
                        <option key={r.record_id} value={r.record_id}>
                          {r.audited_major_name} — {formatAdmissionMethod(r.method_id)} ({typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 0 ? `Chuẩn: ${r.audited_official_cutoff}đ` : 'Chưa có điểm chuẩn'})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            ) : (
              /* Major Direct Search Mode */
              <div className="space-y-2">
                <input
                  type="text"
                  value={majorSearchQuery}
                  onChange={(e) => setMajorSearchQuery(e.target.value)}
                  placeholder="Nhập tên ngành (Công nghệ thông tin, Y khoa, Kinh tế...)"
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] rounded-lg p-2 text-xs font-mono focus:border-[#C6F135] focus:outline-none"
                />
                {majorSearchQuery && (
                  <select
                    value={selectedRecord?.record_id || ''}
                    onChange={(e) => setSelectedRecordId(e.target.value)}
                    className="w-full bg-[#181920] text-white border border-[#2c2d38] rounded-lg p-2 text-xs font-mono"
                  >
                    {globalMatchingRecords.slice(0, 50).map(r => (
                      <option key={r.record_id} value={r.record_id}>
                        [{r.institution_code}] {r.audited_major_name} — {formatAdmissionMethod(r.method_id)} ({typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 0 ? `Chuẩn: ${r.audited_official_cutoff}đ` : 'Chưa có điểm chuẩn'})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Selected Major Compact Pill Strip */}
            {!selectedRecord ? (
              <div className="p-3 bg-amber-950/35 border border-amber-500/40 rounded-lg text-xs text-amber-200">
                Trường <strong>[{selectedUniCode}] {currentUniInfo?.official_name || selectedUniCode}</strong> hiện chưa có dữ liệu điểm chuẩn/ngành xác thực chi tiết (không sử dụng điểm chuẩn giả định).
              </div>
            ) : (
            <>
            <div className="p-2.5 bg-[#0C0D10] border border-[#1e1f26] rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[#60A5FA] font-bold">[{selectedRecord.institution_code}]</span>
                <span className="text-white font-semibold">{currentUniInfo?.official_name || selectedRecord.institution_code}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-200">{selectedRecord.audited_major_name}</span>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="text-slate-300">
                  Điểm chuẩn 2026: <strong className="text-[#C6F135]">{typeof selectedRecord.audited_official_cutoff === 'number' && selectedRecord.audited_official_cutoff > 0 ? `${selectedRecord.audited_official_cutoff}đ` : 'Chưa có điểm chuẩn xác thực'}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onSelectSchool(selectedRecord.institution_code)}
                  className="text-[#60A5FA] hover:text-[#C6F135] transition-colors"
                >
                  Hồ sơ trường →
                </button>
              </div>
            </div>

            {/* Combination Picker for Selected Major */}
            <div className="flex items-center gap-2 pt-1 border-t border-[#1e1f26]">
              <span className="text-[11px] text-slate-300 font-medium shrink-0">
                Tổ hợp xét tuyển:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(selectedRecord.subject_combinations && selectedRecord.subject_combinations.length > 0 
                  ? selectedRecord.subject_combinations 
                  : ['A00', 'A01', 'D01', 'D07']
                ).map(combo => {
                  const isSelected = selectedComboCode === combo;
                  const meta = VERIFIED_COMBINATIONS_219.find(c => c.code === combo);
                  return (
                    <button
                      key={combo}
                      type="button"
                      onClick={() => setSelectedComboCode(combo)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        isSelected 
                          ? 'bg-[#C6F135] text-black shadow-sm' 
                          : 'bg-[#181920] text-slate-200 hover:text-white border border-[#2c2d38]'
                      }`}
                    >
                      <span>{combo}</span>
                      {meta && <span className="text-[9px] opacity-75">({meta.subjects.join('-')})</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            </>
            )}
          </div>

          {/* Step 2: Input Scores */}
          <div className="p-4 bg-[#121316] border border-[#262630] rounded-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#22232a] pb-2">
              <h3 className="font-bold text-white text-xs font-sans flex items-center gap-2">
                <span>2. Nhập Điểm Môn Xét Tuyển ({selectedComboCode})</span>
                <span className="text-[#C6F135] font-mono text-[10px]">
                  {isScale100Record ? 'Thang điểm 100' : 'Thang điểm 0 - 10'}
                </span>
              </h3>

              {/* Mode switch: 3 combo subjects vs all 11 subjects */}
              <div className="flex items-center bg-[#181920] p-0.5 rounded text-[10px] border border-[#2c2d38]">
                <button
                  type="button"
                  onClick={() => setSubjectInputMode('combo')}
                  className={`px-2.5 py-1 transition-colors ${subjectInputMode === 'combo' ? 'bg-[#2563EB] text-white font-bold' : 'text-[#888888] hover:text-white'}`}
                >
                  3 Môn Tổ Hợp ({selectedComboCode})
                </button>
                <button
                  type="button"
                  onClick={() => setSubjectInputMode('all')}
                  className={`px-2.5 py-1 transition-colors ${subjectInputMode === 'all' ? 'bg-[#2563EB] text-white font-bold' : 'text-[#888888] hover:text-white'}`}
                >
                  Tất Cả 11 Môn THPT
                </button>
              </div>
            </div>

            {/* MULTI-METHOD COMPETENCY & TRANSCRIPT INPUTS (V-ACT, HSA, TSA, Bộ Công an, Học bạ 6HK) */}
            <div className="p-3.5 bg-[#10141d] border border-[#3B82F6]/30 space-y-3 rounded-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#48E596]" />
                  <span>Điểm Đa Phương Thức (Học bạ, ĐGNL V-ACT / HSA, ĐGTD TSA, Bài thi Bộ Công an)</span>
                </span>
                <span className="text-[10px] font-mono text-amber-300 font-bold">
                  {isScale100Record ? 'Phương thức Thang 100' : 'Bổ sung theo phương thức bạn xét'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-300 mb-1">V-ACT ĐHQG-HCM (0–1200)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 - 1200"
                    value={calcDrafts['method:vact'] ?? (candidateInput.dgnlVact1200 === null || candidateInput.dgnlVact1200 === undefined ? '' : String(candidateInput.dgnlVact1200))}
                    onChange={(e) => handleCalcValidatedText('method:vact', e.target.value, 0, 1200, 'V-ACT', (val) => {
                      setCandidateInput(prev => ({ ...prev, dgnlVact1200: val }));
                    })}
                    onBlur={() => !calcErrors['method:vact'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['method:vact']; return n; })}
                    className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${calcErrors['method:vact'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'}`}
                  />
                  {calcErrors['method:vact'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['method:vact']}</span>}
                </div>

                <div>
                  <label className="block text-[10px] text-slate-300 mb-1">HSA ĐHQGHN (0–150)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 - 150"
                    value={calcDrafts['method:hsa'] ?? (candidateInput.dgnlHsa150 === null || candidateInput.dgnlHsa150 === undefined ? '' : String(candidateInput.dgnlHsa150))}
                    onChange={(e) => handleCalcValidatedText('method:hsa', e.target.value, 0, 150, 'HSA', (val) => {
                      setCandidateInput(prev => ({ ...prev, dgnlHsa150: val }));
                    })}
                    onBlur={() => !calcErrors['method:hsa'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['method:hsa']; return n; })}
                    className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${calcErrors['method:hsa'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'}`}
                  />
                  {calcErrors['method:hsa'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['method:hsa']}</span>}
                </div>

                <div>
                  <label className="block text-[10px] text-slate-300 mb-1">TSA Bách Khoa (0–100)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 - 100"
                    value={calcDrafts['method:tsa'] ?? (candidateInput.tsaBka100 === null || candidateInput.tsaBka100 === undefined ? '' : String(candidateInput.tsaBka100))}
                    onChange={(e) => handleCalcValidatedText('method:tsa', e.target.value, 0, 100, 'TSA', (val) => {
                      setCandidateInput(prev => ({ ...prev, tsaBka100: val }));
                    })}
                    onBlur={() => !calcErrors['method:tsa'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['method:tsa']; return n; })}
                    className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${calcErrors['method:tsa'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'}`}
                  />
                  {calcErrors['method:tsa'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['method:tsa']}</span>}
                </div>

                <div>
                  <label className="block text-[10px] text-slate-300 mb-1">Bài thi Bộ CA (0–100)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 - 100"
                    value={calcDrafts['method:btbca'] ?? (candidateInput.btbca100 === null || candidateInput.btbca100 === undefined ? '' : String(candidateInput.btbca100))}
                    onChange={(e) => handleCalcValidatedText('method:btbca', e.target.value, 0, 100, 'Bài thi Bộ Công an', (val) => {
                      setCandidateInput(prev => ({ ...prev, btbca100: val }));
                    })}
                    onBlur={() => !calcErrors['method:btbca'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['method:btbca']; return n; })}
                    className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${calcErrors['method:btbca'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'}`}
                  />
                  {calcErrors['method:btbca'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['method:btbca']}</span>}
                </div>

                <div>
                  <label className="block text-[10px] text-slate-300 mb-1">TB Học bạ 6HK (0–10)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="0 - 10"
                    value={calcDrafts['method:hbAvg'] ?? (candidateInput.transcriptAvg6HK.overall12 === null || candidateInput.transcriptAvg6HK.overall12 === undefined ? '' : String(candidateInput.transcriptAvg6HK.overall12))}
                    onChange={(e) => handleCalcValidatedText('method:hbAvg', e.target.value, 0, 10, 'TB Học bạ', (val) => {
                      setCandidateInput(prev => ({
                        ...prev,
                        transcriptAvg6HK: {
                          ...prev.transcriptAvg6HK,
                          math: val,
                          physics: val,
                          chemistry: val,
                          literature: val,
                          english: val,
                          overall10: val,
                          overall11: val,
                          overall12: val
                        }
                      }));
                    })}
                    onBlur={() => !calcErrors['method:hbAvg'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['method:hbAvg']; return n; })}
                    className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${calcErrors['method:hbAvg'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'}`}
                  />
                  {calcErrors['method:hbAvg'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['method:hbAvg']}</span>}
                </div>
              </div>
            </div>

            {/* THPT SCORES: DYNAMIC TO SELECTED COMBINATION */}
            <div className="space-y-3">
              <div className="text-[11px] text-[#888888] flex items-center justify-between">
                <span>
                  {subjectInputMode === 'combo' 
                    ? `3 Môn của tổ hợp ${selectedComboCode}: ${currentComboMeta.subjects.join(' - ')}` 
                    : '11 Môn thi tốt nghiệp THPT:'}
                </span>
                <span className="text-[#C6F135] font-bold">
                  Tổng 3 môn {selectedComboCode}: {(() => {
                    const activeVals = subjectInputMode === 'combo'
                      ? comboSlotScores
                      : resolvedComboSubjectList.map(s => s.score);
                    const hasAll = activeVals.every(v => typeof v === 'number');
                    if (!hasAll) return '--';
                    return `${(activeVals as number[]).reduce((acc, v) => acc + v, 0).toFixed(2)} / 30đ`;
                  })()}
                </span>
              </div>

              {subjectInputMode === 'combo' ? (
                /* Dynamic 3 Combo Subjects Inputs (Vietnamese decimal normalized & validated) */
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {resolvedComboSubjectList.map((sub, idx) => {
                    const slotKey = `slot:${idx}`;
                    const currentVal = comboSlotScores[idx] ?? sub.score;
                    const displayStr = calcDrafts[slotKey] !== undefined
                      ? calcDrafts[slotKey]
                      : (currentVal === null || currentVal === undefined ? '' : String(currentVal));
                    return (
                      <div key={`${sub.name}-${idx}`}>
                        <label className="block text-[#888888] text-[10px] mb-1">
                          Môn {idx + 1}: <strong className="text-white">{sub.name}</strong>
                        </label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder={sub.maxScale === 100 ? '0 - 100 (vd: 75)' : '0 - 10 (vd: 8,75)'}
                          value={displayStr}
                          onChange={(e) => {
                            handleCalcValidatedText(slotKey, e.target.value, 0, sub.maxScale, sub.name, (val) => {
                              setComboSlotScores(prev => {
                                const next: [number | null, number | null, number | null] = [prev[0], prev[1], prev[2]];
                                next[idx] = val;
                                return next;
                              });
                              setCandidateInput(prev => {
                                if (sub.field === 'btbca100') return { ...prev, btbca100: val };
                                if (sub.field === 'artDrawing10') return { ...prev, artDrawing10: val };
                                if (sub.field === 'performanceArt10') return { ...prev, performanceArt10: val };
                                if (sub.field === 'sports10') return { ...prev, sports10: val };
                                return { ...prev, thptScores: { ...prev.thptScores, [sub.field]: val } };
                              });
                            });
                          }}
                          onBlur={() => {
                            if (!calcErrors[slotKey]) {
                              setCalcDrafts(prev => {
                                const n = { ...prev };
                                delete n[slotKey];
                                return n;
                              });
                            }
                          }}
                          className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${
                            calcErrors[slotKey] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                          }`}
                        />
                        {calcErrors[slotKey] && (
                          <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors[slotKey]}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Full 17 High School Subjects Grid (with collapsible 6 alt foreign languages) + Top-3 Recommender */
                <div className="space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {[
                      { field: 'math', label: 'Toán học' },
                      { field: 'physics', label: 'Vật lý' },
                      { field: 'chemistry', label: 'Hóa học' },
                      { field: 'biology', label: 'Sinh học' },
                      { field: 'literature', label: 'Ngữ văn' },
                      { field: 'english', label: 'Tiếng Anh' },
                      { field: 'history', label: 'Lịch sử' },
                      { field: 'geography', label: 'Địa lý' },
                      { field: 'civics', label: 'GDCD / GDKT' },
                      { field: 'informatics', label: 'Tin học' },
                      { field: 'technology', label: 'Công nghệ' }
                    ].map(item => {
                      const isPartOfActiveCombo = resolvedComboSubjectList.some((r) => r.field === item.field);
                      const subKey = `sub:${item.field}`;
                      const rawNum = candidateInput.thptScores[item.field as keyof typeof candidateInput.thptScores];
                      const displayStr = calcDrafts[subKey] !== undefined
                        ? calcDrafts[subKey]
                        : (rawNum === null || rawNum === undefined ? '' : String(rawNum));
                      return (
                        <div
                          key={item.field}
                          className={`p-2 rounded border ${isPartOfActiveCombo ? 'bg-[#18253a] border-[#3B82F6]/40' : 'bg-[#181920] border-[#2c2d38]'}`}
                        >
                          <div className="flex items-center justify-between text-[10px] mb-1">
                            <span className={isPartOfActiveCombo ? 'text-[#60A5FA] font-bold' : 'text-[#888888]'}>
                              {item.label}
                            </span>
                            {isPartOfActiveCombo && (
                              <span className="text-[8px] px-1 rounded bg-[#2563EB]/20 text-[#60A5FA]">Tổ hợp</span>
                            )}
                          </div>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0 - 10"
                            value={displayStr}
                            onChange={(e) => {
                              handleCalcValidatedText(subKey, e.target.value, 0, 10, item.label, (val) => {
                                setCandidateInput(prev => ({
                                  ...prev,
                                  thptScores: { ...prev.thptScores, [item.field]: val }
                                }));
                              });
                            }}
                            onBlur={() => {
                              if (!calcErrors[subKey]) {
                                setCalcDrafts(prev => {
                                  const n = { ...prev };
                                  delete n[subKey];
                                  return n;
                                });
                              }
                            }}
                            className={`w-full bg-[#101115] text-white border px-2 py-1 text-xs font-mono focus:outline-none rounded ${
                              calcErrors[subKey] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                            }`}
                          />
                          {calcErrors[subKey] && (
                            <span className="text-[9px] text-rose-400 block mt-0.5 leading-tight">{calcErrors[subKey]}</span>
                          )}
                        </div>
                      );
                    })}

                    <div className="col-span-2 sm:col-span-4 rounded-lg border border-[#2c2d38] bg-[#141720] p-2.5 space-y-2">
                      <button
                        type="button"
                        onClick={() => setShowOtherLanguagesCalc((prev) => !prev)}
                        className="w-full flex items-center justify-between text-[11px] font-bold text-cyan-300 cursor-pointer"
                      >
                        <span>Ngoại ngữ khác (Trung, Nhật, Hàn, Pháp, Nga, Đức)</span>
                        <span>{showOtherLanguagesCalc ? 'Thu gọn ▲' : 'Mở rộng 6 môn ▼'}</span>
                      </button>
                      {showOtherLanguagesCalc && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                          {[
                            { field: 'chinese', label: 'Tiếng Trung (N4)' },
                            { field: 'japanese', label: 'Tiếng Nhật (N6)' },
                            { field: 'korean', label: 'Tiếng Hàn (N7)' },
                            { field: 'french', label: 'Tiếng Pháp (N3)' },
                            { field: 'russian', label: 'Tiếng Nga (N2)' },
                            { field: 'german', label: 'Tiếng Đức (N5)' },
                          ].map((item) => {
                            const isPartOfActiveCombo = resolvedComboSubjectList.some((r) => r.field === item.field);
                            const subKey = `sub:${item.field}`;
                            const rawNum = candidateInput.thptScores[item.field as keyof typeof candidateInput.thptScores];
                            const displayStr = calcDrafts[subKey] !== undefined
                              ? calcDrafts[subKey]
                              : (rawNum === null || rawNum === undefined ? '' : String(rawNum));
                            return (
                              <div
                                key={item.field}
                                className={`p-2 rounded border ${isPartOfActiveCombo ? 'bg-[#18253a] border-[#3B82F6]/40' : 'bg-[#181920] border-[#2c2d38]'}`}
                              >
                                <div className="flex items-center justify-between text-[10px] mb-1">
                                  <span className={isPartOfActiveCombo ? 'text-[#60A5FA] font-bold' : 'text-[#888888]'}>
                                    {item.label}
                                  </span>
                                  {isPartOfActiveCombo && (
                                    <span className="text-[8px] px-1 rounded bg-[#2563EB]/20 text-[#60A5FA]">Tổ hợp</span>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  placeholder="0 - 10"
                                  value={displayStr}
                                  onChange={(e) => {
                                    handleCalcValidatedText(subKey, e.target.value, 0, 10, item.label, (val) => {
                                      setCandidateInput(prev => ({
                                        ...prev,
                                        thptScores: { ...prev.thptScores, [item.field]: val }
                                      }));
                                    });
                                  }}
                                  onBlur={() => {
                                    if (!calcErrors[subKey]) {
                                      setCalcDrafts(prev => {
                                        const n = { ...prev };
                                        delete n[subKey];
                                        return n;
                                      });
                                    }
                                  }}
                                  className={`w-full bg-[#101115] text-white border px-2 py-1 text-xs font-mono focus:outline-none rounded ${
                                    calcErrors[subKey] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                                  }`}
                                />
                                {calcErrors[subKey] && (
                                  <span className="text-[9px] text-rose-400 block mt-0.5 leading-tight">{calcErrors[subKey]}</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Top 3 Highest-Scoring Combinations Recommended from Entered THPT Subjects */}
                  {(() => {
                    const mapSubToKey = (s: string): keyof typeof candidateInput.thptScores | null => {
                      const l = s.toLowerCase();
                      if (
                        l.includes('vẽ') ||
                        l.includes('hình họa') ||
                        l.includes('hòa thanh') ||
                        l.includes('năng khiếu') ||
                        /\bnk\b/.test(l) ||
                        l.includes('văn hóa') ||
                        l.includes('chứng chỉ') ||
                        l.includes('hsa') ||
                        l.includes('tư duy') ||
                        l.includes('bộ ca') ||
                        l.includes('x2') ||
                        l.includes('/') ||
                        l.includes('+')
                      ) return null;
                      if (l.includes('địa')) return 'geography';
                      if (l.includes('toán')) return 'math';
                      if (l.includes('vật lý') || l.includes('vật lí') || l === 'lý') return 'physics';
                      if (l.includes('hóa')) return 'chemistry';
                      if (l.includes('sinh')) return 'biology';
                      if (l.includes('ngữ văn') || l === 'văn') return 'literature';
                      if (l.includes('tiếng nga')) return 'russian';
                      if (l.includes('tiếng pháp')) return 'french';
                      if (l.includes('tiếng trung')) return 'chinese';
                      if (l.includes('tiếng đức')) return 'german';
                      if (l.includes('tiếng nhật')) return 'japanese';
                      if (l.includes('tiếng hàn')) return 'korean';
                      if (l.includes('tiếng anh')) return 'english';
                      if (l.includes('lịch sử') || l === 'sử') return 'history';
                      if (l.includes('gdkt') || l.includes('gdcd') || l.includes('công dân') || l.includes('kinh tế')) return 'civics';
                      if (l.includes('tin học')) return 'informatics';
                      if (l.includes('công nghệ')) return 'technology';
                      return null;
                    };
                    const groupedByTuple = new Map<
                      string,
                      { code: string; codes: string[]; subjects: string[]; total: number; bestRank: number }
                    >();
                    for (const c of VERIFIED_COMBINATIONS_219) {
                      if (c.isLegacy2006 || c.subjects.length !== 3 || /^([KQ]|CA)/i.test(c.code)) continue;
                      const keys = c.subjects.map(mapSubToKey);
                      if (keys.some(k => k === null)) continue;
                      const typedKeys = keys as Array<keyof typeof candidateInput.thptScores>;
                      if (typedKeys.some(k => typeof candidateInput.thptScores[k] !== 'number')) continue;
                      const total = Math.round(typedKeys.reduce((acc, k) => acc + (candidateInput.thptScores[k] ?? 0), 0) * 100) / 100;
                      const sig = [...typedKeys].sort().join('|');
                      const rank = c.popularRank ?? 999;
                      const existing = groupedByTuple.get(sig);
                      if (!existing) {
                        groupedByTuple.set(sig, {
                          code: c.code,
                          codes: [c.code],
                          subjects: [...c.subjects],
                          total,
                          bestRank: rank,
                        });
                      } else {
                        if (!existing.codes.includes(c.code)) {
                          if (rank < existing.bestRank) {
                            existing.code = c.code;
                            existing.bestRank = rank;
                            existing.codes.unshift(c.code);
                          } else {
                            existing.codes.push(c.code);
                          }
                        }
                      }
                    }
                    const ranked = Array.from(groupedByTuple.values())
                      .sort((a, b) => (b.total !== a.total ? b.total - a.total : a.bestRank - b.bestRank))
                      .slice(0, 3);

                    if (ranked.length === 0) return null;
                    return (
                      <div className="p-3 bg-[#101522] border border-[#2563EB]/40 rounded-lg space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-[#93C5FD] font-bold flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-[#C6F135]" />
                            Top 3 tổ hợp tối ưu từ các môn đã nhập:
                          </span>
                          <span className="text-[10px] text-slate-400">Bấm để áp dụng nhanh</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {ranked.map((item, idx) => (
                            <button
                              key={item.codes.join('/')}
                              type="button"
                              onClick={() => {
                                setSelectedComboCode(item.code);
                                setSubjectInputMode('combo');
                              }}
                              className={`p-2 rounded border text-left transition-all cursor-pointer ${
                                item.codes.includes(selectedComboCode)
                                  ? 'bg-[#2563EB]/25 border-[#C6F135] text-white'
                                  : 'bg-[#151824] border-[#2b3042] hover:border-[#3B82F6] text-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between text-xs font-mono gap-1">
                                <span className="font-bold text-[#60A5FA] truncate" title={item.codes.join(' / ')}>
                                  #{idx + 1} · {item.codes.join(' / ')}
                                </span>
                                <span className="font-bold text-[#C6F135] shrink-0">{item.total.toFixed(2)}đ</span>
                              </div>
                              <div className="text-[10px] text-slate-300 truncate mt-0.5">
                                {item.subjects.join(' + ')}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* IELTS, Incentive, Priority & CAND Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#22232a]">
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Chứng chỉ IELTS (0–9.0):</label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="vd: 6,5"
                  value={calcDrafts['ielts'] ?? (candidateInput.ieltsScore === null || candidateInput.ieltsScore === undefined ? '' : String(candidateInput.ieltsScore))}
                  onChange={(e) => {
                    handleCalcValidatedText('ielts', e.target.value, 0, 9.0, 'IELTS', (val) => {
                      setCandidateInput(prev => ({ ...prev, ieltsScore: val }));
                    });
                  }}
                  onBlur={() => !calcErrors['ielts'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['ielts']; return n; })}
                  className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${
                    calcErrors['ielts'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                  }`}
                />
                {calcErrors['ielts'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['ielts']}</span>}
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Điểm cộng / Khuyến khích (0 – 3.0đ):</label>
                <input
                  type="text"
                  inputMode="decimal"
                  placeholder="0 - 3,0"
                  value={calcDrafts['bonus'] ?? (candidateInput.rawIncentiveBonus === undefined ? '' : String(candidateInput.rawIncentiveBonus))}
                  onChange={(e) => {
                    handleCalcValidatedText('bonus', e.target.value, 0, 3.0, 'Điểm khuyến khích', (val) => {
                      setCandidateInput(prev => ({ ...prev, rawIncentiveBonus: val ?? 0 }));
                    });
                  }}
                  onBlur={() => !calcErrors['bonus'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['bonus']; return n; })}
                  className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${
                    calcErrors['bonus'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                  }`}
                />
                {calcErrors['bonus'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['bonus']}</span>}
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Khu vực ưu tiên:</label>
                <select
                  value={candidateInput.priorityRegionCode}
                  onChange={(e) => setCandidateInput(prev => ({ ...prev, priorityRegionCode: e.target.value as any }))}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs font-mono rounded"
                >
                  <option value="KV1">KV1 (+0.75đ quy 30 / +2.5đ quy 100)</option>
                  <option value="KV2-NT">KV2-NT (+0.50đ quy 30 / +1.67đ quy 100)</option>
                  <option value="KV2">KV2 (+0.25đ quy 30 / +0.83đ quy 100)</option>
                  <option value="KV3">KV3 (+0.00đ)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Đối tượng ưu tiên:</label>
                <select
                  value={candidateInput.priorityObjectCode}
                  onChange={(e) => setCandidateInput(prev => ({ ...prev, priorityObjectCode: e.target.value as any }))}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs font-mono rounded"
                >
                  <option value="NONE">Không có (0.00)</option>
                  <option value="DT_01">ĐT 01 - 03 (UT1: +2.0đ quy 30 / +6.67đ quy 100)</option>
                  <option value="DT_05">ĐT 04 - 06 (UT2: +1.0đ quy 30 / +3.33đ quy 100)</option>
                </select>
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">
                  Thứ tự Nguyện vọng (1–20):
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={calcDrafts['nv'] ?? String(candidateInput.aspirationOrder)}
                  onChange={(e) => {
                    handleCalcValidatedText('nv', e.target.value, 1, 20, 'Thứ tự NV', (val) => {
                      setCandidateInput(prev => ({ ...prev, aspirationOrder: val !== null ? Math.round(val) : 1 }));
                    });
                  }}
                  onBlur={() => !calcErrors['nv'] && setCalcDrafts(prev => { const n = { ...prev }; delete n['nv']; return n; })}
                  className={`w-full bg-[#181920] text-white border p-2 text-xs font-mono focus:outline-none rounded ${
                    calcErrors['nv'] ? 'border-rose-500 ring-1 ring-rose-500/60' : 'border-[#2c2d38] focus:border-[#C6F135]'
                  }`}
                />
                {calcErrors['nv'] && <span className="text-[10px] text-rose-400 block mt-0.5">{calcErrors['nv']}</span>}
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Giới tính (xét khối CAND):</label>
                <select
                  value={candidateInput.gender || 'NAM'}
                  onChange={(e) => setCandidateInput(prev => ({ ...prev, gender: e.target.value as 'NAM' | 'NU' }))}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs font-mono rounded"
                >
                  <option value="NAM">Nam</option>
                  <option value="NU">Nữ</option>
                </select>
              </div>
              <div>
                <label className="block text-[#888888] text-[10px] mb-1">Phân vùng CAND (Vùng 1–8):</label>
                <select
                  value={candidateInput.candRegion || 'BAC'}
                  onChange={(e) => setCandidateInput(prev => ({ ...prev, candRegion: e.target.value as 'BAC' | 'NAM' }))}
                  className="w-full bg-[#181920] text-white border border-[#2c2d38] p-2 text-xs font-mono rounded"
                >
                  <option value="BAC">Phía Bắc (Huế trở ra)</option>
                  <option value="NAM">Phía Nam (Đà Nẵng trở vào)</option>
                </select>
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-[11px] text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={candidateInput.passedCandPreliminary !== false}
                    onChange={(e) => setCandidateInput(prev => ({ ...prev, passedCandPreliminary: e.target.checked }))}
                    className="w-4 h-4 accent-[#C6F135]"
                  />
                  <span>Đạt Sơ tuyển CAND</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Step 5 & 6 Calculation Result Breakdown */}
        <div className="space-y-4">
          <div className="p-5 bg-[#14151a] border-2 border-[#C6F135] rounded-xl space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-slate-200 border-b border-[#262630] pb-2">
              <span className="font-bold">KẾT QUẢ TÍNH TOÁN</span>
              <span className="text-[#C6F135] font-bold">
                {isScale100Record ? 'THANG 100 ĐIỂM' : selectedRecord?.scale_max ? `THANG ${selectedRecord.scale_max} ĐIỂM` : 'THANG 30 ĐIỂM'}
              </span>
            </div>

            {hasCalcErrors ? (
              <div className="p-4 bg-rose-950/50 border border-rose-500/40 rounded-lg text-xs text-rose-200 space-y-1 text-center">
                <div className="font-bold">⛔ Chặn tính điểm do có ô nhập vượt biên</div>
                <div className="text-[11px] text-rose-300">Vui lòng sửa giá trị báo đỏ ở bảng bên trái để xem kết quả.</div>
              </div>
            ) : !selectedRecord || !result ? (
              <div className="p-4 bg-[#0C0D0E] border border-[#262630] rounded-lg text-xs text-amber-300 text-center">
                Chưa có bản ghi điểm chuẩn xác thực cho cơ sở này.
              </div>
            ) : (() => {
              const isCalculated = Boolean(result.isCalculated && result.hasRequiredInputs);
              const finalScore = result.officialAdmissionsScore ?? 0;
              const rawScoreVal = result.rawScore ?? 0;
              const bonusVal = result.bonusEffective ?? 0;
              const priorityVal = result.effectivePriority ?? 0;
              const hasVerifiedCutoff = typeof selectedRecord.audited_official_cutoff === 'number' && selectedRecord.audited_official_cutoff > 0;
              const cutoffVal = hasVerifiedCutoff ? selectedRecord.audited_official_cutoff : null;
              const diff = cutoffVal !== null && isCalculated ? Number((finalScore - cutoffVal).toFixed(2)) : null;
              const effectiveScaleMax = isScale100Record ? 100 : (result.scaleMax ?? selectedRecord.scale_max ?? 30);

              return (
                <>
                  {!isCalculated && (
                    <div className="p-3 bg-amber-950/35 border border-amber-500/40 rounded-lg text-[11px] text-amber-200 space-y-1">
                      <div className="font-bold">Chưa nhập điểm cho phương thức này</div>
                      <div className="text-amber-300/90">Cần bổ sung: {result.missingInputs.join(', ') || 'điểm thành phần'}.</div>
                    </div>
                  )}

                  <div className="text-center py-3 bg-[#0C0D0E] border border-[#262630] rounded-lg">
                    <div className="text-xs text-slate-200 uppercase font-bold">Điểm Xét Tuyển Chính Thức</div>
                    <div className="text-4xl font-bold font-mono text-[#C6F135] mt-1">
                      {isCalculated ? finalScore.toFixed(2) : '--'}
                    </div>
                    <div className="text-xs text-slate-200 mt-1 font-medium">
                      Thang điểm: <strong className="text-white">{effectiveScaleMax} điểm</strong> {isScale100Record ? '(Thang 100 quy đổi)' : ''}
                    </div>
                  </div>

                  {/* Step-by-Step Breakdown */}
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between p-2 bg-[#181920] rounded">
                      <span className="text-slate-200 font-medium">
                        {isScale100Record ? 'Điểm nền phương thức:' : `Điểm nền tổ hợp ${selectedComboCode}:`}
                      </span>
                      <span className="text-white font-bold">{isCalculated ? rawScoreVal.toFixed(2) : '--'}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-[#181920] rounded">
                      <span className="text-slate-200 font-medium">Điểm thưởng / CCNN:</span>
                      <span className="text-[#C6F135] font-bold">{isCalculated ? `+${bonusVal.toFixed(2)}` : '--'}</span>
                    </div>
                    <div className="flex justify-between p-2 bg-[#181920] rounded">
                      <span className="text-slate-200 font-medium">Ưu tiên thực nhận (Sau giảm dần):</span>
                      <span className="text-cyan-300 font-bold">{isCalculated ? `+${priorityVal.toFixed(3)}` : '--'}</span>
                    </div>
                    {isCalculated && (rawScoreVal + bonusVal) >= (effectiveScaleMax === 100 ? 75.0 : effectiveScaleMax === 40 ? 30.0 : effectiveScaleMax === 1200 ? 900.0 : 22.5) && (
                      <div className="text-xs text-amber-300 p-2 bg-amber-500/10 border border-amber-500/20 rounded flex items-center gap-1 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isCandSelected
                            ? 'Áp dụng công thức CAND: giảm trừ [(30 − Tổng)/7.5] × (ĐT + KV + Đth)'
                            : 'Kích hoạt giảm trừ lũy tiến ưu tiên theo Thông tư 06'}
                        </span>
                      </div>
                    )}
                    {result.notes.length > 0 && (
                      <div className="p-2 bg-[#10141d] border border-[#22283a] rounded text-[10px] text-slate-300 space-y-1">
                        {result.notes.slice(0, 3).map((n, idx) => (
                          <div key={idx}>• {n}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Step 6: Historical Cutoff Comparison */}
                  <div className="p-3 bg-[#0C0D0E] border border-[#262630] rounded-lg space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-200 font-semibold">Điểm chuẩn 2026:</span>
                      <span className="text-white font-bold text-right">
                        {cutoffVal !== null ? `${cutoffVal} điểm` : 'Chưa có điểm chuẩn xác thực'}
                      </span>
                    </div>
                    {isCandSelected && (typeof selectedRecord.cutoff_male === 'number' || typeof selectedRecord.cutoff_female === 'number') && (
                      <div className="flex items-center justify-between text-[11px] text-cyan-300">
                        <span>Nam: <strong>{selectedRecord.cutoff_male ?? '--'}đ</strong></span>
                        <span className="text-pink-300">Nữ: <strong>{selectedRecord.cutoff_female ?? '--'}đ</strong></span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-200 font-semibold">Chênh lệch:</span>
                      <span className={`font-bold ${diff === null ? 'text-slate-400' : diff >= 0 ? 'text-[#C6F135]' : 'text-[#EF4444]'}`}>
                        {diff === null ? '--' : `${diff >= 0 ? '+' : ''}${diff.toFixed(2)} điểm`}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#1e1f26] text-center">
                      {cutoffVal === null ? (
                        <span className="text-slate-300 font-bold">Chưa có điểm chuẩn xác thực</span>
                      ) : !isCalculated ? (
                        <span className="text-amber-300 font-bold">Chưa nhập đủ điểm để đối chiếu</span>
                      ) : diff !== null && diff >= 0 ? (
                        <span className="text-[#C6F135] font-bold">✓ ĐẠT ĐIỂM CHUẨN DỰ KIẾN</span>
                      ) : (
                        <span className="text-[#EF4444] font-bold">⚠ CHƯA ĐẠT ĐIỂM CHUẨN</span>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}

            <div className="text-[11px] text-slate-400 text-center pt-1 border-t border-[#20222c]">
              Điểm sàn TT06: Không môn &le; 1.0đ &middot; Tự động lưu nháp &middot; Giảm trừ từ 22.5đ
            </div>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
};

/**
 * 7. HISTORICAL CUTOFFS VIEW (Điểm Chuẩn Lịch Sử)
 * Strict scale separation (30, 40, 100, 1200, 130), trend charts, and source links.
 */
const HistoricalCutoffsView: React.FC<{
  onSelectSchool: (code: string) => void;
}> = ({ onSelectSchool }) => {
  const [scaleFilter, setScaleFilter] = useState<'ALL' | 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_1200'>('ALL');
  const [searchCutoff, setSearchCutoff] = useState('');

  const scaleCounts = useMemo(() => {
    const counts = { ALL: AUDITED_MAJOR_METHOD_SCORING_DB.length, THANG_30: 0, THANG_40: 0, THANG_100: 0, THANG_1200: 0 };
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (r.audited_official_scale === 'THANG_30') counts.THANG_30++;
      else if (r.audited_official_scale === 'THANG_40') counts.THANG_40++;
      else if (r.audited_official_scale === 'THANG_100') counts.THANG_100++;
      else if (r.audited_official_scale === 'THANG_1200') counts.THANG_1200++;
    }
    return counts;
  }, []);

  const records = useMemo(() => {
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => {
      const matchScale = scaleFilter === 'ALL' || r.audited_official_scale === scaleFilter;
      const q = searchCutoff.toLowerCase().trim();
      const matchSearch = !q || r.institution_code.toLowerCase().includes(q) || r.audited_major_name.toLowerCase().includes(q);
      return matchScale && matchSearch;
    });
  }, [scaleFilter, searchCutoff]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 font-mono text-xs">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-200 mb-1">
          <span>ĐIỂM CHUẨN ĐÃ ĐỐI SOÁT KIỂM TOÁN</span>
          <span>·</span>
          <span className="text-[#C6F135] font-bold">PHÂN TÁCH HỆ THANG ĐIỂM CHUẨN</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
          Điểm Chuẩn Tuyển Sinh Đại Học 2026
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl leading-relaxed">
          Tuyệt đối không so sánh chéo giữa các trường dùng thang điểm khác nhau (ví dụ: UTH thang 1200, UEH/HCMUT thang 100, HANU thang 40).
        </p>
      </div>

      {/* Scale Separation Filter Tabs */}
      <div className="p-4 bg-[#121316] border border-[#262630] rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-200 text-xs uppercase font-bold">LỌC THANG ĐIỂM:</span>
          {[
            { id: 'ALL', label: `Tất cả (${scaleCounts.ALL.toLocaleString('vi-VN')})` },
            { id: 'THANG_30', label: `Thang 30 (${scaleCounts.THANG_30.toLocaleString('vi-VN')})` },
            { id: 'THANG_40', label: `Thang 40 (${scaleCounts.THANG_40.toLocaleString('vi-VN')})` },
            { id: 'THANG_100', label: `Thang 100 (${scaleCounts.THANG_100.toLocaleString('vi-VN')})` },
            { id: 'THANG_1200', label: `Thang 1200 (${scaleCounts.THANG_1200.toLocaleString('vi-VN')})` }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setScaleFilter(tab.id as any)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                scaleFilter === tab.id
                  ? 'bg-[#C6F135] text-[#0C0D0E] border-[#C6F135] font-bold'
                  : 'bg-[#181920] text-slate-200 hover:text-white border-[#36384a] font-semibold'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
          <input
            type="text"
            value={searchCutoff}
            onChange={(e) => setSearchCutoff(e.target.value)}
            placeholder="Lọc tên trường, ngành..."
            className="w-full bg-[#181920] text-white pl-8 pr-3 py-1.5 border border-[#333548] text-xs focus:outline-none rounded-lg"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border border-[#262630] rounded-xl overflow-x-auto bg-[#121316]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#181920] text-slate-100 border-b border-[#262630] uppercase text-xs font-bold">
            <tr>
              <th className="py-3 px-4">Mã Trường</th>
              <th className="py-3 px-4">Ngành &amp; Chương Trình</th>
              <th className="py-3 px-4">Phương Thức</th>
              <th className="py-3 px-4">Thang Điểm</th>
              <th className="py-3 px-4 text-right">Điểm Chuẩn 2026</th>
              <th className="py-3 px-4 text-right">Nguồn Đề Án</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1e1f26]">
            {records.slice(0, 30).map(r => (
              <tr 
                key={r.record_id}
                onClick={() => onSelectSchool(r.institution_code)}
                className="hover:bg-[#181920] cursor-pointer transition-colors"
              >
                <td className="py-2.5 px-4 font-bold text-cyan-300">{r.institution_code}</td>
                <td className="py-2.5 px-4 text-white font-sans font-medium">{r.audited_major_name}</td>
                <td className="py-2.5 px-4 text-slate-100 font-semibold">{formatAdmissionMethod(r.method_id)}</td>
                <td className="py-2.5 px-4 text-slate-200">
                  {r.audited_official_scale === 'THANG_100' ? '100 điểm' : r.audited_official_scale === 'THANG_40' ? '40 điểm' : r.audited_official_scale === 'THANG_1200' ? '1200 điểm' : '30 điểm'}
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-[#C6F135] text-sm font-mono">{r.audited_official_cutoff}</td>
                <td className="py-2.5 px-4 text-right text-xs">
                  <a href={r.source_url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-cyan-400 hover:text-cyan-300 font-semibold underline">
                    Xem Đề Án →
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * 8. TUITION EXPLORER VIEW (Học Phí & Chi Phí)
 */
const TuitionExplorerView: React.FC<{
  onSelectSchool: (code: string) => void;
}> = ({ onSelectSchool }) => {
  const [budgetMax, setBudgetMax] = useState<number>(50);

  const sampleTuitions = [
    { schoolCode: 'SPH', schoolName: 'ĐH Sư Phạm Hà Nội', major: 'Sư phạm Toán học', program: 'Chuẩn', tuitionYearMln: 0, livingCostYearMln: 45, note: 'Miễn 100% học phí + trợ cấp 3,63 tr/tháng theo NĐ 116' },
    { schoolCode: 'SPS', schoolName: 'ĐH Sư Phạm TP.HCM', major: 'Sư phạm Tiếng Anh', program: 'Chuẩn', tuitionYearMln: 0, livingCostYearMln: 55, note: 'Miễn 100% học phí + trợ cấp theo NĐ 116' },
    { schoolCode: 'ANH', schoolName: 'Học Viện An Ninh Nhân Dân', major: 'Nghiệp vụ An ninh', program: 'Quân đội/Công an', tuitionYearMln: 0, livingCostYearMln: 0, note: 'Bao cấp 100% sinh hoạt phí, quân trang và học tập' },
    { schoolCode: 'BKA', schoolName: 'ĐH Bách Khoa Hà Nội', major: 'Kỹ thuật Cơ điện tử', program: 'Chuẩn', tuitionYearMln: 30, livingCostYearMln: 48, note: 'Thu theo tín chỉ (khoảng 30-32 tr/năm)' },
    { schoolCode: 'BKA', schoolName: 'ĐH Bách Khoa Hà Nội', major: 'Khoa học Dữ liệu & AI', program: 'ELITECH Tiên tiến', tuitionYearMln: 65, livingCostYearMln: 48, note: 'Dạy bằng tiếng Anh' },
    { schoolCode: 'QSB', schoolName: 'ĐH Bách Khoa ĐHQG-HCM', major: 'Thiết kế Vi mạch', program: 'Chuẩn', tuitionYearMln: 32, livingCostYearMln: 55, note: 'ĐHQG-HCM tự chủ tài chính' },
    { schoolCode: 'KHA', schoolName: 'ĐH Kinh Tế Quốc Dân', major: 'Kiểm toán', program: 'Chuẩn', tuitionYearMln: 28, livingCostYearMln: 48, note: 'Khoảng 26 - 30 triệu/năm' },
    { schoolCode: 'NTH', schoolName: 'ĐH Ngoại Thương', major: 'Kinh tế đối ngoại', program: 'Chuẩn', tuitionYearMln: 28, livingCostYearMln: 50, note: 'Học tại cơ sở Hà Nội' },
    { schoolCode: 'UTH', schoolName: 'ĐH Giao Thông Vận Tải TP.HCM', major: 'Khai thác Vận tải', program: 'Chuẩn', tuitionYearMln: 20, livingCostYearMln: 50, note: 'Mức học phí công lập ưu đãi' },
    { schoolCode: 'FPT', schoolName: 'ĐH FPT', major: 'Kỹ thuật phần mềm', program: 'Tư thục', tuitionYearMln: 88, livingCostYearMln: 55, note: 'Bao gồm kỳ học thực tập tại doanh nghiệp' }
  ];

  const filtered = sampleTuitions.filter(t => t.tuitionYearMln <= budgetMax);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 font-mono text-xs">
      <div>
        <div className="flex items-center gap-2 text-xs font-mono text-slate-200 mb-1">
          <span>TRA CỨU HỌC PHÍ CHÍNH THỨC</span>
          <span>·</span>
          <span className="text-[#C6F135] font-bold">TÁCH BẠCH SINH HOẠT PHÍ</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
          Tra Cứu Học Phí &amp; Dự Toán Chi Phí 2026
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl leading-relaxed">
          Tách rõ học phí chính thức theo công bố trường, các khoản hỗ trợ miễn giảm và dự toán chi phí sinh hoạt.
        </p>
      </div>

      {/* Budget Slider */}
      <div className="p-5 bg-[#121316] border border-[#262630] rounded-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-white font-sans">
          <span>Ngân sách học phí tối đa gia đình dự kiến:</span>
          <span className="text-[#C6F135] font-mono text-sm">{budgetMax} Triệu VNĐ / năm</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={budgetMax}
          onChange={(e) => setBudgetMax(parseInt(e.target.value, 10))}
          className="w-full accent-[#C6F135] cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-200 font-medium">
          <span>0 triệu (Miễn phí/Bao cấp)</span>
          <span>35 triệu (Mức công lập chuẩn)</span>
          <span>70 triệu (Hệ tiên tiến)</span>
          <span>100 triệu+</span>
        </div>
      </div>

      {/* Tuition Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item, idx) => (
          <div
            key={idx}
            onClick={() => onSelectSchool(item.schoolCode)}
            className="p-4 bg-[#121316] hover:bg-[#181920] border border-[#22232a] hover:border-[#C6F135] cursor-pointer transition-colors rounded-xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300 bg-[#2563EB]/20 px-2 py-0.5 border border-[#3B82F6]/40 rounded">
                {item.schoolCode}
              </span>
              <span className="text-[#C6F135] font-bold text-sm">
                {item.tuitionYearMln === 0 ? 'MIỄN 100%' : `${item.tuitionYearMln} tr/năm`}
              </span>
            </div>
            <div className="text-sm font-bold text-white mt-1.5 font-sans">{item.schoolName}</div>
            <div className="text-xs text-slate-100 mt-0.5">{item.major} · Hệ: {item.program}</div>
            <p className="text-xs text-slate-200 mt-2 pt-2 border-t border-[#1e1f26] leading-relaxed">
              {item.note}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 10. COMPARISON & PERSONAL PLANNING VIEW (So Sánh & Kế Hoạch)
 */
const ComparisonAndPlanningView: React.FC<{
  savedSchoolCodes: string[];
  onRemoveSavedSchool: (code: string) => void;
  onAddSavedSchool?: (code: string) => void;
  onSelectSchool: (code: string) => void;
  onOpenCalculator: () => void;
}> = ({ savedSchoolCodes, onRemoveSavedSchool, onAddSavedSchool, onSelectSchool, onOpenCalculator }) => {
  const [schoolToAdd, setSchoolToAdd] = useState<string>('');
  const savedUnis = useMemo(() => {
    return AUDITED_INSTITUTIONS_300.filter(u => savedSchoolCodes.includes(u.code));
  }, [savedSchoolCodes]);
  const addableSchools = useMemo(() => {
    return AUDITED_INSTITUTIONS_300.filter(
      (u) => !savedSchoolCodes.includes(u.code) && u.institution_status !== 'MERGED_HISTORICAL' && u.institution_status !== 'DUPLICATE_BRANCH_ROW'
    );
  }, [savedSchoolCodes]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-mono text-xs">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#888888] mb-1">
            <span>ĐỐI CHIẾU TIÊU CHÍ ĐA TRƯỜNG</span>
            <span>·</span>
            <span className="text-[#C6F135]">HỒ SƠ CÁ NHÂN</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
            Bảng So Sánh Trường &amp; Kế Hoạch Nguyện Vọng
          </h1>
          <p className="text-xs sm:text-sm text-[#999999] mt-1 max-w-2xl">
            So sánh trực tiếp các trường theo tổ hợp, thang điểm, học phí, cơ sở đào tạo và độ tin cậy nguồn.
          </p>
        </div>

        {onAddSavedSchool && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={schoolToAdd}
              onChange={(e) => setSchoolToAdd(e.target.value)}
              aria-label="Chọn trường để thêm vào bảng so sánh"
              className="bg-[#181920] text-white border border-[#2c2d38] rounded-lg px-2.5 py-2 text-xs font-mono max-w-[260px]"
            >
              <option value="">+ Chọn trường để thêm so sánh...</option>
              {addableSchools.map((u) => (
                <option key={u.code} value={u.code}>
                  [{u.code}] {u.official_name}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!schoolToAdd}
              onClick={() => {
                if (!schoolToAdd) return;
                onAddSavedSchool(schoolToAdd);
                setSchoolToAdd('');
              }}
              className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              + Thêm trường
            </button>
          </div>
        )}
      </div>

      {savedUnis.length === 0 ? (
        <div className="p-8 bg-[#121316] border border-[#262630] text-center space-y-3 rounded-xl">
          <Bookmark className="w-8 h-8 text-[#888888] mx-auto" />
          <div className="text-white font-bold text-sm">Chưa có trường nào trong danh sách quan tâm</div>
          <p className="text-[#888888] text-xs">Hãy chọn trường ở menu &quot;+ Thêm trường&quot; phía trên hoặc nhấn Bookmark tại trang hồ sơ trường để thêm vào bảng so sánh.</p>
        </div>
      ) : (
        <div className="border border-[#262630] overflow-x-auto bg-[#121316] rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181920] text-[#888888] border-b border-[#262630] uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Tiêu chí</th>
                {savedUnis.map(u => (
                  <th key={u.code} className="py-2.5 px-3 min-w-[200px]">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectSchool(u.code)}
                        className="text-[#C6F135] font-bold hover:underline cursor-pointer"
                      >
                        {u.code}
                      </button>
                      <button 
                        onClick={() => onRemoveSavedSchool(u.code)}
                        className="text-[#EF4444] hover:underline text-[11px] cursor-pointer"
                      >
                        [Bỏ]
                      </button>
                    </div>
                    <div className="text-white font-sans font-medium mt-0.5 truncate">{u.official_name}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1f26]">
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Tỉnh / Thành phố</td>
                {savedUnis.map(u => (
                  <td key={u.code} className="py-2.5 px-3 text-white">{u.verified_province_city || 'Việt Nam'}</td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Lĩnh vực chính</td>
                {savedUnis.map(u => (
                  <td key={u.code} className="py-2.5 px-3 text-slate-200">{formatSectorName(u.primary_sector)}</td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Tổ hợp xét tuyển</td>
                {savedUnis.map(u => {
                  const combos = Array.from(new Set(
                    AUDITED_MAJOR_METHOD_SCORING_DB
                      .filter(r => r.institution_code === u.code)
                      .flatMap(r => r.subject_combinations || [])
                  )).slice(0, 6);
                  return (
                    <td key={u.code} className="py-2.5 px-3 text-[#93C5FD]">
                      {combos.length > 0 ? combos.join(', ') : 'A00, A01, D01'}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Thang điểm xét tuyển</td>
                {savedUnis.map(u => {
                  const scales = Array.from(new Set(
                    AUDITED_MAJOR_METHOD_SCORING_DB
                      .filter(r => r.institution_code === u.code)
                      .map(r => `Thang ${r.scale_max || 30}`)
                  ));
                  return (
                    <td key={u.code} className="py-2.5 px-3 text-cyan-300 font-semibold">
                      {scales.length > 0 ? scales.join(', ') : 'Thang 30'}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Điểm chuẩn tham chiếu {ACTIVE_SEASON_YEAR - 1}</td>
                {savedUnis.map(u => {
                  const recs = AUDITED_MAJOR_METHOD_SCORING_DB.filter(r => r.institution_code === u.code && typeof r.audited_official_cutoff === 'number' && r.audited_official_cutoff > 0);
                  const scores30 = recs.filter(r => !r.scale_max || r.scale_max === 30).map(r => r.audited_official_cutoff);
                  const minMax30 = scores30.length > 0
                    ? `${Math.min(...scores30).toFixed(2)} – ${Math.max(...scores30).toFixed(2)} / 30.00đ`
                    : (recs[0] ? `${Number(recs[0].audited_official_cutoff).toFixed(2)} (Thang ${recs[0].scale_max || 30})` : `Theo đề án ${ACTIVE_SEASON_YEAR}`);
                  const summaryStr = String(u.cutoff_2026_summary || '').trim();
                  const showBoth = summaryStr && !/Chưa có trên bảng/i.test(summaryStr);
                  return (
                    <td key={u.code} className="py-2.5 px-3 text-[#C6F135] font-bold">
                      {showBoth ? (
                        <div className="space-y-0.5">
                          <div>{summaryStr}</div>
                          <div className="text-[11px] font-normal text-slate-400">CSDL ngành: {minMax30}</div>
                        </div>
                      ) : (
                        minMax30
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Học phí dự kiến</td>
                {savedUnis.map(u => {
                  const tp = getVerifiedSchoolTuitionProfile(u);
                  return (
                    <td key={u.code} className="py-2.5 px-3 text-amber-300 font-semibold">
                      {tp.shortRange}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Địa chỉ trụ sở / Cơ sở</td>
                {savedUnis.map(u => (
                  <td key={u.code} className="py-2.5 px-3 text-slate-300 text-[11px] leading-relaxed">
                    {u.detailed_address_and_history || u.verified_province_city}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Trạng thái &amp; Tin cậy nguồn</td>
                {savedUnis.map(u => (
                  <td key={u.code} className="py-2.5 px-3 text-emerald-300">
                    {formatInstitutionStatus(u.institution_status)} · Đã đối soát {ACTIVE_SEASON_YEAR}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-[#94A3B8]">Đề án tuyển sinh &amp; Thử điểm</td>
                {savedUnis.map(u => {
                  const rawUrl = u.official_scheme_or_cutoff_url || 'https://thitotnghiepthpt.edu.vn/';
                  const safeUrl = rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`;
                  return (
                    <td key={u.code} className="py-2.5 px-3 space-x-3 whitespace-nowrap">
                      <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] hover:text-cyan-300 underline inline-flex items-center gap-1">
                        <span>Xem đề án</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={onOpenCalculator}
                        className="text-[#C6F135] hover:underline font-bold cursor-pointer"
                      >
                        Tính điểm →
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

/**
 * 11. DATA PROVENANCE VIEW (Minh Bạch Nguồn Gốc)
 */
const DataProvenanceView: React.FC<{
  onOpenModal: () => void;
}> = ({ onOpenModal }) => {
  const [sourceQuery, setSourceQuery] = useState('');
  const [visibleSourceCount, setVisibleSourceCount] = useState(10);

  const primarySources = useMemo(() => {
    const q = removeVietnameseTones(sourceQuery);
    return AUDITED_SOURCE_REGISTRY.filter(
      (s) =>
        s.tier !== 'TIER_3_SECONDARY_AUDITED' &&
        (!q ||
          removeVietnameseTones(s.source_id).includes(q) ||
          removeVietnameseTones(s.issuing_organization).includes(q) ||
          removeVietnameseTones(s.document_title).includes(q) ||
          removeVietnameseTones(s.exact_evidence_supported).includes(q))
    );
  }, [sourceQuery]);

  const secondarySources = useMemo(() => {
    const q = removeVietnameseTones(sourceQuery);
    return AUDITED_SOURCE_REGISTRY.filter(
      (s) =>
        s.tier === 'TIER_3_SECONDARY_AUDITED' &&
        (!q ||
          removeVietnameseTones(s.source_id).includes(q) ||
          removeVietnameseTones(s.issuing_organization).includes(q) ||
          removeVietnameseTones(s.document_title).includes(q))
    );
  }, [sourceQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6 font-mono text-xs">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#888888] mb-1">
            <span>TIÊU CHUẨN KIỂM TOÁN DỮ LIỆU</span>
            <span>·</span>
            <span className="text-[#C6F135]">CÔNG KHAI PHÁP LÝ QUỐC GIA {ACTIVE_SEASON_YEAR}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold font-sans text-white">
            Sổ Đăng Ký {AUDITED_SOURCE_REGISTRY.length} Nguồn Pháp Lý &amp; Nhật Ký Đối Soát
          </h1>
          <p className="text-xs sm:text-sm text-[#999999] mt-1 max-w-2xl">
            Tách bạch rõ văn bản pháp quy cấp Bộ / Đề án chính thức các trường (Cấp 1–2) với nguồn tổng hợp tham khảo thứ cấp (Cấp 3).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={sourceQuery}
              onChange={(e) => {
                setSourceQuery(e.target.value);
                setVisibleSourceCount(10);
              }}
              placeholder="Tìm văn bản / cơ quan..."
              className="bg-[#181920] text-white border border-[#2c2d38] rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#C6F135]"
            />
          </div>
          <button
            type="button"
            onClick={onOpenModal}
            className="px-3 py-1.5 rounded-lg border border-[#383a4c] bg-[#141620] hover:border-[#C6F135] text-[#C6F135] font-bold text-xs cursor-pointer whitespace-nowrap"
          >
            Xem Quy Chuẩn
          </button>
        </div>
      </div>

      {/* Primary Tier 1 & 2 Audited Sources Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-white text-sm font-sans">
            Cấp 1 &amp; Cấp 2: Văn Bản Bộ GD&amp;ĐT / Bộ Công An &amp; Đề Án Chính Thức Các Trường ({primarySources.length})
          </h3>
          <span className="text-[#C6F135] text-[11px] font-bold">NGUỒN CHÍNH THỐNG</span>
        </div>
        <div className="border border-[#262630] overflow-x-auto bg-[#121316] rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#181920] text-[#888888] border-b border-[#262630] uppercase text-[11px]">
              <tr>
                <th className="py-2.5 px-3 whitespace-nowrap">Mã Nguồn</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Cơ Quan Ban Hành</th>
                <th className="py-2.5 px-3">Tiêu Đề Văn Bản</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Ngày Công Bố</th>
                <th className="py-2.5 px-3 min-w-[260px]">Nội Dung Hỗ Trợ</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Liên Kết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1f26]">
              {primarySources.slice(0, visibleSourceCount).map(s => (
                <tr key={s.source_id} className="hover:bg-[#181920] align-top">
                  <td className="py-2.5 px-3 font-bold text-[#60A5FA] whitespace-nowrap">{s.source_id}</td>
                  <td className="py-2.5 px-3 text-slate-300">{s.issuing_organization}</td>
                  <td className="py-2.5 px-3 text-white font-sans font-medium">{s.document_title}</td>
                  <td className="py-2.5 px-3 text-[#888888] whitespace-nowrap">{s.publication_date}</td>
                  <td className="py-2.5 px-3 text-slate-300 text-[11px] leading-relaxed whitespace-normal">{s.exact_evidence_supported}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <a href={s.direct_url} target="_blank" rel="noopener noreferrer" className="text-[#C6F135] underline flex items-center gap-1">
                      <span>Mở link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {primarySources.length > visibleSourceCount && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setVisibleSourceCount(prev => prev + 10)}
              className="px-4 py-2 rounded-lg bg-[#14151a] hover:bg-[#1c1d24] border border-[#2c2d38] text-xs font-bold text-[#C6F135] cursor-pointer"
            >
              Xem thêm nguồn ({Math.min(visibleSourceCount, primarySources.length)} / {primarySources.length})
            </button>
          </div>
        )}
      </div>

      {/* Secondary Tier 3 Reference Sources */}
      {secondarySources.length > 0 && (
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-200 text-sm font-sans">
              Cấp 3: Nguồn Tổng Hợp Đối Chiếu Thứ Cấp ({secondarySources.length})
            </h3>
            <span className="text-amber-300 text-[11px] font-mono">ĐỂ ĐỐI CHIẾU THAM KHẢO CHÉO</span>
          </div>
          <div className="border border-[#262630] overflow-x-auto bg-[#121316] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181920] text-[#888888] border-b border-[#262630] uppercase text-[11px]">
                <tr>
                  <th className="py-2.5 px-3 whitespace-nowrap">Mã Nguồn</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Đơn Vị Tổng Hợp</th>
                  <th className="py-2.5 px-3">Mô Tả Phạm Vi</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Ngày Công Bố</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Liên Kết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1f26]">
                {secondarySources.map(s => (
                  <tr key={s.source_id} className="hover:bg-[#181920] align-top">
                    <td className="py-2.5 px-3 font-bold text-amber-300 whitespace-nowrap">{s.source_id}</td>
                    <td className="py-2.5 px-3 text-slate-200 whitespace-nowrap">{s.issuing_organization}</td>
                    <td className="py-2.5 px-3 text-slate-300">{s.document_title} — {s.exact_evidence_supported}</td>
                    <td className="py-2.5 px-3 text-[#888888] whitespace-nowrap">{s.publication_date}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <a href={s.direct_url} target="_blank" rel="noopener noreferrer" className="text-[#60A5FA] underline flex items-center gap-1">
                        <span>Mở link</span>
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
    </div>
  );
};
