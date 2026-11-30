import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  KeyRound, 
  X, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle,
  GraduationCap,
  Layers,
  Briefcase,
  TrendingUp,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { 
  getStoredApiKey, 
  setStoredApiKey, 
  getStoredGroqKey,
  setStoredGroqKey,
  getStoredDeepSeekKey,
  setStoredDeepSeekKey,
  getStoredAiProvider,
  setStoredAiProvider,
  getStoredSelectedModel,
  setStoredSelectedModel,
  testGeminiApiKey,
  testGroqApiKey,
  testDeepSeekApiKey,
  sendAIChatMessage, 
  ChatMessage 
} from '../services/geminiService';
import seedData from '../data/seed_data.json';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { sfx } from '../services/soundEffects';
import { useUserJourney } from '../context/UserJourneyContext';

function normalizeViText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function hydrateDossierSnapshot(base: SavedDossierProfile): SavedDossierProfile {
  try {
    const raw = localStorage.getItem('nexora_student_dossier_v2');
    if (!raw) return base;
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return base;
    const next = { ...base };
    if (next.major === 'Chưa xác định' && d.selectedMajorCode) {
      const catalog = seedData.majorCatalogLevelIV || [];
      const found = catalog.find((m) => m.codeTT09 === d.selectedMajorCode);
      if (found) {
        next.major = found.name;
        next.majorCode = found.codeTT09;
      }
    }
    if (next.combo === 'Chưa xác định' && d.selectedComboCode) {
      next.combo = String(d.selectedComboCode).toUpperCase();
      next.combos = [next.combo];
    }
    if (!next.score && d.expectedScoreInput) {
      next.score = String(d.expectedScoreInput);
    }
    if (next.strengths === 'Chưa có dữ liệu' && d.careerInterests) {
      next.strengths = String(d.careerInterests).slice(0, 100);
    }
    if (next.major !== 'Chưa xác định' && next.combo !== 'Chưa xác định') {
      next.currentStep = next.targetJob !== 'Chưa xác định' ? 4 : 3;
    } else if (next.major !== 'Chưa xác định' || next.combo !== 'Chưa xác định') {
      next.currentStep = 2;
    }
    return next;
  } catch {
    return base;
  }
}

interface AICareerCopilotProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

export interface SavedDossierProfile {
  stream: 'Tự nhiên' | 'Xã hội' | 'Khai phóng' | 'Chưa xác định';
  major: string;
  majorCode?: string;
  combo: string;
  combos?: string[];
  score: string;
  targetJob: string;
  strengths: string;
  currentStep: 1 | 2 | 3 | 4;
}

const INITIAL_PROFILE: SavedDossierProfile = {
  stream: 'Chưa xác định',
  major: 'Chưa xác định',
  combo: 'Chưa xác định',
  combos: [],
  score: '',
  targetJob: 'Chưa xác định',
  strengths: 'Chưa có dữ liệu',
  currentStep: 1
};

