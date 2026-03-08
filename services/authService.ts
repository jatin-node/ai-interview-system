import { apiFetch } from '@/lib/api';
import { LoginCredentials, LoginResponse } from '@/types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await apiFetch<LoginResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
        includeCredentials: true,
      });

      return response;
    } catch (error) {
      throw error instanceof Error 
        ? error 
        : new Error('Login failed');
    }
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', {
        method: 'POST',
        includeCredentials: true,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  async getCurrentUser() {
    try {
      const response = await apiFetch('/auth/me', {
        includeCredentials: true,
      });
      return response;
    } catch (error) {
      return null;
    }
  },
};
