import { render, screen } from '@testing-library/react-native';

import App from '../App';

jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

test('shows the TerraTrail setup screen with an accessible heading', async () => {
  await render(<App />);

  expect(screen.getByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
  expect(screen.getByText('Project setup screen')).toBeOnTheScreen();
});
