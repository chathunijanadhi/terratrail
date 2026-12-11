import { loginSchema, registerSchema } from '../src/features/auth/schemas';

const validRegistration = {
  firstName: 'Samira',
  lastName: 'Perera',
  username: 'samira_24',
  email: 'samira@example.com',
  password: ' Coast24 ',
  confirmPassword: ' Coast24 ',
};

describe('login validation', () => {
  test('reports each blank field separately', () => {
    const result = loginSchema.safeParse({ username: '  ', password: '  ' });

    expect(result.error?.issues).toMatchObject([
      { path: ['username'], message: 'Enter your username.' },
      { path: ['password'], message: 'Enter your password.' },
    ]);
  });

  test('accepts the documented DummyJSON demo credentials', () => {
    const credentials = { username: 'emilys', password: 'emilyspass' };

    expect(loginSchema.parse(credentials)).toEqual(credentials);
  });

  test('trims the username and preserves the password exactly', () => {
    expect(loginSchema.parse({ username: ' traveller ', password: ' x ' })).toEqual({
      username: 'traveller',
      password: ' x ',
    });
  });
});

describe('registration validation', () => {
  test('normalizes surrounding whitespace on names, username, and email', () => {
    expect(registerSchema.parse({
      ...validRegistration,
      firstName: ' Samira ',
      lastName: ' Perera ',
      username: ' samira_24 ',
      email: ' samira@example.com ',
    })).toEqual(validRegistration);
  });

  test.each([
    ['firstName', '   ', 'Enter your first name.'],
    ['lastName', '', 'Enter your last name.'],
    ['username', '   ', 'Enter your username.'],
    ['username', 'sa', 'Use 3–30 letters, numbers, or underscores for your username.'],
    ['username', 'samira perera', 'Use 3–30 letters, numbers, or underscores for your username.'],
    ['email', 'samira@', 'Enter a valid email address.'],
    ['confirmPassword', '', 'Confirm your password.'],
    ['confirmPassword', 'Coast24', 'Passwords must match.'],
  ])('reports invalid %s on that field', (field, value, message) => {
    const result = registerSchema.safeParse({ ...validRegistration, [field]: value });

    expect(result.error?.issues).toMatchObject([{ path: [field], message }]);
  });

  test('rejects a short password even when confirmation matches', () => {
    const result = registerSchema.safeParse({
      ...validRegistration,
      password: 'short',
      confirmPassword: 'short',
    });

    expect(result.error?.issues).toMatchObject([
      { path: ['password'], message: 'Use at least 8 characters for your password.' },
    ]);
  });
});
