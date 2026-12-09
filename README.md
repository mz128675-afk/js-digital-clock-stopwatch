# Digital Clock + Stopwatch

A live digital clock and a stopwatch with lap times, in one page — plain HTML, CSS and JavaScript, no libraries.

**Live demo:** https://mz128675-afk.github.io/js-digital-clock-stopwatch/

## Features

- **Live digital clock** — hours, minutes and seconds updating in real time, with the full date underneath (for example `Tuesday, 8 December 2026`)
- **12h / 24h toggle** — switch formats with one click; your choice is saved in `localStorage` and remembered on your next visit. Midnight and noon read correctly in both modes (`12:00:00 AM` / `00:00:00`)
- **Greeting by time of day** — "Good morning!", "Good afternoon!", "Good evening!", "Good night!" (and a "Working late" note after midnight)
- **Stopwatch with centiseconds** — `MM:SS.cc`, growing to `H:MM:SS.cc` after an hour. Elapsed time is always calculated from real timestamps (never by counting timer ticks), so it stays accurate even if the tab lags
- **Start / Pause / Resume / Reset** — with a Ready / Running / Paused status pill; Reset is disabled while running so a timing can't be wiped by accident
- **Lap times** — press Lap while running; the table shows each lap's own time and the running total, newest lap on top. With two or more laps, the fastest lap is highlighted green and the slowest red, with a fastest/slowest summary
- **Keyboard shortcuts** — `Space` start/pause, `L` lap, `R` reset
- **Responsive** — the big tabular-numeral displays scale down cleanly on phone screens; animations respect `prefers-reduced-motion`

## Tech used

- HTML5, CSS3 (flexbox, gradients, tabular numerals) and vanilla JavaScript — no libraries
- `Date` for the clock, `requestAnimationFrame` for the smooth stopwatch display, `localStorage` for the 12/24-hour preference

## How to run

Open `index.html` in any browser — no build step or server needed.

To check the time/lap logic:

```bash
node test_clock.js
```

## Files

| File | What it is |
|------|-----------|
| `index.html` | Page structure — clock card, stopwatch card, lap table |
| `style.css` | All styling — dark navy theme, cyan/teal accents |
| `script.js` | Clock + stopwatch logic (pure helpers exported for tests) |
| `test_clock.js` | Node tests for clock formats, stopwatch formatting and lap maths |
| `README.md` | This file |

Built by Mirza Zubair as part of a daily portfolio project series.
