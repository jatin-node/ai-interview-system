import { apiFetch } from '@/lib/api';
import {
  DashboardData,
  StartInterviewRequest,
  StartInterviewResponse,
  UploadSessionRecordingResponse,
} from '@/types/interview';

export const interviewService = {
  async getDashboard(): Promise<DashboardData> {
    const token = localStorage.getItem('access_token');
    return apiFetch<DashboardData>('/interviews/dashboard', {
      includeCredentials: true,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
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

  async uploadSessionRecording(session_id: string, file: File): Promise<UploadSessionRecordingResponse> {
    const token = localStorage.getItem('access_token');
    const formData = new FormData();
    formData.append('session_id', session_id);
    formData.append('file', file);

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/interviews/upload-session-recording`,
      {
        method: 'POST',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: formData,
      }
    );

    if (!response.ok) throw new Error('Session recording upload failed');
    return response.json();
  },
};