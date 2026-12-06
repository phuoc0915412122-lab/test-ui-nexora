import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Globe,
  GraduationCap,
  Loader2,
  Search,
  Sparkles,
  Wallet,
  Youtube,
} from 'lucide-react';
import type { Institution, MajorMethodScoringRecord } from '../../data/admissionsAuditedEngine';
import type { InstitutionEnrichedPolicy } from '../../data/institutionPolicies300';
import type { CampusProfileEntry } from '../../data/campusNetworkCatalog';
import {
  buildPerMajorSemesterTuitionRows,
  buildSchoolCampusLifeProfile,
  type PerMajorSemesterTuitionRow,
} from '../../data/schoolCampusLifeProfiles';
import { getStoredDeepSeekKey } from '../../services/geminiService';

interface LiveCampusLifeResponse {
  success: boolean;
  campusLifeHighlights?: Array<{ title?: string; detail: string; sourceUrl: string }>;
  examsAndChallenges?: Array<{ title?: string; detail: string; sourceUrl: string }>;
  tuitionByMajorSemester?: Array<{
    majorOrProgram: string;
    perSemesterEstimate: string;
    notes?: string;
    sourceUrl: string;
  }>;
  youtubeVideos?: Array<{ title: string; channelName: string; url: string; summary: string }>;
  error?: string;
}

