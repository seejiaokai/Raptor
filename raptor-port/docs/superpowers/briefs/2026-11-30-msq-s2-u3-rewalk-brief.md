# U3's re-walk after fix round 1 — the brief for two Opus walkers (chat 223, 30 Nov 26)

You re-walk the RUNNING app for what U3's fix round 1 touched. You are walker **RD** (desktop 1536, a browser started
at 125% device scaling — `deviceScaleFactor: 1.25` on a 1536-wide window) or **RP** (phone 402 wide, touch, WebKit,
`hasTouch: true`); the host names which. You did not build it or the fix.

## Read first
- The fix brief `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix1-brief.md` (faults A–E) and its report
  `…/2026-11-30-msq-s2-u3-fix1-report.md`.
- The scenario list `…/2026-11-30-msq-s2-u3-scenarios.md` — its "Rules for both walkers" whole, and the scenarios named
  below.
- `raptor-port/docs/walk-scripts.md` (whole). The first walk's scripts are yours to copy:
  `raptor-port/scripts/handpass/n223/{d,p}/` (sign-in, the world with 150 and Mako made by presses, picture helpers).

## What to walk
1. **B — the role words on the short rows.** U01 again: "▾ 142" opened; every short row's role words ("· admin",
   "· master admin, full access") and "· also plans 149" / "· also views 149", the gap before it even. Beside the
   drawings `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/u6-d-folded-crop*` and
   `s2-16-d-admin-opened-crop*` (the drawing's look, not its numbers): a close-up picture of three rows (Hunter, Saber,
   Ranger) beside the drawing's crop. **Also:** Admin → Posting in / out (or wherever the app draws rows with the same
   role words — the fix report names them) — pictured before nothing else changed there.
2. **C — the search over an open, changed row.** U10 step 4: Kestrel, 149's page, search "Ran", open Ranger's short
   row under 142, pick None (no Save); type "Osp" in place of "Ran". EXPECTED: "▾ 142" stays drawn open with Ranger's
   row open and None picked (decision 3). Then press "▾ 142": the row closes as Cancel, no note; clear the search: Ranger
   still reads View. Picture after each press.
3. **D — the CAT choices.** On 149's page Kestrel archives a man whose CAT no live 149 man holds (find one, or add one
   through "+ Add a person" with a CAT, no sign-in, then archive him). Open the Filter: that CAT is offered; tick it:
   the Archived fold shows him. On 142's page the same CAT is not offered for 149's archived man.
4. **E — Escape (RD only).** U14 by keyboard: Hunter (Plan of 149) on 149's page, open his row under "▾ 142", Tab to
   Cancel, Escape: the focus ring is on his row under 142, not on People. Then open his People copy, Escape: focus on the
   People copy.
5. **A — what a screen can reach (both).** A's two cases need another person's change unseen (tests carry them —
   `msq-s2-u3-*` and `msq-s2-rejudge10`). Walk what the fix may have broken instead: U14 (one Plan holder in two places,
   one open row; saving View from the fold leaves him on People) and U13 (a Plan holder may give View, never Plan) end
   to end, and U17 (folding over a changed row = Cancel).
6. **The plain-user round, short:** PU-D / PU-P steps 1–6 as the scenario list writes them.

## Where and how
- The build: `D:/wt/a223-u3/raptor-port/dist` (the host built it after the fix). Serve it yourself:
  `cd D:/wt/a223-u3/raptor-port && npx vite preview --port <P> --strictPort` — RD port **4748**, RP **4749**; check the
  port is free first; stop your server by its port when done.
- Scripts `D:/wt/a223-u3/raptor-port/scripts/handpass/n223/r<d|p>/`; pictures
  `D:/wt/a223-u3/raptor-port/docs/img/handpass/2026-11-30-msq-s2-u3/r<d|p>/`, named `<item>-<n>-<what>.png`, cropped;
  raw dumps and logs in `raptor-port/.tmp/` only.
- Watch console errors, page errors and 4xx on every page; any one is a finding.
- Never use the browser's developer tools to change data (D2955); every set-up through the app's own controls.
- Do not commit, push, build or edit any app or test file. Do not touch the MAIN folder except to read.

## What to hand back (your final message — a report file is refused)
For each item: PASS / FAIL / RECORD / NOT WALKED (with the reason), what the screen showed at each EXPECTED, and the
picture names. Every FAIL: the presses that reproduce it, what showed, what was expected. A "Walk:" count line.
