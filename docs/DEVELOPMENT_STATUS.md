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

Status: Committed as `dc8c602`.

- [x] Enable strict TypeScript checks while retaining Expo's base configuration.
- [x] Configure Expo's flat ESLint preset and exclude generated directories.
- [x] Add `npm run lint` and `npm run typecheck` and document them in the README.

### Verification

- `npm run lint` passed with zero warnings and errors. The lint target included `App.tsx`, `index.ts` and `eslint.config.js`.
- `npm run typecheck` passed. The effective configuration included both app entry files with `strict` enabled.
- `npx expo install --check` passed and `npx expo-doctor` passed all 20 checks.
- npm flagged ESLint 9 as deprecated. Expo's current preset includes React and import plugins whose peer ranges stop at ESLint 9, so this milestone keeps Expo's compatible resolution. npm also reported three moderate-severity audit findings, the same count as Milestone 01.
- Device launch is still pending from Milestone 01. Jest is scheduled for Milestone 03.

## Milestone 03 — Configure Jest

Status: Committed as `6abdd79`.

- [x] Add Jest 30, the SDK 58 `jest-expo` preset with its built-in native mocks, and React Native Testing Library.
- [x] Add a single-run `npm test` command and TypeScript definitions for tests.
- [x] Test that the actual starter screen exposes the TerraTrail heading by accessibility role and displays its setup message.

### Verification

- `npm test` passed one suite and one test.
- `npm run lint` and `npm run typecheck` passed.
- `npx expo install --check` passed. `npx expo-doctor` passed all 20 checks.
- The first npm install ended with a connection reset. The retry succeeded and npm reported transitive dependency deprecations and an unapproved optional watcher install script. All project checks above ran successfully.
- Physical device launch remains pending from Milestone 01.

## Milestone 04 — Establish application theme tokens

Status: Committed as `55414ad` together with Milestone 05.

- [x] Define the light palette, spacing scale, heading/body/label typography, and corner radii in `src/shared/theme/lightTheme.ts`.
- [x] Apply the palette, spacing, and typography to the starter screen.

### Verification

- `npm run lint`, `npm run typecheck`, and `npm test` passed. Jest ran one suite with one passing test.
- Calculated contrast for primary, accent, text, muted, and error colors against the light background and surface. All ten pairs exceeded 4.5:1, with a range of 5.58:1 to 14.91:1.
- On-device theme appearance and text scaling remain unverified.

## Milestone 05 — Add reusable button and form controls

Status: Committed as `55414ad` together with Milestone 04.

- [x] Add a themed button with pressed and disabled states and a minimum 48-unit touch target.
- [x] Add a labelled text input with focus, disabled and validation states. Error text appears below the field and is available through its accessibility hint.
- [x] Verify button activation, disabled controls, text entry and validation feedback with component tests.

### Verification

- `npm test` passed two suites and all four tests.
- `npm run lint` and `npm run typecheck` passed.
- These controls are available for the upcoming forms. On-device focus, pressed feedback and screen-reader announcements remain unverified.

## Milestone 06 — Add shared screen and feedback components

Status: Committed as `ba3bb1e`.

- [x] Add a safe-area screen wrapper and use it at launch.
- [x] Add themed loading, error/retry, and empty states that accept screen-specific messages. The starter screen uses the empty-state component.
- [x] Verify loading text, retry activation, optional empty-state actions, and the existing app launch content in Jest.

### Verification

- `npm test` passed all seven tests in three suites. The app test uses the safe-area package's Jest mock for native insets.
- `npm run lint`, `npm run typecheck`, and `npx expo install --check` passed. Expo Doctor passed all 20 checks.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-06` produced both Hermes bundles.
- npm installation reported 22 moderate audit findings across the dependency tree and an optional watcher install-script warning.
- Native inset layout and screen-reader announcements remain unverified on a device.

## Milestones 07 and 08 — Configure Redux and typed navigation

Status: Committed together as `467d10e`.

- [x] Create the Redux Toolkit store, mount the React Redux provider, and infer typed selector and dispatch hooks.
- [x] Set up typed Login and Register routes, Home/Favourites/Profile tabs with Feather icons, and a country details route that receives only a country code.
- [x] Use a development-only navigation preview with temporary, in-memory Redux state. Exiting the preview returns to Login. The Login and Register placeholders precede the real authentication work.

### Verification

- `npm test` passed all 10 tests in three suites. Navigation tests cover registration, opening details with `LK` from either tab, tab switching, and returning to Login.
- `npm run lint`, `npm run typecheck`, and `npx expo install --check` passed. Expo Doctor passed all 20 checks.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-07-08` produced both Hermes bundles and included the Feather font.
- npm installation reported 22 moderate audit findings across the dependency tree and an optional watcher install-script warning.
- Native back gestures, icon rendering, and layout remain unverified on a device.

