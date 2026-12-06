import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { PaginationMeta } from '@/types/api';

interface UserPaginationProps {
  meta: PaginationMeta;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
  isFetching?: boolean;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export function UserPagination({
  meta,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isFetching = false,
}: UserPaginationProps) {
  const startItem = meta.totalItems === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.page * meta.limit, meta.totalItems);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Showing <strong className="font-medium text-slate-900 dark:text-slate-100">{startItem}</strong>
          {' – '}
          <strong className="font-medium text-slate-900 dark:text-slate-100">{endItem}</strong> of{' '}
          <strong className="font-medium text-slate-900 dark:text-slate-100">{meta.totalItems}</strong> users
        </span>

        <div className="flex items-center gap-2">
          <label htmlFor="page-size-select" className="text-xs text-slate-500 dark:text-slate-400">
            Rows:
          </label>
          <Select
            id="page-size-select"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 w-20 text-xs"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="mr-1">
          Page <strong className="font-medium text-slate-900 dark:text-slate-100">{meta.page}</strong> of{' '}
          <strong className="font-medium text-slate-900 dark:text-slate-100">{meta.totalPages}</strong>
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!meta.hasPrevPage || isFetching}
          onClick={() => onPageChange(Math.max(1, meta.page - 1))}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Previous
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!meta.hasNextPage || isFetching}
          onClick={() => onPageChange(meta.page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
