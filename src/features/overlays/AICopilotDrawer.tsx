import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  RotateCcw,
  Send,
  ShieldAlert,
  Sliders,
  X,
} from 'lucide-react';
import {
  getStoredAiProvider,
  getStoredApiKey,
  getStoredDeepSeekKey,
  getStoredGroqKey,
  getStoredSelectedModel,
  sendAIChatMessage,
  setStoredAiProvider,
  setStoredApiKey,
  setStoredDeepSeekKey,
  setStoredGroqKey,
  setStoredSelectedModel,
  testDeepSeekApiKey,
  testGeminiApiKey,
  testGroqApiKey,
  type ChatMessage,
} from '../../services/geminiService';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { ACTIVE_PRIMARY_INSTITUTION_COUNT } from '../../utils/campusDirectoryEntries';
import { evaluateMoetEligibility } from '../../utils/moetEligibility.js';
import { useStudentSession } from '../../context/StudentSessionContext';
import {
  INITIAL_COPILOT_PROFILE,
  generateDeterministicReply,
  hydrateDossierSnapshot,
  updateProfileFromText,
  type SavedDossierProfile,
} from '../../services/copilotProfileHelpers';

const renderInlineMarkdown = (text: string): React.ReactNode[] => {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="px-1 py-0.5 rounded-[2px] bg-black/10 font-mono text-[11px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

const renderSafeMarkdown = (content: string): React.ReactNode => {
  const lines = String(content || '').split(/\r?\n/);
  const nodes: React.ReactNode[] = [];
  let bullets: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bullets.length === 0) return;
    nodes.push(
      <ul key={`${keyPrefix}-ul`} className="list-disc pl-4 space-y-1 my-1">
        {bullets.map((b, bi) => (
          <li key={bi}>{renderInlineMarkdown(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`empty-${idx}`);
      return;
    }
    const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.+)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1]);
      return;
    }
    flushBullets(`line-${idx}`);
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      nodes.push(
        <div key={`h-${idx}`} className="font-extrabold text-[13px] pt-1">
          {renderInlineMarkdown(headingMatch[1])}
        </div>
      );
      return;
    }
    nodes.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineMarkdown(line)}
      </p>
    );
  });
  flushBullets('tail');
  return <div className="space-y-1.5">{nodes}</div>;
};

interface AICopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

