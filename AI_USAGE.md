# AI usage

I used ChatGPT and OpenAI Codex while developing TerraTrail for IN3210 Assignment 2. I selected the features to work on, supplied design references and shared screenshots from my Android device. Codex helped me organise the project, wrote and revised application code, generated tests, investigated failures and drafted parts of the README and development notes.

## Country discovery and navigation

I wanted users to be able to find a country by name, capital or country code and then open its details. Codex helped me separate the country list from the details request. The app passes a country code through React Navigation and uses RTK Query to fetch the corresponding record from countries.dev.

This approach means a user can open Sri Lanka from Home or Favourites using the same country code. It also means the details request can fail even when the list has loaded successfully. Codex helped add tests for that situation and for retrying the request.

## A change I made to an AI suggestion

An earlier AI-assisted implementation included a **Use demo account** button that automatically filled in the public DummyJSON credentials. This did not fit the classroom configuration, where users were expected to enter the configured credentials manually.

I decided to remove the autofill option in commit `06b9a73`. With AI assistance, I revised the sign-in flow so that classroom mode checks the credentials entered by the user before contacting DummyJSON. If those credentials pass the local check but DummyJSON rejects them as invalid, the app retries with the public demo account. A successful retry opens the public demo profile. Network errors remain visible to the user.

This change helped me understand the difference between input validation, authentication failures and network errors. It also showed me why I need to review AI-generated suggestions against the requirements of each sign-in mode.

The [sign-in test](__tests__/App.test.tsx) simulates both responses and checks which credentials are sent on each attempt and whether the resulting tokens are saved.

Commit `6544113`

```text
fix classroom demo sign-in fallback and add authentication tests
```

## Favourites and the travel journal

For my assignment twist, I wanted users to save a short note and a photo with each favourite country. Codex helped implement the note editor, camera and gallery selection, and local storage. On Android and iOS, the app stores the photo in its own directory and saves the filename alongside the note in AsyncStorage.

One issue was what should happen if a user replaces a photo and the update fails. Deleting the original first could leave the journal without a working photo. The app saves the replacement and updates the journal record before removing the old file. Codex also helped write [tests for photo replacement and failed updates](__tests__/JournalPhoto.test.tsx).

## Profile, appearance and travel photography

I supplied screenshots and the Cloveleaf project as design references. Codex helped adapt the layout ideas to TerraTrail’s sign-in, registration and discovery screens. The Profile screen shows totals for saved countries, notes and photos. It also lets users choose Device, Light or Dark and remembers that preference after restart.

I used OpenAI’s image generation tool for the [coastal artwork](assets/coastal-hero.jpg) and the earlier [AtlasKeeps icon](assets/atlaskeeps-icon.png), which was adapted for Android. The photographs of Ella, Sigiriya and other destinations are credited separately in the [photo credits](docs/PHOTO_CREDITS.md).

## README and screenshot verification

I provided the assignment brief and 17 Android screenshots. Codex helped organise the captures into light and dark mode galleries, explain the state management and storage decisions, and check the local links in the README. The screenshots show the travel journal, but they do not include a separate view of the country facts screen.

Commit `04a24ed`

```text
improve TerraTrail README and add light and dark mode app screenshots
```

## Testing and review

Codex ran automated checks during development. The [development log](docs/DEVELOPMENT_STATUS.md) records 142 passing Jest tests across 21 suites for the earlier demo sign-in build, along with lint, TypeScript and Expo export checks. That result predates the classroom sign-in fix. The sign-in tests use simulated responses, so they cannot confirm that the live service accepts a given account. Camera permissions and persistence after a full restart also need to be checked on a physical device.
