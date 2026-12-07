import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { StudentSessionProvider, useStudentSession } from './context/StudentSessionContext';
import {
  buildHashUrlForRoute,
  parseHashRouteState,
  type ViewRoute,
} from './utils/router';
import { PortalTopBar } from './ui/PortalTopBar';
import { PortalSidebar } from './ui/PortalSidebar';
import { PortalFooter } from './ui/PortalFooter';
import { QuickSearchModal } from './ui/QuickSearchModal';
import { AICopilotDrawer } from './features/overlays/AICopilotDrawer';
import { DataIntegrityModal } from './features/overlays/DataIntegrityModal';
import { HomePage } from './features/home/HomePage';
import { CounselorPage } from './features/counselor/CounselorPage';
import { CombinationsPage } from './features/combinations/CombinationsPage';
import { CombinationDetailPage } from './features/combinations/CombinationDetailPage';
import { MajorsPage } from './features/majors/MajorsPage';
import { MajorDetailPage } from './features/majors/MajorDetailPage';
import { SchoolsDirectoryPage } from './features/schools/SchoolsDirectoryPage';
import { SchoolDetailPage } from './features/schools/SchoolDetailPage';
import { ScoreCalculatorPage } from './features/calculator/ScoreCalculatorPage';
import { CutoffsPage } from './features/cutoffs/CutoffsPage';
import { TuitionPage } from './features/tuition/TuitionPage';
import { CampusMapPage } from './features/map/CampusMapPage';
import { CompareSchoolsPage } from './features/compare/CompareSchoolsPage';
import { AdmissionsSchedulePage } from './features/schedule/AdmissionsSchedulePage';
import { LaborPathwaysPage } from './features/labor/LaborPathwaysPage';
import { LegalSourcesPage } from './features/legal/LegalSourcesPage';

