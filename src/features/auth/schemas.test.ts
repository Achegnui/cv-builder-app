import { describe, expect, it } from 'vitest';

import { logInSchema, resetPasswordSchema, signUpSchema } from './schemas';

const validSignUp = {
  name: 'Jo Lee',
  email: 'jo@example.com',
  password: 'passw0rd',
  confirmPassword: 'passw0rd',
};

describe('auth form schemas', () => {
  it('validates sign-up name, email, password length, and confirmation', () => {
    expect(signUpSchema.safeParse(validSignUp).success).toBe(true);
    expect(signUpSchema.safeParse({ ...validSignUp, name: 'J' }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...validSignUp, email: 'invalid' }).success).toBe(false);
    expect(signUpSchema.safeParse({ ...validSignUp, password: 'short' }).success).toBe(false);
    expect(
      signUpSchema.safeParse({ ...validSignUp, confirmPassword: 'different' }).success,
    ).toBe(false);
  });

  it('requires a valid email and an 8-character password for login', () => {
    expect(logInSchema.safeParse({ email: 'jo@example.com', password: 'passw0rd' }).success).toBe(
      true,
    );
    expect(logInSchema.safeParse({ email: 'jo@example.com', password: 'short' }).success).toBe(
      false,
    );
  });

  it('requires a valid email for password reset', () => {
    expect(resetPasswordSchema.safeParse({ email: 'jo@example.com' }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ email: 'invalid' }).success).toBe(false);
  });
});
