import axiosInstance from '../api/axiosInstance';

export const doctorService = {
  // Get all active doctors
  getAllDoctors: async () => {
    const response = await axiosInstance.get('/api/doctors');
    return response.data;
  },

  // Get doctors by department
  getDoctorsByDepartment: async (departmentId: number) => {
    const response = await axiosInstance.get(
      `/api/doctors/department/${departmentId}`
    );
    return response.data;
  },

  // Get doctor by ID
  getDoctorById: async (doctorId: number) => {
    const response = await axiosInstance.get(`/api/doctors/${doctorId}`);
    return response.data;
  },
};
