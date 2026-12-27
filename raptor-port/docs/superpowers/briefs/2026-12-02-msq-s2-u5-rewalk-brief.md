# U5's re-walk after fix rounds 1 and 2 — the brief for one fresh Opus re-walker (chat 232, 2 Dec 26)

You re-walk what the fixes of S2 step U5 touched on Admin → Users, in the RUNNING app, desktop and phone. You did not
build U5 or its fixes. First line of your final reply: the model you run on (name and id).

## The build and the kit
- The frozen build of `9df141d5d` at `D:/wt/u5-dist-9df141d5d` (bundle `index-BgsJKOC5.js`) — never build. Serve it from
  `D:/wt/a232-u5/raptor-port`: `npx vite preview --outDir D:/wt/u5-dist-9df141d5d --port 4785 --strictPort` (check the
  port is free first; stop it by its port at the end). The host holds the checks lock — do not take or release it.
- Reuse the first walk's scripts, copied into your own folder `D:/wt/a232-u5/raptor-port/scripts/handpass/n232/rw/`
  (port 4785, bundle `index-BgsJKOC5.js` in the bundle check): walker E's `e-lib.mjs`, `e-more.mjs`, `e-world.mjs`,
  `e-stage.mjs`, `e-day.mjs`, `e-u39.mjs` (desktop) and walker Q's `q-lib.mjs`, `q-world.mjs`, `q-stage.mjs`, `q-u39.mjs`
  (phone) in `scripts/handpass/n232/{e,q}/`. A note is read by polling `#toastEl` by id (the first walk's watcher missed a
  box made later — `e-day.mjs` already polls).
- Read first: `raptor-port/docs/walk-scripts.md` §6 (the re-walk) and §7; the scenario list
  `raptor-port/docs/superpowers/briefs/2026-12-02-msq-s2-u5-scenarios.md` ("Rules for the walkers", U31, U39); the fix
  briefs `…-u5-fix1-brief.md`, `…-u5-fix2-brief.md`.
- Pictures `D:/wt/a232-u5/raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/rw/{d,p}/`; logs `raptor-port/.tmp/n232-rw/`.
  Desktop 1536 at 125% Chromium; phone 402 WebKit by touch, a picture within ~100 ms of each tap's lift. Worlds by the
  app's presses only; no developer tools, no storage writes (D2955); the test browser's clock only, named.

## What to walk, each at both sizes unless said
1. **The first line's gap with a squadron heading first (fix 1):** Kestrel on 149 types `outlaw` → "▾ 142 · 61 people"
   stands at the gap "Waiting for access" has (18px under the top row's foot, as U39 measured every other first line);
   Saber on 142 types `rav` → "▾ 149 · 10 people" the same. With no search, the folds under the rule keep the gap they had
   (RECORD the px). Re-run U39's whole table: every first line at the one gap.
2. **A row he put away by his search follows its own man (fix A):** (a) Kestrel posts Osprey out from tomorrow (no
   outcome); opens Osprey's row under Outgoing; types a sign-in; types `zzqq`; midnight by the page's clock; clears the
   search → Osprey's row open on People, the typing kept, no note. (b) Osprey's row open on People with typing; `zzqq`;
   a posting out set for him on the Leave War; back, the search cleared → his row open under Outgoing, typing kept, no note.
   (c) Heron archived and restored with a post-in from tomorrow; his row open under Incoming with typing; `zzqq`;
   midnight; cleared → open on People, typing kept, no note.
3. **Another control's press after the day moved (fix B), desktop:** a request waiting (made on the sign-in screen);
   Osprey out from tomorrow; his row open under Outgoing with typing; the page's clock SET past midnight with nothing
   fired (as walker E's U31-6 did); press Refuse on the request → the request refused; Osprey's row open on People,
   typing kept, no note. If the app redraws before the press so this cannot be reached by a person, RECORD what shows.
4. **Nothing loosened for another squadron's man:** U31 steps 1–8 again (`e-day.mjs u31`, desktop) — U31-3 and U31-7 with
   the note, U31-4 silent, the rest as the first walk's corrected run (sheet §15 item 2); and Kestrel with Hunter's block
   row open, Saber taking his Plan in between with a reload — RECORD.
5. **A short plain-user round** at each size: open and close Outgoing, Incoming, the block and "View only"; open a row in
   each place and Cancel; "+ Add a person" and Cancel; the Filter with Pilots and Clear; a search and clear — nothing
   moved, nothing lost.

## Limits and what to hand back
Do not commit, push, build, or edit any app or test file, `HANDOFF.md`, the evidence sheet, or another walker's folder.
Do not touch the MAIN folder. Your final message: for each item PASS / FAIL / RECORD with what showed at each EXPECTED and
its pictures; every FAIL with its presses; console errors, page errors, 4xx (any is a finding); a "Walk:" line —
pictures · items walked · open findings; your scripts.
