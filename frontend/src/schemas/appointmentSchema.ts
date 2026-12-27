import { z } from 'zod';

export const appointmentSchema = z.object({
  slotId: z
    .number()
    .int()
    .positive('Please select an available appointment slot'),

  reason: z
    .string()
    .trim()
    .max(255, 'Reason cannot exceed 255 characters')
    .optional(),
});

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
