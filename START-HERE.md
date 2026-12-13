# Run TerraTrail

This is the complete Expo project. Extract it, open the folder containing package.json, and copy your supplied environment file to this folder with the name .env. Keep it local. You may rename EXPO_PUBLIC_DEMO_USERNAME and EXPO_PUBLIC_DEMO_PASSWORD to TERRATRAIL_CLASSROOM_USERNAME and TERRATRAIL_CLASSROOM_PASSWORD. Use a matched pair belonging to an existing DummyJSON account. The configuration checks both values together.

```sh
npm ci
npx expo start --clear
```

Sign in using the configured pair, or select Create an account for a temporary profile. Type your first name to see two username suggestions. Complete the form to open Home. To check the design, open Profile and switch between Light and Dark. On a phone, open the login keyboard and check that the compact photo header keeps the fields reachable.
