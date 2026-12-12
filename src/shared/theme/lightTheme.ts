import { Platform } from 'react-native';

const headingFamily = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  web: 'Georgia, Times New Roman, serif',
  default: 'serif',
});

const colors = {
  background: '#FAF8F2',
  surface: '#FFFFFF',
  primary: '#182344',
  accent: '#17655D',
  text: '#1D302D',
  muted: '#4E635D',
  border: '#D8E3DC',
  controlBorder: '#6E837C',
  aqua: '#DCEBE3',
  coral: '#FFAD92',
  mint: '#64E4CB',
  skyMist: '#F0F6F1',
  sandMist: '#F6EDE0',
  glassSurface: 'rgba(255,255,255,0.92)',
  error: '#B42318',
} as const;

export const lightTheme = {
  colors,
  gradients: {
    canvas: `linear-gradient(155deg, ${colors.skyMist} 0%, ${colors.background} 64%, ${colors.sandMist} 100%)`,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    roomy: 20,
    xl: 24,
    xxl: 32,
  },
  typography: {
    display: { fontFamily: headingFamily, fontSize: 29, lineHeight: 37, fontWeight: '700' },
    heading: { fontFamily: headingFamily, fontSize: 22, lineHeight: 29, fontWeight: '700' },
    cardTitle: { fontSize: 17, lineHeight: 23, fontWeight: '700' },
    supporting: { fontSize: 13, lineHeight: 19 },
    body: { fontSize: 16, lineHeight: 24 },
    label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  },
  radii: {
    sm: 12,
    md: 16,
    lg: 22,
  },
  elevation: { low: { boxShadow: '0px 1px 3px rgba(24, 35, 68, 0.10)' } },
  sizes: { touchTarget: 48, iconSmall: 16, icon: 20 },
  interaction: {
    pressedPrimary: '#101A35',
    pressedSurface: '#E8F0EA',
    disabledSurface: '#E8EDE8',
    disabledText: '#4E635D',
  },
} as const;
