import { apiFetch } from '@/lib/api';
import { LoginCredentials, RegisterCredentials, AuthResponse } from '@/types/auth';

export const authService = {

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (response.access_token) {
      localStorage.setItem('access_token', response.access_token);
    }
    return response;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const { confirmPassword, ...payload } = credentials;
    const response = await apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (response.access_token) {
      localStorage.setItem('access_token', response.access_token);
    }
    return response;
  },

  async logout(): Promise<void> {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } finally {
      localStorage.removeItem('access_token');
    }
  },

  async getCurrentUser() {
    const token = this.getToken();
    if (!token) return null;
    try {
      return await apiFetch('/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`  // ✅ header, not query param
        }
      });
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('access_token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};