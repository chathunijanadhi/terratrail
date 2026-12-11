import { render, screen, userEvent } from '@testing-library/react-native';

import App from '../App';
import { closePreview, store } from '../src/app/store';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

beforeEach(() => {
  store.dispatch(closePreview());
});

test('starts at Login and opens the registration placeholder', async () => {
  const user = userEvent.setup();
  await render(<App />);

  expect(screen.getByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Open registration placeholder' }));
  expect(await screen.findByText('The registration form is coming in a later milestone.')).toBeOnTheScreen();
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
