import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';

import { CountryCard } from '../src/features/countries/CountryCard';
import type { CountrySummary } from '../src/features/countries/types';

const sriLanka: CountrySummary = {
  code: 'LK',
  name: 'Sri Lanka',
  capital: 'Sri Jayawardenepura Kotte',
  region: 'Asia',
  flagUrl: 'https://flagcdn.com/w320/lk.png',
};

test('shows the country facts and opens details with only the country code', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  await render(<CountryCard country={sriLanka} onPress={onPress} />);

  expect(screen.getByText('Sri Jayawardenepura Kotte · Asia')).toBeOnTheScreen();
  const card = screen.getByRole('button', {
    name: 'Sri Lanka, Capital: Sri Jayawardenepura Kotte, Region: Asia',
  });
  await user.press(card);
  expect(onPress).toHaveBeenCalledWith('LK');
});

test('shows the flag fallback and omits missing facts', async () => {
  await render(<CountryCard country={{
    code: 'AQ', name: 'Antarctica', capital: null, region: null, flagUrl: null,
  }} onPress={jest.fn()} />);

  expect(screen.getByRole('button', { name: 'Antarctica' })).toBeOnTheScreen();
  expect(screen.getByTestId('country-flag-fallback')).toBeOnTheScreen();
  expect(screen.queryByTestId('country-flag-image')).toBeNull();
});

test('shows the fallback on image failure and loads a different flag when the input changes', async () => {
  const onPress = jest.fn();
  const { rerender } = await render(<CountryCard country={sriLanka} onPress={onPress} />);

  await fireEvent(screen.getByTestId('country-flag-image'), 'error', {
    nativeEvent: { error: 'Image unavailable' },
  });
  expect(screen.getByTestId('country-flag-fallback')).toBeOnTheScreen();

  await rerender(<CountryCard country={{
    ...sriLanka,
    flagUrl: 'https://flagcdn.com/lk.svg',
  }} onPress={onPress} />);
  expect(screen.getByTestId('country-flag-image')).toBeOnTheScreen();
  expect(screen.queryByTestId('country-flag-fallback')).toBeNull();
});
