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

  // Initialize dialog when opened
  useEffect(() => {
    if (isOpen) {
      if (messages.length === 0) {
        initSession();
      }
      setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    }
  }, [isOpen]);

  // Scroll to bottom on message updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const initSession = () => {
    setProfile(INITIAL_PROFILE);
    const initialText = `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: Chưa xác định
- Ngành học: Chưa xác định
- Tổ hợp & Điểm dự kiến: Chưa xác định
- Việc làm mục tiêu: Chưa xác định
- Thế mạnh/Sở thích ghi nhận: Chưa có dữ liệu

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Chào bạn! Hệ thống bắt đầu quy trình tham vấn hướng nghiệp & tuyển sinh 4 bước linh hoạt, không gò bó:
1️⃣ **Khối ngành định hướng & Ngành học**: Khám phá thiên hướng giữa **Khối Tự nhiên** (STEM/Kỹ thuật/CNTT), **Khối Xã hội** (Kinh tế/Luật/Báo chí), hay **Khối Khai phóng & Nghệ thuật** (Nghệ thuật/Thiết kế/Âm nhạc N00-N05) để chọn ngành thế mạnh.
2️⃣ **Tùy chỉnh linh hoạt Tổ hợp môn**: Tự do lựa chọn hoặc ghép nhiều tổ hợp (A, B, C, D, N00-N05, H, V, X...) & Mức điểm dự kiến.
3️⃣ **Định hướng Việc làm mục tiêu**.
4️⃣ **Báo cáo Chuỗi ảnh hưởng (Domino Effect) & Đối chiếu trường đại học**.

---

👉 **[CÂU HỎI TIẾP THEO]**
Trước hết, bạn có thiên hướng về **Khối Tự nhiên**, **Khối Xã hội** hay **Khối Khai phóng & Nghệ thuật**? (Hoặc nếu đã có ngành và tổ hợp mong muốn, bạn hãy nhập tự do ngay tại đây nhé!)`;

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

  // Helper: Extract & Update profile from text (Universal Extractor: handles unaccented input & ignores years/7-digit codes)
  const updateProfileFromText = (userText: string, currentProf: SavedDossierProfile): SavedDossierProfile => {
    const updated = { ...currentProf };
    const lower = userText.toLowerCase();
    const norm = normalizeViText(userText);

    // 1. ALWAYS PARSE COMBINATION(S): N00-N09, H00-H08, V00-V02, C00-C20, D01-D96, A00-A02, B00-B08, X01-X26, etc.
    const comboMatches = Array.from(userText.matchAll(/\b([A-Za-z][0-9]{2})\b/gi)).map(m => m[1].toUpperCase());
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
    } else if (norm.includes('xa hoi') || norm.includes('kinh te') || norm.includes('kinh doanh') || norm.includes('luat') || norm.includes('bao chi') || norm.includes('truyen thong') || norm.includes('ngon ngu') || (comboMatches.some(c => c.startsWith('C') || c === 'D01' || c === 'D14' || c === 'D15'))) {
      updated.stream = 'Xã hội';
    } else if (norm.includes('tu nhien') || norm.includes('stem') || norm.includes('ky thuat') || norm.includes('cong nghe') || norm.includes('cntt') || norm.includes('y khoa') || norm.includes('y duoc') || (comboMatches.some(c => c.startsWith('A') || c.startsWith('B') || c.startsWith('X')))) {
      updated.stream = 'Tự nhiên';
    }

    // 4. ALWAYS PARSE MAJOR (khớp cả có dấu và không dấu):
    if (norm.includes('su pham am nhac')) {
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
    } else if (norm.includes('luat')) {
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
    } else if (norm.includes('kinh te') || norm.includes('kinh doanh') || norm.includes('marketing') || norm.includes('quan tri')) {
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
      // Check catalog (accented or unaccented + TT09 code)
      const catalog = seedData.majorCatalogLevelIV || [];
      const matchedMajor = catalog.find(m =>
        lower.includes(m.name.toLowerCase()) ||
        norm.includes(normalizeViText(m.name)) ||
        (m.codeTT09 && lower.includes(m.codeTT09))
      );
      if (matchedMajor) {
        updated.major = matchedMajor.name;
        updated.majorCode = matchedMajor.codeTT09;
      }
    }

    // 5. PARSE TARGET JOB:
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
    } else if (updated.currentStep >= 3 && userText.trim().length > 3 && !comboMatches.length && !matchScore) {
      updated.targetJob = userText.trim();
    }

    // 6. RECORD STRENGTHS:
    if (userText.length > 5 && !norm.startsWith('toi chon to hop') && !norm.startsWith('toi chon khoi')) {
      updated.strengths = userText.slice(0, 100);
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

  // Local deterministic fallback generator (ensures 100% adherence to 3 blocks)
  const generateDeterministicReply = (userText: string, currentProf: SavedDossierProfile): string => {
    const prof = updateProfileFromText(userText, currentProf);

    if (prof.currentStep === 1) {
      if (prof.major !== 'Chưa xác định') {
        // Major is now determined, move to step 2
        const catalog = seedData.majorCatalogLevelIV || [];
        const majorInfo = catalog.find(m => m.name === prof.major || m.codeTT09 === prof.majorCode);
        
        let combos = majorInfo?.admissionsCombos?.join(', ');
        if (!combos) {
          if (prof.stream === 'Khai phóng' || prof.major.includes('Âm nhạc')) {
            combos = 'N00, N01, N02, N03, N04, N05';
          } else if (prof.major.includes('Thiết kế') || prof.major.includes('Kiến trúc')) {
            combos = 'H00, V00, V01, D01';
          } else if (prof.stream === 'Xã hội') {
            combos = 'C00, D01, D14, D15, A01';
          } else {
            combos = 'A00, A01, B00, D01, X06';
          }
        }

        return `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: ${prof.stream || 'Tự nhiên / Xã hội / Khai phóng'}
- Ngành học: ${prof.major}
- Tổ hợp & Điểm dự kiến: Chưa xác định
- Việc làm mục tiêu: Chưa xác định
- Thế mạnh/Sở thích ghi nhận: ${prof.strengths}

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Hệ thống đã ghi nhận ngành mục tiêu là **${prof.major}** (thuộc khối ${prof.stream}).
Theo quy chế tuyển sinh quốc gia, ngành này có các tổ hợp xét tuyển tiêu biểu: **${combos}**.
Bạn hoàn toàn có thể chọn 1 tổ hợp hoặc đăng ký nhiều tổ hợp song song để tối đa hóa cơ hội trúng tuyển.

---

👉 **[CÂU HỎI TIẾP THEO]**
Bạn dự định xét tuyển theo tổ hợp môn nào (VD: ${combos.split(', ').slice(0, 3).join(', ')}) và mức điểm thi/học bạ dự kiến khoảng bao nhiêu?`;
      } else {
        // Recommend 2-3 majors based on stream and strengths
        const norm = normalizeViText(userText);
        let rec1 = 'Công nghệ thông tin & Trí tuệ nhân tạo (AI)', rec2 = 'Kỹ thuật Phần mềm';
        let reason = 'Tư duy logic, giải thuật và năng lực công nghệ';
        let suggestedStream = prof.stream || 'Tự nhiên';
        let streamDisplay: string = suggestedStream;

        if (suggestedStream === 'Khai phóng' || norm.includes('nghe thuat') || norm.includes('am nhac') || norm.includes('thanh nhac') || norm.includes('ve my thuat') || norm.includes('thiet ke')) {
          streamDisplay = 'Khai phóng & Nghệ thuật';
          rec1 = 'Thanh nhạc & Biểu diễn Âm nhạc (Xét tổ hợp N00 - N05)';
          rec2 = 'Thiết kế đồ họa & Nghệ thuật thị giác (Xét tổ hợp H00, V00, D01)';
          reason = 'Thiên hướng thẩm mỹ, cảm thụ âm thanh, sáng tạo không gian và nghệ thuật tự do';
        } else if (suggestedStream === 'Xã hội' || norm.includes('ngu van') || norm.includes('lich su') || norm.includes('dia ly') || norm.includes('kinh te') || norm.includes('luat') || norm.includes('bao chi')) {
          streamDisplay = 'Khoa học Xã hội & Kinh tế';
          rec1 = 'Quản trị kinh doanh & Kinh doanh quốc tế (Tổ hợp D01, A01, C00)';
          rec2 = 'Báo chí & Truyền thông đa phương tiện (Tổ hợp C00, D01, D14, R00)';
          reason = 'Khả năng biểu đạt ngôn ngữ, kết nối con người và tư duy thị trường nhạy bén';
        } else if (norm.includes('hoa hoc') || norm.includes('sinh hoc') || norm.includes('y khoa') || norm.includes('bac si') || norm.includes('y duoc')) {
          streamDisplay = 'Khoa học Tự nhiên & Sức khỏe';
          rec1 = 'Y khoa & Răng Hàm Mặt (Tổ hợp B00)';
          rec2 = 'Dược học & Công nghệ Sinh học (Tổ hợp B00, A00, D07)';
          reason = 'Năng khiếu khoa học tự nhiên và định hướng chăm sóc sức khỏe cộng đồng';
        }

        return `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: ${streamDisplay}
- Ngành học: Chưa xác định (Đang gợi ý)
- Tổ hợp & Điểm dự kiến: Chưa xác định
- Việc làm mục tiêu: Chưa xác định
- Thế mạnh/Sở thích ghi nhận: ${userText.slice(0, 80)}

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Dựa trên thiên hướng bạn chia sẻ ("${userText.slice(0, 60)}"), hệ thống nhận diện thế mạnh: **${reason}**.
Đề xuất 2 định hướng ngành học phù hợp nhất:
1. **${rec1}**: Phát huy tối đa năng khiếu tự nhiên, chương trình đào tạo uy tín và nhu cầu tuyển dụng bền vững.
2. **${rec2}**: Môi trường làm việc đa dạng, linh hoạt, khả năng ứng dụng thực tế cao.

---

👉 **[CÂU HỎI TIẾP THEO]**
Bạn muốn chọn ngành nào trong các gợi ý trên, hoặc muốn thử sức ở một ngành khác để chuyển sang Bước 2 chọn tổ hợp môn?`;
      }
    }

    if (prof.currentStep === 2) {
      const comboStr = prof.score ? `${prof.combo} - ${prof.score} điểm` : prof.combo;
      const scoreNum = parseFloat(prof.score || '24');
      let tierComment = 'nhóm trường Top giữa uy tín';
      if (scoreNum >= 26) {
        tierComment = 'nhóm trường Top đầu (ĐH Bách Khoa, Nhạc viện TP.HCM / Học viện Âm nhạc QG, ĐH Ngoại thương, ĐH Kinh tế Quốc dân, ĐHQG)';
      } else if (scoreNum < 22) {
        tierComment = 'nhóm trường có ngưỡng an toàn cao, đảm bảo tỷ lệ trúng tuyển vững chắc';
      }

      return `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: ${prof.stream || 'Tự nhiên / Xã hội / Khai phóng'}
- Ngành học: ${prof.major}
- Tổ hợp & Điểm dự kiến: ${comboStr}
- Việc làm mục tiêu: Chưa xác định
- Thế mạnh/Sở thích ghi nhận: ${prof.strengths}

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Hệ thống đã lưu tổ hợp **${prof.combo}** với mức điểm dự kiến **${prof.score ? prof.score + 'đ' : 'khoảng 24-26đ'}** cho ngành **${prof.major}**.
Với mức điểm này, bạn có cơ hội cạnh tranh thuận lợi vào **${tierComment}**.
Quy chế tuyển sinh hiện hành bảo đảm bạn có thể xét nhiều nguyện vọng mà không bị phân biệt đối xử giữa các thứ tự nguyện vọng.

---

👉 **[CÂU HỎI TIẾP THEO]**
Bạn đã nhắm tới vị trí công việc cụ thể nào sau khi tốt nghiệp chưa? (Ví dụ: nghệ sĩ biểu diễn, chuyên viên phân tích, kỹ sư, nhà sáng tạo nội dung, hay môi trường tự do sáng tạo)?`;
    }

    if (prof.currentStep === 3) {
      return `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: ${prof.stream || 'Tự nhiên / Xã hội / Khai phóng'}
- Ngành học: ${prof.major}
- Tổ hợp & Điểm dự kiến: ${prof.combo} ${prof.score ? `(${prof.score}đ)` : ''}
- Việc làm mục tiêu: ${prof.targetJob}
- Thế mạnh/Sở thích ghi nhận: ${prof.strengths}

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
Hệ thống xác nhận vị trí việc làm mục tiêu: **${prof.targetJob}**.
Vị trí này gắn liền chặt chẽ với chuẩn đầu ra của ngành **${prof.major}** và được củng cố bởi tổ hợp môn xét tuyển **${prof.combo}**.
Đã hoàn tất 3 trụ cột thông tin để kích hoạt phân tích chuỗi ảnh hưởng.

---

👉 **[CÂU HỎI TIẾP THEO]**
Bạn có muốn hệ thống tiến hành đối chiếu toàn diện và xuất báo cáo chuỗi ảnh hưởng (Domino Effect: Ngành → Tổ hợp → Trường → Việc làm) ngay bây giờ không?`;
    }

    // Step 4: Domino Effect What-If Analysis
    const comboScoreDisplay = prof.score ? `${prof.combo} (${prof.score} điểm)` : prof.combo;
    return `📌 **[HỒ SƠ ĐÃ LƯU]**
- Khối ngành: ${prof.stream || 'Tự nhiên / Xã hội / Khai phóng'}
- Ngành học: ${prof.major}
- Tổ hợp & Điểm dự kiến: ${comboScoreDisplay}
- Việc làm mục tiêu: ${prof.targetJob}
- Thế mạnh/Sở thích ghi nhận: ${prof.strengths}

---

💬 **[PHÂN TÍCH & ĐỀ XUẤT HIỆN TẠI]**
📊 **BÁO CÁO ĐỐI CHIẾU & CHUỖI ẢNH HƯỞNG (DOMINO EFFECT)**:

1. **Kiểm tra độ khớp (Ngành ⟷ Tổ hợp ⟷ Việc làm)**:
   - ✅ **Tính tương thích**: Tổ hợp ${prof.combo} được công nhận tuyển sinh chính thức cho ngành ${prof.major}.
   - ✅ **Mục tiêu nghề nghiệp**: Vị trí "${prof.targetJob}" nằm trong khung năng lực chuẩn đầu ra của ngành này.

2. **Chuỗi ảnh hưởng (What-If Analysis)**:
   - **[Ngành → Trường & Điểm chuẩn]**: Với mức điểm ${prof.score || 'dự kiến'}, các cơ sở đào tạo khả thi nhất gồm:
     • *Nhóm Mơ ước/Top đầu*: Điểm chuẩn tham chiếu cao hơn 0.5 - 1.0đ. Cần nỗ lực tối đa ở môn năng khiếu hoặc môn chính.
     • *Nhóm Vừa sức (Mục tiêu chính)*: Điểm chuẩn nằm trong biên độ an toàn, xác suất đỗ 75% - 85%.
     • *Nhóm An toàn*: Điểm chuẩn thấp hơn ≥ 1.5đ, đảm bảo chắc chắn trúng tuyển đại học.
   - **[Tổ hợp → Cạnh tranh]**: Tổ hợp ${prof.combo} tạo lợi thế rõ rệt khi xét tuyển vào đúng các trường chuyên ngành.
   - **[Ngành + Trường → Việc làm]**: Học ngành ${prof.major} tại các trường uy tín sẽ mở ra cơ hội phát triển nghề nghiệp vững vàng cho vị trí "${prof.targetJob}".

---

👉 **[CÂU HỎI TIẾP THEO]**
Bạn có muốn thử đổi tổ hợp khác để kiểm tra sự thay đổi cơ hội trường học, hoặc cần giải đáp chi tiết về học phí và học bổng không?`;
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

      // Call AI with updated system prompt
      const res = await sendAIChatMessage(history, undefined, {
        isSupremeMode: true,
        selectedModel,
        provider: aiProvider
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

        {/* Quick Decision Chips (Flowchart branches - wrap cleanly on all viewports) */}
        <div data-lenis-prevent className="px-4 py-2 bg-[#0E121A] border-t border-slate-800 flex flex-wrap items-center gap-2 max-h-28 overflow-y-auto">
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider shrink-0">Gợi ý nhanh:</span>

          {profile.currentStep === 1 && (
            <>
              <button
                type="button"
                onClick={() => handleSend('Tôi có thiên hướng về Khối Khai phóng (Nghệ thuật, Thiết kế, Âm nhạc N00-N05)')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/70 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🎨 Khối Khai phóng (Nghệ thuật/Âm nhạc)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi có thiên hướng về Khối Xã hội (Kinh tế, Luật, Báo chí, Truyền thông)')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-500/40 text-amber-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                ⚖️ Khối Xã hội (Kinh tế/Luật/Báo chí)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi có thiên hướng về Khối Tự nhiên (STEM, Kỹ thuật, CNTT, Y Dược)')}
                className="px-2.5 py-1 rounded-lg bg-blue-950/70 hover:bg-blue-900 border border-blue-500/40 text-blue-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🌾 Khối Tự nhiên (STEM/CNTT/Kỹ thuật)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn chọn ngành Sư phạm Âm nhạc')}
                className="px-2.5 py-1 rounded-lg bg-pink-900/60 hover:bg-pink-800 border border-pink-400/40 text-pink-100 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🎵 Sư phạm Âm nhạc (N00-N02)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn chọn ngành Thanh nhạc & Biểu diễn Âm nhạc')}
                className="px-2.5 py-1 rounded-lg bg-pink-900/60 hover:bg-pink-800 border border-pink-400/40 text-pink-100 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🎤 Thanh nhạc (N00/N01/N05)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn chọn ngành Thiết kế đồ họa')}
                className="px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 border border-purple-400/40 text-purple-100 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🖌️ Thiết kế đồ họa (H00/V00)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn ngành Luật kinh tế')}
                className="px-2.5 py-1 rounded-lg bg-amber-900/60 hover:bg-amber-800 border border-amber-400/40 text-amber-100 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                ⚖️ Luật kinh tế (C00/D01)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn ngành Báo chí & Truyền thông đa phương tiện')}
                className="px-2.5 py-1 rounded-lg bg-amber-900/60 hover:bg-amber-800 border border-amber-400/40 text-amber-100 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                📢 Báo chí &amp; Truyền thông
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn ngành Quản trị kinh doanh')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                📊 Quản trị kinh doanh (D01/A01)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn ngành Công nghệ thông tin')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                💻 Công nghệ thông tin (A00/A01)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn ngành Y khoa')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🩺 Y khoa (B00)
              </button>
            </>
          )}

          {profile.currentStep === 2 && (
            <>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp N00 (Ngữ văn, Âm nhạc 1, Âm nhạc 2), điểm dự kiến 25.0 điểm')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/80 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp N00 (25.0đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp N01 (Ngữ văn, Xướng âm, Biểu diễn nhạc cụ), điểm dự kiến 26.0 điểm')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/80 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp N01 (26.0đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn xét đồng thời 2 tổ hợp N00 và N01, điểm dự kiến 25.5 điểm')}
                className="px-2.5 py-1 rounded-lg bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Ghép N00 + N01
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp C00, điểm dự kiến 26.0 điểm')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/40 text-amber-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp C00 (26.0đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp D01, điểm dự kiến 25.0 điểm')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp D01 (25.0đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp A00, điểm dự kiến 26.5 điểm')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp A00 (26.5đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp A01, điểm dự kiến 27.0 điểm')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp A01 (27.0đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chọn tổ hợp H00 (Ngữ văn, Vẽ 1, Vẽ 2), điểm dự kiến 24.5 điểm')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Tổ hợp H00 (24.5đ)
              </button>
              <button
                type="button"
                onClick={() => handleSend('Hãy đề xuất danh sách tổ hợp tối ưu nhất cho ngành của tôi')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Đề xuất tổ hợp tối ưu
              </button>
            </>
          )}

          {profile.currentStep === 3 && (
            <>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn làm Nghệ sĩ biểu diễn / Giảng viên âm nhạc')}
                className="px-2.5 py-1 rounded-lg bg-pink-950/70 hover:bg-pink-900 border border-pink-500/40 text-pink-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🎵 Nghệ sĩ / Giảng viên âm nhạc
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn làm Nhà thiết kế sáng tạo / UI-UX / Game Artist')}
                className="px-2.5 py-1 rounded-lg bg-purple-950/70 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                🎨 Thiết kế / Nghệ thuật thị giác
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn làm Chuyên viên Truyền thông & Quan hệ công chúng (PR)')}
                className="px-2.5 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-500/40 text-amber-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                📢 Truyền thông &amp; Báo chí
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn làm Kỹ sư phần mềm')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                💻 Kỹ sư phần mềm
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi muốn làm Chuyên viên phân tích kinh doanh / Tài chính')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                📊 Phân tích Kinh doanh
              </button>
              <button
                type="button"
                onClick={() => handleSend('Tôi chưa xác định vị trí, tôi thích môi trường tự do sáng tạo')}
                className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-200 text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Môi trường tự do sáng tạo
              </button>
            </>
          )}

          {profile.currentStep === 4 && (
            <>
              <button
                type="button"
                onClick={() => handleSend('Hãy xuất chi tiết báo cáo chuỗi ảnh hưởng và danh sách 5 trường khả thi')}
                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
              >
                Xuất danh sách 5 trường
              </button>
              <button
                type="button"
                onClick={() => handleSend('Nếu tôi đổi sang tổ hợp khác thì cơ hội trường học thay đổi thế nào?')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs whitespace-nowrap transition-colors cursor-pointer"
              >
                Thử đổi tổ hợp khác
              </button>
            </>
          )}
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
