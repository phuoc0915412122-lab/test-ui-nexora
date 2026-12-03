import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Globe,
  GraduationCap,
  Loader2,
  Search,
  Sparkles,
  Wallet,
  Youtube
} from 'lucide-react';
import { Institution, MajorMethodScoringRecord } from '../data/admissionsAuditedEngine';
import { InstitutionEnrichedPolicy } from '../data/institutionPolicies300';
import {
  buildPerMajorSemesterTuitionRows,
  buildSchoolCampusLifeProfile,
  PerMajorSemesterTuitionRow
} from '../data/schoolCampusLifeProfiles';
import { getStoredDeepSeekKey } from '../services/geminiService';

interface LiveCampusLifeItem {
  title?: string;
  detail: string;
  evidenceQuote: string;
  sourceUrl: string;
}

interface LiveTuitionSemesterItem {
  majorOrProgram: string;
  perSemesterEstimate: string;
  perCreditOrYear?: string;
  notes?: string;
  evidenceQuote: string;
  sourceUrl: string;
}

interface LiveYoutubeVideo {
  title: string;
  channelName: string;
  url: string;
  summary: string;
}

interface LiveCampusLifeResponse {
  success: boolean;
  institutionCode?: string;
  institutionName?: string;
  officialWebsite?: string;
  campusLifeHighlights?: LiveCampusLifeItem[];
  examsAndChallenges?: LiveCampusLifeItem[];
  tuitionByMajorSemester?: LiveTuitionSemesterItem[];
  officialSources?: Array<{ title: string; url: string }>;
  youtubeVideos?: LiveYoutubeVideo[];
  checkedAt?: string;
  cached?: boolean;
  error?: string;
}

interface PerMajorTuitionTableProps {
  schoolName: string;
  rows: PerMajorSemesterTuitionRow[];
  semesterBillingOverview: string;
  compact?: boolean;
}

