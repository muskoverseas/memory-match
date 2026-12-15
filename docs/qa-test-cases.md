# Musk Memory: World Trip update (1.1.0) — QA test cases

The app was called Memory Match in version 1.0.0. From this build its name is
Musk Memory.

Test on a real Android phone with a fresh install of the new build. Sound and
the reset pop-ups cannot be checked in a web browser.

Mark each case Pass or Fail. For a fail, note the phone model, Android
version, the stage number and a screenshot.

## Facts the tester needs

- World Trip has 60 stages in 5 regions of 12: Asia (1–12), Europe (13–24),
  The Americas (25–36), Africa (37–48), Australia & Oceania (49–60).
- Every region repeats the same 12 stage types:

| Place in region | Type | Pairs | Rule |
|---|---|---|---|
| 1 | Match the flags | 3 | |
| 2 | Match the flags | 4 | |
| 3 | Look first, then match | 6 | All cards show for 4 seconds first |
| 4 | Match the flags | 6 | |
| 5 | Match flag to name | 6 | One card is a flag, its pair is the country name |
| 6 | Match the flags | 8 | |
| 7 | Limited turns | 8 | 24 turns at most |
| 8 | Look first, then match | 8 | All cards show for 5 seconds first |
| 9 | Match flag to name | 8 | |
| 10 | Match the flags | 10 | |
| 11 | Beat the clock | 10 | 90 seconds |
| 12 | Match the flags (region finale) | 12 | |

- Stars: turns up to 2 × pairs = 3 stars; up to 3 × pairs = 2 stars; more = 1 star.
- Totals: 180 stars, 60 passport stamps.

## 1. First launch and nickname

| # | Steps | Expected |
|---|---|---|
| 1.0 | Open the app and watch the first second | The opening screen shows the explorer mascot (hat, goggles, backpack) on cream, or on dark navy if the phone is in dark mode, with no white box around it. |
| 1.1 | Install, open the app | Home screen shows. The title reads "MUSK MEMORY" and the clouds at its sides fade out with no straight edge. Tiles read "Stars 0 / 180" and "Stamps 0 / 60". The globe rocks gently; the game title stays still. |
| 1.2 | Tap World Trip | A welcome screen asks for a nickname before the map. |
| 1.3 | Try to continue with an empty name | Not allowed. |
| 1.4 | Type more than 12 characters | Input stops at 12. |
| 1.5 | Enter a name and continue | Map opens with the name at the top and "0 / 180". Only stage 1 is open; it pulses and the mascot stands beside it. |
| 1.6 | Tap How to Play on Home | Text explains World Trip and Quick Game and fits the pop-up with no cut-off. |

## 2. Map

| # | Steps | Expected |
|---|---|---|
| 2.1 | Tap a locked stage | It wobbles, does not open, makes no sound. |
| 2.2 | Scroll the whole map | Five regions in order, each with its name label and a grey landmark picture. Top strip says "More adventures are on the way". No gaps or broken pictures. |
| 2.3 | Clear stage 1, tap Map | Mascot hops to stage 2 with a hop sound. Stage 1 shows its stars. Stage 2 now pulses. |
| 2.4 | Tap a cleared stage | It opens and can be replayed. |
| 2.5 | Tap the passport button (top right) | Passport opens. |
| 2.6 | Tap the back button (top left) | Returns to Home. |

## 3. Playing a stage

| # | Steps | Expected |
|---|---|---|
| 3.1 | Stage 1: turn two matching cards | They stay face up; Pairs goes up by 1; Turns goes up by 1. |
| 3.2 | Turn two different cards | They turn back after a moment; Turns goes up by 1. |
| 3.3 | Tap quickly on a third card while two are open | Nothing happens until the two cards settle. |
| 3.4 | Tap a card that is already face up or matched | Nothing happens. |
| 3.5 | Finish the stage | Pop-up: "Stage cleared!", turns and time, stars appear one by one, "New passport stamp", a fun fact with a picture, and Next stage / Map / Again buttons. |
| 3.6 | Tap Again | Same stage restarts with cards shuffled; counters at zero. |
| 3.7 | Tap the restart button (top right) mid-stage | Stage restarts. |
| 3.8 | Tap back mid-stage | Returns to the map; nothing is saved for that stage. |
| 3.9 | Replay a cleared stage with fewer stars | Saved stars do not go down. No new stamp message. |
| 3.10 | Replay with more stars | Saved stars go up; the Home and map totals go up. |

## 4. Each stage type (do these in at least two regions)

| # | Steps | Expected |
|---|---|---|
| 4.1 | Look first (place 3 and 8) | All cards show face up for the stated seconds, then turn over together. Cards cannot be tapped during the look. The timer starts after it. |
| 4.2 | Flag to name (place 5 and 9) | Half the cards are flags, half are names. A flag matches only its own country's name. Long names are shortened (for example "P. New Guinea", "Solomon Is.") and stay inside the card. |
| 4.3 | Limited turns (place 7): clear within 24 turns | Stage cleared as normal. |
| 4.4 | Limited turns: use all 24 turns without finishing | Stage ends with a "no turns left" message and a fail sound; no stars or stamp; can retry. |
| 4.5 | Beat the clock (place 11): clear within 90 seconds | Stage cleared. A tick plays each second for the last 10 seconds. |
| 4.6 | Beat the clock: let the time run out | Stage ends with a "time up" message and a fail sound; no stars or stamp; can retry. |
| 4.7 | Region finale (place 12, stages 12, 24, 36, 48, 60) | Pop-up says "<Region> complete!". Back on the map the region's landmark turns from grey to colour with a small bounce. |
| 4.8 | Stage 60 | Pop-up says "Australia & Oceania complete!" and has no Next stage button. Map shows all 60 stages cleared. |

