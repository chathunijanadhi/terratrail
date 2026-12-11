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

Select **Preview main tabs**, then open the sample country details from Home and Favourites. Use **Profile → Exit navigation preview** to return to Login. The preview uses temporary state and clears when the app reloads.

Sign in with the demo credentials shown on Login. Confirm that Home greets you by name, then fully close and reopen the app to check session restoration. Open **Profile → Sign out**, confirm that Login opens, and reopen the app again to check that the session stays cleared.

## Country data

TerraTrail uses [countries.dev](https://countries.dev/docs) for its country models. Its free, no-key endpoints supply the country facts required for discovery, ISO alpha-2 identifiers, and HTTPS flag URLs. TerraTrail's mapper prefers the provider's PNG flag link and uses its SVG link when a PNG is unavailable. Those links can point to sources such as FlagCDN or Wikimedia Commons. The country browsing screens will consume the API in later milestones.

## Code checks

Run `npm run lint` to check the source with Expo's ESLint rules and `npm run typecheck` to check it with strict TypeScript settings.

Run `npm test` to run the Jest suite once. It includes navigation preview tests that run without a device.

## Key decisions

Expo and TypeScript are the proposed starting point. The remaining architecture decisions, their rationale in the student's own words, test evidence and application screenshots will be documented as development proceeds.