## Milestone 09 — Implement authentication validation

Status: Committed as `dcea2e3`.

- [x] Add typed Zod schemas for Login and Register. Login requires a username and password. Registration also checks names, username format, email syntax, minimum password length, and exact confirmation.
- [x] Trim surrounding whitespace from names, usernames, and email while preserving entered passwords and confirmation exactly.
- [x] Verify field-level errors, documented DummyJSON demo credentials, and normalized registration values with 13 focused Jest cases.

### Verification

- `npm test` passed all 23 tests in four suites.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- The schemas are ready for the upcoming forms. UI validation and API authentication are outside this milestone.

## Milestone 10 — Build the Login screen

Status: Committed as `ae579a6`.

- [x] Replace the Login placeholder with a responsive, scrollable form using the shared controls, React Hook Form, and the existing Zod schema.
- [x] Add inline validation, keyboard submission, password visibility, and a submit button that is disabled while the form is submitting.
- [x] Show the public DummyJSON demo credentials and link to Register. Valid submissions display the service status until authentication is connected. The development-only navigation preview remains available.

### Verification

- `npm test` passed all 25 tests in four suites, including Login validation, service-status feedback, password visibility, and navigation to Register.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed. Expo Doctor passed all 20 checks.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-10` produced both Hermes bundles.
- npm reported an optional watcher install-script warning.
- Native keyboard behavior, autofill, and layout at larger text sizes remain unverified on a device.

## Milestone 11 — Build the Register screen

Status: Committed as `7b13a50`.

- [x] Replace the Register placeholder with a six-field form using the existing registration schema. Show username and password requirements and field-level errors.
- [x] Clarify that DummyJSON simulates registration and direct users to the demo credentials on Login. Valid submissions display the registration service status.
- [x] Reuse the keyboard-aware layout across both auth screens and add an explicit return to Login.

### Verification

- `npm test` passed all 26 tests in four suites, including registration navigation, validation errors, and service-status feedback for valid input.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-11` produced both Hermes bundles.
- Native keyboard behavior, autofill, and layout at larger text sizes remain unverified on a device.

## Milestone 12 — Integrate the DummyJSON authentication service

Status: Committed as `fb09302`.

- [x] Add typed HTTPS requests for Login and simulated Register. Keep password confirmation out of the registration request and discard fields echoed by that endpoint.
- [x] Validate successful responses. Return the login profile and token pair separately, and return only the simulated registration ID.
- [x] Distinguish invalid credentials, registration rejection, rate limits, service failures, network errors, timeouts, and invalid responses. Requests use a ten-second timeout with no automatic POST retries.

### Verification

- `npm test` passed 36 tests in five suites, including ten authentication service cases.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- Live smoke requests from Node.js passed against `POST /auth/login` using public demo credentials and `POST /users/add` using synthetic data. The login returned a validated profile and both tokens, and registration returned a validated simulated ID. Response bodies and tokens were omitted from tool output.
- The service has yet to be wired to the mobile forms. Native networking and secure token storage are unverified.

## Milestone 13 — Implement authentication state

Status: Committed as `0c0718a`.

- [x] Add a Redux auth slice with signed-out, signing-in, and signed-in states and typed selectors for status and profile.
- [x] Whitelist profile fields when constructing the success action so extra fields such as passwords and tokens are excluded before dispatch.
- [x] Track the active request ID to ignore stale completions and clear the in-memory profile when the session is cleared.

### Verification

- `npm test` passed all 40 tests in six suites, including four auth state tests using the configured store.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- The new state is available in the store. The Login flow and navigation still use their existing behavior pending the secure session milestones.

## Milestone 14 — Add secure session storage

Status: Committed as `276896c`.

- [x] Save, read, and clear both tokens as a single versioned Expo SecureStore entry. The iOS entry is device-only and accessible while unlocked.
- [x] Validate the pair using the same schema as the Login response. Report missing entries, invalid saved data, and native failures distinctly.
- [x] Run storage operations in call order. Keep Expo's Android backup exclusions and disable the Face ID permission prompt.

