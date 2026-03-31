'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authService } from '@/services/authService';
import { RegisterCredentials, ValidationErrors } from '@/types/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RegisterFormProps {
  onError?: (error: string) => void;
  showFooter?: boolean;
}

export default function RegisterForm({ onError, showFooter }: RegisterFormProps) {
  const router = useRouter();
  const [credentials, setCredentials] = useState<RegisterCredentials>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    if (!credentials.name.trim()) {
      errors.name = 'Name is required';
    } else if (credentials.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!credentials.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!credentials.password) {
      errors.password = 'Password is required';
    } else if (credentials.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!credentials.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (credentials.password !== credentials.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setValidationErrors({});

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await authService.register(credentials);

      if (response.success) {
        router.push('/login?registered=true');
      } else {
        const errorMessage = response.message || 'Registration failed';
        setError(errorMessage);
        onError?.(errorMessage);
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 w-full">
      {/* Error Alert */}
      {error && (
        <div className="rounded-lg bg-red-900/50 p-4 text-sm text-red-200 border border-red-800">
          <p className="font-medium">Registration Failed</p>
          <p className="mt-1">{error}</p>
        </div>
      )}

      {/* Name Field */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-gray-300">
          Full Name
        </Label>
        <Input
          id="name"
          name="name"
          type="text"
          placeholder="Name"
          value={credentials.name}
          onChange={handleInputChange}
          disabled={loading}
          className={
            `bg-[#121826] text-white placeholder-gray-500 border-[#1e2536] ` +
            (validationErrors.name ? 'border-red-500' : '')
          }
        />
        {validationErrors.name && (
          <p className="text-sm text-red-600">{validationErrors.name}</p>
        )}
      </div>

      {/* Email Field */}
      <div className="space-y-2">
        <Label htmlFor="email" className="text-gray-300">
          Email Address
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="you@gmail.com"
          value={credentials.email}
          onChange={handleInputChange}
          disabled={loading}
          className={
            `bg-[#121826] text-white placeholder-gray-500 border-[#1e2536] ` +
            (validationErrors.email ? 'border-red-500' : '')
          }
        />
        {validationErrors.email && (
          <p className="text-sm text-red-600">{validationErrors.email}</p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <Label htmlFor="password" className="text-gray-300">
          Password
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          value={credentials.password}
          onChange={handleInputChange}
          disabled={loading}
          className={
            `bg-[#121826] text-white placeholder-gray-500 border-[#1e2536] ` +
            (validationErrors.password ? 'border-red-500' : '')
          }
        />
        {validationErrors.password && (
          <p className="text-sm text-red-600">{validationErrors.password}</p>
        )}
      </div>

      {/* Confirm Password Field */}
      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-gray-300">
          Confirm Password
        </Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="••••••••"
          autoComplete="new-password"
          value={credentials.confirmPassword}
          onChange={handleInputChange}
          disabled={loading}
          className={
            `bg-[#121826] text-white placeholder-gray-500 border-[#1e2536] ` +
            (validationErrors.confirmPassword ? 'border-red-500' : '')
          }
        />
        {validationErrors.confirmPassword && (
          <p className="text-sm text-red-600">{validationErrors.confirmPassword}</p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={loading}
        className="w-full"
      >
        {loading ? 'Creating account...' : 'Create Account'}
      </Button>

      {/* Sign In Link */}
      {showFooter !== false && (
        <div className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-blue-600 hover:text-blue-500">
            Sign in
          </Link>
        </div>
      )}
    </form>
  );
}
