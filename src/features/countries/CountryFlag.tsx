import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { themedStyles, useAppearance } from '../../shared/theme/Appearance';

import { useConnection } from '../../shared/network/Network';

function FlagImage({ uri, large }: { uri: string | null; large: boolean }) {
  const connection = useConnection();
  const flag = uri?.match(/^https:\/\/flagcdn\.com\/(?:w\d+\/)?([a-z]{2})\.(?:png|svg)$/i);
  const width = connection === 'limited' ? 80 : large ? 320 : 160;
  const preferred = flag ? `https://flagcdn.com/w${width}/${flag[1].toLowerCase()}.png` : uri;
  const [lastLoaded, setLastLoaded] = useState<string>();
  const source = connection === 'offline' && lastLoaded ? lastLoaded : preferred;
  return <FlagAsset key={JSON.stringify([source, connection])} source={source} large={large}
    onLoad={setLastLoaded} />;
}

function FlagAsset({ source, large, onLoad }: {
  source: string | null;
  large: boolean;
  onLoad: (uri: string) => void;
}) {
  const styles = useStyles();
  const { theme: lightTheme } = useAppearance();
  const [failed, setFailed] = useState(false);

  return source && !failed ? (
    <Image
      testID="country-flag-image"
      source={{ uri: source }}
      style={styles.image}
      contentFit="contain"
      cachePolicy="memory-disk"
      priority={large ? 'high' : 'low'}
      accessible={false}
      onLoad={() => onLoad(source)}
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
  const styles = useStyles();
  return (
    <View style={[styles.frame, large ? styles.banner : styles.thumbnail]} accessible={false}>
      <FlagImage key={uri ?? ''} uri={uri} large={large} />
    </View>
  );
}

const useStyles = themedStyles(lightTheme => StyleSheet.create({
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
}));
