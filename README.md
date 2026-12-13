# TerraTrail

**IN3210 Mobile Applications Development · Assignment 2 · Student index 234098**

TerraTrail is a React Native app for Android and iOS. Search for a country, explore its geography and save it to a personal travel journal. Each saved country can hold a short note and one photo.

| Index digit | Assignment topic | Implementation |
| --- | --- | --- |
| Last digit **8** | Travel & Countries | Search by country, capital or code, filter by region and open live country details. |
| Second-last digit **9** | Personal Notes & Photos | Edit a note, attach a camera or gallery photo and revisit both after restarting the app. |

[Setup](#setup) · [Screenshots](#screenshots) · [Walkthrough](#walkthrough) · [Architecture](#architecture) · [Key decisions](#key-decisions) · [Testing](#testing)

## Setup

Install Git, Node.js 22.13 or later, npm and an Expo Go build compatible with Expo SDK 58. Use a physical phone for the camera walkthrough. Sign-in and fresh country requests require internet access.

```sh
git clone https://github.com/chathunijanadhi/terratrail.git
cd terratrail
npm ci
npm start
```

Scan the terminal QR code with Expo Go on Android or Camera on iOS. For a running Android emulator, press **a** in the Expo terminal.

**Demo sign-in** works without an environment file. Use the [public DummyJSON account](https://dummyjson.com/docs/auth) with username `emilys` and password `emilyspass`. **Create an account** starts a temporary profile. Signing out ends that profile, so use the demo account to revisit saved entries.

<details>
<summary>Optional classroom configuration</summary>

Copy [.env.example](.env.example) to `.env` beside `package.json`. Set both `TERRATRAIL_CLASSROOM_USERNAME` and `TERRATRAIL_CLASSROOM_PASSWORD` or leave both blank. Restart Expo after changes.

With both values set, the app checks the configured pair before sending it to DummyJSON. If DummyJSON rejects those credentials as invalid, the app retries with the public demo account. The profile then shows Emily Johnson. Use test credentials only and keep `.env` out of version control.

</details>

## Screenshots

These Android captures follow a trip idea from the Home screen to a saved note and photo of the Nine Arch Bridge in Ella, Sri Lanka.

| Sign in | Search and region filters | Featured destinations |
| :---: | :---: | :---: |
| <img src="assets/screenshots/login-light.jpeg" width="210" alt="Sign in in light mode"> | <img src="assets/screenshots/home-light.jpeg" width="210" alt="Search and region filters in light mode"> | <img src="assets/screenshots/destinations-light.jpeg" width="210" alt="Featured destinations in light mode"> |

| Saved countries | Sri Lanka note | Travel photo |
| :---: | :---: | :---: |
| <img src="assets/screenshots/favourites-light.jpeg" width="210" alt="Saved countries in light mode"> | <img src="assets/screenshots/journal-light.jpeg" width="210" alt="Sri Lanka note in light mode"> | <img src="assets/screenshots/photo-light.jpeg" width="210" alt="Travel photo in light mode"> |

<details>
<summary>Registration and profile settings</summary>

| Registration | Account fields | Collection totals |
| :---: | :---: | :---: |
| <img src="assets/screenshots/register-light.jpeg" width="210" alt="Registration in light mode"> | <img src="assets/screenshots/register-fields.jpeg" width="210" alt="Account fields in light mode"> | <img src="assets/screenshots/profile-light.jpeg" width="210" alt="Collection totals in light mode"> |

</details>

<details>
<summary>Dark appearance</summary>

| Sign in | Search and region filters | Featured destinations |
| :---: | :---: | :---: |
| <img src="assets/screenshots/login-dark.jpeg" width="210" alt="Sign in in dark mode"> | <img src="assets/screenshots/home-dark.jpeg" width="210" alt="Search and region filters in dark mode"> | <img src="assets/screenshots/destinations-dark.jpeg" width="210" alt="Featured destinations in dark mode"> |

| Saved countries | Sri Lanka note | Travel photo |
| :---: | :---: | :---: |
| <img src="assets/screenshots/favourites-dark.jpeg" width="210" alt="Saved countries in dark mode"> | <img src="assets/screenshots/journal-dark.jpeg" width="210" alt="Sri Lanka note in dark mode"> | <img src="assets/screenshots/photo-dark.jpeg" width="210" alt="Travel photo in dark mode"> |

| Registration | Profile and appearance |
| :---: | :---: |
| <img src="assets/screenshots/register-dark.jpeg" width="210" alt="Registration in dark mode"> | <img src="assets/screenshots/profile-dark.jpeg" width="210" alt="Profile and appearance in dark mode"> |

</details>

## Walkthrough

1. **Find Sri Lanka.** On Home, select Asia or search for `LK`. Tap the country card to open **Country Details**. Check the population and languages, then tap the bookmark. You can also toggle the bookmark directly from Home.
2. **Write a note.** In **Favourites**, select **Open journal for Sri Lanka**. Enter up to 300 characters and tap **Save note**. To delete the note, choose **Edit note**, **Clear note**, then **Save note**.
3. **Attach a photo.** Select **Take photo** or **Choose from gallery**. Allow camera access when prompted. If access is denied, use the gallery or **Open Settings** to restore permission. Preview the image and tap **Save photo**.
4. **Check persistence.** Fully close and reopen the app. Return to the same account and check the note and thumbnail in **Favourites**. Open the country to inspect the journal. Save a replacement photo or tap **Remove photo** to keep only the note.
5. **Change appearance.** Open **Profile** to review collection totals and select Device, Light or Dark. The app remembers the choice after restart.

## Architecture

The [source tree](src) groups screens, services and state by feature. Shared controls and theme tokens live in [src/shared](src/shared).

| Area | Implementation |
| --- | --- |
| Navigation | [React Navigation](src/navigation/RootNavigator.tsx) separates Login and Register from the Home, Favourites and Profile tabs. [Typed routes](src/navigation/types.ts) pass a country code to [Country Details](src/features/countries/CountryDetailsScreen.tsx) and the journal. |
| Authentication | React Hook Form and Zod validate input. The [auth service](src/features/auth/authService.ts) handles DummyJSON login, profile lookup and token refresh. [Expo SecureStore](src/features/auth/sessionStorage.ts) holds native session tokens. Sign-out clears the session. |
| Discovery | [RTK Query](src/features/countries/countriesApi.ts) fetches the list and individual records. Home handles loading, empty results and request failures with retry. |
| Favourites | Redux Toolkit tracks the active collection. [AsyncStorage](src/features/favourites/favouritesStorage.ts) persists country snapshots, notes and relative photo filenames by account. |
| Journal | Expo ImagePicker handles camera and gallery selection. [Native photo storage](src/features/journal/photoStorage.ts) saves JPEG files in the app’s documents directory. The [web preview](src/features/journal/photoStorage.web.ts) uses file selection and IndexedDB. |
| Interface | [Shared theme tokens](src/shared/theme/lightTheme.ts), Feather icons and labelled controls keep screens consistent. [Appearance settings](src/shared/theme/Appearance.tsx) persist in AsyncStorage. |

## Key decisions

### 1. Fetch country details by code

[countries.dev](https://countries.dev/docs) supports a field selection on `GET /countries` and a separate `GET /alpha/LK` request for Sri Lanka without an API key. This made it a good fit for the assignment’s list and detail screens. Home downloads only the fields it displays. The trade-off is an additional network request when opening an uncached country.

### 2. Use RTK Query for API data and a Redux slice for favourites

Home and Details can request the same country at different times. RTK Query caches responses by endpoint and argument and supplies loading and error states, which reduces the request bookkeeping needed in each screen. Favourites have a different lifetime. Saving a country snapshot separately keeps its journal available when the query cache expires, although the snapshot can become outdated.

### 3. Store photos separately from journal metadata

A filename keeps each saved record small. When a user replaces a photo, the [synchronisation code](src/features/favourites/favouritesSync.ts) saves the new file and its reference before deleting the old file. This protects the previous photo if the update fails. It also means the app must clean up unused files.

## Testing

```sh
npm test
npm run lint
npm run typecheck
npx expo export --platform android --platform ios --output-dir dist/submission-check
```

Jest and React Native Testing Library cover [form validation](__tests__/AuthValidation.test.ts), [sign-in and navigation](__tests__/App.test.tsx), [favourites](__tests__/Favourites.test.ts), [photo replacement and rollback](__tests__/JournalPhoto.test.tsx) and [appearance preferences](__tests__/AppearancePreference.test.tsx). Use the [device checklist](docs/DEVELOPMENT_STATUS.md#device-checks) for camera permissions, restart behaviour and accessibility.

## Limitations

Journal entries stay on the device. Notes and favourite metadata are unencrypted. Clearing app data or uninstalling the app can remove saved entries. If Android restarts the activity while the picker is open, reopen the country and select the image again. In the browser, clearing site data removes saved photos.

## Project documentation

[AI usage record](AI_USAGE.md) · [Photo credits](docs/PHOTO_CREDITS.md) · [Development log](docs/DEVELOPMENT_STATUS.md) · [Demo outline and submission checklist](docs/SUBMISSION.md)
