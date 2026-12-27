import axiosInstance from '../api/axiosInstance';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from '../types/auth';

export const authService = {
  // Register a new patient
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post<AuthResponse>(
      '/api/auth/register',
      data
    );
    return response.data;
  },

  // Login existing user
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await axiosInstance.post<AuthResponse>(
      '/api/auth/login',
      data
    );
    return response.data;
  },

  // Logout current user
  logout: async (): Promise<void> => {
    await axiosInstance.post('/api/auth/logout');
  },
};
