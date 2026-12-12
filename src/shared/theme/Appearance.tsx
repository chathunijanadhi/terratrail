import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { lightTheme } from './lightTheme';

const darkColors = {
  ...lightTheme.colors, background: '#102322', surface: '#1D3331', text: '#EFF6EF',
  primary: '#D7F2D9', accent: '#A7E6D0', muted: '#BBCFC4', border: '#415D54',
  controlBorder: '#88A69B', aqua: '#29473F', skyMist: '#173934', sandMist: '#242F37',
  mint: '#275049', coral: '#633D20', error: '#FFB8AC', glassSurface: 'rgba(31,53,50,0.90)',
  featureBackground: '#203E43', featureText: '#F9FBF8', featureAccent: '#FFD19D',
};
export const darkTheme = {
  ...lightTheme, colors: darkColors,
  gradients: {canvas: 'linear-gradient(150deg, #194039 0%, #102322 56%, #252E38 100%)'},
  interaction: { pressedPrimary: '#AAC8AE', pressedSurface: '#344D46', disabledSurface: '#30443E', disabledText: '#AFBDB6' },
};
export type Palette = typeof lightTheme | typeof darkTheme;
type Preference = 'system' | 'light' | 'dark';
const key = 'terratrail.appearance.v1';
const context = createContext({theme: lightTheme as Palette, dark: false, preference: 'system' as Preference, choose: (_mode: Preference) => {}});
export function AppearanceProvider({children}: PropsWithChildren) {
  const system = useColorScheme();
  const [preference, set] = useState<Preference>('system');
  const changed = useRef(false);
  const writes = useRef(Promise.resolve());
  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(key).then(value => {
      if (active && !changed.current && (value === 'dark' || value === 'light')) set(value);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  function choose(value: Preference) {
    changed.current = true;
    set(value);
    writes.current = writes.current.then(() => AsyncStorage.setItem(key, value)).catch(() => {});
  }
  const dark = preference === 'system' ? system === 'dark' : preference === 'dark';
  return <context.Provider value={{theme: dark ? darkTheme : lightTheme, dark, preference, choose}}>{children}</context.Provider>;
}
export function useAppearance() { return useContext(context); }
export function themedStyles<T>(create: (theme: Palette) => T) {
  const light = create(lightTheme);
  const dark = create(darkTheme);
  return function useStyles() { return useAppearance().dark ? dark : light; };
}
