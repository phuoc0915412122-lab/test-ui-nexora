import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Building2, Calculator, Layers } from 'lucide-react';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { getAuditedInstitution } from '../../data/auditedInstitutionsData';
import { formatAdmissionMethod, formatCutoffScore } from '../../utils/admissionsFormatters';
import { PortalTable } from '../../ui/PortalTable';
import { PortalBadge } from '../../ui/PortalBadge';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { AIMajorSchoolAssistant } from '../shared/AIMajorSchoolAssistant';
import { MajorQuickDetailModal } from '../shared/MajorQuickDetailModal';

interface CombinationDetailPageProps {
  comboCode: string;
  onBack: () => void;
  onSelectCombo: (code: string) => void;
  onSelectSchool: (code: string, majorName?: string) => void;
  onCalculateScore: (recordId: string) => void;
  onOpenAIChat: (prompt: string) => void;
}

export const CombinationDetailPage: React.FC<CombinationDetailPageProps> = ({
  comboCode,
  onBack,
  onSelectCombo,
  onSelectSchool,
  onCalculateScore,
  onOpenAIChat,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'schools' | 'equiv' | 'calculator'>('schools');
  const [searchText, setSearchText] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);
  const [modalRecord, setModalRecord] = useState<any | null>(null);
  const [quickScores, setQuickScores] = useState<[string, string, string]>(['8', '8', '8']);

  useEffect(() => {
    setActiveTab('schools');
    setSearchText('');
    setVisibleCount(60);
    setModalRecord(null);
  }, [comboCode]);

  const combo = useMemo(
    () => VERIFIED_COMBINATIONS_219.find((c) => c.code.toUpperCase() === comboCode.toUpperCase()),
    [comboCode]
  );

  const matchingRecords = useMemo(() => {
    const codeUpper = comboCode.toUpperCase();
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) =>
      (r.subject_combinations || []).some((c) => c.toUpperCase() === codeUpper)
    );
  }, [comboCode]);

  const filteredRecords = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return matchingRecords;
    return matchingRecords.filter(
      (r) =>
        r.institution_code.toLowerCase().includes(q) ||
        r.audited_major_name.toLowerCase().includes(q) ||
        (r.campus_location || '').toLowerCase().includes(q)
    );
  }, [matchingRecords, searchText]);

  const quickTotal = useMemo(() => {
    const nums = quickScores.map((s) => parseFloat(s.replace(',', '.')));
    if (nums.some((n) => !Number.isFinite(n) || n < 0 || n > 10)) return null;
    return Math.round(nums.reduce((a, b) => a + b, 0) * 100) / 100;
  }, [quickScores]);

  if (!combo) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <EmptyStateBanner
          variant="error"
          title={`Không tìm thấy tổ hợp "${comboCode}"`}
          description="Mã tổ hợp này không nằm trong danh mục 350 tổ hợp chuẩn Bộ GD&ĐT."
          actionLabel="Quay lại danh sách 350 tổ hợp"
          onAction={onBack}
        />
      </div>
    );
  }

  const equivCode = combo.gdpt2018Transition?.equivalentCode;
  const equivCombo = equivCode
    ? VERIFIED_COMBINATIONS_219.find((c) => c.code === equivCode)
    : undefined;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-5 text-xs text-[#0F172A]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D8DDE2]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004A99] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay lại 350 tổ hợp môn</span>
        </button>
        <span className="text-[11px] font-mono text-[#475569]">
          Mã tổ hợp: {combo.code} · {matchingRecords.length} bản ghi tuyển sinh
        </span>
      </div>

      {/* Institutional Blue Header Card */}
      <div className="rounded-lg bg-[#004A99] text-white p-5 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 rounded bg-white text-[#004A99] font-mono font-extrabold text-base">
            {combo.code}
          </span>
          {combo.isLegacy2006 && <PortalBadge tone="warning">CT GDPT 2006 cũ</PortalBadge>}
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">
          Tổ hợp {combo.code}: {combo.subjects.join(' – ')}
        </h1>
        <p className="text-xs sm:text-sm text-[#D8EBFC] max-w-3xl">
          {combo.description || `Tổ hợp xét tuyển chuẩn gồm 3 môn ${combo.subjects.join(', ')}.`}
        </p>
      </div>

      {/* 4 Detail Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#D8DDE2] pb-3">
        {[
          { id: 'schools', label: `1. Ngành & Trường tuyển (${matchingRecords.length})` },
          { id: 'overview', label: '2. Cấu trúc môn thi' },
          { id: 'equiv', label: '3. Tương đương GDPT 2018' },
          { id: 'calculator', label: '4. Ước tính nhanh điểm' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-md font-bold text-xs border cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0B66B2] text-white border-[#0B66B2]'
                  : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-[#EFF6FF]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'schools' && (
        <div className="space-y-4">
          <AIMajorSchoolAssistant
            mode="combo"
            contextId={combo.code}
            contextName={combo.subjects.join(' – ')}
            records={matchingRecords}
            onSelectRecord={(rec) => setModalRecord(rec)}
            onSelectSchoolWithMajor={(sc, mj) => onSelectSchool(sc, mj)}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setVisibleCount(60);
              }}
              placeholder="Lọc nhanh theo mã trường, tên ngành hoặc tỉnh/thành..."
              className="w-full sm:w-96 px-3 py-2 rounded-md border border-[#B8C4D0] bg-white text-xs"
            />
            <span className="text-[#475569] tabular-nums">
              Hiển thị {Math.min(filteredRecords.length, visibleCount)} / {filteredRecords.length} bản ghi
            </span>
          </div>

          {filteredRecords.length === 0 ? (
            <EmptyStateBanner
              variant="empty"
              title={`Chưa có bản ghi nào khớp "${searchText}" cho tổ hợp ${combo.code}`}
              description="Thử xóa từ khóa lọc hoặc kiểm tra tổ hợp tương đương ở Tab 3."
              actionLabel="Xóa bộ lọc"
              onAction={() => setSearchText('')}
            />
          ) : (
            <>
            <PortalTable title={`DANH SÁCH NGÀNH & TRƯỜNG XÉT TỔ HỢP ${combo.code}`}>
              <thead>
                <tr>
                  <th>Trường ĐH</th>
                  <th>Ngành / Chương trình</th>
                  <th>Phương thức</th>
                  <th className="text-right">Điểm chuẩn</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.slice(0, visibleCount).map((r) => {
                  const inst = getAuditedInstitution(r.institution_code);
                  return (
                    <tr key={r.record_id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => onSelectSchool(r.institution_code, r.audited_major_name)}
                          className="font-bold text-[#004A99] hover:underline text-left cursor-pointer"
                        >
                          [{r.institution_code}] {inst?.official_name || r.institution_code}
                        </button>
                      </td>
                      <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
                      <td>{formatAdmissionMethod(r.method_id)}</td>
                      <td className="text-right font-mono font-bold text-[#004A99] tabular-nums whitespace-nowrap">
                        {formatCutoffScore(r.audited_official_cutoff, r.audited_official_scale)}
                      </td>
                      <td className="text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => setModalRecord(r)}
                          className="text-[#0B66B2] font-bold hover:underline cursor-pointer"
                        >
                          Chi tiết
                        </button>
                        <button
                          type="button"
                          onClick={() => onCalculateScore(r.record_id)}
                          className="px-2 py-1 rounded bg-[#0B66B2] text-white font-bold text-[11px] cursor-pointer"
                        >
                          Tính điểm
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </PortalTable>
            {filteredRecords.length > visibleCount && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 60)}
                  className="px-4 py-2 rounded-md border border-[#0B66B2] bg-[#EFF6FF] hover:bg-[#D8EBFC] text-[#004A99] font-bold cursor-pointer"
                >
                  Xem thêm bản ghi ({visibleCount}/{filteredRecords.length})
                </button>
              </div>
            )}
          </>
          )}
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="rounded-lg border border-[#D8DDE2] bg-white p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#004A99] uppercase flex items-center gap-2">
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>3 Môn thành phần trong tổ hợp {combo.code}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {combo.subjects.map((s, idx) => (
              <div key={s} className="p-4 rounded-md bg-[#EFF6FF] border border-[#93C5FD]">
                <div className="text-[11px] font-bold text-[#004A99] uppercase">Môn thứ {idx + 1}</div>
                <div className="text-base font-extrabold text-[#0F172A] mt-1">{s}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'equiv' && (
        <div className="rounded-lg border border-[#D8DDE2] bg-white p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-[#004A99] uppercase">
            Chuyển đổi tương đương GDPT 2018 (GDCD ⇄ GDKT&amp;PL)
          </h2>
          {equivCombo ? (
            <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#93C5FD] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-[#004A99]">
                  Tổ hợp tương đương: {equivCombo.code} ({equivCombo.subjects.join(' – ')})
                </div>
                <p className="text-[#334155] mt-1">
                  Bộ GD&amp;ĐT quy định chuyển đổi song song giữa GDCD (CT 2006) và Giáo dục Kinh tế &amp; Pháp luật (CT 2018).
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCombo(equivCombo.code)}
                className="px-4 py-2 rounded bg-[#0B66B2] text-white font-bold cursor-pointer"
              >
                Mở tổ hợp {equivCombo.code} →
              </button>
            </div>
          ) : (
            <p className="text-[#475569]">
              Tổ hợp {combo.code} không có mã chuyển đổi GDCD/GDKT&amp;PL song song.
            </p>
          )}
        </div>
      )}

      {activeTab === 'calculator' && (
        <div className="rounded-lg border border-[#D8DDE2] bg-white p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#004A99] uppercase flex items-center gap-2">
            <Calculator className="w-4 h-4" aria-hidden="true" />
            <span>Ước tính nhanh tổng điểm 3 môn tổ hợp {combo.code}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {combo.subjects.map((s, idx) => (
              <div key={s}>
                <label className="block font-semibold text-[#475569] mb-1">{s} (0–10):</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={quickScores[idx]}
                  onChange={(e) => {
                    const v = e.target.value;
                    setQuickScores((prev) => {
                      const next: [string, string, string] = [...prev] as [string, string, string];
                      next[idx] = v;
                      return next;
                    });
                  }}
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] font-mono text-sm"
                />
              </div>
            ))}
          </div>
          <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#93C5FD] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[#475569] font-semibold">Tổng điểm thô 3 môn:</span>{' '}
              <span className="text-xl font-extrabold font-mono text-[#004A99] tabular-nums">
                {quickTotal !== null ? `${quickTotal.toFixed(2)} / 30,00` : 'Nhập hợp lệ 0–10'}
              </span>
            </div>
            {matchingRecords[0] && (
              <button
                type="button"
                onClick={() => onCalculateScore(matchingRecords[0].record_id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0B66B2] text-white font-bold cursor-pointer"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                <span>Mở Máy tính 36 công thức đầy đủ</span>
              </button>
            )}
          </div>
        </div>
      )}

      <MajorQuickDetailModal
        isOpen={Boolean(modalRecord)}
        onClose={() => setModalRecord(null)}
        record={modalRecord}
        schoolName={modalRecord ? getAuditedInstitution(modalRecord.institution_code)?.official_name : undefined}
        onGoToSchoolWithMajor={(sc, mj) => onSelectSchool(sc, mj)}
        onCalculateScore={onCalculateScore}
        onOpenAIChat={onOpenAIChat}
      />
    </div>
  );
};
