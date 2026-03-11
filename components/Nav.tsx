"use client";

import { useRouter } from 'next/navigation';
import { authService } from '@/services/authService';

export default function Nav() {
  const router = useRouter();

  const handleLogout = () => {
    authService.logout();
    router.push('/login');
  };

  return (
    <nav className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
      <span className="text-xl font-bold text-gray-900">AI Interview Coach</span>
      <div className="flex items-center space-x-4">
        <a href="/dashboard" className="text-gray-700 hover:text-gray-900">
          Dashboard
        </a>
        <a href="/profile" className="text-gray-700 hover:text-gray-900">
          Profile
        </a>
        <a href="/history" className="text-gray-700 hover:text-gray-900">
          Past Interviews
        </a>
        <button
          onClick={handleLogout}
          className="text-gray-700 hover:text-gray-900"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
