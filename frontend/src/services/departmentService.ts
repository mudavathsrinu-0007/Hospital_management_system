import axiosInstance from '../api/axiosInstance';

export const departmentService = {
  getAllDepartments: async () => {
    const response = await axiosInstance.get('/api/departments');
    return response.data;
  },

  getDepartmentById: async (id: number) => {
    const response = await axiosInstance.get(`/api/departments/${id}`);
    return response.data;
  },
};
