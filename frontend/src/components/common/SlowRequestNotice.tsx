import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface SlowRequestNoticeProps {
  isLoading: boolean;
  delayMs?: number;
}

export function SlowRequestNotice({
  isLoading,
  delayMs = 3000,
}: SlowRequestNoticeProps) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsSlow(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsSlow(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isLoading, delayMs]);

  if (!isLoading || !isSlow) return null;

  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400"
    >
      <Clock className="h-3.5 w-3.5 shrink-0 animate-pulse" aria-hidden="true" />
      <span>
        Still waiting for the backend response. Slow network or server startup may delay results.
      </span>
    </div>
  );
}
