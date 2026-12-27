import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginFormValues } from '../schemas/loginSchema';
import { getErrorMessage } from '../utils/getErrorMessage';

const LoginPage = () => {
  const { login, user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const loginType = searchParams.get('type') === 'staff' ? 'staff' : 'patient';

  useEffect(() => {
    if (!user) return;
    const target =
      user.role === 'SUPER_ADMIN'
        ? '/admin/dashboard'
        : user.role === 'DOCTOR'
          ? '/doctor/dashboard'
          : '/patient/dashboard';
    navigate(target, { replace: true });
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      await login(data);
      toast.success('Logged in successfully');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Invalid email or password'));
    }
  };

  return (
    <AuthLayout
      title={loginType === 'staff' ? 'Staff Login' : 'Patient Login'}
      subtitle={
        loginType === 'staff'
          ? 'Sign in to access the doctor or admin portal'
          : 'Sign in to access your patient portal'
      }
    >
      <div className="mb-5 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setSearchParams({ type: 'patient' })}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            loginType === 'patient'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Patient Login
        </button>
        <button
          type="button"
          onClick={() => setSearchParams({ type: 'staff' })}
          className={`rounded-md py-1.5 text-xs font-semibold transition ${
            loginType === 'staff'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Staff Login
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            email or username
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              placeholder="you@hospital.com"
              {...register('email')}
              className={`w-full rounded-md border bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
                errors.email ? 'border-red-500' : 'border-slate-200'
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-medium text-slate-600"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••••"
              {...register('password')}
              className={`w-full rounded-md border bg-slate-50 py-2.5 pl-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
                errors.password ? 'border-red-500' : 'border-slate-200'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full rounded-md bg-gradient-to-r from-[#5fc3b1] to-[#74d3c1] py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Signing in...' : 'Login'}
        </button>

        <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 rounded border-slate-300 text-[#0d2b30]"
            />
            <span>Remember me</span>
          </label>
          <span className="text-slate-500">Recover password</span>
        </div>
      </form>

      <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
        New patient?{' '}
        <Link
          to="/register"
          className="font-semibold text-[#0d7a6f] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
