import { ArrowDown, ArrowUp, RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import {
  SortOrder,
  USER_ROLES,
  USER_SORT_FIELDS,
  USER_STATUSES,
  UserRole,
  UserSortField,
  UserStatus,
} from '../types/user.types';
import { formatRoleLabel, formatStatusLabel } from '../utils/userFormatters';

interface UserFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  role: UserRole | '';
  onRoleChange: (role: UserRole | '') => void;
  status: UserStatus | '';
  onStatusChange: (status: UserStatus | '') => void;
  sortBy: UserSortField;
  onSortByChange: (field: UserSortField) => void;
  sortOrder: SortOrder;
  onToggleSortOrder: () => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

const sortFieldLabels: Record<UserSortField, string> = {
  createdAt: 'Created Date',
  updatedAt: 'Updated Date',
  name: 'Name',
  email: 'Email',
};

export function UserFilters({
  search,
  onSearchChange,
  role,
  onRoleChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onToggleSortOrder,
  onClearAll,
  hasActiveFilters,
}: UserFiltersProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 lg:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <Input
          type="text"
          role="searchbox"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search users by name or email"
          className="pr-8 pl-9"
        />
        {search.length > 0 ? (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-36">
          <Select
            aria-label="Filter by role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value as UserRole | '')}
          >
            <option value="">All Roles</option>
            {USER_ROLES.map((item) => (
              <option key={item} value={item}>
                {formatRoleLabel(item)}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-36">
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value as UserStatus | '')}
          >
            <option value="">All Statuses</option>
            {USER_STATUSES.map((item) => (
              <option key={item} value={item}>
                {formatStatusLabel(item)}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="w-40">
            <Select
              aria-label="Sort users by field"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as UserSortField)}
            >
              {USER_SORT_FIELDS.map((field) => (
                <option key={field} value={field}>
                  Sort: {sortFieldLabels[field]}
                </option>
              ))}
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={onToggleSortOrder}
            aria-label={`Sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
            title={sortOrder === 'asc' ? 'Ascending (click to reverse)' : 'Descending (click to reverse)'}
            className="px-2.5"
          >
            {sortOrder === 'asc' ? (
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden text-xs uppercase sm:inline">{sortOrder}</span>
          </Button>
        </div>

        {hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}
