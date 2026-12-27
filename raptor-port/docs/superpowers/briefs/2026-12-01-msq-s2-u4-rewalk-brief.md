# U4's re-walk after fix rounds 1–3 — the brief for one fresh Opus walker (chat 226, 1 Dec 26)

Walk the RUNNING app for what the fixes touched, on desktop (1536 wide, a browser started at 125% device scaling,
Chromium) AND phone (402 wide, WebKit, touch, a picture within ~100 ms of each tap's lift, then the settled one). You did
not build U4 or its fixes. First line of your final reply: the model you run on (name and id).

## Build and serve
The branch `claude/msq-s2-u4-225` in `D:/wt/a225-u4` at its HEAD (fix round 3's code is `af957c4ba`). Build it under the
checks lock, which other chats share — wait for it, never start alongside:
`cd D:/wt/a225-u4/raptor-port && node scripts/gatelock.mjs exec "claude/msq-s2-u4-225 — U4 re-walk build" -- npm run build`
(foreground). Then serve `dist` yourself on port 4746 (`npx vite preview --port 4746 --strictPort`; check it is free
first; stop it by its port at the end). Name the bundle file you served in your report.

## Read first
`raptor-port/docs/walk-scripts.md` (whole); the fix reports `…/briefs/2026-12-01-msq-s2-u4-fix{1,2,3}-report.md` and the
narrow reads `…-u4-fix1-read.md`, `…-u4-fix2-read.md` (each scenario there); the combined list
`…/briefs/2026-12-01-msq-s2-u4-scenarios.md` (its "Rules for both walkers", U15, U24, U32, U34). Reuse the first walk's
scripts — `raptor-port/scripts/handpass/n226/d/` (desktop) and `…/n226/p/` (phone), their world builders included —
copying what you use into your own folder.

## What to walk, both sizes, through the app's own controls only (no developer tools, no storage writes, no clock change)
1. **The Archived fold held on his open archived row** (Kestrel on 149, Merlin archived; Osprey archived too for 1f):
   a) "merlin", open his row, type "Wizard", clear → the fold open on his row, "Wizard" there;
   b) then "zzqq", then clear → back open on his row, "Wizard" there, no note;
   c) then his press on "▾ Archived" → it folds, no note; press again → his row there, "Wizard" kept;
   d) then another Admin card and back → open on his row, "Wizard" there;
   e) Save name out of the search ("merlin", open, "Wizard", a post-in date, Save name, clear) → open on his row, date there;
   f) held on Merlin's row, press Osprey's row → Osprey's opens, the fold stays open, no note; Cancel → the fold shut,
      as he left it before the search;
   g) "merlin", open, Cancel, clear → shut as he left it; and opened by his own tap before the search → open after.
2. **A bell landing under a Filter tick that hides the man** (Kestrel opens Osprey's row on People, types a sign-in,
   ticks Personnel, taps a bell line about Osprey — make one as the first walk did, or use any line about a man the
   tick hides, and say which): the search stays EMPTY, People with its "Showing n of m · Clear" line and the folds still
   drawn, never "Nobody matches." alone. (Nothing is ringed while the tick hides him — record it; that is his question.)
3. **The long-name warning:** "+ Add a person" and Give access's New person (make a request first, as the first walk
   did), type a callsign over 14 letters → "A callsign or name is at most 14 letters — use a short form" shows and the
   Callsign/Name and Initials boxes stand on one line, their tops level (measure both).
4. **A short plain-user round of the page** (open and close People's rows, a fold, the Archived fold, Filter, the Add
   form; type and clear a search) — nothing else on the page moved.

Pictures: `D:/wt/a225-u4/raptor-port/docs/img/handpass/2026-12-01-msq-s2-u4/rw/{d,p}/`, named `<item>-<n>-<what>.png`,
cropped; scripts `D:/wt/a225-u4/raptor-port/scripts/handpass/n226/rw/`; raw logs `raptor-port/.tmp/n226-rw/` only. Watch
console errors, page errors and failed requests — any is a finding. Do not commit, push, edit any app or test file, or
`HANDOFF.md`.

## What to hand back (your final reply)
Per item and size: PASS / FAIL / RECORD with what showed and its picture names; every FAIL with the presses that
reproduce it; a "Walk:" line — pictures · items walked · open findings; your scripts.
