import { render, screen, userEvent } from '@testing-library/react-native';

import { DiscoveryGuide } from '../src/features/countries/DiscoveryGuide';

test('lets the traveller skip the guide, restart it and open Favourites from the last tip', async () => {
  const user = userEvent.setup();
  const onOpenFavourites = jest.fn();
  await render(<DiscoveryGuide onSearch={jest.fn()} onOpenFavourites={onOpenFavourites} />);

  await user.press(screen.getByRole('button', { name: 'Quick guide' }));
  expect(screen.getByRole('header', { name: 'Find a country' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Skip guide' }));
  expect(screen.queryByRole('header', { name: 'Find a country' })).toBeNull();

  await user.press(screen.getByRole('button', { name: 'Quick guide' }));
  await user.press(screen.getByRole('button', { name: 'Next tip' }));
  expect(screen.getByRole('header', { name: 'Save a destination' })).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Next tip' }));
  await user.press(screen.getByRole('button', { name: 'Open Favourites' }));
  expect(onOpenFavourites).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: 'Quick guide' })).toBeOnTheScreen();
});
