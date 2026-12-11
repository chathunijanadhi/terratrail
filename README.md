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

The app opens to Login. The published DummyJSON demo account can sign in and open Home. TerraTrail stores the session token pair using Expo SecureStore. Restoring a session after relaunch is a later milestone.

Development will proceed in small, reviewable milestones. The student reviews, tests, commits and pushes each change manually.

## Setup

Use Node.js 22.13 or later and Expo Go that supports SDK 58. From the repository root, run:

```sh
npm ci
npm start
```

Scan the QR code with Expo Go on Android or the Camera app on iOS. On Windows, you can also press `a` with an Android emulator running.

Tap **Sign in** with blank fields to check field errors. Try an incorrect password to see the login error.

Choose **Create an account** to open Register. Try an invalid email and mismatched passwords, then correct the fields and submit to see the registration service-status message. Use **Back to sign in** to return to Login. DummyJSON registration is simulated, and the app will use the public demo credentials for sign-in.

Select **Preview main tabs**, then open the sample country details from Home and Favourites. Use **Profile → Exit navigation preview** to return to Login. The preview uses temporary state and clears when the app reloads.

Sign in with the demo credentials shown on the Login screen and confirm that Home opens. Reload the app to return to Login until session restoration is implemented.

## Code checks

Run `npm run lint` to check the source with Expo's ESLint rules and `npm run typecheck` to check it with strict TypeScript settings.

Run `npm test` to run the Jest suite once. It includes navigation preview tests that run without a device.

## Key decisions

Expo and TypeScript are the proposed starting point. The remaining architecture decisions, their rationale in the student's own words, test evidence and application screenshots will be documented as development proceeds.
