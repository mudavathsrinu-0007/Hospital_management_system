import axiosInstance from '../api/axiosInstance';

export const leaveService = {
  // Submit doctor leave request
  applyLeave: async (data: unknown) => {
    const response = await axiosInstance.post('/api/doctor/leaves', data);
    return response.data;
  },

  // Get doctor's leave requests
  getMyLeaves: async () => {
    const response = await axiosInstance.get('/api/doctor/leaves');
    return response.data;
  },
};
