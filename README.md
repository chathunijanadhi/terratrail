# TerraTrail

TerraTrail is an Android and iOS country discovery app with an on-device travel journal. Browse country facts, save favourites, and attach a personal note and one photo to each saved country.

- **Module** — IN3210 Mobile Applications Development, Assignment 2 — Build Your Own Discovery App
- **Student index** — 234098
- **Domain 8** — Travel & Countries
- **Twist 9** — Personal Notes & Photos

## Run locally

Install Git, Node.js 22.13 or later with npm, and an Expo Go version that supports SDK 58. Use a physical Android or iOS device for the camera walkthrough. [Expo SDK requirements](https://docs.expo.dev/versions/v58.0.0/#each-expo-sdk-version-depends-on-a-react-native-version)

```sh
git clone https://github.com/chathunijanadhi/terratrail.git
cd terratrail
npm ci
npm start
```

Scan the QR code from Expo Go on Android or the Camera app on iOS. On a running Android emulator, press **a** in the Expo terminal.

Tap **Fill demo credentials**, then **Sign in**, or enter the public DummyJSON demo username `emilys` and password `emilyspass`. **Create an account** validates the form and sends it to DummyJSON's simulated user-creation endpoint. Use the demo account to sign in after trying registration. [DummyJSON authentication](https://dummyjson.com/docs/auth) · [DummyJSON user creation](https://dummyjson.com/docs/users#users-add)

For an optional Expo Go demo alias, copy [.env.example](.env.example) to `.env` and set both demo fields. Reload the app after changing them. In development, the alias signs in as the same public DummyJSON user, so the profile and saved journal are shared with the public demo login. Keep these values demo-only because Expo exposes `EXPO_PUBLIC_` values in the app bundle. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/)

## Use the travel journal

1. Search or filter the Home list and tap a country’s bookmark. Open the country from **Favourites**.
2. Tap **Add note**, write up to 300 characters, and save. Use **Edit note → Clear note → Save note** to remove it.
3. Tap **Take photo** or **Choose from gallery**. Grant camera access if you want to take a picture. The system gallery picker grants access to the image you select. If camera access is permanently denied, use **Open Settings**, or use the gallery instead.
4. Preview the draft, then tap **Save photo**. Save another photo to replace it, or tap **Remove photo** to delete the attachment. Leaving Details discards an unsaved draft. Removing a favourite with a note or photo asks for confirmation.

In the web preview, use **Choose a photo** to select a local image. IndexedDB keeps saved photos in that browser and site. After refreshing, sign in with the same account to see them again. Clearing site data removes browser photos. The browser preview uses file selection, while Android and iOS also support camera capture.

## Architecture

| Area | Implementation |
| --- | --- |
| App and navigation | Expo SDK 58, React Native, strict TypeScript and React Navigation. Typed native stacks handle Login, Register and Country Details. Bottom tabs handle Home, Favourites and Profile. See [navigation](src/navigation/RootNavigator.tsx). |
| Authentication | React Hook Form and Zod validate input. DummyJSON handles demo login, profile lookup and token refresh. Expo SecureStore persists the token pair. See [auth service](src/features/auth/authService.ts) and [session storage](src/features/auth/sessionStorage.ts). |
| Country discovery | RTK Query shares cached results by endpoint and country code and exposes loading, error and retry states. Home requests a projected list. Details requests a separate record by ISO alpha-2 code. The mapper validates provider data before it reaches the UI. See [country API](src/features/countries/countriesApi.ts). |
| Favourites and notes | Redux Toolkit holds the active account’s favourites. Versioned AsyncStorage records hold snapshots, notes, and relative photo filenames per account. Sign-out clears the visible collection. See [favourites storage](src/features/favourites/favouritesStorage.ts). |
| Photo attachments | Expo ImagePicker selects an image. Android and iOS also support camera capture and save the normalized JPEG in an app-private account directory. Web converts the image to JPEG with a canvas and saves it in IndexedDB. Replacement saves the new image and its reference before deleting the previous photo. See [native storage](src/features/journal/photoStorage.ts), [web storage](src/features/journal/photoStorage.web.ts) and [favourites sync](src/features/favourites/favouritesSync.ts). |
| UI and checks | Shared light theme, Feather icons, labelled controls, responsive journal actions, and Jest with React Native Testing Library. |

The assignment suggests REST Countries. TerraTrail uses countries.dev because it provides the projected list and alpha-2 detail endpoints over HTTPS without an API key. The earlier live smoke test returned 250 unique country codes and a separate Sri Lanka detail record. [countries.dev documentation](https://countries.dev/docs) · [REST Countries API](https://restcountries.com/) · [Development results](docs/DEVELOPMENT_STATUS.md)

## Verification and limits

```sh
npm test
npm run lint
npm run typecheck
npx expo export --platform android --platform ios --output-dir dist/submission-check
```

The UI refresh passed all 114 tests across 15 suites, lint and TypeScript. [Verification log](docs/DEVELOPMENT_STATUS.md)

DummyJSON provides demo authentication. Country requests require connectivity for fresh results. Favourites and notes use unencrypted local metadata, and photos are stored in the app’s local document directory. Journal data does not sync across devices and can be lost when the app is uninstalled or its data is cleared. If Android restarts the activity while the picker is open, reopen the country and select the image again.

Native process restart, camera and gallery behavior, and device accessibility checks are pending. [Device checklist](docs/DEVELOPMENT_STATUS.md#device-checks)

## Screenshots

The bundled destination photography is credited in [Photo credits](docs/PHOTO_CREDITS.md).

Device captures are pending for Login, Home, Country Details, Favourites, and a saved note and photo. The [submission checklist](docs/SUBMISSION.md#screenshots) lists the required captures.

## Key decisions

The architecture above describes the implementation. The student’s own explanations are pending for three decisions. Possible topics include choosing RTK Query, separating token storage from journal storage, and saving photo files before replacing their metadata. Each explanation should say why the choice fits TerraTrail and identify a consequence or trade-off.

## Submission materials

- [AI usage record](AI_USAGE.md)
- [Demo outline, rubric evidence and handoff checklist](docs/SUBMISSION.md)
