# The Twin Rooms

A cozy, hand-drawn spot-the-difference game in three illustrated rooms. Two near-identical
pictures sit side by side — every room hides exactly seven object-level changes. Find them all
before the clock and your patience run out.

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aww17/twin-rooms-spot-difference-20261215/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aww17/twin-rooms-spot-difference-20261215/reward.svg)

Made for the [make.fun Best Spot the Difference Game bounty](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

## The rooms

1. **The Reading Room** — a sunlit window, a bookshelf, a sleeping ginger cat and a teapot that
   may not stay a teapot.
2. **The Garden Gate** — a cottage, an apple tree, sunflowers and a latch left just a little open.
3. **The Little Harbor** — a lighthouse, two sailboats, gulls and one fish with somewhere to be.

Each scene is drawn once as original canvas vector art. The right-hand picture is generated from
the same painter with seven object-level changes, never drawn twice.

## How to play

Choose a room on the title screen, then click (or move the gold cursor and press Enter) on a
difference in **either** picture. A thick green ring and check badge appear in the same place on
both panels, the room chime plays and the big **Remaining** counter drops by one.

- A wrong click costs one mistake, 25 points and 3 seconds.
- Each room has three hints; a hint lights a pulsing gold ring around an unfound difference and
  costs 40 points.
- Faster, cleaner finishes earn more stars. Best times are saved in your browser.
- Finish all three rooms to reach the Twin Rooms Master screen and your total score.

## Controls

| Input | Action |
| --- | --- |
| Mouse | Click a difference in either picture; hover shows a soft magnifier ring |
| Arrow keys / WASD | Move the gold cursor (mirrored on both panels) |
| Enter / Space | Mark a difference at the cursor |
| H | Hint (three per room) |
| P / Esc | Pause or resume |
| R | Restart the room |
| M | Mute / unmute |
| ← → on title | Choose a room |
| 1 / 2 / 3 | Jump to a room on the title screen |

## Features

- Three complete scenes, seven differences each, with a full title → play → win → champion loop.
- Large, instantly readable HUD: remaining counter, found total, timer, score, mistakes, progress
  dots, hint count and pause / restart / menu controls.
- Green ring + check markers mirrored on both panels, red ripple and panel shake for mistakes,
  pulsing gold hint rings, a gold keyboard cursor and a soft mouse magnifier.
- Per-room star ratings, best times in `localStorage`, scoring with time bonus and penalties.
- Synthesised WebAudio chimes, thuds, sparkles and win arpeggio; no audio files.
- Deterministic screenshots via `?shot=1..4` (with `?seed=1`); normal play starts at the title.
- Plain static files under `game/`, no libraries, no network requests, no external assets or fonts.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Screenshot states:

```text
?shot=1   Reading Room mid-game, three found
?shot=2   Garden Gate mid-game, four found
?shot=3   Little Harbor mid-game, hint ring showing
?shot=4   Reading Room win screen
```
