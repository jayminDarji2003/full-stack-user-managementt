import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Moon, ShieldCheck, Sun, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { useTheme } from '@/components/common/ThemeProvider';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/context/AuthContext';
import {
  RegisterFormValues,
  registerFormSchema,
} from '@/features/auth/schemas/auth.schemas';
import { applyApiErrorToForm } from '@/features/users/utils/userFormErrors';

export function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues): Promise<void> => {
    setFormError(null);
    const trimmedPhone = values.phone.trim();

    try {
      const user = await registerAccount({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        ...(trimmedPhone.length > 0 ? { phone: trimmedPhone } : {}),
        password: values.password,
      });

      toast.success(`Account created! Welcome, ${user.name}.`);
      navigate('/profile', { replace: true });
    } catch (error) {
      const bannerMsg = applyApiErrorToForm(error, setError, [
        'name',
        'email',
        'phone',
        'password',
      ]);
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
            Create an account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Register a standard user account in UserAdmin.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <FormErrorBanner message={formError} />

              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="register-name"
                  autoComplete="name"
                  placeholder="Alice Johnson"
                  hasError={Boolean(errors.name)}
                  disabled={isSubmitting}
                  {...register('name')}
                />
                {errors.name ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  placeholder="alice@company.com"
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
                  htmlFor="register-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Phone Number <span className="text-slate-400">(optional)</span>
                </label>
                <Input
                  id="register-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+1 555-0100"
                  hasError={Boolean(errors.phone)}
                  disabled={isSubmitting}
                  {...register('phone')}
                />
                {errors.phone ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.phone.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min 8 chars (letters & numbers)"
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

              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <Input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  hasError={Boolean(errors.confirmPassword)}
                  disabled={isSubmitting}
                  {...register('confirmPassword')}
                />
                {errors.confirmPassword ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {errors.confirmPassword.message}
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
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Create Account
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-slate-900 hover:underline dark:text-slate-100"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
