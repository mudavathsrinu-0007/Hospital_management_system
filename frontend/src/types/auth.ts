export type UserRole = 'PATIENT' | 'DOCTOR' | 'SUPER_ADMIN';

// Alias kept for existing auth context/service imports
export type Role = UserRole;

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// Matches backend RegisterRequest.java (name, email, password)
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

// JWT is delivered through an HttpOnly cookie, not JSON.
export interface AuthResponse {
  user: User;
}

export interface ErrorResponse {
  status: number;
  message: string;
  timestamp: string;
  errors: Record<string, string>;
}
