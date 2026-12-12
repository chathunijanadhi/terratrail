import { lightTheme } from '../src/shared/theme/lightTheme';

function luminance(color: string) {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const [red, green, blue] = channels as [number, number, number];
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const { colors, interaction } = lightTheme;

test.each([
  ['body text over ivory', colors.text, colors.background, 4.5],
  ['supporting text over sage', colors.muted, colors.aqua, 4.5],
  ['supporting text over sand', colors.muted, colors.sandMist, 4.5],
  ['primary button text', colors.surface, colors.primary, 4.5],
  ['pressed primary button text', colors.surface, interaction.pressedPrimary, 4.5],
  ['input text', colors.text, colors.surface, 4.5],
  ['validation text', colors.error, colors.background, 4.5],
  ['default control outline', colors.controlBorder, colors.surface, 3],
  ['focused control outline', colors.accent, colors.surface, 3],
])('%s meets its contrast target', (_label, first, second, minimum) => {
  const lighter = Math.max(luminance(first), luminance(second));
  const darker = Math.min(luminance(first), luminance(second));
  expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(minimum);
});
