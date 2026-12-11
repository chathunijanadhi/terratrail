import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { ScrollView, StyleSheet } from 'react-native';

import { EmptyState } from '../shared/components/FeedbackStates';
import { Screen } from '../shared/components/Screen';
import type { MainTabParamList } from './types';

export function FavouritesPlaceholder({ navigation }: BottomTabScreenProps<MainTabParamList, 'Favourites'>) {
  return (
    <Screen edges={['left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <EmptyState
          title="No favourites yet"
          message="Saved countries will appear here when favourites are available."
          action={{ label: 'Explore countries', onPress: () => navigation.navigate('Home') }}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center' },
});
