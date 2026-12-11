export function readDemoEnvironment() {
  return {
    username: process.env.EXPO_PUBLIC_DEMO_USERNAME,
    password: process.env.EXPO_PUBLIC_DEMO_PASSWORD,
  };
}
