import { apiFetch } from '@/lib/api';
import { LoginCredentials, RegisterCredentials, AuthResponse } from '@/types/auth';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
        includeCredentials: true,
      });

      // Store token in localStorage
      if (response.access_token) {
        localStorage.setItem('access_token', response.access_token);
      }

      return response;
    } catch (error) {
      throw error instanceof Error 
        ? error 
        : new Error('Login failed');
    }
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    try {
      // Remove confirmPassword before sending to API
      const { confirmPassword, ...payload } = credentials;

      const response = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        includeCredentials: true,
      });

      return response;
    } catch (error) {
      throw error instanceof Error 
        ? error 
        : new Error('Registration failed');
    }
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', {
        method: 'POST',
        includeCredentials: true,
      });

      localStorage.removeItem('access_token');
    } catch (error) {
      // Clear token even if logout request fails
      localStorage.removeItem('access_token');
      console.error('Logout error:', error);
    }
  },

  async getCurrentUser() {
    try {
      const token = this.getToken();
      const response = await apiFetch(
        token ? `/auth/me?token=${encodeURIComponent(token)}` : '/auth/me',
        {
          includeCredentials: true,
        }
      );
      return response;
    } catch (error) {
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('access_token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
