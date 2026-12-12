import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { themedStyles, useAppearance } from '../theme/Appearance';
import { Button } from './Button';

type FeedbackMessage = {
  title: string;
  message?: string;
};

type EmptyStateProps = FeedbackMessage & {
  action?: { label: string; onPress: () => void };
};

type ErrorStateProps = FeedbackMessage & {
  onRetry?: () => void;
};

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  const styles = useStyles();
  const {theme: lightTheme} = useAppearance();
  return (
    <View style={styles.feedback}>
      <ActivityIndicator color={lightTheme.colors.accent} accessible={false} />
      <Text style={styles.message} accessibilityLiveRegion="polite">
        {label}
      </Text>
    </View>
  );
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.feedback}>
      <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorTitle}>
        {title}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? <Button label="Retry" onPress={onRetry} /> : null}
    </View>
  );
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.feedback}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  feedback: {
    alignItems: 'center',
    gap: lightTheme.spacing.sm,
  },
  title: {
    ...lightTheme.typography.heading,
    color: lightTheme.colors.primary,
    textAlign: 'center',
  },
  errorTitle: {
    ...lightTheme.typography.heading,
    color: lightTheme.colors.error,
    textAlign: 'center',
  },
  message: {
    ...lightTheme.typography.body,
    color: lightTheme.colors.muted,
    textAlign: 'center',
  },
}));
