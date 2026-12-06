import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

export function NotFoundPage() {
  return (
    <Card className="mx-auto max-w-md">
      <CardContent className="flex flex-col items-center py-10 text-center">
        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">404</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
          Page not found
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          The page you requested does not exist in this dashboard.
        </p>
        <Link to="/" className="mt-5">
          <Button variant="primary" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
