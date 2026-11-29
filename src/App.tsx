import React, { useState, useEffect } from 'react';
import { UNIROOTPlatform } from './components/UNIROOTPlatform';
import { AICareerCopilot } from './components/AICareerCopilot';
import { DataIntegrityModal } from './components/DataIntegrityModal';
import { getStoredApiKey, getStoredGroqKey, checkServerAIStatus } from './services/geminiService';
import { UserJourneyProvider } from './context/UserJourneyContext';
import { ThemeProvider } from './context/ThemeContext';
import { SmoothScroll } from './components/SmoothScroll';
import { ContourTerrainCanvas } from './components/ContourTerrainCanvas';
import { RealtimeBrowserTestRunner } from './components/RealtimeBrowserTestRunner';
import { NexoraGuideWelcome } from './components/NexoraGuideWelcome';

export default function App() {
  const [isAICopilotOpen, setIsAICopilotOpen] = useState(false);
  const [aiCopilotQuery, setAiCopilotQuery] = useState('');
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [isTestRunnerOpen, setIsTestRunnerOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [forceShowIntro, setForceShowIntro] = useState(false);

  useEffect(() => {
    const key = getStoredApiKey() || getStoredGroqKey();
    if (key) {
      setHasApiKey(true);
    } else {
      checkServerAIStatus().then(st => setHasApiKey(st.hasServerKey));
    }
  }, [isAICopilotOpen]);

  const handleOpenAIConsult = (query?: string) => {
    setAiCopilotQuery(query || '');
    setIsAICopilotOpen(true);
  };

  return (
    <ThemeProvider>
      <UserJourneyProvider>
        <SmoothScroll>
          <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAF8F5] dark:bg-[#07080B] text-slate-900 dark:text-[#EAEAE3] flex flex-col relative selection:bg-blue-200 dark:selection:bg-blue-600 selection:text-slate-900 dark:selection:text-white transition-colors">
            {/* Background dot grid & subtle contour elevation (Obsidian Dark Theme) */}
            <div className="blueprint-fixed-backdrop hidden dark:block" aria-hidden="true" />
            <div className="hidden dark:block">
              <ContourTerrainCanvas isFullPage={true} />
            </div>

            {/* Primary Platform Engine: UNIROOT */}
            <div className="relative z-10 flex-1 flex flex-col min-w-0 pb-16 sm:pb-6">
              <UNIROOTPlatform 
                onOpenAIChat={handleOpenAIConsult}
                onOpenDataModal={() => setIsDataModalOpen(true)}
                onTriggerIntro={() => setForceShowIntro(true)}
                onOpenTestRunner={() => setIsTestRunnerOpen(true)}
              />
            </div>

            {/* Global AI Copilot Modal */}
            <AICareerCopilot
              isOpen={isAICopilotOpen}
              onClose={() => setIsAICopilotOpen(false)}
              initialQuery={aiCopilotQuery}
            />

            {/* Data Integrity Principles Modal */}
            <DataIntegrityModal
              isOpen={isDataModalOpen}
              onClose={() => setIsDataModalOpen(false)}
            />

            {/* Continuous Real-Time In-Browser Test Runner */}
            <RealtimeBrowserTestRunner 
              isOpen={isTestRunnerOpen}
              onOpenChange={setIsTestRunnerOpen}
            />

            {/* Interactive Prologue 15s Showreel & Voice Assistant */}
            <NexoraGuideWelcome
              onOpenAIChat={handleOpenAIConsult}
              forceShowIntro={forceShowIntro}
              onIntroClose={() => setForceShowIntro(false)}
            />
          </div>
        </SmoothScroll>
      </UserJourneyProvider>
    </ThemeProvider>
  );
}
