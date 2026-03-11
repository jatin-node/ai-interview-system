export interface RecentInterview {
  session_id: string;
  role: string;
  score: number;
  created_at: string;
}

export interface DashboardData {
  total_interviews: number;
  average_score: number;
  last_score?: number | null;
  recent_interviews: RecentInterview[];
}

// start interview
export interface StartInterviewRequest {
  role: string;
  difficulty: string;
  question_count: number;
}

export interface StartInterviewResponse {
  session_id: string;
}
