export const lightTheme = {
  colors: {
    background: '#F0F8F7',
    surface: '#FFFFFF',
    primary: '#103B40',
    accent: '#08756F',
    text: '#102F33',
    muted: '#49656A',
    border: '#C5DDDA',
    aqua: '#DAF2EE',
    amber: '#FFD093',
    error: '#B42318',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  },
  typography: {
    display: { fontSize: 34, lineHeight: 39, fontWeight: '800', letterSpacing: -0.9 },
    heading: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
    body: { fontSize: 16, lineHeight: 24 },
    label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  },
  radii: {
    sm: 14,
    md: 20,
    lg: 28,
  },
} as const;
