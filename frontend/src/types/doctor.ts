// Matches backend DoctorResponse.java
export interface Doctor {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  departmentId: number;
  departmentName: string;
  qualification: string | null;
  experienceYears: number | null;
  consultationFee: number;
}

// Matches backend DoctorScheduleResponse.java
export interface DoctorSchedule {
  id: number;
  doctorId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
}

export interface DoctorScheduleRequest {
  doctorId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
}
