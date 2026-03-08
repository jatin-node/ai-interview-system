// Auth Request/Response Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  access_token?: string;
  token_type?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    created_at?: string;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthError {
  message: string;
  code?: string;
}

// Validation error type
export interface ValidationErrors {
  [key: string]: string;
}
