import { Monitor, Moon, RefreshCw, Server, Sun } from 'lucide-react';
import { getApiBaseUrl, getHealthEndpointUrl } from '@/api/endpoints';
import { useTheme } from '@/components/common/ThemeProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { useHealthQuery } from '@/features/users/hooks/useUsersQueries';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { data: health, isError, isFetching, refetch } = useHealthQuery();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Settings
        </h2>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Workspace appearance and read-only backend environment status.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-4 w-4 text-slate-500" aria-hidden="true" />
              Appearance
            </CardTitle>
            <CardDescription>
              Choose your preferred interface theme. Stored locally in your browser.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              variant={theme === 'light' ? 'primary' : 'outline'}
              onClick={() => setTheme('light')}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              Light Theme
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'outline'}
              onClick={() => setTheme('dark')}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              Dark Theme
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Backend Diagnostics
              </CardTitle>
              <CardDescription>
                Live connection telemetry from the configured Express backend.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              isLoading={isFetching}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Check
            </Button>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800/80">
              <span className="text-slate-500 dark:text-slate-400">API Base URL</span>
              <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {getApiBaseUrl()}
              </code>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800/80">
              <span className="text-slate-500 dark:text-slate-400">Health Endpoint</span>
              <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                {getHealthEndpointUrl()}
              </code>
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-slate-800/80">
              <span className="text-slate-500 dark:text-slate-400">API Status</span>
              {isError || !health ? (
                <Badge variant="danger">Unreachable</Badge>
              ) : (
                <Badge variant="success">{health.status}</Badge>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">MongoDB Status</span>
              {isError || !health ? (
                <Badge variant="neutral">Unknown</Badge>
              ) : (
                <Badge variant={health.database === 'connected' ? 'success' : 'warning'}>
                  {health.database}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
