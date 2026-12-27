import { z } from 'zod';

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(3, 'Name must contain at least 3 characters')
      .max(150, 'Name cannot exceed 150 characters'),

    email: z
      .string()
      .trim()
      .email('Enter a valid email address'),

    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .max(72, 'Password is too long'),

    confirmPassword: z
      .string()
      .min(1, 'Confirm your password'),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;
