import RegisterForm from '@/components/auth/RegisterForm';
import { Card } from '@/components/ui/card';

export const metadata = {
  title: 'Register - AI Interview System',
  description: 'Create a new account',
};

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Create Account
          </h1>
          <p className="mt-2 text-gray-600">
            Sign up to get started with AI Interview System
          </p>
        </div>

        {/* Card */}
        <Card className="p-8">
          <RegisterForm />
        </Card>
      </div>
    </div>
  );
}
