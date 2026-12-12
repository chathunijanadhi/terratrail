export function developmentPreviewEnabled(): boolean {
  return __DEV__ && process.env.EXPO_PUBLIC_ENABLE_NAVIGATION_PREVIEW === 'true';
}
