# TerraTrail development status

## Milestone 01 — Initialize Expo TypeScript project

Status: Committed as `83eee62`.

- [x] Set up a blank Expo SDK 58 app at the repository root using React Native and TypeScript.
- [x] Configure the TerraTrail display name, slug, Android package, iOS bundle identifier, and starter icon and splash assets.
- [x] Add a temporary launch screen and update the README setup instructions.
- [x] Install compatible dependencies and generate `package-lock.json`.
- [x] Start Metro and fetch development bundles for Android and iOS.
- [ ] Confirm the launch screen on Android or iOS using Expo Go for SDK 58.

### Verification

- `npx tsc --noEmit` passed.
- `npx expo install --check` passed with online SDK version validation.
- `npx expo-doctor` passed all 20 checks.
- `npx expo start --offline --port 8081` started Metro. Both platform bundle requests returned HTTP 200. The sandbox prevented the optional DevTools download, and Expo used its fallback.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-01` produced both Hermes bundles when rerun with permission to execute the compiler.
- No Android emulator or physical device was available for a visual launch check. Native splash and app icon appearance still need device verification. Lint and Jest are scheduled for Milestones 02 and 03.
- npm reported three moderate-severity audit findings during installation.

## Milestone 02 — Configure TypeScript and ESLint

Status: Awaiting student review.

- [x] Enable strict TypeScript checks while retaining Expo's base configuration.
- [x] Configure Expo's flat ESLint preset and exclude generated directories.
- [x] Add `npm run lint` and `npm run typecheck` and document them in the README.

### Verification

- `npm run lint` passed with zero warnings and errors. The lint target included `App.tsx`, `index.ts` and `eslint.config.js`.
- `npm run typecheck` passed. The effective configuration included both app entry files with `strict` enabled.
- `npx expo install --check` passed and `npx expo-doctor` passed all 20 checks.
- npm flagged ESLint 9 as deprecated. Expo's current preset includes React and import plugins whose peer ranges stop at ESLint 9, so this milestone keeps Expo's compatible resolution. npm also reported three moderate-severity audit findings, the same count as Milestone 01.
- Device launch is still pending from Milestone 01. Jest is scheduled for Milestone 03.

Proposed next milestone after student review: Milestone 03, configure Jest.
