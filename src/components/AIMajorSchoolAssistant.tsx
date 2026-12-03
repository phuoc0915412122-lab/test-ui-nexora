import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Sparkles, 
  Send, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Lightbulb, 
  AlertCircle,
  GraduationCap,
  Building2,
  TrendingUp,
  RotateCcw
} from 'lucide-react';
import { sfx } from '../services/soundEffects';
import { formatCutoffScore } from '../utils/formulaFormatter';
import { getStoredDeepSeekKey, callDirectDeepSeekAPI } from '../services/geminiService';

export interface AIMajorSchoolAssistantProps {
  mode: 'combo' | 'school';
  contextId: string; // e.g. 'D02' or 'KHA'
  contextName?: string; // e.g. 'Toán – Ngữ văn – Tiếng Nga' or 'Đại học Kinh Tế Quốc Dân'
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
  onSelectSchoolWithMajor
}) => {
  const [query, setQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [results, setResults] = useState<GeneratedRecommendation[] | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // In-memory cache to prevent redundant requests
  const queryCacheRef = useRef<Record<string, GeneratedRecommendation[]>>({});
  const timerRef = useRef<any>(null);

  // Quick Chips tailored to mode and combination domain
  const quickChips = useMemo(() => {
    const upperId = (contextId || '').toUpperCase();
    if (mode === 'combo') {
      if (upperId === 'S00' || upperId === 'N00') {
        return [
          { label: '🎭 Diễn viên Sân khấu - Điện ảnh', prompt: 'Gợi ý ngành Diễn viên sân khấu, điện ảnh xét tổ hợp này' },
          { label: '💃 Biên đạo & Diễn viên múa', prompt: 'Tìm ngành Biên đạo múa, Huấn luyện múa, Diễn viên múa xét tổ hợp này' },
          { label: '🎯 Điểm chuẩn 21 – 24.5đ', prompt: 'Gợi ý các ngành xét tổ hợp này có điểm chuẩn an toàn từ 21 đến 24.5 điểm' },
          { label: '🏛️ Trường chuyên ngành tại Hà Nội / TP.HCM', prompt: 'Gợi ý các trường đại học nghệ thuật, sân khấu uy tín tại Hà Nội và TP.HCM tuyển tổ hợp này' },
        ];
      }
      if (/^(V0|H0)/.test(upperId)) {
        return [
          { label: '🏛️ Kiến trúc & Quy hoạch đô thị', prompt: 'Gợi ý các ngành Kiến trúc, Quy hoạch vùng và đô thị xét tổ hợp này' },
          { label: '🎨 Thiết kế Đồ họa / Nội thất / Thời trang', prompt: 'Tìm ngành Thiết kế đồ họa, Thiết kế nội thất, Mỹ thuật công nghiệp xét tổ hợp này' },
          { label: '🎯 Điểm chuẩn 20 – 25đ', prompt: 'Gợi ý các ngành khối Kiến trúc - Mỹ thuật xét tổ hợp này có điểm chuẩn từ 20 đến 25 điểm' },
          { label: '🏫 ĐH Kiến trúc / Mỹ thuật uy tín', prompt: 'Gợi ý các trường Đại học Kiến trúc, Mỹ thuật hoặc Sư phạm Kỹ thuật uy tín tuyển tổ hợp này' },
        ];
      }
      if (/^(M0|T0)/.test(upperId)) {
        return [
          { label: '🎓 Sư phạm Mầm non / Thể dục Thể thao', prompt: 'Gợi ý các ngành Sư phạm Mầm non, Giáo dục Thể chất hoặc Huấn luyện thể thao xét tổ hợp này' },
          { label: '🎯 Ngưỡng điểm chuẩn 18 – 24đ', prompt: 'Gợi ý các ngành xét tổ hợp năng khiếu này có điểm chuẩn từ 18 đến 24 điểm' },
          { label: '🏫 Các trường ĐH Sư phạm & TDTT', prompt: 'Gợi ý các trường Sư phạm hoặc TDTT tuyển sinh bằng tổ hợp này' },
          { label: '⚖️ Quy tắc thi & nhân hệ số năng khiếu', prompt: 'Hướng dẫn chọn trường có điểm sàn và cách tính điểm môn năng khiếu cho tổ hợp này' },
        ];
      }
      return [
        { label: '🎯 Điểm chuẩn 21 – 24.5đ', prompt: 'Gợi ý các ngành xét tổ hợp này có điểm chuẩn an toàn từ 21 đến 24.5 điểm' },
        { label: '🌍 Cơ hội làm việc quốc tế', prompt: 'Tìm ngành có cơ hội làm việc quốc tế, đối ngoại hoặc giao thương toàn cầu' },
        { label: '💼 Ngành kinh tế & tài chính', prompt: 'Các ngành kinh tế, thương mại hoặc tài chính xét tuyển bằng tổ hợp này' },
        { label: '🏛️ Trường top đầu tại Hà Nội / TP.HCM', prompt: 'Gợi ý các trường đại học uy tín nhất tuyển tổ hợp này' },
      ];
    } else {
      const sampleMajorsText = records.map(r => r.audited_major_name.toLowerCase()).join(' ');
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
    }
  }, [mode, contextId]);

  // Clean up cooldown timer
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Cooldown countdown helper
  const startCooldown = (seconds: number = 4) => {
    setCooldown(seconds);
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setCooldown(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Smart local generator with anti-spam rate limiting
  const handleGenerate = (customPrompt?: string) => {
    const rawText = (customPrompt || query).trim();
    if (!rawText) return;

    // 1. Anti-spam / Cooldown check
    if (cooldown > 0) {
      sfx.playUiClick();
      setWarningMessage(`⚠️ Bạn đang thao tác quá nhanh. Vui lòng chờ ${cooldown} giây trước khi gửi yêu cầu tiếp theo.`);
      setTimeout(() => setWarningMessage(null), 3000);
      return;
    }

    if (isGenerating) return;

    setWarningMessage(null);
    setIsGenerating(true);
    sfx.playUiClick();

    const cacheKey = `${mode}_${contextId}_${rawText.toLowerCase()}`;

    // 2. Cache Hit check
    if (queryCacheRef.current[cacheKey]) {
      setTimeout(() => {
        setResults(queryCacheRef.current[cacheKey]);
        setIsGenerating(false);
        startCooldown(3);
        sfx.playActionSuccess();
      }, 250);
      return;
    }

    // 3. Audited Database Filtering + Optional Live DeepSeek Synthesis
    setTimeout(async () => {
      const lower = rawText.toLowerCase();
      let matched = [...records];

      // Extract exact point range from prompt (e.g., "từ 21 đến 24.5 điểm", "21 - 24.5", "22 đến 25")
      const rangeMatch = lower.match(/(?:từ\s*)?(\d+(?:\.\d+)?)\s*(?:đến|tới|-|–)\s*(\d+(?:\.\d+)?)/);
      if (rangeMatch) {
        const minPoint = parseFloat(rangeMatch[1]);
        const maxPoint = parseFloat(rangeMatch[2]);
        if (!isNaN(minPoint) && !isNaN(maxPoint)) {
          const lowerBound = Math.min(minPoint, maxPoint);
          const upperBound = Math.max(minPoint, maxPoint);
          matched = matched.filter(r => r.audited_official_cutoff >= lowerBound && r.audited_official_cutoff <= upperBound);
        }
      } else if (lower.includes('21') || lower.includes('22') || lower.includes('23') || lower.includes('24') || lower.includes('25')) {
        matched = matched.filter(r => r.audited_official_cutoff >= 21.0 && r.audited_official_cutoff <= 24.5);
      } else if (lower.includes('cao') || lower.includes('top') || lower.includes('hot')) {
        matched = matched.sort((a, b) => b.audited_official_cutoff - a.audited_official_cutoff);
      }

      // Filter by stage/dance/performing arts keywords first when applicable
      if (lower.includes('múa') || lower.includes('biên đạo') || lower.includes('sân khấu') || lower.includes('điện ảnh') || lower.includes('diễn viên') || lower.includes('nghệ thuật') || lower.includes('thanh nhạc')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('múa') || n.includes('biên đạo') || n.includes('sân khấu') || n.includes('điện ảnh') || n.includes('diễn viên') || n.includes('biểu diễn') || n.includes('thanh nhạc') || n.includes('nhạc') || n.includes('nghệ thuật');
        });
      } else if (lower.includes('kinh tế') || lower.includes('thương mại') || lower.includes('ngoại thương') || lower.includes('logistics')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('kinh tế') || n.includes('thương mại') || n.includes('kinh doanh') || n.includes('quản trị') || n.includes('logistics');
        });
      } else if (lower.includes('quốc tế') || lower.includes('ngoại giao') || lower.includes('nga') || lower.includes('pháp') || lower.includes('trung') || lower.includes('nhật') || lower.includes('hàn') || lower.includes('ngoại ngữ') || lower.includes('ngôn ngữ')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('quốc tế') || n.includes('nga') || n.includes('pháp') || n.includes('trung') || n.includes('nhật') || n.includes('hàn') || n.includes('ngôn ngữ') || n.includes('ngoại giao') || n.includes('đối ngoại');
        });
      } else if (lower.includes('cntt') || lower.includes('ai') || lower.includes('công nghệ') || lower.includes('máy tính') || lower.includes('phần mềm') || lower.includes('bán dẫn')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('công nghệ') || n.includes('máy tính') || n.includes('phần mềm') || n.includes('thông tin') || n.includes('trí tuệ') || n.includes('dữ liệu') || n.includes('bán dẫn') || n.includes('điện tử');
        });
      } else if (lower.includes('y') || lower.includes('dược') || lower.includes('bác sĩ') || lower.includes('răng') || lower.includes('sinh học')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('y') || n.includes('dược') || n.includes('răng') || n.includes('sinh') || n.includes('điều dưỡng');
        });
      } else if (lower.includes('vẽ') || lower.includes('kiến trúc') || lower.includes('mỹ thuật') || lower.includes('thiết kế') || lower.includes('đồ họa')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('kiến trúc') || n.includes('thiết kế') || n.includes('mỹ thuật') || n.includes('quy hoạch') || n.includes('nội thất') || n.includes('đồ họa');
        });
      } else if (lower.includes('sư phạm') || lower.includes('luật') || lower.includes('báo chí') || lower.includes('truyền thông')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('sư phạm') || n.includes('luật') || n.includes('báo') || n.includes('truyền thông') || n.includes('xã hội');
        });
      } else if (lower.includes('quản trị') || lower.includes('marketing') || lower.includes('tài chính') || lower.includes('ngân hàng')) {
        matched = matched.filter(r => {
          const n = r.audited_major_name.toLowerCase();
          return n.includes('quản trị') || n.includes('marketing') || n.includes('tài chính') || n.includes('ngân hàng');
        });
      }

      // Optional city filter if user asked specifically for Hà Nội or TP.HCM
      if ((lower.includes('hà nội') || lower.includes('tp.hcm') || lower.includes('hồ chí minh')) && matched.length > 0) {
        const wantsHN = lower.includes('hà nội');
        const wantsHCM = lower.includes('tp.hcm') || lower.includes('hồ chí minh');
        const cityFiltered = matched.filter(r => {
          const loc = (r.campus_location || '').toLowerCase();
          return (wantsHN && loc.includes('hà nội')) || (wantsHCM && (loc.includes('hồ chí minh') || loc.includes('tp.hcm')));
        });
        if (cityFiltered.length > 0) matched = cityFiltered;
      }

      // If empty after strict filter, fallback gracefully while respecting point range if defined
      if (matched.length === 0) {
        if (rangeMatch) {
          const minPoint = parseFloat(rangeMatch[1]);
          const maxPoint = parseFloat(rangeMatch[2]);
          matched = records.filter(r => r.audited_official_cutoff >= minPoint - 1.0 && r.audited_official_cutoff <= maxPoint + 0.5);
        }
        if (matched.length === 0) {
          matched = records.slice(0, 5);
        }
      }

      // Build baseline verified recommendations
      const top3 = matched.slice(0, 3);
      let generated: GeneratedRecommendation[] = top3.map((rec) => {
        let reason = '';
        let trend = '';

        const mName = rec.audited_major_name;
        const lowerName = mName.toLowerCase();
        if (lowerName.includes('múa') || lowerName.includes('biên đạo') || lowerName.includes('sân khấu') || lowerName.includes('điện ảnh') || lowerName.includes('diễn viên') || lowerName.includes('biểu diễn') || lowerName.includes('thanh nhạc')) {
          reason = `Phát triển năng khiếu trình diễn, ngôn ngữ hình thể và cảm thụ nghệ thuật sân khấu – điện ảnh chuyên nghiệp.`;
          trend = `Cơ hội hoạt động tại các nhà hát, đoàn nghệ thuật, hãng phim, truyền hình và trung tâm đào tạo năng khiếu.`;
        } else if (lowerName.includes('máy tính') || lowerName.includes('phần mềm') || lowerName.includes('trí tuệ nhân tạo') || lowerName.includes('công nghệ thông tin') || lowerName.includes('an toàn thông tin') || lowerName.includes('cntt') || lowerName.includes('khoa học dữ liệu')) {
          reason = `Ngành mũi nhọn thời đại số, nhu cầu tuyển dụng kỹ sư phần mềm, AI & phân tích dữ liệu ở mức cao.`;
          trend = `Thực chứng DuckDB (908 CV & 1.500 việc làm): Mức lương P50 15–28 triệu/tháng; tỷ lệ trái ngành/liên quan 31.72%.`;
        } else if (lowerName.includes('quản trị') || lowerName.includes('kinh doanh') || lowerName.includes('marketing') || lowerName.includes('thương mại') || lowerName.includes('logistics')) {
          reason = `Phù hợp với mục tiêu làm việc trong khối kinh tế, vận hành chuỗi cung ứng và thương mại quốc tế.`;
          trend = `Thực chứng DuckDB (412 CV): Tỷ lệ làm trái ngành chỉ 9.47%, cơ hội việc làm tuyển dụng rộng khắp.`;
        } else if (lowerName.includes('tài chính') || lowerName.includes('ngân hàng') || lowerName.includes('kế toán') || lowerName.includes('kiểm toán')) {
          reason = `Khối ngành quy chuẩn, nghiệp vụ kiểm toán, tài chính định lượng và phân tích rủi ro bền vững.`;
          trend = `Thực chứng DuckDB (78 CV): Tỷ lệ đúng/liên quan ngành đạt 97.44% (chỉ 2.56% làm trái ngành).`;
        } else if (lowerName.includes('cơ điện') || lowerName.includes('tự động') || lowerName.includes('kỹ thuật') || lowerName.includes('cơ khí') || lowerName.includes('điện tử')) {
          reason = `Nền tảng kỹ thuật cơ khí, tự động hóa và điều khiển công nghiệp 4.0 tiếp cận các nhà máy thông minh.`;
          trend = `Thực chứng DuckDB (68 CV): Tỷ lệ làm việc đúng/liên quan đạt 83.82% (16.18% trái ngành), các tập đoàn FDI săn đón.`;
        } else if (lowerName.includes('kiến trúc') || lowerName.includes('thiết kế') || lowerName.includes('mỹ thuật') || lowerName.includes('đồ họa')) {
          reason = `Phát huy năng khiếu mỹ thuật, tư duy không gian và sáng tạo giao diện sản phẩm số.`;
          trend = `Thực chứng DuckDB: Tỷ lệ dịch chuyển công việc 25.0%, thị trường truyền thông số và game cần nhân lực sáng tạo.`;
        } else if (lowerName.includes('sư phạm')) {
          reason = `Chính sách miễn 100% học phí và trợ cấp sinh hoạt phí 3,63 triệu/tháng theo Nghị định 116/2020/NĐ-CP.`;
          trend = `Thực chứng DuckDB: 80% sinh viên ra trường làm đúng hoặc liên quan trực tiếp đến ngành sư phạm.`;
        } else if (lowerName.includes('đối ngoại') || lowerName.includes('quốc tế') || lowerName.includes('ngôn ngữ')) {
          reason = `Lợi thế đào tạo chuyên sâu về ngôn ngữ kết hợp kỹ năng biên phiên dịch, thương mại và văn hóa đối tác.`;
          trend = `Cơ hội việc làm đa dạng tại đại sứ quán, doanh nghiệp FDI, du lịch cao cấp và xuất khẩu lao động tay nghề cao.`;
        } else {
          reason = `Điểm chuẩn ${rec.audited_official_cutoff} (${rec.audited_official_scale}) nằm trong ngưỡng an toàn, tỷ lệ cạnh tranh hợp lý.`;
          trend = `Chương trình đào tạo chuẩn kiểm định, cơ hội việc làm rộng mở tại các trung tâm kinh tế lớn.`;
        }

        return {
          recordId: rec.record_id,
          majorName: rec.audited_major_name,
          schoolCode: rec.institution_code,
          cutoff: rec.audited_official_cutoff,
          scale: rec.audited_official_scale,
          combos: rec.subject_combinations || [],
          matchReason: reason,
          careerTrend: trend
        };
      });

      // Upgrade with live DeepSeek ranking & reasoning when DeepSeek API key is configured
      const deepSeekKey = getStoredDeepSeekKey();
      if (deepSeekKey && matched.length > 0) {
        try {
          const candidates = matched.slice(0, 20).map((r) => ({
            recordId: r.record_id,
            schoolCode: r.institution_code,
            majorName: r.audited_major_name,
            cutoff: r.audited_official_cutoff,
            scale: r.audited_official_scale,
            city: r.campus_location || '',
            combos: r.subject_combinations || []
          }));
          const systemPrompt = `Bạn là trợ lý phân tích dữ liệu tuyển sinh NX NEXORA. Chỉ chọn tối đa 3 bản ghi từ danh sách CANDIDATES đã kiểm toán sao cho khớp nhất với yêu cầu người dùng; không bịa tên ngành hay điểm chuẩn. Trả về JSON hợp lệ: {"picks":[{"recordId":"...","matchReason":"lý do ngắn 1-2 câu sát yêu cầu","careerTrend":"cơ hội việc làm 1 câu"}]}`;
          const userPrompt = `Chế độ: ${mode === 'combo' ? `Tổ hợp ${contextId} (${contextName || ''})` : `Trường ${contextId} (${contextName || ''})`}\nYêu cầu người dùng: "${rawText}"\nCANDIDATES: ${JSON.stringify(candidates)}`;
          const dsRes = await callDirectDeepSeekAPI(
            deepSeekKey,
            [{ role: 'user', content: userPrompt }],
            systemPrompt,
            'deepseek-chat',
            { responseJson: true, timeoutMs: 7500 }
          );
          const cleaned = (dsRes.text || '').replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
          const parsed = JSON.parse(cleaned);
          const byId = new Map(matched.map((r) => [r.record_id, r]));
          const aiPicks: GeneratedRecommendation[] = (Array.isArray(parsed?.picks) ? parsed.picks : [])
            .map((p: any) => {
              const rec = byId.get(String(p?.recordId || ''));
              if (!rec) return null;
              return {
                recordId: rec.record_id,
                majorName: rec.audited_major_name,
                schoolCode: rec.institution_code,
                cutoff: rec.audited_official_cutoff,
                scale: rec.audited_official_scale,
                combos: rec.subject_combinations || [],
                matchReason: String(p?.matchReason || '').trim() || `Phù hợp trực tiếp với yêu cầu "${rawText}".`,
                careerTrend: String(p?.careerTrend || '').trim() || 'Đào tạo chuẩn kiểm định với cơ hội nghề nghiệp rộng mở.'
              };
            })
            .filter(Boolean)
            .slice(0, 3) as GeneratedRecommendation[];
          if (aiPicks.length > 0) {
            generated = aiPicks;
          }
        } catch {
          // Graceful fallback to verified deterministic recommendations
        }
      }

      // Save to cache
      queryCacheRef.current[cacheKey] = generated;
      setResults(generated);
      setIsGenerating(false);
      startCooldown(4);
      sfx.playActionSuccess();
    }, 300);
  };

  const handleReset = () => {
    sfx.playUiClick();
    setQuery('');
    setResults(null);
    setWarningMessage(null);
  };

  return (
    <div className="rounded-2xl bg-[#12151C] border border-blue-500/30 shadow-sm font-sans text-xs overflow-hidden">
      {/* Compact Collapsible Pill Bar (Progressive Disclosure) */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            sfx.playUiClick();
            setIsExpanded((prev) => !prev);
          }}
          aria-expanded={isExpanded}
          className="flex items-center gap-2.5 text-left cursor-pointer flex-1 min-w-0 group"
        >
          <span className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/35 flex items-center justify-center text-blue-300 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <h4 className="font-bold text-white text-xs sm:text-sm truncate group-hover:text-blue-300 transition-colors">
              Hỏi Trợ Lý AI về {mode === 'combo' ? `tổ hợp ${contextId}` : `ngành học tại ${contextId}`}
            </h4>
            <p className="text-[11px] text-slate-300 truncate">
              {isExpanded ? 'Nhập mục tiêu điểm hoặc sở thích để lọc nhanh từ CSDL' : 'Bấm để mở trợ lý lọc ngành & điểm chuẩn nhanh'}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {results && isExpanded && (
            <button
              type="button"
              onClick={handleReset}
              className="text-[11px] font-mono text-slate-300 hover:text-white flex items-center gap-1 transition-colors cursor-pointer px-2 py-1 rounded-lg border border-slate-700"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Làm mới</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sfx.playUiClick();
              setIsExpanded((prev) => !prev);
            }}
            className="px-3 py-1.5 rounded-full bg-blue-600/20 hover:bg-blue-600 border border-blue-500/40 text-blue-200 hover:text-white text-[11px] font-semibold transition-colors cursor-pointer"
          >
            {isExpanded ? 'Thu gọn ▲' : 'Mở trợ lý AI ▼'}
          </button>
        </div>
      </div>

      <div className="nx-accordion-grid" data-open={isExpanded ? 'true' : 'false'}>
        <div className="nx-accordion-inner">
          <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-slate-800/80 space-y-4">

      {/* Input Form with Cooldown & Anti-Spam Indicator */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleGenerate();
        }}
        className="space-y-2"
      >
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'combo'
                ? `Nhập mong muốn (VD: Ngành có yếu tố quốc tế, điểm từ 21 - 24đ, việc làm sau ra trường...)`
                : `Nhập sở thích hoặc điểm số (VD: Ngành quản trị, marketing, hoặc điểm từ 22 - 25đ...)`
            }
            className="w-full bg-[#07090D] text-white pl-3.5 pr-28 py-2.5 rounded-xl border border-[#262D3D] focus:border-[#3B82F6] text-xs placeholder-slate-400 focus:outline-none transition-colors"
          />
          <button
            type="submit"
            disabled={isGenerating || cooldown > 0 || !query.trim()}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#1E2536] disabled:text-slate-400 text-white font-semibold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : cooldown > 0 ? (
              <>
                <Clock className="w-3.5 h-3.5" />
                <span>Chờ {cooldown}s</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>AI Gợi Ý</span>
              </>
            )}
          </button>
        </div>

        {/* Cooldown / Anti-spam warning */}
        {warningMessage && (
          <div className="flex items-center gap-1.5 text-xs text-amber-300 font-mono bg-amber-950/40 border border-amber-800/60 p-2 rounded-lg animate-fadeIn">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{warningMessage}</span>
          </div>
        )}

        {/* Quick Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-200 font-mono flex items-center gap-1 font-semibold">
            <Lightbulb className="w-3 h-3 text-amber-400" />
            Gợi ý nhanh:
          </span>
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isGenerating || cooldown > 0}
              onClick={() => {
                setQuery(chip.prompt);
                handleGenerate(chip.prompt);
              }}
              className="text-xs px-2.5 py-1 rounded-full bg-[#141A26] text-slate-100 hover:text-white hover:bg-[#2563EB] transition-colors border border-[#2c3852] font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </form>

      {/* Generated Suggestions Output */}
      {results && results.length > 0 && (
        <div className="pt-2 border-t border-[#2563EB]/20 space-y-2.5">
          <div className="text-xs font-mono text-[#60A5FA] uppercase tracking-wider font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Top {results.length} Ngành Đào Tạo Phù Hợp Nhất Do AI Đề Xuất:</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {results.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#090D14] border border-[#262d3d] hover:border-[#3B82F6] transition-all flex flex-col justify-between space-y-2 group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="text-cyan-300 font-bold px-1.5 py-0.5 bg-[#2563EB]/20 rounded border border-[#3B82F6]/40">
                      [{item.schoolCode}]
                    </span>
                    <span className="text-[#10B981] font-bold">
                      {formatCutoffScore(item.cutoff, item.scale)}
                    </span>
                  </div>

                  <h5 className="font-bold text-xs text-white group-hover:text-[#60A5FA] transition-colors line-clamp-2">
                    {item.majorName}
                  </h5>

                  <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                    {item.matchReason}
                  </p>

                  <div className="mt-2 text-xs text-slate-200 font-mono flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#10B981]" />
                    <span className="line-clamp-1">{item.careerTrend}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                  {onSelectSchoolWithMajor ? (
                    <button
                      type="button"
                      onClick={() => onSelectSchoolWithMajor(item.schoolCode, item.majorName)}
                      className="text-cyan-400 hover:text-white font-mono font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Xem vị trí ngành này</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-xs text-slate-200 font-mono">Tổ hợp: {item.combos.join(', ')}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
          </div>
        </div>
      </div>
    </div>
  );
};
