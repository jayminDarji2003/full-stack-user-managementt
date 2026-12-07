import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import { AuthProvider } from '@/features/auth/context/AuthContext';
import { queryClient } from '@/lib/queryClient';
import { AppRouter } from '@/routes/AppRouter';

export function App() {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <AppRouter />
            <Toaster position="top-right" richColors closeButton />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

export default App;
