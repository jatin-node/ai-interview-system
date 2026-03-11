import { apiFetch } from '@/lib/api';
import { DashboardData, StartInterviewRequest, StartInterviewResponse } from '@/types/interview';

export const interviewService = {
  async getDashboard(): Promise<DashboardData> {
    const token = localStorage.getItem('access_token');
    return apiFetch<DashboardData>('/interviews/dashboard', {
      includeCredentials: true,
      headers: token
        ? { Authorization: `Bearer ${token}` }
        : undefined,
    });
  },

  async startInterview(payload: StartInterviewRequest): Promise<StartInterviewResponse> {
    const token = localStorage.getItem('access_token');
    return apiFetch<StartInterviewResponse>('/interviews/start', {
      method: 'POST',
      includeCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
    });
  },
};
