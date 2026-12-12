import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { store } from './src/app/store';
import { SessionBootstrap } from './src/features/auth/SessionBootstrap';
import { RootNavigator } from './src/navigation/RootNavigator';

import { AppearanceProvider, useAppearance } from './src/shared/theme/Appearance';
import { NetworkProvider } from './src/shared/network/Network';
function AppStatusBar() { return <StatusBar style={useAppearance().dark ? 'light' : 'dark'} />; }
export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Provider store={store}>
        <AppearanceProvider><NetworkProvider>
        <SessionBootstrap>
          <RootNavigator />
        </SessionBootstrap>
        <AppStatusBar />
        </NetworkProvider></AppearanceProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
