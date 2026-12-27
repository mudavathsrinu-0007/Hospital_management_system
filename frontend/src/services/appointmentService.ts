import axiosInstance from '../api/axiosInstance';

export const appointmentService = {
  // Browse available appointment slots
  getAvailableSlots: async (doctorId: number, date: string) => {
    const response = await axiosInstance.get(
      '/api/patient/appointments/slots',
      { params: { doctorId, date } }
    );
    return response.data;
  },

  // Book appointment
  bookAppointment: async (data: { slotId: number; reason?: string }) => {
    const response = await axiosInstance.post(
      '/api/patient/appointments',
      data
    );
    return response.data;
  },

  // Get patient's appointments
  getMyAppointments: async () => {
    const response = await axiosInstance.get('/api/patient/appointments');
    return response.data;
  },

  // Reschedule appointment
  rescheduleAppointment: async (
    appointmentId: number,
    newSlotId: number
  ) => {
    const response = await axiosInstance.put(
      `/api/patient/appointments/${appointmentId}/reschedule`,
      null,
      { params: { newSlotId } }
    );
    return response.data;
  },

  // Cancel appointment
  cancelAppointment: async (appointmentId: number) => {
    await axiosInstance.delete(
      `/api/patient/appointments/${appointmentId}/cancel`
    );
  },

  // Doctor: get daily appointments
  getDoctorAppointments: async (date: string) => {
    const response = await axiosInstance.get('/api/doctor/appointments', {
      params: { date },
    });
    return response.data;
  },

  // Doctor: complete appointment
  completeAppointment: async (appointmentId: number) => {
    const response = await axiosInstance.patch(
      `/api/doctor/appointments/${appointmentId}/complete`
    );
    return response.data;
  },

  // Doctor: mark no-show
  markNoShow: async (appointmentId: number) => {
    const response = await axiosInstance.patch(
      `/api/doctor/appointments/${appointmentId}/no-show`
    );
    return response.data;
  },
};
