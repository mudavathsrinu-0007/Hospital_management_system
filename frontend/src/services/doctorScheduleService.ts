import axiosInstance from '../api/axiosInstance';

export const doctorScheduleService = {
  // Create weekly schedule
  createSchedule: async (data: unknown) => {
    const response = await axiosInstance.post('/api/doctor/schedules', data);
    return response.data;
  },

  // Get doctor's schedules
  getMySchedules: async (doctorId: number) => {
    const response = await axiosInstance.get(
      `/api/doctor/schedules/doctor/${doctorId}`
    );
    return response.data;
  },

  // Generate appointment slots
  generateSlots: async (startDate: string, endDate: string) => {
    const response = await axiosInstance.post(
      '/api/doctor/schedules/generate-slots',
      null,
      { params: { startDate, endDate } }
    );
    return response.data;
  },

  // Delete schedule
  deleteSchedule: async (scheduleId: number) => {
    await axiosInstance.delete(`/api/doctor/schedules/${scheduleId}`);
  },
};
