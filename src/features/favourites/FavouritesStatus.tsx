import { useEffect, useState } from 'react';
import { StatusMessage } from '../../shared/components/StatusMessage';
import { StyleSheet, Text } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { themedStyles } from '../../shared/theme/Appearance';
import { selectAuthStatus } from '../auth/authSlice';
import { selectFavouriteSaveFailed, selectFavouritesStatus } from './favouritesSlice';
import { hydrateFavourites } from './favouritesSync';

export function FavouritesStatus() {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const status = useAppSelector(selectFavouritesStatus);
  const saveFailed = useAppSelector(selectFavouriteSaveFailed);

  const feedback = useAppSelector(state => state.favourites.status === 'ready' ? state.favourites.feedback : undefined);

  if (!signedIn) {
    return null;
  }
  if (status === 'idle' || status === 'loading') {
    return <LoadingState label="Loading saved favourites…" />;
  }
  if (status === 'load-failed') {
    return (
      <ErrorState
        title="Could not load favourites"
        message="Try again to load your saved countries."
        onRetry={() => { void dispatch(hydrateFavourites()); }}
      />
    );
  }
  return saveFailed ? (
    <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
      Could not save the favourite change. Try the action again.
    </Text>
  ) : feedback ? <TemporaryFeedback key={feedback} message={feedback} /> : null;
}

function TemporaryFeedback({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 3500);
    return () => clearTimeout(timer);
  }, []);
  return visible ? <StatusMessage message={message} /> : null;
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
}));
