// ─── USER ────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
  last_login?: string | null;
}

// ─── RESUME ──────────────────────────────────────────────────────────────────

export interface ParsedResumeData {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  experience?: ResumeExperience[];
  education?: ResumeEducation[];
  summary?: string;
  [key: string]: unknown;   // parsed_data shape depends on your parser
}

export interface ResumeExperience {
  company?: string;
  role?: string;
  duration?: string;
  description?: string;
}

export interface ResumeEducation {
  institution?: string;
  degree?: string;
  year?: string;
}

export interface Resume {
  id: string;
  user_id: string;
  file_name: string;
  parsed_data: ParsedResumeData;
  created_at: string;
}

// ─── INTERVIEW QUESTIONS ──────────────────────────────────────────────────────

export interface Question {
  question_number: number;
  question_text: string;
  transcript?: string;
  video_url?: string | null;
}

export interface EvaluatedQuestion {
  question_number: number;
  question_text: string;
  transcript: string;
  duration_seconds: number;
  answered_at?: string | null;
  video_url?: string | null;
  score: number | null;
  content_score: number;
  confidence_score: number;
  communication_score: number;
  question_score: number;
  issues: string[];
  correct_answer: string[];
}

// ─── INTERVIEW SESSION ────────────────────────────────────────────────────────

export type InterviewStatus = "active" | "processing" | "completed" | "failed";

export interface InterviewSession {
  id: string;
  user_id: string;
  role: string;
  difficulty: string;
  difficulty_score?: number;
  total_questions: number;
  current_question_index: number;
  status: InterviewStatus;
  questions: EvaluatedQuestion[];
  recording_url?: string | null;
  score?: number;
  final_score?: number;
  average_content_score?: number;
  average_confidence_score?: number;
  average_communication_score?: number;
  created_at: string;
  completed_at?: string | null;
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────

export interface RecentInterview {
  id: string;
  role: string;
  difficulty: string;
  score: number;
  status: InterviewStatus;
  created_at: string;
}

export interface DashboardData {
  total_interviews: number;
  average_score: number;
  best_score?: number | null;
  last_score?: number | null;
  improvement?: number | null;
  recent_interviews: RecentInterview[];
}

// ─── API REQUESTS ─────────────────────────────────────────────────────────────

export interface StartInterviewRequest {
  role: string;
  difficulty: string;
  question_count: number;
  difficulty_score?: number;
  resume_id?: string;         // optional — for resume-tailored questions
}

export interface StartInterviewResponse {
  session_id: string;
  questions: Question[];
}

export interface SaveAnswerRequest {
  question_number: number;
  transcript: string;
  duration_seconds: number;
}

// ─── API RESPONSES ────────────────────────────────────────────────────────────

export interface UploadSessionRecordingResponse {
  recording_url: string;
}

export interface CompleteInterviewResponse {
  message: string;
  status: "processing";
}