### Verification

- `npm test` passed all 47 tests in seven suites, including seven mocked SecureStore cases.
- `npm run lint`, `npm run typecheck`, `npx expo install --check`, and `git diff --check` passed. Expo Doctor passed all 20 checks.
- Expo config introspection confirmed the Android backup rule references and the absence of an iOS Face ID permission description.
- npm reported 22 moderate audit findings, the same count as Milestone 08, and an optional watcher install-script warning.
- The app will call this service when Login is connected. Native storage and restart persistence remain unverified.

## Milestone 15 — Connect Login and secure session flow

Status: Committed as `3db8a42`.

- [x] Submit validated Login values to DummyJSON and keep the form busy through the response and token write.
- [x] Clear the form and publish the sanitized profile only after SecureStore saves the token pair. The authenticated navigation stack starts at Home.
- [x] Keep the user on Login with readable feedback when credentials are rejected or the token write fails.

### Verification

- `npm test` passed all 49 tests in seven suites. App tests cover rejected credentials, pending storage, successful Home routing, and storage failure with mocked network and native storage boundaries.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-15` produced both Hermes bundles.
- On-device sign-in and native storage remain unverified. Registration submission, startup session restoration, and logout are covered by upcoming milestones.

## Milestone 16 — Connect simulated registration

Status: Committed as `08ac117`.

- [x] Submit validated registration fields through DummyJSON. Prevent duplicate requests while the form is submitting.
- [x] Clear the registration form after a successful response and return to Login with a simulation confirmation and demo sign-in guidance.
- [x] Keep entered fields available for retry when DummyJSON rejects a request.

### Verification

- `npm test` passed all 50 tests in seven suites. App tests cover field validation, submission state, a successful redirect, and a rejected request.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-16` produced both Hermes bundles.
- The registration endpoint passed a live smoke test in Milestone 12. This milestone verified the app flow with a mocked network boundary. On-device submission remains unverified.

## Milestones 17–19 — Restore sessions, add logout, and model country data

Status: Committed together as `3b19eb1`.

- [x] Milestone 17. Check SecureStore before rendering navigation. Validate the access token against DummyJSON, renew it once if rejected, and clear invalid saved sessions. Preserve stored tokens after a transient validation failure and offer Retry.
- [x] Milestone 18. Show the signed-in name on Home and the account details on Profile. Sign-out clears the stored tokens and in-memory state before returning to Login. A failed deletion remains retryable on Profile.
- [x] Milestone 19. Define country summary and detail models and map countries.dev responses to validated identifiers, HTTPS flag URLs, and optional facts.

### Verification

- `npm test` passed all 59 tests in eight suites. Added cases cover restore, token renewal, rejected and malformed sessions, retry, logout, and country mapping.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-17-19` produced both Hermes bundles.
- Live DummyJSON checks confirmed `/auth/me` and `/auth/refresh` using the public demo account, with the same validated user ID before and after renewal. Tokens were omitted from output.
- Live countries.dev checks returned HTTP 200 for the projected `/countries` list and `/alpha/LK`. The list contained 250 unique alpha-2 codes in one response. The Sri Lanka record included a flag emoji, HTTPS PNG/SVG links, and the expected country details.
- Native restart persistence and sign-out remain unverified on a device. Country list and detail fetching in the app starts in Milestone 20.

## Milestone 20 — Configure the country RTK Query API

Status: Committed as `ac510ea`.

- [x] Register the countries API reducer and middleware. Expose separate hooks for the mapped list and ISO alpha-2 detail queries.
- [x] Normalize detail cache keys, validate mapped responses, and request public country data without authentication credentials.
- [x] Map request failures to readable errors. Use an eight-second timeout per attempt and one automatic retry for transient failures. Skip automatic retry for 404 and 429 responses.

### Verification

- `npm test` passed all 68 tests in nine suites, including nine country API tests.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- Live requests through the configured Redux store returned 250 countries and the separate Sri Lanka detail for `LK`.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-20` produced both Hermes bundles.
- The requests were verified through the store. The country screens still show placeholders until the upcoming UI milestones.

## Milestone 21 — Build reusable country cards

Status: Committed as `c8b5605`.

- [x] Display the country name and available capital and region facts in a themed card that allows the text to wrap.
- [x] Use Expo Image for cached flags and a Feather fallback for missing or failed images.
- [x] Make the card an accessible details action that passes only the country code. Use a clearly labelled Sri Lanka sample on Home until the live list is connected.

