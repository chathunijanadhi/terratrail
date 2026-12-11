import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { ComponentProps } from 'react';

import { useAppSelector } from '../app/hooks';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { selectAuthStatus } from '../features/auth/authSlice';
import { CountryDetailsScreen } from '../features/countries/CountryDetailsScreen';
import { HomeScreen } from '../features/countries/HomeScreen';
import { FavouritesScreen } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { lightTheme } from '../shared/theme/lightTheme';
import type { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<MainTabParamList>();

const tabIcons: Record<keyof MainTabParamList, ComponentProps<typeof Feather>['name']> = {
  Home: 'globe',
  Favourites: 'bookmark',
  Profile: 'user',
};

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: lightTheme.colors.accent,
    background: lightTheme.colors.background,
    card: lightTheme.colors.surface,
    text: lightTheme.colors.text,
    border: lightTheme.colors.border,
    notification: lightTheme.colors.error,
  },
};

function AuthNavigator() {
  return (
    <AuthStack.Navigator initialRouteName="Login">
      <AuthStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarAccessibilityLabel: route.name,
        tabBarActiveTintColor: lightTheme.colors.accent,
        tabBarInactiveTintColor: lightTheme.colors.muted,
        headerShown: false,
        tabBarItemStyle: { minHeight: 48 },
        tabBarLabelStyle: { fontWeight: '700' },
        tabBarIcon: ({ color, size, focused }) => (
          <Feather name={tabIcons[route.name]} color={color} size={focused ? size + 2 : size} />
        ),
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Favourites" component={FavouritesScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const previewActive = useAppSelector((state) => state.preview.active);
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootStack.Navigator>
        {signedIn || (__DEV__ && previewActive) ? (
          <>
            <RootStack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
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
