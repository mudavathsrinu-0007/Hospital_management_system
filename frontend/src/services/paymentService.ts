import axiosInstance from '../api/axiosInstance';

export const paymentService = {
  // Create payment for appointment
  createPayment: async (data: {
    appointmentId: number;
    paymentMethod: string;
  }) => {
    const response = await axiosInstance.post('/api/patient/payments', data);
    return response.data;
  },

  // Get payment by appointment
  getPaymentByAppointment: async (appointmentId: number) => {
    const response = await axiosInstance.get(
      `/api/patient/payments/appointment/${appointmentId}`
    );
    return response.data;
  },
};
