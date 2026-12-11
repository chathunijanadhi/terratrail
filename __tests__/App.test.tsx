import { render, screen } from '@testing-library/react-native';

import App from '../App';

test('shows the TerraTrail setup screen with an accessible heading', async () => {
  await render(<App />);

  expect(screen.getByRole('header', { name: 'TerraTrail' })).toBeOnTheScreen();
  expect(screen.getByText('Project setup screen')).toBeOnTheScreen();
});
