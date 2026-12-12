import { JournalScreen } from '../features/journal/JournalScreen';
import { BlurView } from 'expo-blur';
import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppSelector } from '../app/hooks';
import { developmentPreviewEnabled } from '../app/developmentPreview';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { selectAuthStatus } from '../features/auth/authSlice';
import { CountryDetailsScreen } from '../features/countries/CountryDetailsScreen';
import { HomeScreen } from '../features/countries/HomeScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { themedStyles, useAppearance, type Palette } from '../shared/theme/Appearance';
import type { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, ComponentProps<typeof Feather>['name']> = {
  Home: 'compass',
  Favourites: 'bookmark',
  Profile: 'user',
};

const makeNavigationTheme = (lightTheme: Palette, dark: boolean) => ({
  ...DefaultTheme,
  dark,
  colors: {
    ...DefaultTheme.colors,
    primary: lightTheme.colors.accent,
    background: lightTheme.colors.background,
    card: lightTheme.colors.surface,
    text: lightTheme.colors.text,
    border: lightTheme.colors.border,
    notification: lightTheme.colors.error,
  },
});

function AuthNavigator() {
  return (
    <AuthStack.Navigator initialRouteName="Login">
      <AuthStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  const styles = useStyles();
  const {theme: lightTheme, dark} = useAppearance();
  const { bottom } = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const tabHeight = 64 + bottom + Math.ceil(18 * Math.max(0, fontScale - 1));
  return (
    <Tabs.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarAccessibilityLabel: route.name,
        tabBarActiveTintColor: lightTheme.colors.accent,
        tabBarInactiveTintColor: lightTheme.colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarBackground: () => <BlurView intensity={36} tint={dark ? 'dark' : 'light'} style={[StyleSheet.absoluteFill, { backgroundColor: lightTheme.colors.glassSurface }]} />,
        tabBarLabelPosition: 'below-icon',
        headerShown: false,
        tabBarItemStyle: styles.tab,
        tabBarStyle: [styles.bar, { height: tabHeight, paddingHorizontal: Math.max(8, (width - 560) / 2) }],
        tabBarLabelStyle: styles.label,
        tabBarIcon: ({ color, focused }) => (
          <View style={[styles.iconPad, focused && styles.activeIcon]}>
            <Feather name={tabIcons[route.name]} color={color} size={lightTheme.sizes.icon} accessible={false} />
          </View>
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Favourites" component={FavouritesScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  bar: {
    borderTopColor: lightTheme.colors.border,
    borderTopLeftRadius: lightTheme.radii.lg,
    borderTopRightRadius: lightTheme.radii.lg,
    backgroundColor: 'transparent', overflow: 'hidden',
    ...lightTheme.elevation.low,
  },
  tab: { minHeight: lightTheme.sizes.touchTarget, borderRadius: lightTheme.radii.md },
  label: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
  iconPad: { minWidth: 54, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 15 },
  activeIcon: { backgroundColor: lightTheme.colors.aqua },
}));

export function RootNavigator() {
  const {theme: lightTheme, dark} = useAppearance();
  const previewActive = useAppSelector((state) => state.preview.active);
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';

  return (
    <NavigationContainer theme={makeNavigationTheme(lightTheme, dark)}>
      <RootStack.Navigator>
        {signedIn || (developmentPreviewEnabled() && previewActive) ? (
          <>
            <RootStack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
            <RootStack.Screen name="Journal" component={JournalScreen} options={{title: 'Travel journal'}} />
            <RootStack.Screen
              name="CountryDetails"
              component={CountryDetailsScreen}
              options={{ title: 'Country details' }}
            />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
