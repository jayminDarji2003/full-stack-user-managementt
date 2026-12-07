import { useEffect, useState } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import { NetworkStatusBanner } from '@/components/common/NetworkStatusBanner';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Button } from '@/components/ui/Button';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';

function resolvePageTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/users') return 'Users';
  if (pathname.startsWith('/users/')) return 'User Details';
  if (pathname === '/profile') return 'My Profile';
  if (pathname === '/settings') return 'Settings';
  return 'Page Not Found';
}

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { data: health, isError: isHealthError, isFetching, refetch } = useHealthQuery();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const pageTitle = resolvePageTitle(location.pathname);
  const isDbDisconnected = Boolean(health && health.database !== 'connected');
  const showConnectionBanner = isHealthError || isDbDisconnected;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar pageTitle={pageTitle} onOpenSidebar={() => setSidebarOpen(true)} />
        <NetworkStatusBanner />

        {showConnectionBanner ? (
          <div
            role="status"
            className="border-b border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 sm:px-6"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>
                  {isHealthError
                    ? 'Backend server is unreachable. Start the API server on port 5000 or verify VITE_API_BASE_URL.'
                    : `Backend API is reachable, but MongoDB is currently "${health?.database}".`}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
                isLoading={isFetching}
                className="h-7 border-amber-300 bg-white/80 text-amber-900 hover:bg-white dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </div>
        ) : null}

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