## 5. Flags, facts and passport

| # | Steps | Expected |
|---|---|---|
| 5.1 | Play at least one stage in each region | Flags are sharp and the right shape (not stretched). |
| 5.2 | Read the fun fact on 5 stages per region | Fact matches the country named; picture shows; no spelling mistakes. |
| 5.3 | Open the passport after a few clears | Name at top, "X of 60 stamps", "X of 180 stars". Five region sections, each "X of 12 stamps". Cleared countries show their stamp; others look empty. |
| 5.4 | Compare numbers | Passport, map header and Home tiles all show the same stars and stamps. |

## 6. Progress is saved

| # | Steps | Expected |
|---|---|---|
| 6.1 | Clear 3 stages, close the app fully (swipe it away), reopen | Stars, stamps, nickname and the next open stage are all still there. |
| 6.2 | Restart the phone, reopen | Same as 6.1. |
| 6.3 | Leave a stage half played, close the app, reopen | Opens on Home. The half-played stage is not counted. |
| 6.4 | Install this build over version 1.0.0 (update, not fresh install) | App opens normally. Old settings (theme, grid size, Quick Game bests) are kept. |

## 7. Sound and music

| # | Steps | Expected |
|---|---|---|
| 7.1 | Play with phone volume up | Sounds for: button tap, card turn, match, wrong pair, end of look, stage cleared, each star, passport stamp, mascot hop, last-10-second ticks, fail. |
| 7.2 | Settings: turn Sound Effects off, play a stage | No effect sounds at all. |
| 7.3 | Settings: turn Music on | Music starts, quieter than the effects, and loops without a gap or click. |
| 7.4 | With Music on, press the phone's Home button | Music stops. Return to the app: music carries on. |
| 7.5 | Turn Music off | Music stops at once. |
| 7.6 | Close and reopen the app | Sound Effects and Music switches are as you left them. (Music is off on first install.) |
| 7.7 | Put the phone in silent / vibrate mode | Note what happens and report it. |
| 7.8 | Play your own music in another app, then open the game | Your music keeps playing; game effects play over it. |
| 7.9 | Take a phone call or play a video during a stage, come back | Game is still usable; no crash; sound works again. |

## 8. Settings

| # | Steps | Expected |
|---|---|---|
| 8.1 | Turn Reduce Motion on | Globe stops rocking; next stage stops pulsing; mascot stops bobbing; cards and pop-ups still work. |
| 8.2 | Switch Theme between Light, Dark and System | Every screen is readable in both; no white text on white or dark on dark. |
| 8.3 | Tap Reset World Trip | A confirm pop-up appears. Cancel: nothing changes. Confirm: stars and stamps go to 0, only stage 1 is open, the nickname is kept. |
| 8.4 | Tap Reset Statistics | Confirm pop-up mentions Quick Game. Confirm: Quick Game bests are cleared; World Trip progress is untouched. |
| 8.5 | Tap Privacy Policy | Opens the policy page in the browser. |
| 8.6 | Look at the "Grid Size" row, on a small phone and with the phone's font size at Largest | The label is on one line at normal font size, with a clear gap before its value. At the largest font size the label may wrap to a second line; the value is not cut off. |
| 8.7 | Look for cut-off text ("…") on flag cards with long names (South Korea, South Africa, Saudi Arabia, New Zealand), on passport stamps, and in the hint bar under the board | Every name and hint shows in full, in smaller letters where needed. Nothing ends in "…". |

## 9. Quick Game (must still work as in 1.0.0)

| # | Steps | Expected |
|---|---|---|
| 9.1 | Home → Quick Game, finish a board | Win pop-up with time and moves; win sound. |
| 9.2 | Change grid size in Settings, play again | Board has the new size. |
| 9.3 | Set a time limit in Settings, let it run out | "Time up" result and a fail sound. |
| 9.4 | Pause, restart and back buttons | All work as before. |

## 10. Screens and devices

| # | Steps | Expected |
|---|---|---|
| 10.1 | Small phone (about 5 inch) and large phone | 12-pair boards (stages 12, 24, 36, 48, 60) fit on screen without scrolling; nothing overlaps the bottom art or the system buttons. |
| 10.2 | Set phone font size to Largest | Text still fits in buttons, cards and pop-ups. |
| 10.3 | Rotate the phone | App stays in portrait. |
| 10.4 | Phone's Back button / back swipe on every screen | Goes back one screen; from Home it leaves the app. No stuck pop-ups. |
| 10.5 | Play 15 stages in a row without closing | No slowdown, no crash, sounds keep working. |
| 10.6 | Check app permissions in phone settings | The app asks for no microphone or other permission. |
| 10.7 | Turn on aeroplane mode and play | Everything works offline. |
| 10.10 | On a phone set to three-button navigation (square, circle, triangle), open a World Trip stage and a Quick Game | The hint bar under the board sits above the three buttons and does not touch them. The green hill runs to the bottom edge with no stripes, flat cut or colour change behind the buttons. |
| 10.11 | On the same phone, and on one set to gesture navigation, look at the top of the Home screen | The cloud at the top left carries on up behind the clock to the top of the screen. It does not end in a straight line under the status bar. |
| 10.12 | Play any Asia stage (1 to 12) | The face-down cards show three stars, not a paper plane. |
| 10.8 | Look at the app on the phone's home screen, app list and recent-apps view | The name is "Musk Memory" and the icon is the mascot with the explorer hat in front of a globe, not cut off in any icon shape. |
| 10.9 | Install this build over version 1.0.0 and look at the home screen | The old "Memory Match" entry is replaced by "Musk Memory"; there is only one entry for the game. |