### Verification

- `npm test` passed all 71 tests in ten suites, including tests for the card's action, missing data, and failed flag images.
- `npm run lint`, `npm run typecheck`, `npx expo install --check`, and `git diff --check` passed. Expo Doctor passed all 20 checks.
- `npx expo export --platform android --platform ios --output-dir dist/milestone-21` produced both Hermes bundles.
- npm installation succeeded after retrying a connection reset and reported an optional watcher install-script warning.
- On-device flag rendering, caching, and layout at larger text sizes remain unverified.

## Milestones 22–26 — Build country discovery and details

Status: Committed together as `1d381d2`.

- [x] Milestone 22. Replace the Home sample with a live RTK Query list rendered in a virtualized FlatList keyed by country code.
- [x] Milestone 23. Show loading, retryable errors and an empty state. Pull to refresh and keep populated results visible when refresh fails.
- [x] Milestone 24. Search locally by name, capital, or code and filter by region. Show a distinct no-match state with a clear-filters action.
- [x] Milestone 25. Pass only the country code to the details route, fetch its detail independently, and show invalid-code and request errors.
- [x] Milestone 26. Display the flag and available facts, with localized formatting for population and area. Reuse the flag fallback on both screens.

### Verification

- `npm test` passed all 74 tests in ten suites. Updated app tests cover discovery loading, rate-limit feedback, retry, empty results, pull-to-refresh, retained results after a refresh failure, search, region selection, independent detail requests, detail retry, and invalid detail codes.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-22-26` produced both Hermes bundles.
- The live provider returned 250 countries at the Milestone 20 API check. The new screens were exercised with mocked responses. Native scrolling, refresh gestures, and flag rendering remain unverified on a device.
- Favourites remains a placeholder with a route back to Home. Its sample detail shortcut was retired once live Home navigation was available.

## Milestones 27–31 — Save and sync per-user favourites

Status: Committed together as `a98ef3f`.

- [x] Milestone 27. Add a Redux favourites slice keyed by country code, with selectors for selection and storage status.
- [x] Milestone 28. Add accessible bookmark controls to Home cards as separate touch targets from opening Country Details.
- [x] Milestone 29. Add a labelled favourite action to Country Details that reads and updates the same Redux state as Home.
- [x] Milestone 30. Save validated country summaries and timestamps under versioned account keys in AsyncStorage. Keep authentication tokens in SecureStore.
- [x] Milestone 31. Hydrate after login or session restoration, prevent writes before hydration, serialize storage operations by account, and clear the active collection at sign-out. If a save fails, restore the previous visible state and let the user try again.

### Verification

- `npm test` passed all 81 tests in 11 suites. New tests cover duplicate records, storage payloads and ordering, malformed data, hydration, account isolation, rollback, and shared Home and Details favourite controls.
- `npm run lint`, `npm run typecheck`, `npx expo install --check`, and `git diff --check` passed. Expo Doctor passed all 20 checks.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-27-31` produced both Hermes bundles.
- npm reported 22 moderate audit findings, the same count as Milestone 14, and an optional watcher install-script warning.
- Native restart persistence is still unverified. The Favourites tab will display the saved entries in Milestone 32.

## Milestones 32–36 — Build the Favourites tab and personal notes

Status: Committed together as `95a1a35`.

- [x] Milestone 32. Show saved country cards, a count, an empty state, note indicators, and separate detail and remove actions on the Favourites tab.
- [x] Milestone 33. Confirm removal when a favourite holds journal data. Cancelling preserves the record, and a failed storage write restores the favourite and its journal. The storage tests cover rehydration and account isolation.
- [x] Milestone 34. Extend stored favourites with optional note and photo filename fields while reading existing records. Updating a note preserves any photo filename.
- [x] Milestone 35. Add a multiline editor with a 300-character limit, visible count, and Save, Clear and Cancel actions.
- [x] Milestone 36. Save, edit, remove and restore notes per account. Keep the note accessible from a labelled saved country snapshot if live details fail.

### Verification

