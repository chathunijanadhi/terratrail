import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { EmptyState } from './src/shared/components/FeedbackStates';
import { Screen } from './src/shared/components/Screen';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Screen style={styles.container}>
        <EmptyState title="TerraTrail" message="Project setup screen" />
        <StatusBar style="dark" />
      </Screen>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
  },
});
