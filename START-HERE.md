# TerraTrail • Glass edition

## Apply the update

Extract this archive into your friend's **complete TerraTrail project**, with App.tsx beside the existing package.json. Merge the src and __tests__ folders. This update includes the earlier UI changes. Keep the original assets, package files, TypeScript configuration and Jest setup from the complete project. If that project already uses a custom app.config.js, merge its settings with the included file.

From the project root run:

```sh
npx expo install expo-blur @react-native-community/netinfo expo-constants expo-crypto expo-system-ui
npx expo start --clear
```

To limit sign-in to a single classroom account, set TERRATRAIL_CLASSROOM_USERNAME and TERRATRAIL_CLASSROOM_PASSWORD in a local .env to an existing DummyJSON account, and restart Expo. Set both together. With both absent, the app authenticates the entered credentials directly against DummyJSON. Remove obsolete EXPO_PUBLIC_DEMO_USERNAME and EXPO_PUBLIC_DEMO_PASSWORD values from the local configuration. Keep .env private. The classroom restriction is for demonstration; DummyJSON performs the actual sign-in.

## Try the changes

1. Launch the app. During session restoration the screen shows the TerraTrail mark. Sign in, or complete simulated registration. Registration opens Home with a separate temporary identity. After signing out, that identity cannot sign back in. On mobile the temporary session survives a restart; on web it lasts until reload.
2. On the first visit to Home with countries available, follow the three inline guide steps or skip them. Reopen Quick guide any time. Tap the personal greeting to open Profile. Switch Appearance between Device, Light and Dark, change tabs, then restart to check the saved choice.
3. Search by country, capital or code. Save a country, open Favourites, and use its journal action. Save a note, choose a photo, review the draft, then save it. Confirm the success message after saving. Camera capture requires a supported mobile device. Reopen the saved country to check both attachments.
4. Load a country list and several detail pages online. Disconnect and reopen them. When a request fails with a connection, timeout or service error, the app can recover the last stored list and up to 20 recent details. Reconnect to refresh active country queries. Cellular, expensive connections and weak Wi-Fi where signal data is available use smaller FlagCDN raster flags. Other image hosts and bundled destination photos retain their original source.
5. Compare the translucent sign-in panel, navigation bar, country cards, journal controls and Profile in each appearance. Check a compact phone, large text, keyboard open, screen-reader labels and native photo permissions.

## Verification

107 tests passed in 18 suites in an isolated Expo test setup, including appearance persistence, bounded public caching, registration-session storage and existing journal tests. The setup mocked native modules. The uploaded source archive omitted the package manifest, lockfile, assets and original test configuration. Full application integration, browser IndexedDB tests, project typecheck and physical-device rendering still require the complete project.
