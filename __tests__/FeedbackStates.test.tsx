import { render, screen, userEvent } from '@testing-library/react-native';

import { EmptyState, ErrorState, LoadingState } from '../src/shared/components/FeedbackStates';

test('shows a loading message alongside the spinner', async () => {
  await render(<LoadingState label="Loading countries…" />);

  expect(screen.getByText('Loading countries…')).toBeOnTheScreen();
});

test('shows an error and calls retry when the user presses it', async () => {
  const user = userEvent.setup();
  const onRetry = jest.fn();
  await render(
    <ErrorState title="Could not load countries" message="Check your connection." onRetry={onRetry} />,
  );

  expect(screen.getByRole('alert', { name: 'Could not load countries' })).toBeOnTheScreen();
  expect(screen.getByText('Check your connection.')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Retry' }));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

test('offers an empty-state action only when one is provided', async () => {
  const user = userEvent.setup();
  const onExplore = jest.fn();
  const { rerender } = await render(<EmptyState title="No favourites yet" />);

  expect(screen.getByRole('header', { name: 'No favourites yet' })).toBeOnTheScreen();
  expect(screen.queryByRole('button')).toBeNull();

  await rerender(
    <EmptyState title="No favourites yet" action={{ label: 'Explore', onPress: onExplore }} />,
  );
  await user.press(screen.getByRole('button', { name: 'Explore' }));
  expect(onExplore).toHaveBeenCalledTimes(1);
});