export const PerMajorSemesterTuitionTable: React.FC<PerMajorTuitionTableProps> = ({
  schoolName,
  rows,
  semesterBillingOverview,
  compact = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAll, setShowAll] = useState(false);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (row) =>
        row.majorName.toLowerCase().includes(q) ||
        row.majorCode.toLowerCase().includes(q) ||
        row.programTrack.toLowerCase().includes(q)
    );
  }, [rows, searchTerm]);

  const limit = compact ? 10 : 18;
  const visibleRows = showAll ? filteredRows : filteredRows.slice(0, limit);

  return (
    <div className="p-5 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h4 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
            Bảng Học Phí Theo Từng Ngành & Từng Học Kỳ — {schoolName}
          </h4>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{semesterBillingOverview}</p>
        </div>
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm ngành, mã CT hoặc hệ..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#0e1017] border border-[#2d3044] rounded-lg text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/60"
          />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="p-4 rounded-lg bg-[#141622] border border-[#262838] text-xs text-slate-400">
          Không có ngành nào khớp với từ khóa "{searchTerm}".
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#262838]">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#181b28] text-slate-300 border-b border-[#262838]">
                <th className="py-2.5 px-3 font-semibold">Ngành / Chương trình</th>
                <th className="py-2.5 px-3 font-semibold">Ước tính / Học kỳ</th>
                <th className="py-2.5 px-3 font-semibold">Ước tính / Năm học</th>
                <th className="py-2.5 px-3 font-semibold hidden md:table-cell">Chu kỳ thu & Đặc thù thi cử</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222536] bg-[#12141c]">
              {visibleRows.map((row) => (
                <tr key={row.programKey} className="hover:bg-[#161925] transition-colors">
                  <td className="py-2.5 px-3 align-top">
                    <div className="font-semibold text-white">{row.majorName}</div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="px-1.5 py-0.5 rounded bg-[#1b1e2e] border border-[#2d3147] text-[11px] font-mono text-slate-300">
                        {row.majorCode}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-[11px] text-indigo-300">
                        {row.programTrack}
                      </span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 align-top whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded font-mono font-bold text-[11px] ${
                        row.annualMln === 0
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {row.semesterEstimate}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1">{row.billingCycle}</div>
                  </td>
                  <td className="py-2.5 px-3 align-top whitespace-nowrap font-mono text-slate-200">
                    {row.annualMln === 0 ? '0 đ/năm' : `~${row.annualMln} triệu/năm`}
                  </td>
                  <td className="py-2.5 px-3 align-top hidden md:table-cell text-[11px] text-slate-300 leading-relaxed">
                    {row.studyChallengeNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredRows.length > limit && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-3.5 py-1.5 rounded-lg bg-[#191c2a] hover:bg-[#222638] border border-[#2d3147] text-xs font-medium text-slate-200 transition-colors"
          >
            {showAll ? 'Thu gọn danh sách ngành' : `Xem toàn bộ ${filteredRows.length} ngành / chương trình`}
          </button>
        </div>
      )}
    </div>
  );
};

interface SchoolCampusLifeAndTuitionTabProps {
  school: Institution;
  enrichedPolicy?: InstitutionEnrichedPolicy | null;
  schoolRecords: MajorMethodScoringRecord[];
}

export const SchoolCampusLifeAndTuitionTab: React.FC<SchoolCampusLifeAndTuitionTabProps> = ({
  school,
  enrichedPolicy,
  schoolRecords
}) => {
  const code = String(school.institution_code || school.code || '').toUpperCase();
  const profile = useMemo(() => buildSchoolCampusLifeProfile(school, enrichedPolicy), [school, enrichedPolicy]);
  const tuitionRows = useMemo(() => buildPerMajorSemesterTuitionRows(school, schoolRecords), [school, schoolRecords]);

  const [isResearching, setIsResearching] = useState(false);
  const [researchError, setResearchError] = useState('');
  const [researchResult, setResearchResult] = useState<LiveCampusLifeResponse | null>(null);

  useEffect(() => {
    setIsResearching(false);
    setResearchError('');
    setResearchResult(null);
  }, [code]);

  const handleLiveSearch = async () => {
    setIsResearching(true);
    setResearchError('');
    try {
      const storedKey = getStoredDeepSeekKey();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (storedKey) {
        headers['x-deepseek-api-key'] = storedKey;
      }

      const response = await fetch('/api/admissions/research-school-profile', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          institutionCode: code,
          mode: 'campus_life'
        })
      });

      const payload: LiveCampusLifeResponse = await response.json();
      if (!response.ok || !payload.success) {
        setResearchError(
          payload.error ||
            'Không thể truy vấn trực tiếp lúc này. Bạn vẫn có thể xem hồ sơ đã đối soát và bấm link trang chủ / YouTube bên dưới.'
        );
      } else {
        setResearchResult(payload);
      }
    } catch {
      setResearchError(
        'Lỗi kết nối khi tra cứu trực tuyến theo trường. Hãy thử lại hoặc mở trực tiếp trang chính thức và kênh YouTube của trường bên dưới.'
      );
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Banner + Nút tìm kiếm trực tiếp cho từng trường */}
      <div className="p-5 sm:p-6 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-[11px] font-mono font-bold text-indigo-300">
                {code}
              </span>
              {profile.isFlagshipVerified ? (
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Hồ sơ đời sống & Kênh YouTube chính thức
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-[11px] font-semibold text-sky-300">
                  Hồ sơ theo khối đào tạo & Tìm kiếm trực tiếp
                </span>
              )}
            </div>
            <h3 className="font-bold text-white text-base sm:text-lg font-sans">
              Cuộc sống Sinh viên, Áp lực Thi cử, Học phí Theo Kỳ & Video — {school.official_name}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">{profile.summaryBanner}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={profile.officialPortalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1a1e2e] hover:bg-[#23283d] border border-[#2f3550] text-xs font-medium text-slate-100 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              Trang chính thức
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            {profile.officialChannel && (
              <a
                href={profile.officialChannel.channelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-xs font-semibold text-rose-200 transition-colors"
              >
                <Youtube className="w-4 h-4 text-rose-400" />
                {profile.officialChannel.channelName}
                <ExternalLink className="w-3 h-3 text-rose-300" />
              </a>
            )}

            <button
              type="button"
              onClick={handleLiveSearch}
              disabled={isResearching}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors shadow"
            >
              {isResearching ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Đang quét trang trường & YouTube...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Tìm kiếm trực tiếp theo trường
                </>
              )}
            </button>
          </div>
        </div>

        {researchError && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            {researchError}
          </div>
        )}

        {researchResult && (
          <div className="p-4 rounded-xl bg-[#0e1513] border border-emerald-500/40 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Kết quả tra cứu trực tiếp từ trang chính thức & YouTube ({researchResult.institutionName || code})
              </div>
              {researchResult.checkedAt && (
                <span className="text-[11px] font-mono text-emerald-400/80">
                  Cập nhật: {new Date(researchResult.checkedAt).toLocaleString('vi-VN')}
                </span>
              )}
            </div>

            {researchResult.campusLifeHighlights && researchResult.campusLifeHighlights.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Trích dẫn Đời sống & Quy chế từ trang trường
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {researchResult.campusLifeHighlights.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#141923] border border-[#283142] space-y-1">
                      {item.title && <div className="text-xs font-bold text-white">{item.title}</div>}
                      <p className="text-xs text-slate-200 leading-relaxed">{item.detail}</p>
                      <blockquote className="text-[11px] italic text-slate-400 border-l-2 border-emerald-500/50 pl-2">
                        "{item.evidenceQuote}"
                      </blockquote>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                      >
                        Nguồn chính thức <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {researchResult.examsAndChallenges && researchResult.examsAndChallenges.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Quy chế Thi cử & Thử thách đã đối soát
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {researchResult.examsAndChallenges.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#19161b] border border-amber-500/25 space-y-1">
                      {item.title && <div className="text-xs font-bold text-amber-200">{item.title}</div>}
                      <p className="text-xs text-slate-200 leading-relaxed">{item.detail}</p>
                      <blockquote className="text-[11px] italic text-slate-400 border-l-2 border-amber-500/50 pl-2">
                        "{item.evidenceQuote}"
                      </blockquote>
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                      >
                        Nguồn chính thức <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {researchResult.tuitionByMajorSemester && researchResult.tuitionByMajorSemester.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Thông tin Học phí theo Ngành / Học kỳ trích xuất trực tiếp
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {researchResult.tuitionByMajorSemester.map((row, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-[#141923] border border-emerald-500/25 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white">{row.majorOrProgram}</span>
                        <span className="text-[11px] font-mono font-bold text-emerald-300">{row.perSemesterEstimate}</span>
                      </div>
                      {row.perCreditOrYear && <div className="text-[11px] text-slate-300">{row.perCreditOrYear}</div>}
                      {row.notes && <div className="text-[11px] text-slate-400">{row.notes}</div>}
                      <a
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                      >
                        Xem thông báo học phí gốc <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {researchResult.youtubeVideos && researchResult.youtubeVideos.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  Video YouTube tìm được trực tiếp về {school.official_name}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {researchResult.youtubeVideos.map((vid, idx) => (
                    <a
                      key={idx}
                      href={vid.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-3 rounded-lg bg-[#1a151b] hover:bg-[#231a24] border border-rose-500/30 transition-colors flex flex-col justify-between gap-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-white line-clamp-2">{vid.title}</span>
                        <Youtube className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      </div>
                      <div className="text-[11px] text-rose-300 font-medium">{vid.channelName}</div>
                      {vid.summary && <p className="text-[11px] text-slate-300 line-clamp-2">{vid.summary}</p>}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2 cột: Đời sống trong trường + Bài kiểm tra & Thử thách */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3.5">
          <h4 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-sky-400 shrink-0" />
            Cuộc Sống Sinh Viên Trong Trường
          </h4>
          <div className="space-y-3">
            {profile.campusLifeHighlights.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-[#141622] border border-[#262838] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{item.title}</span>
                  {item.tag && (
                    <span className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/25 text-[11px] text-sky-300">
                      {item.tag}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-[#101722] border border-sky-500/25 text-[11px] text-sky-200 leading-relaxed">
            <strong>Chi phí sinh hoạt tham khảo:</strong> {profile.livingCostHint}
          </div>
        </div>

        <div className="p-5 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3.5">
          <h4 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            Các Bài Kiểm Tra, Quy Chế & Khó Khăn Thường Gặp
          </h4>
          <div className="space-y-3">
            {profile.examsAndChallenges.map((item, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-[#141622] border border-[#262838] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-200">{item.title}</span>
                  {item.tag && (
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-300">
                      {item.tag}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-lg bg-[#1a1612] border border-amber-500/25 text-[11px] text-amber-200 leading-relaxed flex items-start gap-2">
            <BookOpen className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-400" />
            <span>
              <strong>Lưu ý tân sinh viên:</strong> Điểm đánh giá học phần thường chia theo tỷ lệ Chuyên cần/Giữa kỳ (30–50%) + Thi cuối kỳ (50–70%), kèm chuẩn đầu ra Ngoại ngữ và Tin học trước tốt nghiệp.
            </span>
          </div>
        </div>
      </div>

      {/* Bảng học phí từng ngành và từng kỳ */}
      <PerMajorSemesterTuitionTable
        schoolName={school.official_name}
        rows={tuitionRows}
        semesterBillingOverview={profile.semesterBillingOverview}
      />

      {/* Video YouTube & Cổng thông tin chính thức */}
      <div className="p-5 bg-[#12141c] border border-[#262838] rounded-xl shadow-lg space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
            <Youtube className="w-4 h-4 text-rose-400 shrink-0" />
            Kênh YouTube Chính Thức & Video Review Trải Nghiệm Thực Tế
          </h4>
          {profile.tuitionPortalUrl && (
            <a
              href={profile.tuitionPortalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
            >
              Cổng tuyển sinh / Học phí chính thức <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {profile.youtubeLinks.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className={`p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                link.isOfficialChannel
                  ? 'bg-rose-500/10 hover:bg-rose-500/15 border-rose-500/35'
                  : 'bg-[#141622] hover:bg-[#1a1d2d] border-[#262838]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{link.title}</span>
                </div>
                <div className="text-[11px] font-medium text-rose-300">{link.channelOrQuery}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{link.summary}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
