# TerraTrail submission checklist

**IN3210 Mobile Applications Development · Assignment 2 · Student index 234098**

## Demo outline

Target **2 minutes 55 seconds** of narrated app and code footage. Use the public demo account and a journal with sample content. Prestage a second note and photo to make the edit and removal demonstration quick.

| Time | Show on screen | Narration prompts |
| --- | --- | --- |
| 0:00–0:20 | Login, then Home | Introduce the Travel & Countries domain and Personal Notes & Photos twist. Sign in using the public demo account. |
| 0:20–0:40 | Home filter, Country Details and bookmark | Search for a country, open its live details and save it to Favourites. |
| 0:40–1:15 | Saved country with a note and photo, followed by a process restart | Enter a short note, choose a gallery photo and tap **Save photo**. Fully close and reopen the app. Show the same favourite, note and photo after relaunch. |
| 1:15–1:40 | Journal edit and delete | Edit the note, take a replacement photo and save it. Remove the photo and show that the note remains. Explain the permission fallback briefly. |
| 1:40–2:10 | Typed routes, authentication and country requests | Open [navigation types](../src/navigation/types.ts), [auth service](../src/features/auth/authService.ts), [SecureStore wrapper](../src/features/auth/sessionStorage.ts), and [country API](../src/features/countries/countriesApi.ts). Explain simulated registration and the separate alpha-2 detail request. |
| 2:10–2:40 | Favourites storage and photo lifecycle | Open [favourites storage](../src/features/favourites/favouritesStorage.ts), [photo storage](../src/features/journal/photoStorage.ts) and [favourites sync](../src/features/favourites/favouritesSync.ts). Explain why the app copies the picture out of cache and writes the new reference before deleting the previous file. |
| 2:40–2:55 | Tests and limitations | Show a real `npm test` summary and [replacement and rollback tests](../__tests__/JournalPhoto.test.tsx). Mention that journals stay on the device. |

## Screenshots

Capture these screens from the running app using sample content. Save the image files under `docs/screenshots/`, then link them from the [README Screenshots section](../README.md#screenshots) with descriptive alt text.

| File | Capture |
| --- | --- |
| `login.png` | Login with the username and password fields visible and no personal credentials entered |
| `home.png` | Home with country rows, search and region filters |
| `details.png` | Country Details with the flag and facts visible |
| `favourites.png` | Favourites with at least one saved country |
| `journal.png` | The saved note and photo on the same country’s Details screen |

## Rubric evidence

| Criterion | Evidence | Status |
| --- | --- | --- |
| Authentication and validation · 15 | [Auth service](../src/features/auth/authService.ts), [form schemas](../src/features/auth/schemas.ts), [SecureStore tests](../__tests__/SessionStorage.test.ts) | Earlier live demo API checks and automated coverage |
| Navigation · 10 | [Typed routes](../src/navigation/types.ts), [root navigator](../src/navigation/RootNavigator.tsx), [app tests](../__tests__/App.test.tsx) | Automated coverage |
| API integration and display · 15 | [RTK Query API](../src/features/countries/countriesApi.ts), [mapping](../src/features/countries/countryMapper.ts), [API tests](../__tests__/CountriesApi.test.ts) | Earlier live list/detail checks and automated coverage |
| State and persistence · 15 | [Redux store](../src/app/store.ts), [favourites storage](../src/features/favourites/favouritesStorage.ts), [persistence tests](../__tests__/Favourites.test.ts) | Automated storage coverage. Native restart pending |
| Notes and photos · 10 | [Note editor](../src/features/journal/PersonalNote.tsx), [photo controls](../src/features/journal/JournalPhoto.tsx), [photo lifecycle tests](../__tests__/JournalPhoto.test.tsx) | Automated lifecycle coverage. Native camera and gallery checks pending |
| UI and responsiveness · 10 | [Theme](../src/shared/theme/lightTheme.ts), [responsive layout tests](../__tests__/ResponsiveActions.test.tsx) | Simulated sizing and font scaling. Keyboard and screen-reader checks pending on device |
| Quality · 15 | [Test scripts and dependencies](../package.json), [verification log](DEVELOPMENT_STATUS.md) | 113 passing tests, lint and strict TypeScript |
| Git and documentation · 5 | [README](../README.md), [lockfile](../package-lock.json), [AI usage](../AI_USAGE.md) | Public repository verified. Screenshots, student decisions and AI record approval pending. Local history contains 25 commits before this handoff, below the requested 50–60 |
| Demo video · 5 | [Demo outline](#demo-outline) | Recording and submission pending |

## Final handoff

- [x] Check GitHub repository visibility and default branch. The unauthenticated GitHub API returned HTTP 200 with public visibility and `main` as the default branch. [TerraTrail repository](https://github.com/chathunijanadhi/terratrail)
- [x] Verify that `package-lock.json` is tracked and review local ignore rules for generated builds and local environment files.
- [x] Rerun tests, lint and TypeScript. See [development status](DEVELOPMENT_STATUS.md) for checks and native limitations.
- [ ] Run the [device checks](DEVELOPMENT_STATUS.md#device-checks) and record the device, OS, date and outcome for each.
- [ ] Add the five app screenshots, write three student explanations in the README, and review [AI_USAGE.md](../AI_USAGE.md) for accuracy.
- [ ] Record the narrated video and check that it is at most three minutes.
- [ ] Review the submission files, then commit and push manually. Open the GitHub repository while signed out and confirm the final README, source, lockfile, images and AI record are visible. Submit the public repository and demo links through the course’s submission channel.
