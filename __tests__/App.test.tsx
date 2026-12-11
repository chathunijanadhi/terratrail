import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import App from '../App';
import { closePreview, store } from '../src/app/store';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  store.dispatch(closePreview());
});

test('opens the registration form from Login and returns to Login', async () => {
  const user = userEvent.setup();
  await render(<App />);

  expect(screen.getByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
  await user.press(screen.getByRole('link', { name: 'Create an account' }));
  expect(await screen.findByRole('header', { name: 'Create an account' })).toBeOnTheScreen();
  expect(screen.getByText(/DummyJSON simulates registration/)).toBeOnTheScreen();
  await user.press(screen.getByRole('link', { name: 'Back to sign in' }));
  expect(await screen.findByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
});

test('shows registration errors by field and reports the pending service for valid input', async () => {
  const user = userEvent.setup();
  await render(<App />);
  await user.press(screen.getByRole('link', { name: 'Create an account' }));

  await fireEvent.changeText(await screen.findByLabelText('First name'), 'Samira');
  await fireEvent.changeText(screen.getByLabelText('Last name'), 'Perera');
  await fireEvent.changeText(screen.getByLabelText('Username'), 'samira_24');
  await fireEvent.changeText(screen.getByLabelText('Email'), 'samira@');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'Coast2024');
  await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'Coast2025');
  await user.press(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByText('Enter a valid email address.')).toBeOnTheScreen();
  expect(screen.getByText('Passwords must match.')).toBeOnTheScreen();
  expect(screen.getByLabelText('Confirm password')).toHaveProp('secureTextEntry', true);

  await fireEvent.changeText(screen.getByLabelText('Email'), 'samira@example.com');
  await fireEvent.changeText(screen.getByLabelText('Confirm password'), 'Coast2024');
  await user.press(screen.getByRole('button', { name: 'Register' }));

  expect(await screen.findByRole('alert', {
    name: 'Registration will be available once the service is connected.',
  })).toBeOnTheScreen();
  expect(screen.queryByText('Passwords must match.')).toBeNull();
});

test('shows field errors and explains the sign-in service status for valid input', async () => {
  const user = userEvent.setup();
  await render(<App />);

  const signIn = screen.getByRole('button', { name: 'Sign in' });
  await user.press(signIn);
  expect(await screen.findByText('Enter your username.')).toBeOnTheScreen();
  expect(screen.getByText('Enter your password.')).toBeOnTheScreen();

  await user.type(screen.getByLabelText('Username'), 'emilys');
  await user.type(screen.getByLabelText('Password'), 'emilyspass');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert', {
    name: 'Sign-in will be available once the service is connected.',
  })).toBeOnTheScreen();
  expect(screen.queryByText('Enter your password.')).toBeNull();
  expect(screen.queryByLabelText('Home')).toBeNull();
});

test('toggles password visibility without losing the entered text', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.type(screen.getByLabelText('Password'), 'demo-password');
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
  await user.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', false);
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('demo-password');
  await user.press(screen.getByRole('button', { name: 'Hide password' }));
  expect(screen.getByLabelText('Password')).toHaveProp('secureTextEntry', true);
  expect(screen.getByLabelText('Password')).toHaveDisplayValue('demo-password');
});

test.each([
  ['Home', 'Preview country details'],
  ['Favourites', 'Preview saved country details'],
])('opens the detail screen from %s with a country code', async (tab, action) => {
  const user = userEvent.setup();
  await render(<App />);

  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  expect(await screen.findByText('The country list is coming in a later milestone.')).toBeOnTheScreen();
  if (tab === 'Favourites') {
    await user.press(screen.getByLabelText('Favourites'));
  }
  await user.press(await screen.findByRole('button', { name: action }));
  expect(await screen.findByText('Preview for LK. Country data is coming in a later milestone.')).toBeOnTheScreen();
});

test('switches to Favourites and exits the preview from Profile', async () => {
  const user = userEvent.setup();
  await render(<App />);

  await user.press(screen.getByRole('button', { name: 'Preview main tabs' }));
  await user.press(await screen.findByLabelText('Favourites'));
  expect(await screen.findByText('Saved countries are coming in a later milestone.')).toBeOnTheScreen();
  await user.press(screen.getByLabelText('Profile'));
  await user.press(await screen.findByRole('button', { name: 'Exit navigation preview' }));
  expect(await screen.findByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
  expect(screen.queryByLabelText('Profile')).toBeNull();
});
