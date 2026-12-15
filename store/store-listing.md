# Musk Memory – Google Play store listing

For version 1.1.0, the World Trip update. The game was listed as "Memory Match: Brain Game" for
version 1.0.0.

Nothing here reaches Google Play by itself. Copy each block into **Play Console → Grow users →
Store presence → Store listings** (the default listing), save, and send the changes for review from
**Publishing overview**. Send them together with the 1.1.0 release, so that the store and the
installed app change name at the same time.

The name under the icon on the phone is separate: it is `name` in `app.json` and changes when
players install 1.1.0. The package name, `com.muskoverseas.memorymatch`, does not change, so the
store link, installs, ratings and reviews all carry over.

## App name (30 max)

```
Musk Memory
```

## Short description (80 max)

```
Match flags, travel the world and train your memory. Colorful, calm, offline.
```

## Full description (4000 max)

```
Musk Memory is a bright, friendly card-matching game that takes your memory on a trip around the world.

Flip two cards. If they match, they stay face up. If not, they flip back over, so remember where everything is!

★ NEW: WORLD TRIP
• 60 stages across Asia, Europe, the Americas, Africa, and Australia & Oceania
• Match the flags of 60 countries
• Earn up to 3 stars on every stage – 180 to collect
• Fill your passport with a stamp for each country you clear
• Learn a fun fact about every country, with a picture
• Follow your mascot along the map and bring each region's landmark to life

★ STAGES WITH A TWIST
• Look first – see every card for a few seconds, then match from memory
• Flag to name – pair each flag with its country's name
• Limited turns – clear the board before your turns run out
• Beat the clock – find every pair in 90 seconds

★ QUICK GAME
One board of colorful shapes whenever you want a short break.
• Easy – 6 pairs (4 × 3)
• Medium – 8 pairs (4 × 4)
• Hard – 12 pairs (4 × 6)
• Play relaxed with no timer, or set a limit of 1, 1½, 2 or 3 minutes
• Your best time and fewest moves are saved for each size

★ MADE TO FEEL GOOD
• Cheerful brain mascot and smooth card-flip animations
• Sound effects and music, each with its own switch
• Light, Dark or Auto theme
• Reduce Motion option for calmer play

★ PLAY YOUR WAY
• Play offline – no Wi-Fi needed
• No account or sign-up; your progress stays on your phone
• Ads only between rounds, never during play

Great for a short brain break, a coffee-time puzzle, or keeping your mind sharp. A sharper mind is a happier you. Find every pair!

Musk Memory was previously called Memory Match.
```

## What's new in 1.1.0 (release notes, 500 max)

Paste into the release itself: **Play Console → Test and release → Production → Create new
release → Release notes**.

```
Memory Match is now Musk Memory, with a new look and a new adventure!

• New World Trip mode: 60 flag-matching stages across five parts of the world
• Earn stars, collect passport stamps and learn a fun fact about every country
• New stage types: look first, flag to name, limited turns and beat the clock
• Sound effects and music
• Quick Game, the original mode, is still here
• The game now shows ads between rounds, never during play
```

## Other listing fields

| Field | Value |
|---|---|
| App category | Game → Puzzle |
| Tags | Puzzle, Memory, Brain games, Casual, Offline |
| Contains ads | Yes (Google AdMob; full-screen ads between rounds) |
| In-app purchases | No |
| Privacy policy URL | `https://muskoverseas.github.io/memory-match/privacy-policy.html` (no change; the page shows the new name once this branch is merged) |
| App icon (512×512) | `store/play-icon-world-trip-512.png` |
| Feature graphic (1024×500) | `store/feature-graphic-world-trip-titled.png` |
| Phone screenshots | The eight files in `store/screenshots/`, uploaded in number order (see the list below) |

## Phone screenshots

Taken from the 1.1.0 app on 14 Dec 2026, each a 1080 × 2116 PNG. Upload them in this order; the
first three are the ones most people see without scrolling.

| # | File | What it shows |
|---|---|---|
| 1 | `store/screenshots/1-home.png` | Home screen with the "MUSK MEMORY" title |
| 2 | `store/screenshots/2-world-trip-map.png` | The Asia map, mascot beside stage 7 |
| 3 | `store/screenshots/3-flag-stage.png` | Stage 6, matching flags |
| 4 | `store/screenshots/4-flag-to-name.png` | Stage 5, matching a flag to its name |
| 5 | `store/screenshots/5-stage-cleared.png` | "Stage cleared!" with 3 stars, a new stamp and a fun fact |
| 6 | `store/screenshots/6-passport.png` | Passport with 10 of Asia's 12 stamps |
| 7 | `store/screenshots/7-quick-game.png` | Quick Game, 4 × 4 board |
| 8 | `store/screenshots/8-settings-dark.png` | Settings in the dark theme |

The version 1.0.0 screenshots they replace are in the git history.

## Before sending for review

- The real AdMob ids are in the app (app id in `app.json`, interstitial unit in
  `src/services/ads.ts`). AdMob's app-ads.txt check and app review were still pending on
  15 Dec 2026; until they pass, AdMob serves few or no ads and the game simply carries on without them.
- Submit the "contains ads" and data safety answers below with the 1.1.0 release.

## Data safety form answers

The game itself collects nothing; these answers cover what the Google AdMob software collects.
Check them against Google's own "Data disclosure" page for the Google Mobile Ads SDK before submitting.

- Does your app collect or share any of the required user data types? → **Yes**
- Is all user data encrypted in transit? → **Yes**
- Do you provide a way for users to request data deletion? → No (we hold no user data ourselves)
- Data types, each **collected and shared**, not optional, for *Advertising or marketing*, *Analytics* and *Fraud prevention, security and compliance*:
  - Location → Approximate location (from the IP address)
  - App activity → App interactions (ad views and taps)
  - App info and performance → Crash logs, Diagnostics
  - Device or other IDs → Device or other IDs

## Other Play Console declarations for the ads release

- **Ads:** Yes, the app contains ads.
- **Advertising ID:** No. The `AD_ID` permission is blocked in `app.json` and every ad request is child-directed.
- **Target audience and content:** no change. It stays at 13-15, 16-17 and 18 and over, as declared on 25 Nov 2026. Child-directed ads are a precaution, not a requirement, at this audience. Adding an under-13 age group later would bring in Google's Families rules, including a neutral age screen if older age groups stay selected.
