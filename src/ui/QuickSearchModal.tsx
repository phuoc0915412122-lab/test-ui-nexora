import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Building2, Calculator, Compass, Layers, MapPin, Search, X } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { CAREER_CATALOG } from '../services/careerCatalog';
import { removeVietnameseTones } from '../services/unifiedSearchEngine';
import {
  getPrimaryAcronym,
  getSearchAliasesForCode,
  resolveAcronymExactMatchScore,
} from '../data/universityAcronyms';
import type { ViewRoute } from '../utils/router';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: ViewRoute, param?: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = removeVietnameseTones(query.trim());
    if (!q) {
      return {
        schools: AUDITED_INSTITUTIONS_300.slice(0, 5),
        combos: VERIFIED_COMBINATIONS_219.slice(0, 5),
        majors: CAREER_CATALOG.slice(0, 5),
      };
    }
    const schools = AUDITED_INSTITUTIONS_300.filter((u) => {
      const aliasesText = removeVietnameseTones(getSearchAliasesForCode(u.code).join(' '));
      return (
        u.code.toLowerCase().includes(q) ||
        aliasesText.includes(q) ||
        removeVietnameseTones(u.official_name).includes(q) ||
        removeVietnameseTones(u.verified_province_city || '').includes(q)
      );
    })
      .sort((a, b) => {
        const sa = resolveAcronymExactMatchScore(q, a.code);
        const sb = resolveAcronymExactMatchScore(q, b.code);
        if (sb !== sa) return sb - sa;
        const pa = getPrimaryAcronym(a.code) ? 1 : 0;
        const pb = getPrimaryAcronym(b.code) ? 1 : 0;
        return pb - pa;
      })
      .slice(0, 6);

    const combos = VERIFIED_COMBINATIONS_219.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        removeVietnameseTones(c.name).includes(q) ||
        c.subjects.some((s) => removeVietnameseTones(s).includes(q))
    ).slice(0, 6);

    const majors = CAREER_CATALOG.filter(
      (m) =>
        m.codeTT09.toLowerCase().includes(q) ||
        removeVietnameseTones(m.name).includes(q)
    ).slice(0, 6);

    return { schools, combos, majors };
  }, [query]);

  if (!isOpen) return null;

  const modalNode = (
    <div
      className="fixed inset-0 z-[140] flex items-start justify-center pt-16 px-4 bg-[#002855]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-search-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white border border-[#B8C4D0] rounded-[2px] overflow-hidden text-[#0F172A]"
      >
        <div
          className="px-4 py-3 text-white flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4" aria-hidden="true" />
            <h2 id="quick-search-title" className="text-sm font-bold uppercase tracking-wide">
              Tìm kiếm nhanh toàn cổng NEXORA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp tìm kiếm"
            className="p-1.5 rounded hover:bg-white/15 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[#D8DDE2] bg-[#F8FAFC]">
          <label htmlFor="quick-search-input" className="sr-only">
            Nhập tên trường, mã trường, tổ hợp môn hoặc ngành học
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="quick-search-input"
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nhập tên trường (CTU, HUST, NEU, FTU, UEH), tổ hợp (A00, D01, X06) hoặc ngành (Y khoa, CNTT)..."
              className="w-full pl-9 pr-3 py-2.5 bg-white border border-[#B8C4D0] rounded-[2px] text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('tinh-diem');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold cursor-pointer hover:bg-surface-subhead"
            >
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Máy tính điểm</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('ban-do');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold cursor-pointer hover:bg-surface-subhead"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Bản đồ 34 tỉnh</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('lich-thi');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold cursor-pointer hover:bg-surface-subhead"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lịch thi 2027</span>
            </button>
          </div>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto divide-y divide-[#D8DDE2] p-4 space-y-4 text-xs">
          {results.schools.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold uppercase text-[11px] text-brand-deep flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trường đại học ({results.schools.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.schools.map((u) => (
                  <button
                    key={u.code}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('truong-detail', u.code);
                    }}
                    className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white hover:bg-surface-tint hover:border-brand text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-brand-deep">[{u.code}]</span>
                      <span className="text-[11px] text-[#475569]">{u.verified_province_city}</span>
                    </div>
                    <div className="font-semibold text-[#0F172A] truncate mt-0.5">{u.official_name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.combos.length > 0 && (
            <div className="pt-3 space-y-1.5">
              <div className="font-bold uppercase text-[11px] text-brand-deep flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tổ hợp môn ({results.combos.length})</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.combos.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('to-hop-detail', c.code);
                    }}
                    className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white hover:bg-surface-tint hover:border-brand text-left cursor-pointer"
                  >
                    <span className="font-mono font-bold text-brand-deep">{c.code}</span>
                    <span className="text-[#475569]"> · {c.subjects.join(' – ')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.majors.length > 0 && (
            <div className="pt-3 space-y-1.5">
              <div className="font-bold uppercase text-[11px] text-brand-deep">
                Ngành đào tạo ({results.majors.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {results.majors.map((m) => (
                  <button
                    key={`${m.codeTT09}-${m.name}`}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('nganh-detail', m.codeTT09 !== 'Đang cập nhật' ? m.codeTT09 : m.name);
                    }}
                    className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white hover:bg-surface-tint hover:border-brand text-left cursor-pointer"
                  >
                    <span className="font-mono font-bold text-brand-deep">{m.codeTT09}</span>
                    <span className="text-[#0F172A] font-semibold"> · {m.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.schools.length === 0 && results.combos.length === 0 && results.majors.length === 0 && (
            <div className="py-6 text-center text-[#475569]">
              Không tìm thấy kết quả khớp &ldquo;{query}&rdquo;. Hãy thử nhập mã trường (VD: BKA, TCT, KHA) hoặc mã tổ hợp (A00, D01).
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
