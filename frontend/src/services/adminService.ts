import axiosInstance from '../api/axiosInstance';

export const adminService = {
  // Dashboard statistics
  getDashboard: async () => {
    const response = await axiosInstance.get('/api/admin/dashboard');
    return response.data;
  },

  // Create doctor account
  createDoctor: async (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    departmentId: number;
    licenseNumber: string;
    qualification: string;
    experienceYears: number;
    consultationFee: number;
  }) => {
    const response = await axiosInstance.post('/api/admin/doctors', data);
    return response.data;
  },

  // Deactivate doctor
  deactivateDoctor: async (doctorId: number) => {
    await axiosInstance.delete(`/api/admin/doctors/${doctorId}`);
  },

  // Enable or disable user
  setUserStatus: async (userId: number, active: boolean) => {
    const response = await axiosInstance.patch(
      `/api/admin/users/${userId}/status`,
      null,
      { params: { active } }
    );
    return response.data;
  },

  // Departments CRUD
  createDepartment: async (data: { name: string; description?: string }) => {
    const response = await axiosInstance.post('/api/admin/departments', data);
    return response.data;
  },

  updateDepartment: async (
    id: number,
    data: { name: string; description?: string }
  ) => {
    const response = await axiosInstance.put(
      `/api/admin/departments/${id}`,
      data
    );
    return response.data;
  },

  deactivateDepartment: async (id: number) => {
    await axiosInstance.delete(`/api/admin/departments/${id}`);
  },

  // Treatments CRUD
  createTreatment: async (data: {
    name: string;
    description?: string;
    cost: number;
  }) => {
    const response = await axiosInstance.post('/api/admin/treatments', data);
    return response.data;
  },

  updateTreatment: async (
    id: number,
    data: { name: string; description?: string; cost: number }
  ) => {
    const response = await axiosInstance.put(
      `/api/admin/treatments/${id}`,
      data
    );
    return response.data;
  },

  deactivateTreatment: async (id: number) => {
    await axiosInstance.delete(`/api/admin/treatments/${id}`);
  },

  // Pending leave requests
  getPendingLeaves: async () => {
    const response = await axiosInstance.get('/api/admin/leaves/pending');
    return response.data;
  },

  // Review leave request
  reviewLeave: async (
    leaveId: number,
    data: { status: 'APPROVED' | 'REJECTED'; remarks?: string }
  ) => {
    const response = await axiosInstance.patch(
      `/api/admin/leaves/${leaveId}/review`,
      data
    );
    return response.data;
  },
};
