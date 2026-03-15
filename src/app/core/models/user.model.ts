export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  bio: string;
  skills: string[];
  rating_avg?: number;
  completed_jobs?: number;
}

export interface UserSummary {
  id: number;
  name: string;
  username: string;
  rating_avg?: number;
  completed_jobs?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  password: string;
  bio: string;
  skills: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ErrorResponse {
  error: string;
  suggested_username?: string;
}