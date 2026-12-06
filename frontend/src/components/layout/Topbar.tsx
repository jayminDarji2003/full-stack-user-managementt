import { Menu, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useTheme } from '@/components/common/ThemeProvider';
import { HealthIndicator } from './HealthIndicator';

interface TopbarProps {
  pageTitle: string;
  onOpenSidebar: () => void;
}

export function Topbar({ pageTitle, onOpenSidebar }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 lg:hidden">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            UserAdmin /
          </span>
        </div>

        <h1 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-base">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        <HealthIndicator />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
          }
          title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          {theme === 'light' ? (
            <Moon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Sun className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
