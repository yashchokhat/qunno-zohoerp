'use client';

interface PaginationProps {
  page: number;
  hasMore: boolean;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export function Pagination({ page, hasMore, onPageChange, isLoading }: PaginationProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg)', fontSize: 13 }}>
      <span className="text-secondary" style={{ fontSize: 12 }}>
        Page {page}
      </span>
      <div className="pagination">
        <button
          className="page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || isLoading}
          aria-label="Previous page"
        >
          ← Prev
        </button>
        <button
          className="page-btn active"
          aria-current="page"
        >
          {page}
        </button>
        <button
          className="page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={!hasMore || isLoading}
          aria-label="Next page"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
