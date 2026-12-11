import { StyleSheet, Text } from 'react-native';

import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { ErrorState, LoadingState } from '../../shared/components/FeedbackStates';
import { lightTheme } from '../../shared/theme/lightTheme';
import { selectAuthStatus } from '../auth/authSlice';
import { selectFavouriteSaveFailed, selectFavouritesStatus } from './favouritesSlice';
import { hydrateFavourites } from './favouritesSync';

export function FavouritesStatus() {
  const dispatch = useAppDispatch();
  const signedIn = useAppSelector(selectAuthStatus) === 'signed-in';
  const status = useAppSelector(selectFavouritesStatus);
  const saveFailed = useAppSelector(selectFavouriteSaveFailed);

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
  ) : null;
}

const styles = StyleSheet.create({
  error: { ...lightTheme.typography.body, color: lightTheme.colors.error },
});
