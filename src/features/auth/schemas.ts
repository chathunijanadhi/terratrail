import { z } from 'zod';

const requiredUsername = z.string().trim().min(1, 'Enter your username.');
const requiredPassword = z.string().refine((value) => value.trim().length > 0, {
  error: 'Enter your password.',
  abort: true,
});

export const loginSchema = z.object({
  username: requiredUsername,
  password: requiredPassword,
});

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Enter your first name.'),
    lastName: z.string().trim().min(1, 'Enter your last name.'),
    username: requiredUsername.pipe(
      z.string().regex(
        /^[A-Za-z0-9_]{3,30}$/,
        'Use 3–30 letters, numbers, or underscores for your username.',
      ),
    ),
    email: z.string().trim().pipe(z.email('Enter a valid email address.')),
    password: requiredPassword.min(8, 'Use at least 8 characters for your password.'),
    confirmPassword: z.string().refine((value) => value.trim().length > 0, {
      error: 'Confirm your password.',
      abort: true,
    }),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords must match.',
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

const nonBlankToken = z.string().refine((value) => value.trim().length > 0);
export const sessionTokensSchema = z.object({
  accessToken: nonBlankToken,
  refreshToken: nonBlankToken,
});
export type SessionTokens = z.infer<typeof sessionTokensSchema>;
