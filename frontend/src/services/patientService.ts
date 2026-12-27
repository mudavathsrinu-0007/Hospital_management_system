import axiosInstance from '../api/axiosInstance';
import type {
  Patient,
  PatientProfileRequest,
} from '../types/patient';

export const patientService = {
  // Get logged-in patient's profile
  getProfile: async (): Promise<Patient> => {
    const response = await axiosInstance.get<Patient>(
      '/api/patient/profile'
    );
    return response.data;
  },

  // Update patient profile
  updateProfile: async (
    data: PatientProfileRequest
  ): Promise<Patient> => {
    const response = await axiosInstance.put<Patient>(
      '/api/patient/profile',
      data
    );
    return response.data;
  },
};
