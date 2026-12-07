import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lightbulb,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { formatCutoffScore } from '../../utils/formulaFormatter';
import { callDirectDeepSeekAPI, getStoredDeepSeekKey } from '../../services/geminiService';

export interface AIMajorSchoolAssistantProps {
  mode: 'combo' | 'school';
  contextId: string;
  contextName?: string;
  records: Array<{
    record_id: string;
    institution_code: string;
    audited_major_name: string;
    audited_official_cutoff: number;
    audited_official_scale: string;
    subject_combinations: string[];
    method_id: string;
    formula_id: string;
    campus_location?: string;
  }>;
  onSelectRecord?: (record: any) => void;
  onSelectSchoolWithMajor?: (schoolCode: string, majorName: string) => void;
}

interface GeneratedRecommendation {
  recordId: string;
  majorName: string;
  schoolCode: string;
  cutoff: number;
  scale: string;
  combos: string[];
  matchReason: string;
  careerTrend: string;
}

export const AIMajorSchoolAssistant: React.FC<AIMajorSchoolAssistantProps> = ({
  mode,
  contextId,
  contextName,
  records,
  onSelectRecord,
  onSelectSchoolWithMajor,
}) => {
  const [query, setQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [results, setResults] = useState<GeneratedRecommendation[] | null>(null);
  const queryCacheRef = useRef<Record<string, GeneratedRecommendation[]>>({});
  const timerRef = useRef<number | null>(null);

  const quickChips = useMemo(() => {
    const upperId = (contextId || '').toUpperCase();
    if (mode === 'combo') {
      if (upperId === 'S00' || upperId === 'N00') {
        return [
          { label: 'Diễn viên Sân khấu - Điện ảnh', prompt: 'Gợi ý ngành Diễn viên sân khấu, điện ảnh xét tổ hợp này' },
          { label: 'Biên đạo & Diễn viên múa', prompt: 'Tìm ngành Biên đạo múa, Huấn luyện múa, Diễn viên múa xét tổ hợp này' },
          { label: 'Điểm chuẩn 21 – 24.5đ', prompt: 'Gợi ý các ngành xét tổ hợp này có điểm chuẩn an toàn từ 21 đến 24.5 điểm' },
          { label: 'Trường chuyên ngành tại Hà Nội / TP.HCM', prompt: 'Gợi ý các trường đại học nghệ thuật, sân khấu uy tín tại Hà Nội và TP.HCM tuyển tổ hợp này' },
        ];
      }
      if (/^(V0|H0)/.test(upperId)) {
        return [
          { label: 'Kiến trúc & Quy hoạch đô thị', prompt: 'Gợi ý các ngành Kiến trúc, Quy hoạch vùng và đô thị xét tổ hợp này' },
          { label: 'Thiết kế Đồ họa / Nội thất', prompt: 'Tìm ngành Thiết kế đồ họa, Thiết kế nội thất, Mỹ thuật công nghiệp xét tổ hợp này' },
          { label: 'Điểm chuẩn 20 – 25đ', prompt: 'Gợi ý các ngành khối Kiến trúc - Mỹ thuật xét tổ hợp này có điểm chuẩn từ 20 đến 25 điểm' },
          { label: 'Đại học Kiến trúc / Mỹ thuật uy tín', prompt: 'Gợi ý các trường Đại học Kiến trúc, Mỹ thuật hoặc Sư phạm Kỹ thuật uy tín tuyển tổ hợp này' },
        ];
      }
      if (/^(M0|T0)/.test(upperId)) {
        return [
          { label: 'Sư phạm Mầm non / Thể dục Thể thao', prompt: 'Gợi ý các ngành Sư phạm Mầm non, Giáo dục Thể chất hoặc Huấn luyện thể thao xét tổ hợp này' },
          { label: 'Ngưỡng điểm chuẩn 18 – 24đ', prompt: 'Gợi ý các ngành xét tổ hợp năng khiếu này có điểm chuẩn từ 18 đến 24 điểm' },
          { label: 'Các trường Đại học Sư phạm & TDTT', prompt: 'Gợi ý các trường Sư phạm hoặc TDTT tuyển sinh bằng tổ hợp này' },
          { label: 'Quy tắc thi & nhân hệ số năng khiếu', prompt: 'Hướng dẫn chọn trường có điểm sàn và cách tính điểm môn năng khiếu cho tổ hợp này' },
        ];
      }
      return [
        { label: 'Điểm chuẩn 21 – 24.5đ', prompt: 'Gợi ý các ngành xét tổ hợp này có điểm chuẩn an toàn từ 21 đến 24.5 điểm' },
        { label: 'Cơ hội làm việc quốc tế', prompt: 'Tìm ngành có cơ hội làm việc quốc tế, đối ngoại hoặc giao thương toàn cầu' },
        { label: 'Ngành kinh tế & tài chính', prompt: 'Các ngành kinh tế, thương mại hoặc tài chính xét tuyển bằng tổ hợp này' },
        { label: 'Trường top đầu tại Hà Nội / TP.HCM', prompt: 'Gợi ý các trường đại học uy tín nhất tuyển tổ hợp này' },
      ];
    }

    const sampleMajorsText = records.map((r) => r.audited_major_name.toLowerCase()).join(' ');
    const hasTech = /công nghệ thông tin|máy tính|điện tử|tự động|vi mạch|kỹ thuật/.test(sampleMajorsText);
    const hasBiz = /quản trị|kinh tế|tài chính|kế toán|marketing/.test(sampleMajorsText);
    return [
      { label: 'Top ngành nổi bật nhất trường', prompt: 'Gợi ý các ngành có điểm chuẩn cao và được quan tâm nhất tại trường này' },
      { label: 'Điểm chuẩn vừa sức (22 – 26đ)', prompt: 'Tìm các ngành có điểm chuẩn dao động từ 22 đến 26 điểm' },
      hasTech
        ? { label: 'CNTT, Vi mạch & Tự động hóa', prompt: 'Gợi ý các ngành công nghệ thông tin, vi mạch, kỹ thuật điện tử hoặc tự động hóa tại trường này' }
        : { label: 'Ngành thế mạnh tại trường', prompt: 'Gợi ý các ngành đào tạo mũi nhọn đặc thù của trường này' },
      hasBiz
        ? { label: 'Kinh tế, Quản trị & Phân tích', prompt: 'Các ngành kết hợp kinh tế, quản trị hoặc phân tích dữ liệu tại trường này' }
        : { label: 'Chương trình chuẩn & Quốc tế', prompt: 'Các ngành có chương trình đào tạo tiên tiến hoặc tăng cường ngoại ngữ' },
    ];
  }, [mode, contextId, records]);

  useEffect(() => {
    if (cooldown <= 0) return;
    timerRef.current = window.setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [cooldown]);

  const buildLocalMatchedRecommendations = (promptText: string): GeneratedRecommendation[] => {
    const q = promptText.toLowerCase();
    const scoreRangeMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:đến|-|–)\s*(\d+(?:[.,]\d+)?)/);
    const minScore = scoreRangeMatch ? parseFloat(scoreRangeMatch[1].replace(',', '.')) : null;
    const maxScore = scoreRangeMatch ? parseFloat(scoreRangeMatch[2].replace(',', '.')) : null;

    const scored = records.map((r) => {
      let score = 0;
      const nameLower = r.audited_major_name.toLowerCase();
      const words = q.split(/\s+/).filter((w) => w.length > 2);
      for (const w of words) {
        if (nameLower.includes(w)) score += 3;
        if (r.institution_code.toLowerCase() === w) score += 4;
      }
      if (minScore !== null && maxScore !== null && r.audited_official_scale === 'THANG_30') {
        if (r.audited_official_cutoff >= minScore && r.audited_official_cutoff <= maxScore) {
          score += 5;
        }
      }
      if (/top|nổi bật|cao/.test(q) && r.audited_official_cutoff >= 25) score += 2;
      if (/an toàn|vừa sức/.test(q) && r.audited_official_cutoff >= 19 && r.audited_official_cutoff <= 25.5) score += 2;
      return { r, score };
    });

    const top = scored
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : b.r.audited_official_cutoff - a.r.audited_official_cutoff))
      .slice(0, 4)
      .map(({ r }) => ({
        recordId: r.record_id,
        majorName: r.audited_major_name,
        schoolCode: r.institution_code,
        cutoff: r.audited_official_cutoff,
        scale: r.audited_official_scale,
        combos: r.subject_combinations || [],
        matchReason: `Khớp tiêu chí lọc tại ${r.institution_code} · phương thức ${r.method_id.replace(/^PT\d+_/, '')} · điểm chuẩn ${formatCutoffScore(r.audited_official_cutoff, r.audited_official_scale)}.`,
        careerTrend: 'Nhu cầu nhân lực ổn định theo khối ngành đối soát 2026–2030.',
      }));

    return top;
  };

  const handleAnalyze = async (customPrompt?: string) => {
    const promptText = (customPrompt ?? query).trim();
    if (!promptText) {
      setWarningMessage('Vui lòng nhập yêu cầu hoặc chọn nhanh một gợi ý bên dưới.');
      return;
    }
    if (cooldown > 0 && !queryCacheRef.current[`${mode}:${contextId}:${promptText}`]) {
      setWarningMessage(`Hệ thống đang chờ ${cooldown} giây để tránh gửi quá nhiều yêu cầu liên tiếp.`);
      return;
    }

    setWarningMessage(null);
    if (customPrompt) setQuery(customPrompt);

    const cacheKey = `${mode}:${contextId}:${promptText}`;
    if (queryCacheRef.current[cacheKey]) {
      setResults(queryCacheRef.current[cacheKey]);
      return;
    }

    setIsGenerating(true);
    try {
      const localFallback = buildLocalMatchedRecommendations(promptText);
      const deepSeekKey = getStoredDeepSeekKey();
      if (deepSeekKey && records.length > 0) {
        const sampleRows = records
          .slice(0, 25)
          .map(
            (r) =>
              `${r.record_id}|${r.institution_code}|${r.audited_major_name}|${r.audited_official_cutoff}/${r.audited_official_scale}`
          )
          .join('\n');
        const aiText = await callDirectDeepSeekAPI(
          deepSeekKey,
          [
            {
              role: 'user',
              content: `Ngữ cảnh: ${mode === 'combo' ? `Tổ hợp ${contextId}` : `Trường ${contextId} (${contextName || ''})`}. Yêu cầu: "${promptText}". Dữ liệu bản ghi:\n${sampleRows}\nHãy trả về JSON array tối đa 4 object {recordId, matchReason, careerTrend} chỉ chọn từ các recordId có trong danh sách.`,
            },
          ],
          'Bạn là chuyên gia phân tích tuyển sinh đại học Việt Nam. Trả về JSON thuần, không markdown.',
          'deepseek-chat'
        );
        const jsonMatch = (aiText?.text || '').match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const byId = new Map(records.map((r) => [r.record_id, r]));
            const hydrated: GeneratedRecommendation[] = [];
            for (const item of parsed) {
              const rec = byId.get(String(item.recordId || ''));
              if (!rec) continue;
              hydrated.push({
                recordId: rec.record_id,
                majorName: rec.audited_major_name,
                schoolCode: rec.institution_code,
                cutoff: rec.audited_official_cutoff,
                scale: rec.audited_official_scale,
                combos: rec.subject_combinations || [],
                matchReason: String(item.matchReason || 'Phù hợp tiêu chí tìm kiếm.'),
                careerTrend: String(item.careerTrend || 'Xu hướng nhân lực tăng trưởng ổn định.'),
              });
            }
            if (hydrated.length > 0) {
              queryCacheRef.current[cacheKey] = hydrated;
              setResults(hydrated);
              setCooldown(8);
              return;
            }
          }
        }
      }

      queryCacheRef.current[cacheKey] = localFallback;
      setResults(localFallback);
      setCooldown(3);
    } catch {
      const localFallback = buildLocalMatchedRecommendations(promptText);
      setResults(localFallback);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="rounded-[2px] border border-brand-tint bg-surface-tint p-4 space-y-3 text-xs text-[#0F172A]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-brand-deep">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Trợ Lý Chọn {mode === 'combo' ? `Ngành & Trường Cho Tổ Hợp ${contextId}` : `Ngành Phù Hợp Tại ${contextName || contextId}`}
          </span>
        </div>
        {results && (
          <button
            type="button"
            onClick={() => {
              setResults(null);
              setQuery('');
              setWarningMessage(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-deep hover:underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Đặt lại gợi ý</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {quickChips.map((chip) => (
          <button
            key={chip.label}
            type="button"
            onClick={() => handleAnalyze(chip.prompt)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-white border border-brand-tint text-brand-deep hover:bg-surface-subhead font-semibold text-[11px] cursor-pointer transition-colors"
          >
            <Lightbulb className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAnalyze();
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nhập nhu cầu tìm ngành / khoảng điểm (VD: điểm chuẩn 22 đến 25, ngành AI hoặc kinh tế)..."
          className="flex-1 px-3 py-2 rounded-[2px] bg-white border border-[#B8C4D0] text-xs text-[#0F172A] placeholder:text-[#64748B]"
        />
        <button
          type="submit"
          disabled={isGenerating}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[2px] bg-brand text-xs font-bold text-white cursor-pointer disabled:opacity-60 shrink-0"
        >
          {isGenerating ? (
            <>
              <Clock className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Đang lọc...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Gợi ý ngay</span>
            </>
          )}
        </button>
      </form>

      {warningMessage && (
        <div className="p-2.5 rounded bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] flex items-center gap-2 text-[11px]">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{warningMessage}</span>
        </div>
      )}

      {results && (
        <div className="space-y-2 pt-1">
          {results.length === 0 ? (
            <div className="p-3 rounded bg-white border border-[#D8DDE2] text-[#475569]">
              Không tìm thấy ngành phù hợp yêu cầu trong phạm vi {records.length} bản ghi hiện có.
            </div>
          ) : (
            <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 -mr-[1px] -mb-[1px]">
              {results.map((item) => (
                <div
                  key={item.recordId}
                  className="p-3 border-r border-b border-hairline bg-white space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-[#0F172A] leading-snug flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                      <span>{item.majorName}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-bold text-[11px] shrink-0 tabular-nums">
                      {formatCutoffScore(item.cutoff, item.scale)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-[#475569]">
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-brand-deep">
                      <Building2 className="w-3 h-3" aria-hidden="true" />
                      {item.schoolCode}
                    </span>
                    <span>· Tổ hợp: {item.combos.join(', ')}</span>
                  </div>
                  <p className="text-[11px] text-[#334155] leading-relaxed flex items-start gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item.matchReason}</span>
                  </p>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const rec = records.find((r) => r.record_id === item.recordId);
                        if (rec && onSelectRecord) onSelectRecord(rec);
                        else if (onSelectSchoolWithMajor) onSelectSchoolWithMajor(item.schoolCode, item.majorName);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline cursor-pointer"
                    >
                      <span>Xem chi tiết</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
