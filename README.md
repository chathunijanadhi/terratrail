# TerraTrail

Explore the world. Make it personal.

TerraTrail is a planned cross-platform country discovery and personal travel journal app. 

- Student index: 234098
- Domain (8): Travel & Countries
- Required twist (9): Personal Notes & Photos
- Framework: Expo, React Native and TypeScript

## Planned features

- DummyJSON sign-in and simulated registration with secure session storage.
- Discover countries from a public API and view details.
- Save favourites across app restarts.
- Attach, edit and remove personal notes and camera/gallery photos on favourite countries.

## Development status

The published DummyJSON demo account can sign in and open Home. TerraTrail stores the session token pair using Expo SecureStore and checks the saved session at launch. Profile shows the signed-in account and offers sign-out.

Development will proceed in small, reviewable milestones. The student reviews, tests, commits and pushes each change manually.

## Setup

Use Node.js 22.13 or later and Expo Go that supports SDK 58. From the repository root, run:

```sh
npm ci
npm start
```

Scan the QR code with Expo Go on Android or the Camera app on iOS. On Windows, you can also press `a` with an Android emulator running.

Tap **Sign in** with blank fields to check field errors. Try an incorrect password to see the login error.

Choose **Create an account** to open Register. Try an invalid email and mismatched passwords, then correct the fields and submit using fictional details. A successful simulation returns to Login with a confirmation. Sign in with the public DummyJSON demo credentials displayed there.

In development, select **Preview main tabs** to browse countries without signing in. Use **Profile → Exit navigation preview** to return to Login.

Sign in with the demo credentials shown on Login. Confirm that Home greets you by name, then fully close and reopen the app to check session restoration. Open **Profile → Sign out**, confirm that Login opens, and reopen the app again to check that the session stays cleared.

On Home, search by country name, capital, or two-letter code and select a region. Clear the filters, pull down to refresh, and open a country card to view its flag and available facts. To check error recovery, retry a failed request after restoring your connection.

While signed in, save a country using its bookmark on Home. Open it from Favourites and select **Add note**, enter a short note, then save it. Fully close and reopen the app, then check that the favourite and note are still present. Use **Edit note → Clear note → Save note** to remove the note while keeping the favourite. Removing a favourite with a saved note asks for confirmation.

Favourites and notes are stored per account in unencrypted AsyncStorage on this device. Session tokens are stored separately in SecureStore.

For a saved country, open Details and choose **Take photo** or **Choose from gallery**. Camera access is optional, and the image picker can access the photo you select without requesting the whole gallery. Preview your draft and tap **Save photo** to attach it. Saved attachments stay on the device for the signed-in account. To replace a photo, choose a new image and save it. To delete an attachment, tap **Remove photo**. Leaving Details discards any unsaved draft. If Android restarts the app while the picker is open, reopen the country and choose the photo again.

## Country data

TerraTrail uses the free, no-key countries.dev API. Home fetches the country list through RTK Query, and Country Details sends a separate request using the country's ISO alpha-2 code. TerraTrail prefers the provider's HTTPS PNG flag and uses its SVG link when a PNG is unavailable. Those links can point to sources such as FlagCDN or Wikimedia Commons. [countries.dev documentation](https://countries.dev/docs)

## Code checks

Run `npm run lint` to check the source with Expo's ESLint rules and `npm run typecheck` to check it with strict TypeScript settings.

Run `npm test` to run the Jest suite once. It includes navigation preview tests that run without a device.

## Key decisions

Expo and TypeScript are the proposed starting point. The remaining architecture decisions, their rationale in the student's own words, test evidence and application screenshots will be documented as development proceeds.
