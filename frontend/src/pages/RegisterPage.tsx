import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthLayout from '../components/auth/AuthLayout';
import { useAuth } from '../hooks/useAuth';


import {
  registerSchema,
  type RegisterFormValues,
} 

from '../schemas/registerSchema';
import { getErrorMessage } from '../utils/getErrorMessage';

const RegisterPage = () => {
  const { register: registerUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    try {
      await registerUser({
        name: data.fullName,
        email: data.email,
        password: data.password,
      });
      toast.success('Account created successfully');
      navigate('/patient/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed'));
    }
  };

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Register to access the patient portal"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <label
            htmlFor="fullName"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Full Name
          </label>


          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              {...register('fullName')}
              className={`w-full rounded-md border bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
                errors.fullName ? 'border-red-500' : 'border-slate-200'
              }`}
            />
          </div>
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              placeholder="you@hospital.com"
              {...register('email')}
              className={`w-full rounded-md border bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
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
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 8 characters"
              {...register('password')}
              className={`w-full rounded-md border bg-slate-50 py-2 pl-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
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

        <div>
          <label
            htmlFor="confirmPassword"
            className="mb-1 block text-xs font-medium text-slate-600"
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            placeholder="Re-enter your password"
            {...register('confirmPassword')}
            className={`w-full rounded-md border bg-slate-50 py-2 pl-3 pr-3 text-sm text-slate-800 outline-none transition focus:border-[#67cbb9] focus:bg-white ${
              errors.confirmPassword ? 'border-red-500' : 'border-slate-200'
            }`}
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full rounded-md bg-gradient-to-r from-[#5fc3b1] to-[#74d3c1] py-2.5 text-sm font-semibold text-slate-900 shadow-xs transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>

      <p className="mt-4 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
        Already registered?{' '}

        
        <Link
          to="/login"
          className="font-semibold text-[#0d7a6f] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
