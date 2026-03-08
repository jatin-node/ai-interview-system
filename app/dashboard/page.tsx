'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function DashboardPage() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await authService.logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <Button
              onClick={handleLogout}
              disabled={isLoggingOut}
              variant="destructive"
            >
              {isLoggingOut ? 'Logging out...' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Card className="p-8">
          <h2 className="text-xl font-semibold text-gray-900">
            Welcome to Your Dashboard
          </h2>
          <p className="mt-4 text-gray-600">
            You have successfully logged in. This is a protected page that
            requires authentication.
          </p>

          {/* Sample Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Card key={item} className="p-4">
                <h3 className="font-medium text-gray-900">
                  Feature {item}
                </h3>
                <p className="mt-2 text-sm text-gray-600">
                  This is a sample dashboard card. Add your content here.
                </p>
              </Card>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
