# The walkers' brief — D672's row on the Leave War (chat 375, 12 Dec 26)

Three Sonnet walkers, A, B and C, side by side, each in its own world on ONE frozen build. Read this whole, then
`raptor-port/docs/walk-scripts.md` §1–§8 whole (how a walk script, a brief and a FAIL are written — every trap in it has
cost a walk before), then the sheet `raptor-port/docs/handpass/2026-12-12-lw-undo-row.md` (the combined list W1–W22 and
the roll-call), then the two designers' lists it combines: `docs/superpowers/briefs/2026-12-12-lw-undo-row-scenarios-astra.md`
(A1…) and `…-fable.md` (F1…). Each W row names the A and F scenarios it covers: walk each of those, as written there.

## What changed (what you are testing)

An Undo or a Redo of a Leave War change used to bring the changed DAY's column into view sideways, never the man's ROW
up or down. Now it also brings his row into view — only when it is out of view (his ruling D672: "Undo and Redo,
everywhere, leave the screen where it is when what they change is in view, moving to the change only when it is out of
view"; its reading 6: "in view" for a row means wholly on screen, clear of the app's top bar — the build also keeps it
clear of the grid's pinned date row). A row in view never moves the page. A step that names no man (a holiday, a
Required figure) moves nothing up or down.

## The world and the tools

- Work from `raptor-port/` (full path `D:/raptor-work/chats/Raptor/vibrant-wilson-f91ec2/raptor-port`).
- The frozen build: `D:/raptor-work/375/build-5edc`. It is served INSIDE the test browser by the library — no server, no
  port, no npm, no build. Never run `npm`, a build, a test suite, git, or anything that writes outside your folders.
- The library: `scripts/handpass/r375/rr-lib.mjs` (over `scripts/handpass/c299/c299-lib.mjs` and `c299-a-lib.mjs`:
  `lot`, `newRun`, `signIn`, `as`, `signOut`, `press` (a picture right after the press, `…-0.png`, and one settled),
  `shot`, `check`, `row`, `finish`, `goTo`, `rowIds`, `gridPid`, `rowPlace`, `placeLL`, `tapCell`, `undo`, `redo`,
  `cellText`, `toTop`). Read both c299 files' exports before you write. Never edit `rr-lib.mjs`, `rr-host.mjs` or any
  c299 file; put helpers of your own in `scripts/handpass/r375/rr-<you>-lib.mjs`.
- **The recipe:** `scripts/handpass/r375/rr-host.mjs` — the host's route probe, PASSED at both sizes on this build (12 Dec
  26): sign in Saber (`ad`), open the Leave War, place an LL on the grid's last man (the last row drawn, its id `gizmo` — read his callsign off the screen) on 9 Feb by
  tapping his cell and the LL button, scroll the page to its top, go to Inputs, press Undo → the war comes forward, his
  row in view, the LL gone; Redo there → nothing moves, the LL back. Start every scenario from that pattern.
- Run a script: `node scripts/handpass/r375/rr-<you>-<step>.mjs --out D:/raptor-work/375/walks/2026-12-12-lw-undo-row/<you> --dist D:/raptor-work/375/build-5edc` (add `--phone` if your script reads it). Every new script: a version line printed at the
  top, written with the Write tool as a file (never inline in the shell), saved UTF-8; a rewrite and its run never in one
  step. Your files: `scripts/handpass/r375/rr-<you>-*.mjs` only; your pictures: only under your `--out`.
- Sizes: desktop = `L.newRun(L.DESK)` — Chromium STARTED at 125% (his PC's display), a 1536×864 screen, 1229×691 page
  pixels; phone = `L.newRun(L.PHONE)` — WebKit 402×874 by touch (his iPhone's engine and letters). For 2560 wide (walker
  A, W1 only): `L.newRun({ eng: 'chromium', w: 2560, h: 1440, scale: 1, touch: false })`.
- Sign in: Saber `ad` (admin); Ranger `us` (member). Each lot is a fresh world (real storage, never `?fresh=1`).

## How to judge

- **Real controls only.** Place, approve, refuse, move and delete leave, grant OIL, add a holiday, set a Required figure
  by pressing the app's own buttons, as a person does. Never call `window.lwSetCell` or any page function to change data
  — reading the page (`rowPlace`, `cellText`, measuring boxes) is fine. Find a control by looking at the running page
  (its pictures, `document.querySelectorAll` of `[data-testid]`), never by reading the app's source code. You do not
  read code for bugs.
- **Each scenario with an EXPECTED line ends PASS or FAIL** against it — with the numbers `rowPlace` gives (row top and
  bottom, the band it must sit in, the page's scroll before and after) and a picture after every press. "Nothing moves"
  = the page's scroll (both ways) changes by under 2 px. "In view" = `rowPlace(...).inView` true AND, in the picture,
  the whole row visible, nothing standing over it.
- **RECORD** (not a verdict) for the readings the sheet marks: W14, W15 (a folded group, SANS off — say what happens:
  does the group unfold, does the page move, is his change shown anywhere), W16 (Approvals or Balances in front — does
  anything move then or later), W18 (a day panel or a window over his row — where his row lands and what covers it).
- **Everything that can stand over his row after the move** is checked and pictured (§7.11 lesson 5): the top bar, the
  grid's pinned date row, the month strip, the slim Approvals bar, the passing note at the foot ("Undid: …"), the manning
  bubble, an open day panel or window. On the phone the host's probe saw his row land at the very foot (row 841–858 of an
  874-high screen), just below the "Undid: …" note — measure the note's box against the row each time on the phone and
  say whether any of the row is covered or cut by the screen's rounded foot.
- A problem that lives only in demo data already stored (an odd seed record), with the app right for new data, is NOT a
  finding (his D56) — note it in one line and move on.
- Console errors, page errors and 4xx responses are counted by the library; any one is a finding.
- Stop after 3 failed attempts at one gesture or one control: report what you tried, with pictures, as NOT WALKED.
- Open every picture that decides a verdict before you write the verdict.

## Your report

Stop every script and browser you started first. Then put your whole report in your FINAL MESSAGE (do not write it as a
file): one line per scenario — `W<n> / A<n>, F<n> · size · PASS | FAIL | RECORD | NOT WALKED · what you saw (the
numbers) · picture paths` — then every FAIL again with its exact steps to reproduce, then errors seen, then what you did
not walk and why, then your scripts' paths. Keep it to the facts; no advice about code.