export const AICareerCopilot: React.FC<AICareerCopilotProps> = ({
  isOpen,
  onClose,
  initialQuery
}) => {
  const {
    selectedComboCode: journeyComboCode,
    targetScore: journeyTargetScore,
    selectedMajor: journeyMajor,
    selectCombo: syncJourneyCombo,
    setTargetScore: syncJourneyScore
  } = useUserJourney();

  // Saved dossier persistent state (Restores on F5 / tab reload + hydrates from Dossier Workspace)
  const [profile, setProfile] = useState<SavedDossierProfile>(() => {
    try {
      const saved = localStorage.getItem('nexora_copilot_profile');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return hydrateDossierSnapshot(parsed);
      }
    } catch {}
    return hydrateDossierSnapshot(INITIAL_PROFILE);
  });

  useEffect(() => {
    setProfile((prev) => {
      const hydrated = hydrateDossierSnapshot(prev);
      const next = { ...hydrated };
      if (next.combo === 'Chưa xác định' && journeyComboCode) {
        next.combo = journeyComboCode.toUpperCase();
        next.combos = [next.combo];
      }
      if (!next.score && typeof journeyTargetScore === 'number' && journeyTargetScore >= 10 && journeyTargetScore <= 30) {
        next.score = journeyTargetScore.toString();
      }
      if (next.major === 'Chưa xác định' && journeyMajor?.name && prev.major === 'Chưa xác định') {
        // Keep step 1 clean unless user already picked a major in Portal dossier
      }
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });
  }, [isOpen, journeyComboCode, journeyTargetScore, journeyMajor]);

  // Chat message thread (Restores on F5 / tab reload)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('nexora_copilot_chat_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return [];
  });
  const [inputPrompt, setInputPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Settings drawer
  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [customKey, setCustomKey] = useState('');
  const [customGroqKey, setCustomGroqKey] = useState('');
  const [customDeepSeekKey, setCustomDeepSeekKey] = useState('');
  const [aiProvider, setAiProvider] = useState<'gemini' | 'groq' | 'deepseek'>('gemini');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.5-flash-lite');
  const [testKeyStatus, setTestKeyStatus] = useState<{ testing: boolean; message: string; success?: boolean } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastInitialQueryRef = useRef<string>('');
  const quickStripRef = useRef<HTMLDivElement>(null);
  const stripDragRef = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false });

  // Load API keys on mount and sync when updated from the top-of-page DeepSeek key bar
  useEffect(() => {
    const syncStoredKeys = () => {
      setCustomKey(getStoredApiKey());
      setCustomGroqKey(getStoredGroqKey());
      setCustomDeepSeekKey(getStoredDeepSeekKey());
      setAiProvider(getStoredAiProvider());
      setSelectedModel(getStoredSelectedModel());
    };
    syncStoredKeys();
    window.addEventListener('nexora_ai_keys_changed', syncStoredKeys);
    window.addEventListener('nexora_deepseek_key_changed', syncStoredKeys);
    window.addEventListener('storage', syncStoredKeys);
    return () => {
      window.removeEventListener('nexora_ai_keys_changed', syncStoredKeys);
      window.removeEventListener('nexora_deepseek_key_changed', syncStoredKeys);
      window.removeEventListener('storage', syncStoredKeys);
    };
  }, []);

  // Close dialog with Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  // Persist messages to localStorage on every change
  useEffect(() => {
    if (messages.length > 0) {
      try {
        localStorage.setItem('nexora_copilot_chat_history', JSON.stringify(messages));
      } catch {}
    }
  }, [messages]);

  // Persist dossier profile to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem('nexora_copilot_profile', JSON.stringify(profile));
    } catch {}
  }, [profile]);

  // Initialize dialog when opened & handle incoming initialQuery once per distinct prompt
  useEffect(() => {
    if (!isOpen) return;
    if (messages.length === 0) {
      initSession();
    }
    const trimmedInitial = (initialQuery || '').trim();
    if (trimmedInitial && trimmedInitial !== lastInitialQueryRef.current) {
      lastInitialQueryRef.current = trimmedInitial;
      setTimeout(() => {
        handleSend(trimmedInitial);
      }, 80);
    }
    setTimeout(() => {
      inputRef.current?.focus();
    }, 250);
  }, [isOpen, initialQuery]);

  // Scroll to bottom on message updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const initSession = () => {
    setProfile(INITIAL_PROFILE);
    const initialText = `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Chào bạn! Trạng thái hồ sơ được ghim trực tiếp ở thanh trên. Mình đồng hành gọn qua **4 bước**:
• **Bước 1:** Chọn Khối ngành (*Tự nhiên / Xã hội / Khai phóng & Nghệ thuật* hoặc *Công an*).
• **Bước 2–4:** Chọn Tổ hợp + Điểm dự kiến → Việc làm mục tiêu → Đối chiếu danh sách trường 2026 phù hợp nhất.

👉 **[CÂU HỎI TIẾP THEO]**
Bạn đang nghiêng về khối nào, hoặc đã nhắm sẵn ngành và tổ hợp nào chưa?`;

    setMessages([
      {
        id: 'init_welcome',
        role: 'model',
        content: initialText,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleResetSession = () => {
    sfx.playUiClick();
    try {
      localStorage.removeItem('nexora_copilot_chat_history');
      localStorage.removeItem('nexora_copilot_profile');
    } catch {}
    initSession();
  };

  // Helper: Extract & Update profile from text (Strict combo allowlist + safe major/job extraction)
  const updateProfileFromText = (userText: string, currentProf: SavedDossierProfile): SavedDossierProfile => {
    const updated = { ...currentProf };
    const lower = userText.toLowerCase();
    const norm = normalizeViText(userText);
    const validComboSet = new Set(VERIFIED_COMBINATIONS_219.map((c) => c.code.toUpperCase()));

    // 1. ALWAYS PARSE VALIDATED COMBINATION(S): A00-A18, B00-B09, C00-C20, D01-D98, X01-X28, N00-N09, H, V, K01, CA1-CA4
    const comboMatches = Array.from(
      userText.matchAll(/\b([ABCDHMNTRSVX][0-9]{2}|CA[1-4]|K01|DD2)\b/gi)
    )
      .map((m) => m[1].toUpperCase())
      .filter((code) => validComboSet.has(code));
    if (comboMatches.length > 0) {
      const uniqueCombos = Array.from(new Set(comboMatches));
      updated.combos = uniqueCombos;
      updated.combo = uniqueCombos.join(', ');
    }

    // 2. ALWAYS PARSE SCORE: 29, 29.5, 29đ, 29 điểm (loại trừ năm 2026/2027 và mã ngành 7 chữ số)
    const cleanedForScore = userText
      .replace(/\b(?:19|20)\d{2}\b/g, ' ')
      .replace(/\b\d{5,7}\b/g, ' ');
    const scoreRegex = /(?:^|\s|[^\d.,])([12][0-9](?:[.,][0-9]{1,2})?|30(?:[.,]0{1,2})?)\s*(?:đ|điểm|diem)?(?=$|\s|[,.;!?)])/i;
    const matchScore = cleanedForScore.match(scoreRegex);
    if (matchScore) {
      const s = parseFloat(matchScore[1].replace(',', '.'));
      if (s >= 10 && s <= 30) {
        updated.score = s.toString();
      }
    }

    // 3. ALWAYS PARSE STREAM (khớp cả có dấu và không dấu):
    if (norm.includes('khai phong') || norm.includes('nghe thuat') || norm.includes('am nhac') || norm.includes('thanh nhac') || norm.includes('su pham am nhac') || norm.includes('nhac cu') || norm.includes('thiet ke') || norm.includes('my thuat') || norm.includes('kien truc') || (comboMatches.some(c => c.startsWith('N') || c.startsWith('H') || c.startsWith('V')))) {
      updated.stream = 'Khai phóng';
    } else if (norm.includes('xa hoi') || norm.includes('kinh te') || norm.includes('kinh doanh') || /\bluat\b/.test(norm) || norm.includes('bao chi') || norm.includes('truyen thong') || norm.includes('ngon ngu') || (comboMatches.some(c => c.startsWith('C') || c === 'D01' || c === 'D14' || c === 'D15' || c === 'D66'))) {
      updated.stream = 'Xã hội';
    } else if (norm.includes('tu nhien') || norm.includes('stem') || norm.includes('ky thuat') || norm.includes('cong nghe') || norm.includes('cntt') || norm.includes('y khoa') || norm.includes('y duoc') || (comboMatches.some(c => c.startsWith('A') || c.startsWith('B') || c.startsWith('X') || c.startsWith('CA') || c === 'K01'))) {
      updated.stream = 'Tự nhiên';
    }

    // 4. ALWAYS PARSE MAJOR (tránh nhận nhầm "pháp luật" trong GDKT&PL thành Luật kinh tế):
    const cleanedForLaw = norm.replace(/giao duc kinh te\s*(?:va|&)?\s*phap luat|gdkt\s*&?\s*pl|phap luat dai cuong/g, ' ');
    if (norm.includes('nghiep vu an ninh') || norm.includes('nghiep vu canh sat') || norm.includes('an ninh mang') || norm.includes('cong an') || comboMatches.some((c) => /^CA[1-4]$/.test(c))) {
      updated.major = norm.includes('canh sat')
        ? 'Nghiệp vụ Cảnh sát (CAND)'
        : norm.includes('phong chay') || norm.includes('pccc')
        ? 'Phòng cháy chữa cháy & CNCH'
        : norm.includes('an ninh mang')
        ? 'An ninh mạng & Phòng chống tội phạm CNC'
        : 'Nghiệp vụ An ninh / Công an nhân dân';
      updated.stream = 'Tự nhiên';
    } else if (norm.includes('su pham am nhac')) {
      updated.major = 'Sư phạm Âm nhạc';
      updated.majorCode = '7140221';
      updated.stream = 'Khai phóng';
    } else if (norm.includes('thanh nhac') || (norm.includes('am nhac') && !norm.includes('nghe nhac')) || norm.includes('bieu dien am nhac') || norm.includes('nhac cu')) {
      updated.major = 'Thanh nhạc & Biểu diễn Âm nhạc';
      updated.majorCode = '7210205';
      updated.stream = 'Khai phóng';
    } else if (norm.includes('su pham my thuat') || norm.includes('su pham nghe thuat')) {
      updated.major = 'Sư phạm Mỹ thuật';
      updated.majorCode = '7140222';
      updated.stream = 'Khai phóng';
    } else if (norm.includes('thiet ke do hoa') || norm.includes('do hoa') || norm.includes('my thuat')) {
      updated.major = 'Thiết kế đồ họa & Mỹ thuật số';
      updated.majorCode = '7210403';
      updated.stream = 'Khai phóng';
    } else if (norm.includes('kien truc')) {
      updated.major = 'Kiến trúc công trình';
      updated.majorCode = '7580101';
      updated.stream = 'Khai phóng';
    } else if (/\bluat\s*(kinh te|thuong mai|hoc|quoc te)\b|\bnganh luat\b|\bchon luat\b/.test(cleanedForLaw)) {
      updated.major = 'Luật kinh tế / Luật thương mại';
      updated.majorCode = '7380107';
      updated.stream = 'Xã hội';
    } else if (norm.includes('bao chi') || norm.includes('truyen thong')) {
      updated.major = 'Báo chí & Truyền thông đa phương tiện';
      updated.majorCode = '7320104';
      updated.stream = 'Xã hội';
    } else if (norm.includes('ngon ngu anh') || norm.includes('tieng anh')) {
      updated.major = 'Ngôn ngữ Anh';
      updated.majorCode = '7220201';
      updated.stream = 'Xã hội';
    } else if (norm.includes('kinh te') || norm.includes('kinh doanh') || norm.includes('marketing') || /\bquan tri\b/.test(norm)) {
      updated.major = 'Quản trị kinh doanh & Marketing';
      updated.majorCode = '7340115';
      updated.stream = 'Xã hội';
    } else if (norm.includes('cntt') || norm.includes('cong nghe thong tin') || norm.includes('may tinh') || norm.includes('phan mem') || norm.includes('lap trinh')) {
      updated.major = 'Công nghệ thông tin & Trí tuệ nhân tạo (AI)';
      updated.majorCode = '7480201';
      updated.stream = 'Tự nhiên';
    } else if (norm.includes('y khoa') || norm.includes('bac si') || norm.includes('y da khoa')) {
      updated.major = 'Y khoa (Đa khoa)';
      updated.majorCode = '7720101';
      updated.stream = 'Tự nhiên';
    } else if (lower.includes('dược') || norm.includes('duoc hoc') || norm.includes('nganh duoc')) {
      updated.major = 'Dược học';
      updated.majorCode = '7720201';
      updated.stream = 'Tự nhiên';
    } else {
      // Chỉ khớp tên ngành rõ nghĩa (>= 6 ký tự) trong catalog để tránh dính từ khóa ngắn
      const catalog = seedData.majorCatalogLevelIV || [];
      const matchedMajor = catalog.find(m =>
        (m.name.length >= 6 && (lower.includes(m.name.toLowerCase()) || norm.includes(normalizeViText(m.name)))) ||
        (m.codeTT09 && lower.includes(m.codeTT09))
      );
      if (matchedMajor) {
        updated.major = matchedMajor.name;
        updated.majorCode = matchedMajor.codeTT09;
      }
    }

    // 5. PARSE TARGET JOB (không ghi đè bằng câu lệnh điều hướng / hỏi AI):
    const isCommandPrompt = /^(toi chon|hay xuat|tu van cho em|hoi ai|neu toi doi|de xuat)/i.test(norm);
    if (norm.includes('giao vien') || norm.includes('giang vien') || norm.includes('day hoc') || norm.includes('su pham')) {
      updated.targetJob = 'Giáo viên / Giảng viên Sư phạm';
    } else if (norm.includes('nghe si') || norm.includes('ca si') || norm.includes('nhac cong') || norm.includes('bieu dien')) {
      updated.targetJob = 'Nghệ sĩ biểu diễn chuyên nghiệp';
    } else if (norm.includes('ky su') || norm.includes('lap trinh vien') || norm.includes('developer')) {
      updated.targetJob = 'Kỹ sư phần mềm / Chuyên gia AI';
    } else if (norm.includes('luat su') || norm.includes('phap che')) {
      updated.targetJob = 'Luật sư / Chuyên viên pháp lý';
    } else if (norm.includes('nha thiet ke') || norm.includes('designer')) {
      updated.targetJob = 'Nhà thiết kế sáng tạo / UI-UX';
    } else if (updated.currentStep >= 3 && !isCommandPrompt && userText.trim().length > 4 && !comboMatches.length && !matchScore) {
      updated.targetJob = userText.trim().slice(0, 80);
    }

    // 6. RECORD STRENGTHS (chỉ lưu nội dung thực chất về sở thích/thế mạnh, bỏ câu lệnh):
    if (!isCommandPrompt && userText.length > 5 && !norm.includes('thien huong ve khoi')) {
      updated.strengths = userText.slice(0, 90);
    }

    // 7. DYNAMIC STEP PROGRESSION:
    if (updated.major !== 'Chưa xác định' && updated.combo !== 'Chưa xác định' && updated.targetJob !== 'Chưa xác định') {
      updated.currentStep = 4;
    } else if (updated.major !== 'Chưa xác định' && updated.combo !== 'Chưa xác định') {
      updated.currentStep = 3;
    } else if (updated.major !== 'Chưa xác định' || updated.combo !== 'Chưa xác định') {
      updated.currentStep = 2;
    } else {
      updated.currentStep = 1;
    }

    return updated;
  };

  // Local deterministic fallback generator (concise, zero duplicate dossier bloat, grounded on audited DB)
  const generateDeterministicReply = (userText: string, currentProf: SavedDossierProfile): string => {
    const prof = updateProfileFromText(userText, currentProf);
    const matchedSchoolsByProfile = AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => {
      const mOk =
        prof.major === 'Chưa xác định' ||
        normalizeViText(r.audited_major_name).includes(normalizeViText(prof.major.split(/[(&/]/)[0].trim()));
      const primaryC = prof.combos?.[0] || (prof.combo !== 'Chưa xác định' ? prof.combo.split(',')[0].trim() : '');
      const cOk = !primaryC || (r.subject_combinations || []).includes(primaryC);
      return mOk && cOk;
    }).slice(0, 4);

    if (prof.currentStep === 1) {
      if (prof.major !== 'Chưa xác định') {
        const catalog = seedData.majorCatalogLevelIV || [];
        const majorInfo = catalog.find(m => m.name === prof.major || m.codeTT09 === prof.majorCode);
        let combos = majorInfo?.admissionsCombos?.join(', ');
        if (!combos) {
          combos =
            prof.stream === 'Khai phóng' || prof.major.includes('Âm nhạc')
              ? 'N00, N01, N02, H00, V00'
              : prof.stream === 'Xã hội'
              ? 'C00, D01, D14, C14, D66'
              : 'A00, A01, B00, D01, X06';
        }

        return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Đã ghi nhận ngành **${prof.major}** (${prof.stream}).
• Tổ hợp xét tuyển tiêu biểu: **${combos}**.
${matchedSchoolsByProfile.length > 0 ? `• Trường tiêu biểu đang mở tuyển: ${matchedSchoolsByProfile.map((r) => `${r.institution_code} (${r.audited_official_cutoff}đ)`).join(', ')}.` : ''}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn định xét **tổ hợp nào** (VD: ${combos.split(', ').slice(0, 3).join(', ')}) và mức điểm dự kiến khoảng bao nhiêu?`;
      }

      const norm = normalizeViText(userText);
      let rec1 = 'Công nghệ thông tin & AI (A00, A01, X26)', rec2 = 'Kỹ thuật Điều khiển & Vi mạch (A00, A01, X06)';
      let reason = 'Tư duy logic, phân tích hệ thống và nền tảng Toán – Khoa học';

      if (prof.stream === 'Khai phóng' || norm.includes('nghe thuat') || norm.includes('am nhac') || norm.includes('thiet ke')) {
        rec1 = 'Thiết kế đồ họa & Mỹ thuật số (H00, V00, D01)';
        rec2 = 'Thanh nhạc / Sư phạm Âm nhạc (N00 – N05)';
        reason = 'Thiên hướng thẩm mỹ, sáng tạo hình ảnh và biểu diễn';
      } else if (prof.stream === 'Xã hội' || norm.includes('kinh te') || norm.includes('luat') || norm.includes('bao chi')) {
        rec1 = 'Quản trị kinh doanh / Kinh doanh quốc tế (D01, A01, C00)';
        rec2 = 'Luật kinh tế / Truyền thông đa phương tiện (C00, D01, C14, D66)';
        reason = 'Khả năng ngôn ngữ, kết nối xã hội và phân tích thị trường';
      } else if (norm.includes('y khoa') || norm.includes('sinh hoc') || norm.includes('duoc')) {
        rec1 = 'Y khoa / Răng Hàm Mặt (B00)';
        rec2 = 'Dược học / Công nghệ Sinh học (B00, A00, D07)';
        reason = 'Nền tảng Hóa – Sinh và định hướng chăm sóc sức khỏe';
      }

      return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Thiên hướng nhận diện: **${reason}**.
• Gợi ý 2 hướng phù hợp nhất: **${rec1}** và **${rec2}**.

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn chốt tìm hiểu ngành nào trong 2 hướng trên để chuyển sang Bước 2 chọn tổ hợp?`;
    }

    if (prof.currentStep === 2) {
      const scoreNum = parseFloat(prof.score || '24');
      const schoolHitsText =
        matchedSchoolsByProfile.length > 0
          ? matchedSchoolsByProfile
              .map((r) => `**[${r.institution_code}] ${r.audited_major_name}** (${r.audited_official_cutoff}/${r.scale_max})`)
              .join(' · ')
          : scoreNum >= 26
          ? 'nhóm trường Top đầu đúng khối ngành'
          : scoreNum >= 22
          ? 'nhóm trường vừa sức uy tín toàn quốc'
          : 'nhóm trường có ngưỡng điểm chuẩn an toàn cao';

      return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Đã lưu **${prof.combo}**${prof.score ? ` · **${prof.score}đ**` : ''} cho ngành **${prof.major}**.
• Đối chiếu CSDL 2026: ${schoolHitsText}.

👉 **[CÂU HỎI TIẾP THEO]**
Sau khi tốt nghiệp ngành ${prof.major}, bạn nhắm tới vị trí việc làm cụ thể nào?`;
    }

    if (prof.currentStep === 3) {
      return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• Mục tiêu việc làm: **${prof.targetJob}** — khớp trực tiếp chuẩn đầu ra ngành **${prof.major}** (${prof.combo}${prof.score ? ` · ${prof.score}đ` : ''}).
${matchedSchoolsByProfile.length > 0 ? `• Trường đối soát phù hợp: ${matchedSchoolsByProfile.map((r) => `${r.institution_code} (${r.audited_official_cutoff}đ)`).join(', ')}.` : ''}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn xuất phân tích 3 tầng trường (Thử sức – Vừa sức – An toàn) hay thử so sánh sang một tổ hợp khác?`;
    }

    return `💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
• **Độ khớp Ngành ⟷ Tổ hợp ⟷ Việc làm:** ${prof.major} · ${prof.combo}${prof.score ? ` (${prof.score}đ)` : ''} → **${prof.targetJob}**.
${matchedSchoolsByProfile.length > 0 ? `• **Trường đề xuất thực tế 2026:** ${matchedSchoolsByProfile.map((r) => `[${r.institution_code}] ${r.audited_major_name}: ${r.audited_official_cutoff}/${r.scale_max}`).join(' · ')}.` : '• Đã hoàn tất 4 bước đối chiếu hồ sơ; bạn có thể chuyển sang tab Hồ sơ 4 bước để xuất lộ trình chi tiết 1 trang.'}

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn thử đổi sang tổ hợp khác để so sánh cơ hội đỗ, hay kiểm tra học phí và hồ sơ nộp của các trường này?`;
  };

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputPrompt;
    if (!text.trim() || isSending) return;

    sfx.playUiClick();
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputPrompt('');
    setIsSending(true);

    // Update profile state & sync back to UserJourneyContext
    const nextProf = updateProfileFromText(text.trim(), profile);
    setProfile(nextProf);
    if (nextProf.combo !== 'Chưa xác định') {
      syncJourneyCombo(nextProf.combo.split(',')[0].trim());
    }
    if (nextProf.score) {
      const parsedScore = parseFloat(nextProf.score);
      if (!Number.isNaN(parsedScore) && parsedScore >= 10 && parsedScore <= 30) {
        syncJourneyScore(parsedScore);
      }
    }

    try {
      const history = [...messages, userMsg].map(m => ({
        role: m.role,
        content: m.content
      }));

      // Call AI with updated dossier tray context
      const res = await sendAIChatMessage(history, undefined, {
        isSupremeMode: true,
        selectedModel,
        provider: aiProvider,
        dossierContext: {
          major: nextProf.major,
          combo: nextProf.combo,
          score: nextProf.score,
          stream: nextProf.stream
        }
      });

      // Use AI reply if it returns text; only use deterministic template if empty
      let botReply = res.reply;
      if (!botReply || !botReply.trim()) {
        botReply = generateDeterministicReply(text.trim(), nextProf);
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: botReply,
        modelUsed: res.modelUsed,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.warn('AI call error, switching to deterministic response engine:', err);
      const fallbackText = generateDeterministicReply(text.trim(), nextProf);
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: fallbackText,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleTestKey = async () => {
    setTestKeyStatus({ testing: true, message: 'Đang kiểm tra kết nối API...' });
    if (aiProvider === 'gemini') {
      if (!customKey.trim()) {
        setTestKeyStatus({ testing: false, message: 'Vui lòng nhập Google Gemini API Key', success: false });
        return;
      }
      const res = await testGeminiApiKey(customKey, selectedModel);
      setTestKeyStatus({ testing: false, message: res.message, success: res.success });
    } else if (aiProvider === 'deepseek') {
      if (!customDeepSeekKey.trim()) {
        setTestKeyStatus({ testing: false, message: 'Vui lòng nhập DeepSeek API Key (sk-...)', success: false });
        return;
      }
      const res = await testDeepSeekApiKey(customDeepSeekKey);
      setTestKeyStatus({ testing: false, message: res.message, success: res.success });
    } else {
      if (!customGroqKey.trim()) {
        setTestKeyStatus({ testing: false, message: 'Vui lòng nhập Groq API Key', success: false });
        return;
      }
      const res = await testGroqApiKey(customGroqKey);
      setTestKeyStatus({ testing: false, message: res.message, success: res.success });
    }
  };

  const handleSaveSettings = () => {
    setStoredApiKey(customKey);
    setStoredGroqKey(customGroqKey);
    setStoredDeepSeekKey(customDeepSeekKey);
    setStoredAiProvider(aiProvider);
    setStoredSelectedModel(selectedModel);
    setShowKeyConfig(false);
    setTestKeyStatus(null);
  };

  if (!isOpen) return null;

  // Lightweight inline Markdown parser (**bold**, *italic*, `code`, bullet lists)
  const renderInlineMarkdown = (line: string): React.ReactNode[] => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return (
          <strong key={i} className="font-bold text-white">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
        return (
          <em key={i} className="italic text-slate-300">
            {tok.slice(1, -1)}
          </em>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
        return (
          <code key={i} className="px-1 py-0.2 rounded bg-black/50 text-cyan-300 font-mono text-[11px]">
            {tok.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{tok}</React.Fragment>;
    });
  };

  const renderMarkdownBlock = (blockText: string) => {
    const lines = blockText.split('\n');
    return (
      <div className="space-y-1">
        {lines.map((rawLine, idx) => {
          const line = rawLine.trim();
          if (!line) return null;
          if (/^[-•]\s+/.test(line)) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-blue-400 shrink-0">•</span>
                <span>{renderInlineMarkdown(line.replace(/^[-•]\s+/, ''))}</span>
              </div>
            );
          }
          if (/^\d+\.\s+/.test(line)) {
            const match = line.match(/^(\d+\.)\s+(.*)$/);
            return (
              <div key={idx} className="flex items-start gap-2 pl-1">
                <span className="text-cyan-300 font-bold font-mono shrink-0">{match?.[1]}</span>
                <span>{renderInlineMarkdown(match?.[2] || line)}</span>
              </div>
            );
          }
          return <div key={idx}>{renderInlineMarkdown(line)}</div>;
        })}
      </div>
    );
  };

  const hasConfiguredKey = (aiProvider === 'gemini' && !!customKey) || 
    (aiProvider === 'groq' && !!customGroqKey) || 
    (aiProvider === 'deepseek' && !!customDeepSeekKey);

  const modalContent = (
    <div
      data-lenis-prevent
      onClick={onClose}
      className="fixed inset-0 z-[130] flex flex-col justify-end sm:justify-center items-center p-0 sm:p-5 bg-black/85 backdrop-blur-md"
    >
      <motion.div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.98, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 12 }}
        className="w-full max-w-4xl h-[100dvh] sm:h-[88vh] sm:max-h-[820px] bg-[#0E1117] border-0 sm:border border-slate-700/80 rounded-none sm:rounded-2xl flex flex-col shadow-2xl overflow-hidden font-sans"
      >
        {/* Header (Classical Academic Design) */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-[#121620]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 shrink-0">
              <GraduationCap className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-base tracking-tight">
                  Tham Vấn Tuyển Sinh &amp; Hướng Nghiệp 2026
                </h3>
                <span className="text-[10px] font-mono bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-500/30 font-semibold">
                  Quy Trình 4 Bước
                </span>
              </div>
              <p className="text-xs text-slate-400 font-normal">
                Xác định Khối &amp; Ngành → Tùy Chọn Tổ Hợp → Định Hướng Việc Làm → Phân Tích Chuỗi Ảnh Hưởng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetSession}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Khởi tạo lại phiên tham vấn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đặt lại</span>
            </button>

            <button
              onClick={() => setShowKeyConfig(!showKeyConfig)}
              className="px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer border bg-slate-800 text-slate-300 hover:text-white border-slate-700 hover:border-slate-600"
              title="Tùy chọn cấu hình AI"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline font-mono text-slate-300">Cấu hình AI</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Đóng (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Configuration Drawer */}
        <AnimatePresence>
          {showKeyConfig && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-5 py-4 bg-[#141923] border-b border-slate-700 text-xs overflow-hidden"
            >
              <div className="max-w-2xl mx-auto space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700 pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-blue-400" />
                    Cấu Hình API Key AI (Tùy Chọn)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Lưu trữ cục bộ an toàn trong trình duyệt
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-slate-300">Nhà cung cấp:</label>
                    <select
                      value={aiProvider}
                      onChange={(e) => setAiProvider(e.target.value as any)}
                      className="w-full bg-[#0E1117] border border-slate-600 rounded-lg p-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="deepseek">DeepSeek (V3 Chat)</option>
                      <option value="gemini">Google Gemini (Khuyên dùng)</option>
                      <option value="groq">Groq Llama 3.3</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-slate-300">
                      {aiProvider === 'deepseek' ? 'DeepSeek API Key:' : aiProvider === 'gemini' ? 'Google Gemini API Key:' : 'Groq API Key:'}
                    </label>
                    <input
                      type="password"
                      value={aiProvider === 'deepseek' ? customDeepSeekKey : aiProvider === 'gemini' ? customKey : customGroqKey}
                      onChange={(e) => {
                        if (aiProvider === 'deepseek') setCustomDeepSeekKey(e.target.value);
                        else if (aiProvider === 'gemini') setCustomKey(e.target.value);
                        else setCustomGroqKey(e.target.value);
                      }}
                      placeholder={aiProvider === 'deepseek' ? 'sk-...' : aiProvider === 'gemini' ? 'AIzaSy...' : 'gsk_...'}
                      className="w-full bg-[#0E1117] border border-slate-600 rounded-lg p-2 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {testKeyStatus && (
                  <div className={`p-2 rounded text-xs flex items-center gap-2 ${
                    testKeyStatus.success ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40' : 'bg-red-950/60 text-red-300 border border-red-500/40'
                  }`}>
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>{testKeyStatus.message}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleTestKey}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
                  >
                    Kiểm tra kết nối
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveSettings}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Lưu cấu hình
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 📌 [HỒ SƠ ĐÃ LƯU] — PINNED PERSISTENT DOSSIER CARD */}
        <div className="bg-[#121622] border-b border-slate-800 px-4 sm:px-5 py-2.5 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase flex items-center gap-1.5">
              <span>📌</span>
              <span>[HỒ SƠ ĐÃ LƯU — TRẠNG THÁI HIỆN TẠI]</span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-slate-400">
                Tiến độ: Bước {profile.currentStep}/4
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <div className="p-2 rounded-xl bg-[#0A0D14] border border-slate-800/90 space-y-0.5">
              <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-1">
                <span>Khối ngành:</span>
              </div>
              <div className="font-bold text-xs text-cyan-300 truncate" title={profile.stream}>
                {profile.stream || 'Chưa xác định'}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[#0A0D14] border border-slate-800/90 space-y-0.5">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-blue-400" />
                <span>1. Ngành học:</span>
              </div>
              <div className="font-bold text-xs text-white truncate" title={profile.major}>
                {profile.major}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[#0A0D14] border border-slate-800/90 space-y-0.5">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Layers className="w-3 h-3 text-emerald-400" />
                <span>2. Tổ hợp &amp; Điểm:</span>
              </div>
              <div className="font-bold text-xs text-emerald-300 truncate">
                {profile.combo !== 'Chưa xác định' ? `${profile.combo} ${profile.score ? `(${profile.score}đ)` : ''}` : 'Chưa xác định'}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[#0A0D14] border border-slate-800/90 space-y-0.5">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <Briefcase className="w-3 h-3 text-amber-400" />
                <span>3. Việc làm:</span>
              </div>
              <div className="font-bold text-xs text-white truncate" title={profile.targetJob}>
                {profile.targetJob}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[#0A0D14] border border-slate-800/90 space-y-0.5 col-span-2 md:col-span-1">
              <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-purple-400" />
                <span>4. Thế mạnh:</span>
              </div>
              <div className="font-bold text-xs text-slate-300 truncate" title={profile.strengths}>
                {profile.strengths}
              </div>
            </div>
          </div>
        </div>

        {/* Message Thread (Classical typography & 3-block structure with native wheel & middle mouse scroll) */}
        <div
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 bg-[#0A0D14]"
          style={{ overscrollBehavior: 'contain' }}
        >
          {messages.map((msg) => {
            const isUser = msg.role === 'user';

            if (isUser) {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 bg-blue-600 text-white shadow-md text-xs sm:text-sm font-medium leading-relaxed">
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <div className="text-[10px] text-blue-200 font-mono text-right mt-1">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            }

            // Model message: Parse & format nicely
            return (
              <div key={msg.id} className="flex justify-start">
                <div className="max-w-[95%] sm:max-w-[90%] rounded-2xl p-4 sm:p-5 bg-[#121622] border border-slate-800 text-slate-100 shadow-md text-xs sm:text-sm space-y-3">
                  <div className="whitespace-pre-wrap leading-relaxed font-sans text-slate-200">
                    {msg.content.split('\n\n').map((paragraph, pIdx) => {
                      if (paragraph.startsWith('📌 **[HỒ SƠ ĐÃ LƯU]**')) {
                        return (
                          <div key={pIdx} className="p-3 rounded-xl bg-[#0A0D14] border border-slate-700/80 mb-3 space-y-1 text-xs">
                            <div className="font-bold text-amber-300 font-mono text-[11px] mb-1">
                              📌 [HỒ SƠ ĐÃ LƯU]
                            </div>
                            <div className="text-slate-300 font-mono text-[11px] space-y-0.5">
                              {renderMarkdownBlock(paragraph.replace('📌 **[HỒ SƠ ĐÃ LƯU]**', '').trim())}
                            </div>
                          </div>
                        );
                      }

                      if (paragraph.startsWith('💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**')) {
                        return (
                          <div key={pIdx} className="space-y-1.5 my-2">
                            <div className="font-bold text-blue-400 font-mono text-xs flex items-center gap-1.5">
                              <span>💬</span>
                              <span>[PHÂN TÍCH &amp; ĐỀ XUẤT HIỆN TẠI]</span>
                            </div>
                            <div className="text-slate-200 leading-relaxed pl-2 border-l-2 border-blue-500/40">
                              {renderMarkdownBlock(paragraph.replace('💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**', '').trim())}
                            </div>
                          </div>
                        );
                      }

                      if (paragraph.startsWith('👉 **[CÂU HỎI TIẾP THEO]**')) {
                        return (
                          <div key={pIdx} className="p-3 rounded-xl bg-blue-950/40 border border-blue-500/40 text-blue-100 my-2 space-y-1">
                            <div className="font-bold text-blue-300 font-mono text-xs flex items-center gap-1.5">
                              <span>👉</span>
                              <span>[CÂU HỎI TIẾP THEO]</span>
                            </div>
                            <div className="text-white font-medium pl-1 text-xs sm:text-sm">
                              {renderMarkdownBlock(paragraph.replace('👉 **[CÂU HỎI TIẾP THEO]**', '').trim())}
                            </div>
                          </div>
                        );
                      }

                      if (paragraph === '---') {
                        return <div key={pIdx} className="border-b border-slate-800 my-2" />;
                      }

                      return <div key={pIdx}>{renderMarkdownBlock(paragraph)}</div>;
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-slate-800/80 pt-2">
                    <span>Hệ thống Tư vấn Tuyển sinh 2026</span>
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex justify-start">
              <div className="p-3.5 rounded-2xl bg-[#121622] border border-slate-800 text-slate-300 text-xs flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                <span>Hệ thống đang đối chiếu dữ liệu tuyển sinh &amp; lập luận...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Decision Chips: 1 single horizontal draggable & scrollable strip */}
        <div className="px-3 sm:px-4 py-2 bg-[#0E121A] border-t border-slate-800 flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider shrink-0">Gợi ý nhanh:</span>
          <button
            type="button"
            onClick={() => quickStripRef.current?.scrollBy({ left: -220, behavior: 'smooth' })}
            className="hidden sm:inline-flex p-1 rounded-md bg-[#161B26] hover:bg-slate-700 text-slate-300 border border-slate-700 shrink-0 cursor-pointer"
            aria-label="Cuộn gợi ý sang trái"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={quickStripRef}
            data-lenis-prevent
            onMouseDown={(e) => {
              const el = quickStripRef.current;
              if (!el) return;
              stripDragRef.current = {
                isDown: true,
                startX: e.pageX - el.offsetLeft,
                scrollLeft: el.scrollLeft,
                moved: false
              };
            }}
            onMouseMove={(e) => {
              const el = quickStripRef.current;
              if (!el || !stripDragRef.current.isDown) return;
              const x = e.pageX - el.offsetLeft;
              const walk = x - stripDragRef.current.startX;
              if (Math.abs(walk) > 6) {
                stripDragRef.current.moved = true;
              }
              el.scrollLeft = stripDragRef.current.scrollLeft - walk;
            }}
            onMouseUp={() => {
              stripDragRef.current.isDown = false;
            }}
            onMouseLeave={() => {
              stripDragRef.current.isDown = false;
            }}
            onClickCapture={(e) => {
              if (stripDragRef.current.moved) {
                e.preventDefault();
                e.stopPropagation();
                stripDragRef.current.moved = false;
              }
            }}
            onWheel={(e) => {
              const el = quickStripRef.current;
              if (!el) return;
              if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                el.scrollLeft += e.deltaY;
              }
            }}
            className="flex-1 min-w-0 flex items-center gap-2 flex-nowrap overflow-x-auto no-scrollbar select-none cursor-grab active:cursor-grabbing py-0.5"
          >
            {profile.currentStep === 1 && (
              <>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi có thiên hướng về Khối Tự nhiên (STEM, Kỹ thuật, CNTT, Y Dược)')}
                  className="px-2.5 py-1 rounded-lg bg-blue-950/70 hover:bg-blue-900 border border-blue-500/40 text-blue-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  💻 Khối Tự nhiên (STEM/CNTT/Y Dược)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi có thiên hướng về Khối Xã hội (Kinh tế, Luật, Báo chí, Truyền thông)')}
                  className="px-2.5 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-500/40 text-amber-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  ⚖️ Khối Xã hội (Kinh tế/Luật)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi có thiên hướng về Khối Khai phóng (Nghệ thuật, Thiết kế, Âm nhạc N00-N05)')}
                  className="px-2.5 py-1 rounded-lg bg-pink-950/70 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  🎨 Khối Khai phóng (Nghệ thuật/Âm nhạc)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi chọn ngành Công nghệ thông tin')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Công nghệ thông tin
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi chọn ngành Y khoa')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Y khoa (B00)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi chọn ngành Quản trị kinh doanh')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Quản trị kinh doanh
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi chọn ngành Luật kinh tế')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Luật kinh tế
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi chọn ngành Nghiệp vụ Cảnh sát (CAND) tổ hợp CA1')}
                  className="px-2.5 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  🛡️ Công an nhân dân (CA1–CA4)
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn chọn ngành Thiết kế đồ họa')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Thiết kế đồ họa
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn chọn ngành Sư phạm Âm nhạc')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Sư phạm Âm nhạc
                </button>
              </>
            )}

            {profile.currentStep === 2 && (
              <>
                {(profile.stream === 'Khai phóng'
                  ? [
                      { label: 'Tổ hợp N00 (25.0đ)', text: 'Tôi chọn tổ hợp N00, điểm dự kiến 25.0 điểm' },
                      { label: 'Tổ hợp N01 (26.0đ)', text: 'Tôi chọn tổ hợp N01, điểm dự kiến 26.0 điểm' },
                      { label: 'Tổ hợp H00 (24.5đ)', text: 'Tôi chọn tổ hợp H00, điểm dự kiến 24.5 điểm' },
                      { label: 'Tổ hợp V00 (24.5đ)', text: 'Tôi chọn tổ hợp V00, điểm dự kiến 24.5 điểm' },
                      { label: 'Tổ hợp D01 (25.0đ)', text: 'Tôi chọn tổ hợp D01, điểm dự kiến 25.0 điểm' },
                    ]
                  : profile.stream === 'Xã hội'
                  ? [
                      { label: 'Tổ hợp C00 (26.0đ)', text: 'Tôi chọn tổ hợp C00, điểm dự kiến 26.0 điểm' },
                      { label: 'Tổ hợp D01 (25.5đ)', text: 'Tôi chọn tổ hợp D01, điểm dự kiến 25.5 điểm' },
                      { label: 'Tổ hợp C14 (25.0đ)', text: 'Tôi chọn tổ hợp C14 (Ngữ văn, Toán, GDKT&PL), điểm dự kiến 25.0 điểm' },
                      { label: 'Tổ hợp D66 (25.5đ)', text: 'Tôi chọn tổ hợp D66 (Ngữ văn, GDKT&PL, Tiếng Anh), điểm dự kiến 25.5 điểm' },
                      { label: 'Tổ hợp A01 (26.0đ)', text: 'Tôi chọn tổ hợp A01, điểm dự kiến 26.0 điểm' },
                    ]
                  : [
                      { label: 'Tổ hợp A00 (26.5đ)', text: 'Tôi chọn tổ hợp A00, điểm dự kiến 26.5 điểm' },
                      { label: 'Tổ hợp A01 (27.0đ)', text: 'Tôi chọn tổ hợp A01, điểm dự kiến 27.0 điểm' },
                      { label: 'Tổ hợp B00 (27.0đ)', text: 'Tôi chọn tổ hợp B00, điểm dự kiến 27.0 điểm' },
                      { label: 'Tổ hợp X06 (26.5đ)', text: 'Tôi chọn tổ hợp X06, điểm dự kiến 26.5 điểm' },
                      { label: 'Tổ hợp CA2 (Bộ CA)', text: 'Tôi chọn tổ hợp CA2 thi tuyển sinh Công an nhân dân' },
                    ]
                ).map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleSend(chip.text)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleSend('Hãy đề xuất danh sách tổ hợp tối ưu nhất cho ngành của tôi')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Đề xuất tổ hợp tối ưu
                </button>
              </>
            )}

            {profile.currentStep === 3 && (
              <>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn làm Kỹ sư phần mềm / AI')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  💻 Kỹ sư phần mềm / AI
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn làm Chuyên viên phân tích kinh doanh / Tài chính')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  📊 Phân tích Kinh doanh
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn làm Luật sư / Chuyên viên pháp chế')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  ⚖️ Luật sư / Pháp chế
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn làm Chuyên viên Truyền thông & PR')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  📢 Truyền thông &amp; PR
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Tôi muốn làm Nhà thiết kế UI-UX / Nghệ sĩ sáng tạo')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  🎨 Thiết kế / Nghệ thuật
                </button>
              </>
            )}

            {profile.currentStep === 4 && (
              <>
                <button
                  type="button"
                  onClick={() => handleSend('Hãy xuất chi tiết danh sách trường khả thi theo điểm của tôi')}
                  className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Xuất danh sách trường 2026
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Nếu tôi đổi sang tổ hợp khác thì cơ hội trường học thay đổi thế nào?')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Thử đổi tổ hợp khác
                </button>
                <button
                  type="button"
                  onClick={() => handleSend('Hướng dẫn nộp hồ sơ và học phí của các trường phù hợp')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  Học phí &amp; Cách nộp hồ sơ
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => quickStripRef.current?.scrollBy({ left: 220, behavior: 'smooth' })}
            className="hidden sm:inline-flex p-1 rounded-md bg-[#161B26] hover:bg-slate-700 text-slate-300 border border-slate-700 shrink-0 cursor-pointer"
            aria-label="Cuộn gợi ý sang phải"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Input Box (Clean, minimal, respectful, sticky on mobile) */}
        <div className="p-3 sm:p-4 bg-[#121622] border-t border-slate-800 shrink-0 sticky bottom-0 z-10 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Nhập câu trả lời hoặc băn khoăn của bạn (Ví dụ: 'Tôi chọn ngành CNTT' hoặc 'Thế mạnh của em là...')..."
              className="flex-1 bg-[#0A0D14] border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none transition-colors"
              disabled={isSending}
            />
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isSending}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                inputPrompt.trim() && !isSending
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>Gửi</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