const PortalShell: React.FC = () => {
  const initialHash = useMemo(() => parseHashRouteState(), []);
  const [route, setRoute] = useState<ViewRoute>(initialHash.route);
  const [comboId, setComboId] = useState<string>(initialHash.comboId || 'A00');
  const [schoolCode, setSchoolCode] = useState<string>(initialHash.schoolCode || 'BKA');
  const [focusedMajor, setFocusedMajor] = useState<string>(initialHash.focusedMajor || '');
  const [focusedCampusId, setFocusedCampusId] = useState<string | undefined>(
    initialHash.focusedCampusId
  );
  const [calcSchoolCode, setCalcSchoolCode] = useState<string | undefined>(
    initialHash.calcSchoolCode
  );
  const [calcRecordId, setCalcRecordId] = useState<string | undefined>(undefined);
  const [majorCode, setMajorCode] = useState<string>(initialHash.majorCode || '7480201');
  const [nganhTab, setNganhTab] = useState<'catalog' | 'curriculum'>(
    initialHash.nganhTab || 'catalog'
  );

  const [isAICopilotOpen, setIsAICopilotOpen] = useState(false);
  const [aiCopilotQuery, setAiCopilotQuery] = useState('');
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nexora_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebarCollapsed = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('nexora_sidebar_collapsed', next ? 'true' : 'false');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const {
    savedSchoolCodes,
    toggleSavedSchool,
    addSavedSchool,
    removeSavedSchool,
  } = useStudentSession();

  const navigate = useCallback(
    (nextRoute: ViewRoute, explicitParam?: string) => {
      let nextCombo = comboId;
      let nextSchool = schoolCode;
      let nextMajorFocus = '';
      let nextCampusId: string | undefined = undefined;
      let nextCalcSchool = calcSchoolCode;
      let nextMajorCode = majorCode;

      if (nextRoute === 'to-hop-detail' && explicitParam) {
        nextCombo = explicitParam.toUpperCase();
        setComboId(nextCombo);
      } else if (nextRoute === 'truong-detail' && explicitParam) {
        const [pathPart, queryPart] = explicitParam.split('?');
        const sp = new URLSearchParams(queryPart || '');
        nextCampusId = sp.get('campus') || undefined;
        if (pathPart.includes(':')) {
          const [sc, ...rest] = pathPart.split(':');
          nextSchool = sc.toUpperCase();
          nextMajorFocus = rest.join(':');
        } else {
          nextSchool = pathPart.toUpperCase();
        }
        setSchoolCode(nextSchool);
        setFocusedMajor(nextMajorFocus);
        setFocusedCampusId(nextCampusId);
      } else if (nextRoute === 'nganh-detail' && explicitParam) {
        nextMajorCode = explicitParam;
        setMajorCode(nextMajorCode);
      } else if (nextRoute === 'nganh') {
        setNganhTab(explicitParam === 'curriculum' ? 'curriculum' : 'catalog');
      } else if (nextRoute === 'tinh-diem') {
        if (explicitParam) {
          nextCalcSchool = explicitParam.toUpperCase();
          setCalcSchoolCode(nextCalcSchool);
        } else {
          nextCalcSchool = undefined;
          setCalcSchoolCode(undefined);
        }
      }

      setRoute(nextRoute);
      setIsMobileNavOpen(false);
      const nextHash = buildHashUrlForRoute(
        nextRoute,
        {
          comboId: nextCombo,
          schoolCode: nextSchool,
          focusedMajor: nextMajorFocus,
          focusedCampusId: nextCampusId,
          calcSchoolCode: nextCalcSchool,
          majorCode: nextMajorCode,
        },
        explicitParam
      );
      if (typeof window !== 'undefined' && window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [comboId, schoolCode, calcSchoolCode, majorCode]
  );

  // Sync browser back/forward hash changes
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRouteState();
      setRoute(parsed.route);
      if (parsed.comboId) setComboId(parsed.comboId);
      if (parsed.schoolCode) setSchoolCode(parsed.schoolCode);
      setFocusedMajor(parsed.focusedMajor || '');
      setFocusedCampusId(parsed.focusedCampusId);
      setCalcSchoolCode(parsed.calcSchoolCode);
      if (parsed.majorCode) setMajorCode(parsed.majorCode);
      if (parsed.nganhTab) setNganhTab(parsed.nganhTab);
      else if (parsed.route === 'nganh') setNganhTab('catalog');
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Ctrl+K / Cmd+K quick search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenAIChat = (query?: string) => {
    setAiCopilotQuery(query || '');
    setIsAICopilotOpen(true);
  };

  const handleSelectSchool = (code: string, campusOrMajor?: string) => {
    if (!campusOrMajor) {
      navigate('truong-detail', code.toUpperCase());
      return;
    }
    if (campusOrMajor.includes('_')) {
      navigate('truong-detail', `${code.toUpperCase()}?campus=${encodeURIComponent(campusOrMajor)}`);
      return;
    }
    navigate('truong-detail', `${code.toUpperCase()}:${campusOrMajor}`);
  };

  const handleCalculateRecord = (recordId: string) => {
    setCalcRecordId(recordId);
    navigate('tinh-diem');
  };

  const renderRoute = () => {
    if (route === 'home') {
      return (
        <HomePage
          onNavigate={navigate}
          onSelectSchool={(code, cid) => handleSelectSchool(code, cid)}
          onOpenAIChat={handleOpenAIChat}
        />
      );
    }
    if (route === 'co-van') {
      return (
        <CounselorPage
          onNavigate={navigate}
          onSelectSchool={(code, cid) => handleSelectSchool(code, cid)}
          onOpenAIChat={handleOpenAIChat}
        />
      );
    }
    if (route === 'to-hop') {
      return <CombinationsPage onSelectCombo={(c) => navigate('to-hop-detail', c)} />;
    }
    if (route === 'to-hop-detail') {
      return (
        <CombinationDetailPage
          comboCode={comboId}
          onBack={() => navigate('to-hop')}
          onSelectCombo={(c) => navigate('to-hop-detail', c)}
          onSelectSchool={(sc, mj) => handleSelectSchool(sc, mj)}
          onCalculateScore={handleCalculateRecord}
          onOpenAIChat={handleOpenAIChat}
        />
      );
    }
    if (route === 'nganh') {
      return (
        <MajorsPage
          initialMode={nganhTab}
          onModeChange={(nextMode) =>
            navigate('nganh', nextMode === 'curriculum' ? 'curriculum' : undefined)
          }
          onSelectMajor={(m) => navigate('nganh-detail', m)}
        />
      );
    }
    if (route === 'nganh-detail') {
      return (
        <MajorDetailPage
          majorCodeOrKey={majorCode}
          onBack={() => navigate('nganh')}
          onSelectSchool={(sc, mj) => handleSelectSchool(sc, mj)}
          onCalculateScore={handleCalculateRecord}
        />
      );
    }
    if (route === 'truong') {
      return (
        <SchoolsDirectoryPage
          savedCodes={savedSchoolCodes}
          onToggleSave={toggleSavedSchool}
          onSelectSchool={(sc, cid) => handleSelectSchool(sc, cid)}
        />
      );
    }
    if (route === 'truong-detail') {
      return (
        <SchoolDetailPage
          schoolCode={schoolCode}
          initialMajorSearch={focusedMajor}
          focusedCampusId={focusedCampusId}
          isSaved={savedSchoolCodes.includes(schoolCode)}
          onToggleSave={() => toggleSavedSchool(schoolCode)}
          onBack={() => navigate('truong')}
          onSelectCampus={(cid) => handleSelectSchool(schoolCode, cid)}
          onCalculateScore={handleCalculateRecord}
          onCompareSchool={() => navigate('so-sanh')}
          onOpenAIChat={handleOpenAIChat}
        />
      );
    }
    if (route === 'tinh-diem') {
      return (
        <ScoreCalculatorPage
          initialRecordId={calcRecordId}
          initialSchoolCode={calcSchoolCode}
          onSelectSchool={(sc) => handleSelectSchool(sc)}
        />
      );
    }
    if (route === 'diem-chuan') {
      return <CutoffsPage onSelectSchool={(sc, cid) => handleSelectSchool(sc, cid)} />;
    }
    if (route === 'hoc-phi') {
      return <TuitionPage onSelectSchool={(sc, cid) => handleSelectSchool(sc, cid)} />;
    }
    if (route === 'ban-do') {
      return <CampusMapPage onSelectSchool={(sc, cid) => handleSelectSchool(sc, cid)} />;
    }
    if (route === 'so-sanh') {
      return (
        <CompareSchoolsPage
          savedSchoolCodes={savedSchoolCodes}
          onRemoveSavedSchool={removeSavedSchool}
          onAddSavedSchool={addSavedSchool}
          onSelectSchool={(sc) => handleSelectSchool(sc)}
          onOpenCalculator={() => navigate('tinh-diem')}
        />
      );
    }
    if (route === 'lich-thi') {
      return <AdmissionsSchedulePage />;
    }
    if (route === 'thi-truong') {
      return <LaborPathwaysPage onOpenAIConsult={handleOpenAIChat} />;
    }
    if (route === 'nguon-du-lieu') {
      return <LegalSourcesPage onOpenModal={() => setIsDataModalOpen(true)} />;
    }
    return null;
  };

  const routeKey = `${route}:${comboId}:${schoolCode}:${majorCode}:${nganhTab}`;

  return (
    <div className="min-h-[100dvh] w-full bg-white text-[#0F172A]">
      <PortalSidebar
        currentRoute={route}
        nganhTab={nganhTab}
        savedCount={savedSchoolCodes.length}
        mobileOpen={isMobileNavOpen}
        collapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        onNavigate={navigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAIChat={handleOpenAIChat}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        onCloseMobile={() => setIsMobileNavOpen(false)}
      />

      <div
        className={`min-h-[100dvh] flex flex-col transition-[padding] duration-300 ease-out ${
          isSidebarCollapsed ? 'lg:pl-[68px]' : 'lg:pl-[272px]'
        }`}
      >
        <PortalTopBar
          currentRoute={route}
          savedCount={savedSchoolCodes.length}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={toggleSidebarCollapsed}
          onOpenMobile={() => setIsMobileNavOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onNavigate={navigate}
          onOpenDataModal={() => setIsDataModalOpen(true)}
        />

        <main id="nx-main" className="flex-1 min-w-0">
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderRoute()}
          </motion.div>
        </main>

        <PortalFooter
          onNavigate={navigate}
          onOpenAIChat={handleOpenAIChat}
          onOpenDataModal={() => setIsDataModalOpen(true)}
        />
      </div>

      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={navigate}
      />

      <AICopilotDrawer
        isOpen={isAICopilotOpen}
        onClose={() => setIsAICopilotOpen(false)}
        initialQuery={aiCopilotQuery}
      />

      <DataIntegrityModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <StudentSessionProvider>
          <PortalShell />
        </StudentSessionProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
