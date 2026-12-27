import axiosInstance from '../api/axiosInstance';

export const prescriptionService = {
  // Doctor creates prescription
  createPrescription: async (data: unknown) => {
    const response = await axiosInstance.post(
      '/api/doctor/prescriptions',
      data
    );
    return response.data;
  },

  // Patient views prescription history
  getMyPrescriptions: async () => {
    const response = await axiosInstance.get('/api/patient/prescriptions');
    return response.data;
  },
};
