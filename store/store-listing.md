# Memory Match – Google Play store listing

Copy each block into **Play Console → Grow → Store presence → Main store listing**.

## App name (30 max)

```
Memory Match: Brain Game
```

## Short description (80 max)

```
Flip cards, find every pair and train your memory. Calm, colorful and offline.
```

## Full description (4000 max)

```
Memory Match is a bright, friendly card-matching game that gives your brain a quick workout, anytime and anywhere.

Flip two cards. If the symbols match, they stay face up. If not, they flip back over, so remember where everything is! Clear the board in as few moves and as little time as you can.

★ HOW TO PLAY
• Tap a card to flip it, then tap a second card
• Matching symbols stay face up
• Find every pair to win

★ PICK YOUR CHALLENGE
• Easy – 6 pairs (4 × 3) for a quick warm-up
• Medium – 8 pairs (4 × 4) for a steady challenge
• Hard – 12 pairs (4 × 6) for true memory masters

★ BEAT THE CLOCK
Play relaxed with no timer, or set a time limit of 1, 1½, 2 or 3 minutes and race to clear the board before time runs out.

★ TRACK YOUR BEST
Your best time and fewest moves are shown on the home screen, so there's always a record to beat.

★ MADE TO FEEL GOOD
• Cheerful brain mascot and colorful card symbols
• Smooth card-flip animations
• Light, Dark or Auto theme
• Reduce Motion option for calmer play

★ PLAY YOUR WAY
• Play offline – no Wi-Fi needed
• No account or sign-up
• Ads only between rounds, never during play

Great for a short brain break, a coffee-time puzzle, or keeping your mind sharp. A sharper mind is a happier you. Find every pair!
```

## Other listing fields

| Field | Value |
|---|---|
| App category | Game → Puzzle |
| Tags | Puzzle, Memory, Brain games, Casual, Offline |
| Contains ads | Yes (Google AdMob; full-screen ads between rounds) |
| In-app purchases | No |
| Privacy policy URL | URL where `docs/privacy-policy.html` is hosted |
| App icon (512×512) | `store/play-icon-512.png` |
| Feature graphic (1024×500) | `store/feature-graphic-1024x500.png` |
| Phone screenshots | `assets/device-screenshots/` (at least 2, up to 8) |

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
