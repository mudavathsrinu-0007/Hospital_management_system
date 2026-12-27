import axiosInstance from '../api/axiosInstance';

export const treatmentService = {
  getAllTreatments: async () => {
    const response = await axiosInstance.get('/api/treatments');
    return response.data;
  },

  getTreatmentById: async (id: number) => {
    const response = await axiosInstance.get(`/api/treatments/${id}`);
    return response.data;
  },
};
