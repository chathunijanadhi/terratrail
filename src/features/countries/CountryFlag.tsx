import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { lightTheme } from '../../shared/theme/lightTheme';

function FlagImage({ uri, large }: { uri: string | null; large: boolean }) {
  const [failed, setFailed] = useState(false);

  return uri && !failed ? (
    <Image
      testID="country-flag-image"
      source={{ uri }}
      style={styles.image}
      contentFit="contain"
      cachePolicy="memory-disk"
      priority={large ? 'high' : 'low'}
      accessible={false}
      onError={() => setFailed(true)}
    />
  ) : (
    <Feather
      testID="country-flag-fallback"
      name="flag"
      size={large ? 36 : 20}
      color={lightTheme.colors.muted}
      accessible={false}
    />
  );
}

export function CountryFlag({ uri, large = false }: { uri: string | null; large?: boolean }) {
  return (
    <View style={[styles.frame, large ? styles.banner : styles.thumbnail]} accessible={false}>
      <FlagImage key={uri ?? ''} uri={uri} large={large} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: lightTheme.radii.sm,
    backgroundColor: lightTheme.colors.background,
    overflow: 'hidden',
  },
  thumbnail: { width: 48, height: 36 },
  banner: { width: '100%', aspectRatio: 1.8, maxHeight: 224 },
  image: { width: '100%', height: '100%' },
});
