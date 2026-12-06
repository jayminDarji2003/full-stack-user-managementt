import { RefreshCw } from 'lucide-react';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';
import { cn } from '@/lib/utils';

export function HealthIndicator() {
  const { data, isLoading, isError, isFetching, refetch } = useHealthQuery();

  const isHealthy = Boolean(data && data.status === 'ok' && data.database === 'connected');
  const isDbIssue = Boolean(data && data.database !== 'connected');

  let dotClass = 'bg-slate-400';
  let label = 'Checking API';
  let containerClass =
    'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400';

  if (!isLoading) {
    if (isError || !data) {
      dotClass = 'bg-rose-500';
      label = 'Backend Offline';
      containerClass =
        'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300';
    } else if (isDbIssue) {
      dotClass = 'bg-amber-500';
      label = `DB ${data.database}`;
      containerClass =
        'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300';
    } else if (isHealthy) {
      dotClass = 'bg-emerald-500';
      label = 'API & DB Online';
      containerClass =
        'border-emerald-200 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300';
    }
  }

  return (
    <button
      type="button"
      onClick={() => void refetch()}
      title="Click to refresh backend connection status"
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-90',
        containerClass,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full', dotClass)} aria-hidden="true" />
      <span className="hidden sm:inline capitalize">{label}</span>
      <span className="sm:hidden">{isHealthy ? 'Online' : isError ? 'Offline' : 'Check'}</span>
      {isFetching ? (
        <RefreshCw className="h-3 w-3 animate-spin opacity-70" aria-hidden="true" />
      ) : null}
    </button>
  );
}
