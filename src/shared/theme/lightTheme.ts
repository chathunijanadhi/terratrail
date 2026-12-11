export const lightTheme = {
  colors: {
    background: '#F5F7F4',
    surface: '#FFFFFF',
    primary: '#123B36',
    accent: '#166F65',
    text: '#152B28',
    muted: '#50635F',
    border: '#D9E3DE',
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
    heading: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
    body: { fontSize: 16, lineHeight: 24 },
    label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  },
  radii: {
    sm: 12,
    md: 16,
  },
} as const;