const QUICK_PROMPTS = [
  'Tôi muốn chọn ngành CNTT / AI khối A00 với 26 điểm',
  'Ngành Y khoa xét tổ hợp B00 cần bao nhiêu điểm?',
  'Toán 4, Văn 4 có đủ điều kiện xét tuyển đại học không?',
  'Tư vấn ngành Kinh tế / Luật kinh tế tổ hợp D01',
];

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({
  isOpen,
  onClose,
  initialQuery,
}) => {
  const {
    selectedComboCode: sessionCombo,
    targetScore: sessionScore,
    selectCombo: syncSessionCombo,
    setTargetScore: syncSessionScore,
  } = useStudentSession();

  const [profile, setProfile] = useState<SavedDossierProfile>(() => {
    try {
      localStorage.removeItem('nexora_copilot_profile');
    } catch {}
    return hydrateDossierSnapshot(INITIAL_COPILOT_PROFILE);
  });

  useEffect(() => {
    setProfile((prev) => {
      const hydrated = hydrateDossierSnapshot(prev);
      const next = { ...hydrated };
      if (sessionCombo) {
        next.combo = sessionCombo.toUpperCase();
        next.combos = [next.combo];
      }
      if (typeof sessionScore === 'number' && sessionScore >= 10 && sessionScore <= 30) {
        next.score = sessionScore.toString();
      }
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });
  }, [isOpen, sessionCombo, sessionScore]);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      localStorage.removeItem('nexora_copilot_chat_history');
    } catch {}
    return [];
  });
  const [inputPrompt, setInputPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);

  const [showKeyConfig, setShowKeyConfig] = useState(false);
  const [customKey, setCustomKey] = useState('');
  const [customGroqKey, setCustomGroqKey] = useState('');
  const [aiProvider, setAiProvider] = useState<'gemini' | 'groq' | 'deepseek'>('groq');
  const [selectedModel, setSelectedModel] = useState<string>('openai/gpt-oss-120b');
  const [testKeyStatus, setTestKeyStatus] = useState<{
    testing: boolean;
    message: string;
    success?: boolean;
  } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastInitialQueryRef = useRef<string>('');

  useEffect(() => {
    const syncStoredKeys = () => {
      setCustomKey(getStoredApiKey());
      setCustomGroqKey(getStoredGroqKey());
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

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const initSession = () => {
    setProfile(INITIAL_COPILOT_PROFILE);
    const initialText = `Chào bạn! Cố vấn Groq AI đồng hành qua 5 bước (Holland → MBTI → Sở thích → Điểm số → Đề xuất trường ${ACTIVE_SEASON_YEAR}).

Bạn đang quan tâm ngành học, tổ hợp hoặc mức điểm nào?`;
    setMessages([
      {
        id: 'init_welcome',
        role: 'model',
        content: initialText,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  useEffect(() => {
    if (!isOpen) return;
    if (messages.length === 0) {
      initSession();
    }
    const trimmedInitial = (initialQuery || '').trim();
    if (trimmedInitial && trimmedInitial !== lastInitialQueryRef.current) {
      lastInitialQueryRef.current = trimmedInitial;
      window.setTimeout(() => {
        handleSend(trimmedInitial);
      }, 60);
    }
    window.setTimeout(() => inputRef.current?.focus(), 120);
  }, [isOpen, initialQuery]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleResetSession = () => {
    try {
      localStorage.removeItem('nexora_copilot_chat_history');
      localStorage.removeItem('nexora_copilot_profile');
    } catch {}
    initSession();
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend ?? inputPrompt).trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputPrompt('');
    setIsSending(true);

    const nextProf = updateProfileFromText(text, profile);
    setProfile(nextProf);
    if (nextProf.combo !== 'Chưa xác định') {
      syncSessionCombo(nextProf.combo.split(',')[0].trim());
    }
    if (nextProf.score) {
      const parsedScore = parseFloat(nextProf.score);
      if (!Number.isNaN(parsedScore) && parsedScore >= 0 && parsedScore <= 30) {
        syncSessionScore(parsedScore);
      }
    }

    // Immediate MOET TT 06/2026 floor & failing-score guard
    const immediateMoet = evaluateMoetEligibility({
      scores: nextProf.subjectScores || {},
      explicitComboScore: nextProf.score ? parseFloat(nextProf.score.replace(',', '.')) : null,
    });

    if (!immediateMoet.eligibleForUniversity) {
      const blockedMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: generateDeterministicReply(text, profile),
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, blockedMsg]);
      setIsSending(false);
      return;
    }

    try {
      const historyForAI = [...messages.slice(-6), { role: 'user', content: text }];
      const response = await sendAIChatMessage(historyForAI, undefined, {
        provider: aiProvider,
        selectedModel,
        dossierContext: {
          major: profile.major,
          combo: profile.combo,
          score: profile.score,
          stream: profile.stream,
          subjectScores: profile.subjectScores,
        },
      });

      const replyText =
        response && typeof response === 'object' && 'reply' in response && response.reply
          ? String(response.reply)
          : generateDeterministicReply(text, profile);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: replyText,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'model',
          content: generateDeterministicReply(text, profile),
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveAndTestKey = async () => {
    setStoredAiProvider('groq');
    setStoredSelectedModel(selectedModel);
    if (customGroqKey) setStoredGroqKey(customGroqKey);
    if (!customGroqKey) {
      setTestKeyStatus({ testing: false, success: true, message: 'Hệ thống đang dùng 5 khóa Groq AI mặc định trên máy chủ.' });
      return;
    }
    setTestKeyStatus({ testing: true, message: 'Đang kiểm tra kết nối Groq AI...' });
    const res = await testGroqApiKey(customGroqKey);
    setTestKeyStatus({ testing: false, success: res.success, message: res.message });
  };

  if (!isOpen) return null;

  const currentMoetStatus = evaluateMoetEligibility({
    scores: profile.subjectScores || {},
    explicitComboScore: profile.score ? parseFloat(profile.score.replace(',', '.')) : null,
  });

  const modalNode = (
    <div
      className="fixed inset-0 z-[135] flex justify-end bg-[#002855]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-copilot-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-full bg-white border-l border-[#B8C4D0] flex flex-col text-xs text-[#0F172A]"
      >
        {/* Institutional Header */}
        <div
          className="px-4 py-3 text-white flex items-center justify-between gap-3 shrink-0"
          style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
        >
          <div>
            <h2 id="ai-copilot-title" className="text-sm sm:text-base font-extrabold">
              Cố Vấn AI Tuyển Sinh NEXORA ({ACTIVE_SEASON_YEAR})
            </h2>
            <p className="text-[11px] text-white/85">
              Đối soát {ACTIVE_PRIMARY_INSTITUTION_COUNT} trường · 350 tổ hợp · Khóa ngưỡng sàn Thông tư 06/2026/TT-BGDĐT
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowKeyConfig((prev) => !prev)}
              aria-label="Cấu hình khóa API AI"
              className="px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 text-white font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Cấu hình AI</span>
            </button>
            <button
              type="button"
              onClick={handleResetSession}
              aria-label="Làm mới phiên tư vấn"
              className="px-2.5 py-1.5 rounded bg-white/15 hover:bg-white/25 text-white font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Làm mới</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cố vấn AI"
              className="min-w-[36px] min-h-[36px] rounded bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live 4-Step Profile Strip */}
        <div className="px-4 py-2 bg-surface-tint border-b border-brand-tint flex flex-wrap items-center gap-2 text-[11px] shrink-0">
          <span className="px-2 py-0.5 rounded-[2px] bg-white border border-brand-tint font-semibold text-brand-deep">
            Bước {Math.min(5, profile.currentStep)}/5
          </span>
          <span>
            <strong>Ngành:</strong> {profile.major}
          </span>
          <span>·</span>
          <span>
            <strong>Tổ hợp:</strong> {profile.combo}
          </span>
          {profile.score && (
            <>
              <span>·</span>
              <span className="font-mono font-bold text-brand-deep">Điểm: {profile.score}đ</span>
            </>
          )}
        </div>

        {/* Strict MOET TT 06/2026 Floor / Paralysis Alert */}
        {!currentMoetStatus.eligibleForUniversity && (
          <div
            role="alert"
            className="mx-4 mt-3 p-3 rounded-[2px] bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] space-y-1 shrink-0"
          >
            <div className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{currentMoetStatus.warningTitle}</span>
            </div>
            <p className="text-[11px] leading-relaxed">{currentMoetStatus.warningMessage}</p>
            <p className="text-[11px] font-semibold">{currentMoetStatus.alternativePathHint}</p>
          </div>
        )}

        {/* API Key Config Drawer */}
        {showKeyConfig && (
          <div className="p-4 bg-[#F8FAFC] border-b border-[#D8DDE2] space-y-3 shrink-0">
            <div className="flex items-center justify-between">
              <span className="font-bold text-brand-deep flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chọn nhà cung cấp AI (tùy chọn, mặc định chạy kiểm toán cục bộ)</span>
              </span>
            </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Chế độ AI hiện hành:</label>
                <div className="px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs font-bold text-brand-deep">
                  Groq AI (5 khóa máy chủ · tạm tắt DeepSeek)
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Groq API Key cá nhân (tùy chọn):</label>
                <input
                  type="password"
                  value={customGroqKey}
                  onChange={(e) => setCustomGroqKey(e.target.value)}
                  placeholder="Nhập Groq API Key (gsk_...) nếu muốn dùng riêng..."
                  className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleSaveAndTestKey}
                className="px-3 py-1.5 rounded text-white font-bold text-[11px] cursor-pointer"
                style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
              >
                Lưu &amp; Kiểm tra kết nối
              </button>
              {testKeyStatus && (
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                    testKeyStatus.success ? 'text-[#166534]' : 'text-[#991B1B]'
                  }`}
                >
                  {testKeyStatus.success ? (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{testKeyStatus.message}</span>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-[2px] px-3.5 py-2.5 text-xs leading-relaxed border ${
                    isUser
                      ? 'bg-brand text-white border-brand-deep'
                      : 'bg-[#F8FAFC] text-[#0F172A] border-[#D8DDE2]'
                  }`}
                >
                  {isUser ? msg.content : renderSafeMarkdown(msg.content)}
                </div>
                <span className="text-[10px] text-[#64748B] mt-1">{msg.timestamp}</span>
              </div>
            );
          })}
          {isSending && (
            <div className="text-xs text-brand-deep font-semibold">
              Đang đối chiếu dữ liệu {ACTIVE_PRIMARY_INSTITUTION_COUNT} trường &amp; Thông tư 06/2026...
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick Chips & Input */}
        <div className="p-3 border-t border-[#D8DDE2] bg-[#F8FAFC] space-y-2 shrink-0">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-[2px] bg-white border border-[#CBD5E1] hover:border-brand hover:bg-surface-tint text-[11px] font-semibold text-brand-deep whitespace-nowrap cursor-pointer shrink-0"
              >
                {q}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Nhập ngành, tổ hợp, điểm số hoặc câu hỏi tuyển sinh..."
              className="flex-1 px-3 py-2.5 rounded-[2px] bg-white border border-[#B8C4D0] text-xs text-[#0F172A] placeholder:text-[#64748B]"
            />
            <button
              type="submit"
              disabled={isSending || !inputPrompt.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] bg-brand text-xs font-bold text-white disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Gửi</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
