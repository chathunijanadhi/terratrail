import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { store } from './src/app/store';
import { SessionBootstrap } from './src/features/auth/SessionBootstrap';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Provider store={store}>
        <SessionBootstrap>
          <RootNavigator />
        </SessionBootstrap>
        <StatusBar style="dark" />
      </Provider>
    </SafeAreaProvider>
  );
}
