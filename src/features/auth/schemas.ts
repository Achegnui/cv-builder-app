import { z } from 'zod';

export const signUpSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter at least 2 characters.'),
    email: z.string().trim().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export const logInSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

export const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .regex(/^(?=.*[A-Za-z])(?=.*\d)/, 'Password must contain letters and numbers.'),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

export type SignUpForm = z.infer<typeof signUpSchema>;
export type LogInForm = z.infer<typeof logInSchema>;
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;
export type NewPasswordForm = z.infer<typeof newPasswordSchema>;