export const PerMajorSemesterTuitionTable: React.FC<{
  schoolName: string;
  rows: PerMajorSemesterTuitionRow[];
  semesterBillingOverview: string;
  compact?: boolean;
}> = ({ schoolName, rows, semesterBillingOverview, compact = false }) => {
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
    <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white text-xs">
      <div className="px-4 py-3 bg-brand text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-xs sm:text-sm flex items-center gap-2 uppercase">
            <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Học phí theo Ngành &amp; Học kỳ — {schoolName}</span>
          </h4>
          <p className="text-[11px] text-white/85 mt-0.5">{semesterBillingOverview}</p>
        </div>
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm ngành, mã CT hoặc hệ..."
            className="w-full pl-8 pr-3 py-1.5 rounded-[2px] bg-white text-[#0F172A] text-xs placeholder:text-[#64748B]"
          />
        </div>
      </div>

      {filteredRows.length === 0 ? (
        <div className="p-4 text-[#475569]">Không có ngành nào khớp &ldquo;{searchTerm}&rdquo;.</div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="nx-portal-table">
              <thead>
                <tr>
                  <th>Ngành / Chương trình</th>
                  <th>Hệ đào tạo</th>
                  <th className="text-right">Học kỳ dự kiến</th>
                  <th className="text-right">Năm học</th>
                  <th>Lưu ý học phần</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.programKey}>
                    <td className="font-semibold text-[#0F172A]">
                      {row.majorName}
                      {row.majorCode && (
                        <span className="ml-1.5 text-[11px] font-mono text-brand-deep">({row.majorCode})</span>
                      )}
                    </td>
                    <td>{row.programTrack}</td>
                    <td className="text-right font-mono font-bold text-brand-deep tabular-nums whitespace-nowrap">
                      {row.semesterEstimate}
                    </td>
                    <td className="text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                      {row.annualMln === 0 ? 'Miễn 100%' : `~${row.annualMln} tr`}
                    </td>
                    <td className="text-[11px] text-[#475569]">{row.studyChallengeNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredRows.length > limit && (
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#D8DDE2] flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-xs font-bold text-brand hover:underline cursor-pointer"
              >
                {showAll ? 'Thu gọn bảng học phí' : `Xem thêm ${filteredRows.length - limit} chương trình`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const SchoolCampusLifeAndTuitionTab: React.FC<{
  school: Institution;
  enrichedPolicy?: InstitutionEnrichedPolicy;
  schoolRecords: MajorMethodScoringRecord[];
  campusFocus?: CampusProfileEntry | null;
}> = ({ school, enrichedPolicy, schoolRecords, campusFocus }) => {
  const profile = useMemo(
    () => buildSchoolCampusLifeProfile(school, enrichedPolicy),
    [school, enrichedPolicy]
  );
  const tuitionRows = useMemo(
    () => buildPerMajorSemesterTuitionRows(school, schoolRecords, campusFocus),
    [school, schoolRecords, campusFocus]
  );

  const [isResearching, setIsResearching] = useState(false);
  const [liveData, setLiveData] = useState<LiveCampusLifeResponse | null>(null);
  const [liveError, setLiveError] = useState('');

  const handleResearchLiveCampusLife = async () => {
    setIsResearching(true);
    setLiveError('');
    try {
      const deepSeekKey = getStoredDeepSeekKey();
      const resp = await fetch('/api/admissions/research-school-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(deepSeekKey ? { 'x-deepseek-api-key': deepSeekKey } : {}),
        },
        body: JSON.stringify({
          institutionCode: school.code,
          mode: 'campus_life',
        }),
      });
      const data: LiveCampusLifeResponse = await resp.json();
      if (!resp.ok || !data.success) {
        setLiveError(data.error || 'Chưa cấu hình khóa tìm kiếm trực tuyến trên máy chủ.');
      } else {
        setLiveData(data);
      }
    } catch {
      setLiveError('Không thể kết nối máy chủ nghiên cứu trực tuyến.');
    } finally {
      setIsResearching(false);
    }
  };

  return (
    <div className="space-y-5 text-xs text-[#0F172A]">
      <div className="rounded-[2px] border border-brand-tint bg-surface-tint p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="font-extrabold text-sm text-brand-deep flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Đời sống Sinh viên, Áp lực Thi cử &amp; Kênh YouTube — {school.official_name}</span>
          </div>
          <p className="text-[#334155] leading-relaxed">{profile.summaryBanner}</p>
        </div>
        <button
          type="button"
          onClick={handleResearchLiveCampusLife}
          disabled={isResearching}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-brand text-white font-bold text-xs cursor-pointer disabled:opacity-60 shrink-0"
        >
          {isResearching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>Đang quét nguồn .edu.vn...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tra cứu bổ sung bằng DeepSeek</span>
            </>
          )}
        </button>
      </div>

      {liveError && (
        <div className="p-3 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{liveError}</span>
        </div>
      )}

      {liveData && (
        <div className="rounded-[2px] border border-[#86EFAC] bg-[#DCFCE7] p-4 space-y-2 text-[#166534]">
          <div className="font-bold flex items-center gap-1.5">
            <Globe className="w-4 h-4" aria-hidden="true" />
            <span>Dữ liệu vừa truy xuất từ cổng chính thức &amp; YouTube</span>
          </div>
          {liveData.campusLifeHighlights?.map((h, i) => (
            <div key={i} className="text-xs">
              • <strong>{h.title || 'Đời sống'}:</strong> {h.detail}
            </div>
          ))}
          {liveData.examsAndChallenges?.map((ex, i) => (
            <div key={i} className="text-xs">
              • <strong>{ex.title || 'Quy chế thi'}:</strong> {ex.detail}
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-hairline">
            <h4 className="font-extrabold text-brand-deep uppercase flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Ký túc xá, CLB &amp; Môi trường học tập</span>
            </h4>
          </div>
          <div className="divide-y divide-hairline">
            {profile.campusLifeHighlights.map((item) => (
              <div key={item.title} className="p-3.5 space-y-1">
                <div className="font-bold text-[#0F172A]">{item.title}</div>
                <p className="text-[#334155] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-hairline">
            <h4 className="font-extrabold text-brand-deep uppercase flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>Các môn khó, Thi cử &amp; Chuẩn đầu ra</span>
            </h4>
          </div>
          <div className="divide-y divide-hairline">
            {profile.examsAndChallenges.map((item) => (
              <div key={item.title} className="p-3.5 space-y-1">
                <div className="font-bold text-[#0F172A]">{item.title}</div>
                <p className="text-[#334155] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <PerMajorSemesterTuitionTable
        schoolName={school.official_name}
        rows={tuitionRows}
        semesterBillingOverview={profile.semesterBillingOverview}
      />

      {profile.youtubeLinks.length > 0 && (
        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-hairline">
            <h4 className="font-extrabold text-brand-deep uppercase flex items-center gap-1.5">
              <Youtube className="w-4 h-4 text-[#991B1B]" aria-hidden="true" />
              <span>Kênh &amp; Video Trải nghiệm Trường</span>
            </h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-hairline">
            {profile.youtubeLinks.map((yt) => (
              <a
                key={yt.url}
                href={yt.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 hover:bg-surface-tint flex items-start justify-between gap-2 transition-colors"
              >
                <div className="space-y-1">
                  <div className="font-bold text-brand-deep">{yt.title}</div>
                  <div className="text-[11px] text-[#475569]">{yt.summary}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
