import type { PaymentStatus } from './enums';

// Matches backend PrescriptionItemResponse.java
export interface PrescriptionItem {
  id: number;
  medicineName: string;
  dosage: string | null;
  frequency: string | null;
  duration: string | null;
  instructions: string | null;
}

// Matches backend PrescriptionResponse.java
export interface Prescription {
  id: number;
  appointmentId: number;
  diagnosis: string;
  notes: string | null;
  prescribedAt: string;
  items: PrescriptionItem[];
}

// Matches backend PaymentResponse.java
export interface Payment {
  id: number;
  appointmentId: number;
  amount: number;
  paymentMethod: string;
  transactionReference: string | null;
  status: PaymentStatus;
  paidAt: string | null;
}
