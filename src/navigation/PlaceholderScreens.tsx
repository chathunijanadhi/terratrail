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
          title="Saved countries"
          message="Your saved countries will appear here in a later update."
          action={{ label: 'Explore countries', onPress: () => navigation.navigate('Home') }}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center' },
});
