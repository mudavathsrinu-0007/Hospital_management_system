export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';

export type BloodGroup =
  | 'A_POSITIVE'
  | 'A_NEGATIVE'
  | 'B_POSITIVE'
  | 'B_NEGATIVE'
  | 'AB_POSITIVE'
  | 'AB_NEGATIVE'
  | 'O_POSITIVE'
  | 'O_NEGATIVE';

// Matches backend PatientResponse.java
export interface PatientProfile {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  gender: Gender | null;
  address: string | null;
  bloodGroup: BloodGroup | null;
}

export type Patient = PatientProfile;

// Matches backend PatientProfileRequest.java
export interface PatientProfileRequest {
  dateOfBirth: string;
  gender: Gender;
  address: string;
  bloodGroup: BloodGroup;
}
