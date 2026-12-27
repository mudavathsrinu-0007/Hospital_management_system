import type { AppointmentStatus } from './enums';

export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'BLOCKED';

// Matches backend AppointmentSlotResponse.java
export interface AppointmentSlot {
  id: number;
  doctorId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  status: SlotStatus;
}

// Matches backend AppointmentResponse.java
export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  slotId: number;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  reason: string | null;
  status: AppointmentStatus;
}

export interface AppointmentBookingRequest {
  slotId: number;
  reason?: string;
}

export interface RescheduleRequest {
  newSlotId: number;
}
