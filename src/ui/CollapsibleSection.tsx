import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface CollapsibleSectionProps {
  /** Tiêu đề khối, hiển thị cả khi thu gọn. */
  title: React.ReactNode;
  /** Một dòng tóm tắt thay cho nội dung khi thu gọn. */
  summary: React.ReactNode;
  /** Nội dung phụ bên trái nút mở/đóng (ví dụ ghi chú nguồn). */
  aside?: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

/**
 * Khối nội dung gập/mở: tiêu đề + một dòng tóm tắt khi gọn, nội dung đầy đủ khi mở.
 * Dùng cho các khối "Xem thêm" dạng lưới/thẻ — ExpandableText chỉ cắt chữ trong một đoạn văn.
 */
export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  summary,
  aside,
  children,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#334155]">
            {title}
          </h2>
          {!open && (
            <p className="mt-1 truncate text-[10.5px] text-[#64748B]">{summary}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {aside}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls={bodyId}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[10.5px] font-bold uppercase tracking-wide text-[#334155] cursor-pointer"
          >
            <span>{open ? 'Thu gọn' : 'Xem thêm'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {open && (
        <div id={bodyId} className="mt-3">
          {children}
        </div>
      )}
    </div>
  );
};
