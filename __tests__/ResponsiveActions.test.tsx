import { render, renderHook, screen } from '@testing-library/react-native';
import { Dimensions } from 'react-native';

import { Button } from '../src/shared/components/Button';
import { ResponsiveActions } from '../src/shared/components/ResponsiveActions';
import { useScreenGutter } from '../src/shared/theme/useScreenGutter';

afterEach(() => {
  jest.restoreAllMocks();
});

test.each([
  [320, 1, 12],
  [390, 1, 16],
  [390, 2, 12],
])('sets the screen gutter at width %i and font scale %i', async (width, fontScale, gutter) => {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height: 600, fontScale, scale: 2 });
  const { result } = await renderHook(useScreenGutter);
  expect(result.current).toBe(gutter);
});

test.each([
  [320, 1, 'column'],
  [768, 1, 'row'],
  [768, 2, 'column'],
] as const)('lays out journal actions at width %i and font scale %i', async (width, fontScale, direction) => {
  jest.spyOn(Dimensions, 'get').mockReturnValue({ width, height: 800, fontScale, scale: 2 });
  await render(
    <ResponsiveActions>
      <Button label="Choose another photo" onPress={jest.fn()} />
    </ResponsiveActions>,
  );

  expect(screen.getByTestId('responsive-actions')).toHaveStyle({ flexDirection: direction });
  expect(screen.getByRole('button', { name: 'Choose another photo' })).toHaveStyle({ minWidth: 48, minHeight: 48 });
});
