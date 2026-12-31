import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DataTablePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export function DataTablePagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
}: DataTablePaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E8D9C3] text-xs text-[#665045]">
      <span className="tabular-nums">
        Page {page} of {totalPages} · {totalItems} total records
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
          className="px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FFF9F0] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
          className="px-3 py-1.5 rounded-lg border border-[#E8D9C3] bg-white hover:bg-[#FFF9F0] disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
