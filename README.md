# Volleyball Flip Scoreboard

A fullscreen-friendly volleyball scoreboard for courtside or hall use. It provides large flip-style score cards for two teams, an elapsed match timer, a directional service indicator, keyboard shortcuts, and volleyball win/deuce handling.

![FlipScore screenshot](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/FlipScore.png)

## Features

- Large side-by-side score cards for Team A and Team B
- Flip animation when scores change
- Auto-start match timer on the first point
- Service arrow that follows the current visual layout
- `Flip Layout` option for switching the display orientation
- Deuce and 2-point win logic for volleyball scoring
- Winner lock state that stops the timer and disables score changes
- State persistence across browser refreshes

## Files

- [index.html](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/index.html) - main app markup
- [styles.css](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/styles.css) - visual styling and layout
- [flipscore.js](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/flipscore.js) - scoreboard logic and interactions

## Usage

Open [index.html](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/index.html) in a browser.

You can:

- Click `+1` or `-1` on either side to adjust scores
- Click the service block to switch the serving team
- Use `Start` / `Pause` and `Reset` for the clock
- Use `Flip Layout` to reverse the board for the opposite side of the court
- Use `Reset Match` to clear scores and stop the clock

## Keyboard shortcuts

- `A` - left team `+1`
- `Z` - left team `-1`
- `K` - right team `+1`
- `M` - right team `-1`
- `S` - toggle serving team
- `Space` - start or pause the clock

## Scoring rules

- A team wins at `25` or more points only if it leads by at least `2`
- At `24-24` and any later equal score, the board shows `Deuce`
- Once a team wins, the timer stops and score controls are locked until reset

## License

This project is licensed under the MIT License. See [LICENSE](/Users/gerald_yong/Documents/Codex/2026-04-23-create-an-application-that-can-be/LICENSE).
