import LoginForm from '@/components/auth/LoginForm';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Login - AI Interview System',
  description: 'Sign in to your account',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            AI Interview System
          </h1>
          <p className="mt-2 text-gray-600">
            Sign in to your account to continue
          </p>
        </div>

        {/* Card */}
        <Card className="p-8">
          <LoginForm />
        </Card>
      </div>
    </div>
  );
}
