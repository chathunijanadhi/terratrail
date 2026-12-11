import { render, screen, userEvent } from '@testing-library/react-native';

import { Button } from '../src/shared/components/Button';
import { Input } from '../src/shared/components/Input';

test('only activates the labelled button while it is enabled', async () => {
  const user = userEvent.setup();
  const onPress = jest.fn();
  const { rerender } = await render(<Button label="Continue" onPress={onPress} />);

  await user.press(screen.getByRole('button', { name: 'Continue' }));
  expect(onPress).toHaveBeenCalledTimes(1);

  await rerender(<Button label="Continue" onPress={onPress} disabled />);
  const disabledButton = screen.getByRole('button', { name: 'Continue' });
  expect(disabledButton).toBeDisabled();
  await user.press(disabledButton);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('accepts typing through its label and exposes validation feedback', async () => {
  const user = userEvent.setup();
  const onChangeText = jest.fn();
  const error = 'Enter a valid email address.';
  const { rerender } = await render(
    <Input label="Email" keyboardType="email-address" onChangeText={onChangeText} />,
  );

  await user.type(screen.getByLabelText('Email'), 'abc');
  expect(onChangeText).toHaveBeenLastCalledWith('abc');

  await rerender(<Input label="Email" keyboardType="email-address" error={error} />);
  expect(screen.getByText(error)).toBeOnTheScreen();
  expect(screen.getByLabelText('Email')).toHaveProp('accessibilityHint', error);

  await rerender(<Input label="Email" keyboardType="email-address" />);
  expect(screen.queryByText(error)).toBeNull();
  expect(screen.getByLabelText('Email')).not.toHaveProp('accessibilityHint', error);
});

test('keeps a disabled input readable and prevents editing', async () => {
  const user = userEvent.setup();
  const onChangeText = jest.fn();
  await render(
    <Input label="Username" value="traveller" editable={false} onChangeText={onChangeText} />,
  );

  const input = screen.getByLabelText('Username');
  expect(input).toBeDisabled();
  expect(input).toHaveDisplayValue('traveller');
  await user.type(input, 'x');
  expect(onChangeText).not.toHaveBeenCalled();
});
