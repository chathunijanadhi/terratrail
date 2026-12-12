import { Platform } from 'react-native';

const headingFamily = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  web: 'Georgia, Times New Roman, serif',
  default: 'serif',
});

const colors = {
  background: '#F8F6F0',
  surface: '#FFFFFF',
  primary: '#173D39',
  accent: '#116255',
  text: '#1E342F',
  muted: '#475F58',
  border: '#D9DED5',
  controlBorder: '#6E837C',
  aqua: '#DFEAE0',
  coral: '#FFD19D',
  mint: '#A9E3C6',
  skyMist: '#F3F5ED',
  sandMist: '#F2E8D8',
  glassSurface: 'rgba(255,255,255,0.92)',
  featureBackground: '#103B43',
  featureText: '#F9FBF8',
  featureAccent: '#FFD19D',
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
    display: { fontFamily: headingFamily, fontSize: 34, lineHeight: 42, fontWeight: '700' },
    heading: { fontFamily: headingFamily, fontSize: 22, lineHeight: 29, fontWeight: '700' },
    cardTitle: { fontFamily: headingFamily, fontSize: 19, lineHeight: 25, fontWeight: '700' },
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
    pressedPrimary: '#102D29',
    pressedSurface: '#E8F0EA',
    disabledSurface: '#E8EDE8',
    disabledText: '#475F58',
  },
} as const;
