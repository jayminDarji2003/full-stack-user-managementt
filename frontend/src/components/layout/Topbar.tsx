import { LogOut, Menu, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { RoleBadge } from '@/components/common/StatusBadge';
import { useTheme } from '@/components/common/ThemeProvider';
import { UserAvatar } from '@/components/users/UserAvatar';
import { useAuth } from '@/features/auth/context/AuthContext';
import { HealthIndicator } from './HealthIndicator';

interface TopbarProps {
  pageTitle: string;
  onOpenSidebar: () => void;
}

export function Topbar({ pageTitle, onOpenSidebar }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully.');
    navigate('/login', { replace: true });
  };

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

      <div className="flex items-center gap-2">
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

        {user ? (
          <div className="flex items-center gap-2 pl-1">
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-1 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 md:flex"
            >
              <UserAvatar name={user.name} size="sm" className="h-6 w-6 text-[10px]" />
              <span className="max-w-28 truncate text-xs font-medium text-slate-800 dark:text-slate-200">
                {user.name}
              </span>
              <RoleBadge role={user.role} />
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
