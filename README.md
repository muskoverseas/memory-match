# Musk Memory

A casual memory-matching card game for Android by Musk Overseas, built with React Native and Expo. Turn over two cards, remember where they were, and find every pair.

The game was released as **Memory Match** (version 1.0.0) and is renamed **Musk Memory** from version 1.1.0, the World Trip update. The Android package name, `com.muskoverseas.memorymatch`, the saved-data keys (`memoryMatch.*`) and the privacy policy address keep the old name on purpose: changing any of them would break updates, saved progress or the link inside the released app.

- **Google Play:** https://play.google.com/store/apps/details?id=com.muskoverseas.memorymatch (version 1.0.0, listed as Memory Match until 1.1.0 is released)
- **Privacy policy:** [docs/privacy-policy.html](docs/privacy-policy.html)

<p align="center">
  <img src="assets/device-screenshots/home.png" width="200" alt="Home screen" />
  <img src="assets/device-screenshots/game-playing.png" width="200" alt="Gameplay" />
  <img src="assets/device-screenshots/win.png" width="200" alt="Win screen" />
</p>

*Screenshots are from version 1.0.0, under the old name. The World Trip update below is built but not yet released.*

## Game modes

### World Trip (next update)

A 60-stage journey of flag matching through five parts of the world: Asia, Europe, The Americas, Africa, and Australia & Oceania. Each region has 12 stages, and each stage features one country.

- **Stars:** every cleared stage earns 1 to 3 stars, based on how few turns it took (180 in total).
- **Passport:** the first clear of a stage adds that country's stamp to the passport (60 in total).
- **Fun facts:** each clear shows a one-line fact about the country, with a picture.
- **Level map:** a scrolling map with a mascot that hops to the next stage, and a landmark per region that turns from grey to colour when the region is finished.
- **Nickname:** asked once before the first trip, and saved only on the device.
- **Progress is saved** on the device between sessions.

Every region repeats the same ladder of stage types:

| Place | Type | Pairs | Rule |
|---|---|---|---|
| 1, 2, 4, 6, 10, 12 | Match the flags | 3, 4, 6, 8, 10, 12 | Find every pair |
| 3, 8 | Look first, then match | 6, 8 | All cards show for a few seconds first |
| 5, 9 | Match flag to name | 6, 8 | One card is a flag, its pair is the country's name |
| 7 | Limited turns | 8 | 24 turns at most |
| 11 | Beat the clock | 10 | 90 seconds |

### Quick Game

The original mode: a single board of shape cards.

| Difficulty | Grid | Pairs |
|---|---|---|
| Easy | 4 × 3 | 6 |
| Medium (default) | 4 × 4 | 8 |
| Hard | 4 × 6 | 12 |

- Optional time limit (Off / 60s / 90s / 120s / 180s).
- Best time and fewest moves are kept per difficulty.

## Other features

- **Sound effects and music:** separate switches in Settings. Effects are on by default; music is off by default and pauses when the app leaves the screen.
- **Reduce Motion:** stops the continuous motion (rocking globe, pulsing stage, bobbing mascot) and swaps card flips for a quick fade.
- **Themes:** Light, Dark or Auto (follows the phone).
- **Reset options:** World Trip progress and Quick Game records can be cleared separately in Settings.
- **Ads (next update):** a full-screen ad after every third finished round, never during play. Release builds use the real AdMob ids; development builds always show Google's test ads, so tapping an ad while testing is safe. Settings are at the top of `src/services/ads.ts`; the AdMob app id is in `app.json`.
- **No account:** no backend and no in-app purchases. The microphone permission that the audio library would add is blocked in `app.json`.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 57 (managed), React Native 0.86, React 19 |
| Language | TypeScript (strict) |
| Navigation | `@react-navigation/native-stack` |
| Animation | `react-native-reanimated` 4 |
| Audio | `expo-audio` |
| Ads | `react-native-google-mobile-ads` (AdMob) |
| Storage | `@react-native-async-storage/async-storage` |
| Icons and font | `@expo/vector-icons` (Ionicons), Poppins |
| Testing | Jest (`jest-expo`) and `@testing-library/react-native` |
| State | React state and Context providers; no Redux or Zustand |

## Project layout

```
src/
  game/         Pure rules, no React imports
    deck.ts, match.ts   Deck shuffling and the matching rules engine
    countries.ts        The 5 regions, 60 countries and their fun facts
    stages.ts           The 60 stages, stage types and the star rule
  hooks/
    useGame.ts          Quick Game state, mismatch timer, time limit
    useStageGame.ts     World Trip stage state (peek, turn limit, clock)
    useTripProgress.tsx Saved nickname, stars and stamps
    useGameSettings.tsx Saved difficulty, time limit, sound, music, bests
    useBoardSounds.ts   Plays flip, match, mismatch and tick sounds
    useTimer.ts         A generic stopwatch
  services/
    storage.ts          Saved values on the device
    sound.ts            Sound effects and looping music
  theme/        Design tokens, light/dark colours, and the two files that
                map ids to artwork (gameAssets.ts, tripAssets.ts)
  components/   Cards, board, header, stats bar, stars, fact card, flags
  screens/      Home, Welcome, TripMap, Stage, Passport, Game, Win,
                TimeUp, Settings
  navigation/   RootNavigator.tsx
assets/game/    Artwork, flags, fact pictures and sounds
scripts/        Python helpers that cut supplied art sheets into game files
docs/           Privacy policy, QA test cases, licence records
store/          Play Store listing text and graphics
```

The rules in `src/game/` have no dependency on React, so they are tested as plain functions. Hooks own timers and React state; screens and components only present.

## Run

```bash
npm install
npm start
```

The ads library contains native code, so the app no longer opens in Expo Go. Build the development app once, install it on a phone or emulator, and `npm start` then connects to it:

```bash
eas build --platform android --profile development
```

The browser preview (`npm run web`) still works; it runs without ads.

Type check and tests:

```bash
npx tsc --noEmit
npm test
```

There are 45 tests in 6 suites, covering the rules, hooks, storage and the Settings screen.

Manual test cases for a tester are in [docs/qa-test-cases.md](docs/qa-test-cases.md).

## Build

Production builds go through EAS Build (profiles are in `eas.json`):

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview      # installable APK
eas build --platform android --profile production   # AAB for Google Play
```

The sound effects are Ogg Vorbis files, which Android plays and iOS does not. They would need converting before an iOS release.

## Asset credits and licences

| Asset | Source | Licence | Details |
|---|---|---|---|
| Flags | Flagpedia (flagcdn.com) | Public domain | [assets/game/flags/SOURCE.md](assets/game/flags/SOURCE.md) |
| Sound effects | Kenney (kenney.nl) | CC0 | [assets/game/sounds/SOURCE.md](assets/game/sounds/SOURCE.md) |
| Music | "Play Time - Fun Upbeat Gaming Birthday Music" by FASSounds, from Pixabay | Pixabay Content License | [assets/game/sounds/SOURCE.md](assets/game/sounds/SOURCE.md), certificate in [docs/licences](docs/licences) |

The code is under the MIT licence; see [LICENSE](LICENSE).
