import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ApiClientError } from '@/types/api';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  error?: unknown;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorState({
  title,
  error,
  onRetry,
  isRetrying = false,
  className,
}: ErrorStateProps) {
  const apiError = error instanceof ApiClientError ? error : null;
  const isNetwork =
    apiError?.kind === 'NETWORK_ERROR' || apiError?.kind === 'TIMEOUT_ERROR';

  const resolvedTitle =
    title ??
    (isNetwork ? 'Connection interrupted' : 'Unable to load data');

  const resolvedMessage =
    apiError?.message ??
    'Something went wrong while communicating with the server. Please try again.';

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-rose-200/80 bg-rose-50/40 px-6 py-8 text-center dark:border-rose-900/60 dark:bg-rose-950/20',
        className,
      )}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 shadow-2xs dark:border-rose-900 dark:bg-slate-900 dark:text-rose-400">
        {isNetwork ? (
          <WifiOff className="h-5 w-5" aria-hidden="true" />
        ) : (
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        )}
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
        {resolvedTitle}
      </h3>
      <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-400">
        {resolvedMessage}
      </p>
      {onRetry ? (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={onRetry}
          isLoading={isRetrying}
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try again
        </Button>
      ) : null}
    </div>
  );
}
