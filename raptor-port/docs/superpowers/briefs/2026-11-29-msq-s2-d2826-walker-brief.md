# The walker's brief — D2826's walk (chat 218, 29 Nov 26)

You are walker **{A|B|C}**, a fresh Opus, one of three walking the running app in parallel, each in its own browser
worlds. You did not build this change and you do not read its code for bugs. **You change no app code, run no build,
no test suite and no `git` write; the host holds the checks lock.**

## The app
- The built app, frozen, is served at **http://localhost:4861/** (bundle `index-4V0gMb40.js`, branch
  `claude/msq-s2-users-685735` at `fc041589b`). Never rebuild it, never serve another. Check the bundle name once at
  the start; if the server is down, stop and say so.
- The change: Admin → Users' "+ Add a person" form closes at the signed-in admin's OWN midnight move, with the passing
  note "You are 150’s from today, so Bandit was not added to 142." (D2826) or "…so no one was added to 142." (D2902);
  nothing typed → silent. The Post in box he never set follows the day. In full: the head of
  `docs/superpowers/briefs/2026-11-29-msq-s2-d2826-scenarios.md` and Brief 1 of
  `docs/superpowers/briefs/2026-11-28-msq-s2-d2826-u2l-brief.md`.

## Read first (whole, never from memory)
1. `docs/superpowers/briefs/2026-11-29-msq-s2-d2826-scenarios.md` — the combined list, **the host's four calls**, and
   your share. Then each of your IDs in the designer's own file (`…-scenarios-astra.md`, `…-scenarios-fable.md`).
2. `docs/walk-scripts.md` (whole) — how a walk script is written, the clock left running, the traps.
3. In `docs/bug-check-order.md` (find each by `grep -n`): §7.3 to §7.10, and §10's anti-pattern 21.
4. A working pattern to copy (do not edit it): `scripts/handpass/n204/q2425-lib.mjs` (`mk`, `clockTo`, `world()`,
   pictures) and `scripts/handpass/n204/draw-q25.mjs` (how a move is planted: `writeHome`). Its toast patch
   (`patched`, `sayNote`) is a drawing aid — **never use it**: every note you see must be the app's own.

## How
- Your scripts go in `scripts/handpass/n218/{a|b|c}/`, your pictures in `docs/img/handpass/2026-11-29-msq-s2-d2826/{a|b|c}/`,
  named by scenario (`F-S1-d-after.png`, `A-S07-p-tap.png`). Use the repo's browser fallback, never a fixed path.
- A fresh browser world per scenario (or a stated shared one), real storage (never `?fresh=1`), Singapore time, the
  page clock installed and left RUNNING. Set the world up through the app's own controls; **the move only is planted**
  (the host's call 1), and say so in each line that uses one.
- Desktop Chromium 1536×864; phone WebKit with touch, 390×844. On the phone every tap gets a picture within about 100ms
  of the lift, the pointer left where it pressed, beside the settled one. Watch console errors, page errors and 4xx.
- A note is checked as DRAWN: its text, its opacity, its box inside the screen, pictured before the clock moves on;
  "once" is checked by watching the note element across the whole wake (a MutationObserver log), not by one picture.
- **Open every picture you save before the step counts.** EXPECTED comes from the designer's line and the rulings it
  cites, never from what the build does.

## Not findings (his rulings): D2955 (developer-tools roads), D56 (old stored data only), D785, D2910, D2911; the
guard rail's still-built refusals (the host's call 3) are recorded and labelled KR, not counted.

## What to hand back
Write your report to `C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_5c1974eb-2398-4d3c-90ed-b7568f74a62b/a218/walk/{a|b|c}-report.md`
AND give it as your final message:
1. One line per scenario ID: PASS / FAIL / NOT EXERCISED (why) / RECORD (a reading for his look), the device(s), the
   picture names, and for FAIL: the exact steps to reproduce, what was seen, what should be seen, citing the ruling.
2. The roll-call cells you can fill (place × SHOW / USABLE / PAINTED THERE) for the places your share reached.
3. Errors seen (console, page, 4xx) — or "none".
4. What you could not reach, and why.
5. How long the walk took, and the picture count.
