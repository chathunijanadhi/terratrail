import AsyncStorage from '@react-native-async-storage/async-storage';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';
import { Text } from 'react-native';
import { AppearanceProvider, useAppearance } from '../src/shared/theme/Appearance';

function Control() {
  const {choose, preference, dark} = useAppearance();
  return <Text onPress={() => choose(dark ? 'light' : 'dark')}>{preference}</Text>;
}

test('restores dark mode and stores the next appearance selection', async () => {
  await AsyncStorage.setItem('terratrail.appearance.v1', 'dark');
  await render(<AppearanceProvider><Control /></AppearanceProvider>);
  await fireEvent.press(await screen.findByText('dark'));
  await waitFor(async () => expect(await AsyncStorage.getItem('terratrail.appearance.v1')).toBe('light'));
  expect(screen.getByText('light')).toBeOnTheScreen();
});
