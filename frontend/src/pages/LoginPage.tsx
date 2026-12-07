import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, Location, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { useTheme } from '@/components/common/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/context/AuthContext';
import {
  LoginFormValues,
  loginFormSchema,
} from '@/features/auth/schemas/auth.schemas';
import { applyApiErrorToForm } from '@/features/users/utils/userFormErrors';

export function LoginPage() {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const fromLocation = (location.state as { from?: Location } | null)?.from;

  const onSubmit = async (values: LoginFormValues): Promise<void> => {
    setFormError(null);

    try {
      const signedInUser = await login({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      toast.success(`Welcome back, ${signedInUser.name}!`);
      const defaultRoute = signedInUser.role === 'user' ? '/profile' : '/';
      const redirectTo =
        fromLocation?.pathname &&
        fromLocation.pathname !== '/login' &&
        fromLocation.pathname !== '/register'
          ? `${fromLocation.pathname}${fromLocation.search ?? ''}`
          : defaultRoute;

      navigate(redirectTo, { replace: true });
    } catch (error) {
      const bannerMsg = applyApiErrorToForm(error, setError, ['email', 'password']);
      setFormError(bannerMsg);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
      >
        {theme === 'light' ? (
          <Moon className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Sun className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-900">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-3 text-xl font-semibold tracking-tight">
            Sign in to UserAdmin
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enter your credentials to access your workspace.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormErrorBanner message={formError} />

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  hasError={Boolean(errors.email)}
                  disabled={isSubmitting}
                  {...register('email')}
                />
                {errors.email ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    hasError={Boolean(errors.password)}
                    disabled={isSubmitting}
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={isSubmitting}
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-slate-900 hover:underline dark:text-slate-100"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