- `npm test` passed all 85 tests in 11 suites. New cases cover journal field validation, account isolation, edit and clear behavior, mock app remount, failed-write recovery, and cancel or retry during removal.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-32-36` produced both Hermes bundles.
- Tests exercised restart behavior using mocked native storage. Physical-device restart, keyboard behavior, and offline rendering remain unverified.

## Milestones 37–41 — Add photo controls, capture, and private draft storage

Status: Committed together as `298e466`.

- [x] Milestone 37. Show camera, gallery, preview, replacement and discard actions for favourites.
- [x] Milestone 38. Request camera access at the point of use. Offer Settings after permanent denial and use the gallery's selected-image grant without requesting broad access. On Android versions before 10, Expo ImagePicker can also request legacy write access when opening the camera.
- [x] Milestone 39. Select a single image from the gallery. Cancellation or failure preserves the current draft.
- [x] Milestone 40. Capture one still image and show actionable feedback if the camera cannot open or access is denied.
- [x] Milestone 41. Normalize images to JPEG with a 1,600-pixel maximum edge and a 3 MiB limit. Verify readable files in an app-private per-account document directory. Leaving Details discards the draft, and the first preparation for that account after relaunch sweeps abandoned generated drafts.

### Verification

- `npm test` passed all 98 tests in 14 suites. New tests cover permission denial, Settings, gallery and camera results, cancellation, replacement, file verification and cleanup, and late picker results after sign-out.
- `npm run lint`, `npm run typecheck`, `npx expo install --check`, and `git diff --check` passed. Expo Doctor passed all 20 checks.
- Expo config introspection confirmed the camera and photo usage descriptions, removal of microphone and broad Android photo-read permissions, and disabled iOS document sharing.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-37-41` produced both Hermes bundles.
- npm reported 22 moderate audit findings, the same count as Milestone 31, and an optional watcher install-script warning.
- Native picker behavior and actual photo file writes remain unverified on a device. If Android restarts the activity during the picker, reopen Details and choose the photo again. Saving the relative filename in the journal is Milestone 42.

## Milestones 42–46 — Persist journal photos and refine responsive layouts

Status: Committed together as `1006533`.

- [x] Milestone 42. Save each photo in a private account directory and store its relative filename in the corresponding country record. Resolve the photo when opening a saved journal after a session reload.
- [x] Milestone 43. Copy and verify the replacement, write its reference, then delete the old file. Keep the saved photo and the draft available for retry if the write fails.
- [x] Milestone 44. Remove the photo reference before deleting its file. Removing a favourite with a journal requires confirmation. Cleanup keeps files that another entry still references.
- [x] Milestone 45. Show recovery actions for missing or unreadable photos, continue to offer device Settings on permanent camera denial, and prevent a pending photo operation from applying to a different account. Reconcile unreferenced generated files after successful metadata hydration.
- [x] Milestone 46. Stack journal actions on narrow screens and at large text sizes. Cap list widths on larger screens, allow button labels to wrap, and retain 48-unit targets.

### Verification

- `npm test` passed all 108 tests in 15 suites. The new tests cover photo persistence after session rehydration with mocked native storage, replacement and removal failures, missing files, cleanup order, an account switch during a photo save, and responsive layouts with simulated window sizes and font scales.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-42-46` produced both Hermes bundles.
- Physical-device photo capture, process restart, keyboard layout, and screen-reader behavior remain unverified.

### Device checks to run

1. Run `npm start` and open the app. Save a country, add a note, and attach a gallery photo. Fully close and reopen the app, then open that country from Favourites and check both the note and the photo.
2. Replace the photo using the camera, restart, then remove the photo and restart again. Check that the note is still present. Add a photo again and test both cancelling and confirming favourite removal.
3. Deny camera access and check the Settings action when access has been permanently denied. Cancel the gallery picker and check that the saved photo remains visible.
4. Try a narrow phone and a larger display, with large system text and TalkBack or VoiceOver enabled. Check that photo and note actions are labelled, reach every action, and confirm that the multiline note editor and its Save and Cancel buttons can be reached with the keyboard open.

## Milestones 47–51 — Optimize country lists and verify recovery

Status: Code and automated checks committed as `57b09c2`. Milestone 51 device execution is pending.

- [x] Milestone 47. Inspected Home and Favourites list rendering. Stable navigation callbacks and memoized cards let unchanged rows skip parent-driven renders. Flags retain their existing sizes and memory/disk cache. Detail flags receive higher loading priority than thumbnails. No timing benchmarks were collected. [Expo Image loading priority](https://docs.expo.dev/versions/v58.0.0/sdk/image/#priority)
- [x] Milestone 48. Verify secure sign-out retry, preservation of account favourites after sign-out, recovery from a native storage read error, and rejection of late hydration from a previous account.
- [x] Milestone 49. Verify that an oversized note cannot overwrite storage and that camera denial or gallery cancellation preserves a saved attachment. The existing suite also covers replacement rollback, missing files, and metadata-first deletion.
- [x] Milestone 50. Show a cached country summary while loading details or recovering from network, timeout, or service failures. The cached-summary lookup does not start another list request. Keep the journal open through a failed favourite-removal write so draft edits remain available.
- [ ] Milestone 51. Record actual device results for process restart, the camera and gallery, and small- and large-screen interaction.

### Verification

- `npm test` passed all 113 tests in 15 suites. Native storage, camera and gallery interactions, and network failures were exercised with mocks.
- `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `npx expo export --platform android --platform ios --output-dir dist/milestones-47-51` produced Hermes bundles for both platforms.
- This Windows workspace had no Android SDK platform tools or emulator available, and no connected mobile test target was detected. Native restart, actual photo capture and selection, and keyboard and assistive-technology checks remain pending on both platforms.

