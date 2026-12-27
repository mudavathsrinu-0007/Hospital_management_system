import { z } from 'zod';

export const patientProfileSchema = z.object({
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required'),

  gender: z.enum(['MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY']),

  address: z
    .string()
    .trim()
    .min(5, 'Address must contain at least 5 characters')
    .max(255, 'Address is too long'),

  bloodGroup: z.enum([
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
  ]),
});

export type PatientProfileFormValues = z.infer<typeof patientProfileSchema>;
