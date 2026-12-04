import React, { createContext, useContext, useState } from 'react';
import { loadSavedSchoolCodes, saveSchoolCodes } from '../utils/dossierStorage';

export interface SessionMajorSummary {
  name: string;
  codeTT09?: string;
}

interface StudentSessionContextType {
  selectedMajor: SessionMajorSummary | null;
  selectedComboCode: string;
  targetScore: number | null;
  savedSchoolCodes: string[];
  selectMajor: (major: SessionMajorSummary | null) => void;
  selectCombo: (comboCode: string) => void;
  setTargetScore: (score: number | null) => void;
  toggleSavedSchool: (code: string) => void;
  addSavedSchool: (code: string) => void;
  removeSavedSchool: (code: string) => void;
  resetSession: () => void;
}

const StudentSessionContext = createContext<StudentSessionContextType>({
  selectedMajor: null,
  selectedComboCode: '',
  targetScore: null,
  savedSchoolCodes: ['BKA', 'KHA', 'QHI'],
  selectMajor: () => {},
  selectCombo: () => {},
  setTargetScore: () => {},
  toggleSavedSchool: () => {},
  addSavedSchool: () => {},
  removeSavedSchool: () => {},
  resetSession: () => {},
});

export const StudentSessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedMajor, setSelectedMajor] = useState<SessionMajorSummary | null>(null);
  const [selectedComboCode, setSelectedComboCode] = useState<string>('');
  const [targetScore, setTargetScore] = useState<number | null>(null);
  const [savedSchoolCodes, setSavedSchoolCodes] = useState<string[]>(() =>
    loadSavedSchoolCodes(['BKA', 'KHA', 'QHI'])
  );

  const toggleSavedSchool = (code: string) => {
    const upper = code.toUpperCase();
    setSavedSchoolCodes((prev) => {
      const next = prev.includes(upper) ? prev.filter((c) => c !== upper) : [...prev, upper];
      saveSchoolCodes(next);
      return next;
    });
  };

  const addSavedSchool = (code: string) => {
    const upper = code.toUpperCase();
    setSavedSchoolCodes((prev) => {
      if (prev.includes(upper)) return prev;
      const next = [...prev, upper];
      saveSchoolCodes(next);
      return next;
    });
  };

  const removeSavedSchool = (code: string) => {
    const upper = code.toUpperCase();
    setSavedSchoolCodes((prev) => {
      const next = prev.filter((c) => c !== upper);
      saveSchoolCodes(next);
      return next;
    });
  };

  const resetSession = () => {
    setSelectedMajor(null);
    setSelectedComboCode('');
    setTargetScore(null);
  };

  return (
    <StudentSessionContext.Provider
      value={{
        selectedMajor,
        selectedComboCode,
        targetScore,
        savedSchoolCodes,
        selectMajor: setSelectedMajor,
        selectCombo: setSelectedComboCode,
        setTargetScore,
        toggleSavedSchool,
        addSavedSchool,
        removeSavedSchool,
        resetSession,
      }}
    >
      {children}
    </StudentSessionContext.Provider>
  );
};

export const useStudentSession = () => useContext(StudentSessionContext);