### Device checks

1. Run `npm start` and open TerraTrail on the test device. Sign in, save a country, and add a note and a gallery photo. Fully close the process, relaunch, and check both attachments from Favourites.
2. Replace the photo using the camera, relaunch again, then remove only the photo. Deny camera permission and cancel gallery selection in separate runs. Record what happens to the saved entry and any draft.
3. Load Home while online, turn off connectivity, and open an unsaved country whose details have never been opened. Verify that its list summary appears. Restore connectivity and tap **Retry** to load the full details.
4. Use a narrow and a large display with increased system text. With TalkBack or VoiceOver enabled, verify the journal controls and reach Save and Cancel while the multiline editor's keyboard is open. Record each result with the platform, OS version, device model, and date.

## Milestones 52–56 — Prepare submission materials

- [x] Milestone 52. The [README](../README.md) includes setup, public demo credentials, registration limits, architecture, the country API rationale, storage choices, and verification results.
- [ ] Milestone 53. The [capture list](SUBMISSION.md#screenshots) and README sections are ready. The five actual app screenshots and three student-authored decisions are pending.
- [ ] Milestone 54. [AI_USAGE.md](../AI_USAGE.md) records Codex assistance and the student’s actual correction to generated Git handoff instructions. Student approval is pending.
- [x] Milestone 55. The [submission guide](SUBMISSION.md) includes a 2-minute-55-second narration outline, recording steps, and the remaining checks. Recording the actual video is pending.
- [ ] Milestone 56. The rubric and handoff review are documented. An unauthenticated GitHub API request returned HTTP 200 and confirmed public visibility and default branch `main`. The local history had 25 commits before this handoff. Final submission remains pending the device evidence and student review.

### Final local verification

- On Windows with Node.js 26.13.1 and npm 11.20.0, `npm test` passed all 113 tests in 15 suites. `npm run lint`, `npm run typecheck`, and `git diff --check` passed.
- `package-lock.json` is tracked. Ignore rules cover local environment files, Expo caches, and generated builds.
- No app code or dependencies changed in this batch. Android and iOS export evidence is recorded above for `57b09c2`. No Android or iOS runtime was available to capture screens or rerun the open native checks.

## Interface refresh

- Added coastal artwork, revised aqua and amber colors, and clearer primary and secondary actions. Home now supports quick search, horizontally scrollable region filters and a filtered country count. Login can fill the demo credentials without submitting, and Favourites preview links back to sign-in.
- `npm test` passed 114 tests in 15 suites, including verification that filling demo credentials does not start a network request. Lint and strict TypeScript passed.
- The Expo export to `dist/ui-refresh` produced Android and iOS Hermes bundles with the bundled coastline asset.
- Updated device screenshots are pending.

## Browser session storage fix

- The initial session check called `SecureStore.getItemAsync` on web. The browser has no native SecureStore read method, so the storage wrapper reported “Could not read the saved session” and session bootstrap kept the login navigator hidden.
- Expo selects an in-memory token backend on web and the existing device-only SecureStore backend on Android and iOS. Both use the same token validation, operation queue, and DummyJSON sign-in and sign-out flow. A full browser reload clears the in-memory session. Browser authentication never writes tokens to AsyncStorage or localStorage.
- For browser development, run `npx expo start --web`. Sign in with the demo account, open Home and Profile, sign out, then sign in again and refresh the page. Refresh should return to Login. Android and iOS remain the primary targets.
- All 120 tests in 16 suites, lint, and TypeScript passed. Tests use the web backend to exercise startup, validation, reload, sign-in, navigation and sign-out. Authentication requests are mocked in Jest.
- Expo web export succeeded, the development server returned HTTP 200, and DummyJSON accepted a CORS preflight for the Login POST from localhost. Interactive browser testing remains pending because browser automation was unavailable.

## AtlasKeeps visual identity

- Renamed the displayed app to AtlasKeeps and applied the atlas-and-compass artwork to the launcher, Android adaptive icon, splash screen, browser favicon and Login.
- Reused the logo palette for indigo text and action surfaces, mint selection states, and coral accents. Shared buttons use translucent surfaces or an inset highlight to give a glass finish on web and mobile.
- The bottom tabs keep their labels and use a mint active indicator, safe-area spacing and extra height for large text. Forms and scrollable screens use smaller gutters on narrow or large-text layouts. The password toggle sits inside the field, and the Home banner leaves more room for country results.
- The Expo slug, Android and iOS application identifiers, and saved-data keys retain their existing values to preserve app and data continuity.
- All 123 Jest tests across 16 suites passed, including gutter checks at 320 and 390 logical pixels and with enlarged text. ESLint, the TypeScript source check, and `git diff --check` passed. Expo exported Android, iOS and web JavaScript bundles and generated the browser favicon. Physical-device layout and launcher checks remain pending.

## Discovery and journal interactions

- Adapted the supplied report's first-use guide, collection previews and account summary for AtlasKeeps. The optional Home guide connects to search and Favourites. Saved countries show a short journal preview and a shortcut to their journal. Profile counts countries, notes and photos from the current account's loaded entries.
- The Login form uses a layered surface with AtlasKeeps' glass styling. The supplied report's images and screen artwork were used for reference only.
- All 124 tests passed across 17 suites. The guide flow, journal shortcut, TypeScript source check, lint, and Expo web export passed. Visual review on a physical phone remains pending.

## Advanced UI audit

| Milestone | Existing implementation and remaining work |
| --- | --- |
| A01 | Shared palette, type, controls and responsive spacing were in place. The refinement below completes the A01 code changes. |
| A02 | AtlasKeeps already has an icon, splash artwork and a displayed name. Branded session loading and recovery screens and a reduced-motion entrance remain. |
| A03 | Shared coastal artwork and cached country flags exist. The real-destination registry, credits and optimized destination imagery remain. |
| A04–A05 | Scrollable authentication forms, DummyJSON, validation, demo fill and a Login password toggle exist. Immersive layouts, registration suggestions and the remaining form refinements are pending. |
| A06–A07 | Search, region filters, country cards, retry and independent details requests work. Verified featured destinations and the richer facts layout depend on the design and photography work. |
| A08–A09 | Notes and photos persist locally. Details and Favourites expose the journal and saved previews. A focused editor, photo viewer and remaining discard or removal safeguards are pending. |
| A10–A11 | Profile counts and an optional three-step guide exist. The persisted, replayable first-use flow and appearance controls remain. |
| A12–A14 | Labeled tabs, safe areas, and automated coverage exist. Microinteractions, persistent Light/Dark/System mode, and final device accessibility and performance checks are pending. |

## A01 — Premium theme and typography

Status: Awaiting student review.

- Refined the centralized light theme with an ivory, sage and sand canvas around AtlasKeeps' existing indigo identity. Screen headings use platform serif fonts with scalable text. Labels and body text use the existing system font.
- Added a subtle shared background gradient with a solid ivory base. Buttons, input fields, saved-entry cards and bottom navigation use opaque surfaces. The layered authentication panel retains a translucent surface.
- Applied visual hierarchy, consistency, readability and clear press and disabled feedback while retaining 48-unit button targets. No assets or dependencies were added.
- All 133 tests in 18 suites passed, including nine palette contrast checks. ESLint, the TypeScript source check and `git diff --check` passed. Expo exported Android, iOS and web JavaScript bundles. Visual and screen-reader testing on a physical device is pending.
- Next milestone after review: A02, build on the existing identity with branded session restoration and startup feedback.

## R01 — TerraTrail branding and preview corrections

Status: Awaiting student review.

- Audited the working tree at `C:\Users\Chathuni\Desktop\terratrail`. The outstanding changes included the AtlasKeeps display name, an opt-in preview helper that Login and the root navigator did not use, and a native-only URL check in the photo picker. The active source explains those issues without requiring a stale bundle.
- Restored TerraTrail in Expo display metadata, the launcher, splash, favicon, in-app logo and public documentation. The original TerraTrail artwork is reused.
- Wired both Login and the root navigator to the same explicit development-only preview flag. Release builds and ordinary development sessions require sign-in. Home uses “1 country” and plural labels for all other counts.
- Traced the Chrome photo error to Expo ImagePicker returning a `blob:` URI. The existing picker accepts native `file:` and `content:` URIs and rejects the browser selection before persistent storage. Browser Details now explains that photos are managed on Android or iOS and keeps the note workflow available. Browser Favourites skips native thumbnail lookups. A browser-compatible photo backend and the journal redesign remain R07.
- Existing forms, search, independent country queries, saved previews and the optional guide provide foundations for R02–R10. The photographic screen layouts and verified destination image registry are still pending. Motion, accessibility and device verification remain R11–R12.
- Chrome automation was unavailable. For visual review, start a fresh session with `npx expo start --web --clear` from this repository. In Chrome device mode at 360 × 800 and 412 × 915, check Login branding, sign in, test zero, one and multiple search results, and open a saved country's journal. Verify photo capture and restart persistence on a physical Android or iOS device.
- All 135 tests in 18 suites, lint, TypeScript and `git diff --check` passed. A fresh Metro server started with `--clear` returned HTTP 200 for the page and web bundle, and the bundle contained the R01 branding and browser journal message.

## R02–R05 — Photographic Login, Registration and Home

Status: Awaiting student review.

- Login and Registration share a scrollable, responsive layout with full-width photography. Registration suggests editable usernames from the entered names and retains existing validation, password confirmation and simulated sign-up.
- Home uses a compact greeting, search with an inline clear action, horizontal region filters and featured destination cards backed by country records. Featured cards preserve the existing detail and bookmark actions and give way to search and region results.
- Four bundled photos cover Ella, Lago di Braies, Sigiriya and Mount Fuji. [Photo credits](PHOTO_CREDITS.md) records each source and license.
- All 137 tests across 18 suites, ESLint and the TypeScript source check passed. Expo exported Android, iOS and web bundles containing all four photos. Browser visual inspection was unavailable, and physical-device review is pending.
- For visual review, run `npx expo start --web --clear` and try Login, Registration and Home at 360 × 800 and a wider viewport. In Expo Go, check opening the forms with the keyboard visible and browse the featured cards.

Next milestone after review: R06, the country details redesign.

### R07 follow-up — Browser travel photo attachments

Status: Awaiting student review.

- Enabled file selection, draft preview, save, replacement, removal and Favourites thumbnails on web. Browser images are resized and encoded as JPEG, then stored in IndexedDB under the signed-in account. Android and iOS keep their existing camera, gallery and filesystem implementation.
- Browser attachments are local to the current browser and site. To test, save a country, choose and save a photo, refresh, sign back in with the same account, then verify preview, replacement and removal.
- All 139 tests across 19 suites passed, including IndexedDB save, account isolation, deletion and retry tests. ESLint, the TypeScript source check and `git diff --check` passed. Expo exported Web, Android and iOS bundles. A live browser upload and a physical-device camera check remain pending.

## Reference-guided interface refresh

Status: Awaiting student review.

- Reviewed the supplied Cloveleaf archive as a design reference. TerraTrail uses its own travel photography, glass account panels, clearer action hierarchy, a labelled tab bar, and consistent destination and journal headers across Login, Registration, Home, Details, Favourites, Journal and Profile.
- Added a **Use demo account** action that fills the public DummyJSON credentials. Selecting **Sign in** submits the form through the existing DummyJSON flow. An explicitly configured classroom account still uses manual entry. Registration explains the existing temporary profile behaviour.
- All 142 Jest tests across 21 suites passed, including demo autofill and submit, session restoration, favourite storage and journal editing. ESLint, the TypeScript source check and `git diff --check` passed. Expo exported web, Android and iOS bundles. A live DummyJSON sign-in and visual browser and device checks remain pending.
- For manual review, run `npx expo start --web --clear`. Verify Login at phone and desktop widths. Sign in, open a featured country, save it, open its journal from Favourites, and switch between Light and Dark in Profile. Check the forms with the keyboard open and test camera capture in Expo Go.
