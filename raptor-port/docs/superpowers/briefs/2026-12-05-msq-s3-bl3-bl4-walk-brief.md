# Walker brief — BL3 and BL4's FULL walk (chat A283, 5 Dec 26)

You are one of three walkers (A, B, C), each an Opus helper in its own browser world. You drive the RUNNING app, take
pictures and record what the screen says. You do not read code for faults, fix anything, commit or push.

## Read first
- `raptor-port/docs/walk-scripts.md` — whole, before writing any script (how a script, its steps and its pictures are
  written; the traps each has cost).
- Your scenarios: the combined list `C:\Users\User\AppData\Local\Temp\claude\s\215878684019\scratchpad\scen\combined.md`
  — your group(s) below — and, for each scenario it names, its full text in `scen\fable-scenarios.md` (F-S…) or
  `scen\astra-scenarios.md` (A-S…). Check BOTH lists' EXPECTED lines where a walk item names both.
- The library: `raptor-port/scripts/handpass/a283/a283-lib.mjs` (copied from a282-lib; header says how it runs). The
  host's passing run of it: `raptor-port/scripts/handpass/a283/host-smoke.mjs` — your recipe for sign-in, the picker,
  Help, the badge and the boxes. Copy the library to your own file `a283-<x>-lib.mjs` if you extend it; never edit
  `a283-lib.mjs` or another walker's files.

## The build and the world
- The built app: `D:/wt/a283-dist-2002a7f94` (the branch at BL3 `2002a7f94`), served inside the test browser by the
  library (no port). The build before BL3/BL4, for "as it was" comparisons only: `D:/wt/a282-dist-7897f97c8`.
- Run every script from `raptor-port/` (`cd` into it by its full path), `--out` your own picture folder:
  `raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl3-bl4/<x>/` (x = a, b or c). Scripts in
  `raptor-port/scripts/handpass/a283/` named `a283-<x>-*.mjs`. Scratch in `…\scratchpad\walk-<x>\`. Write nowhere else.
- Sign-ins (username / password): Saber (142's master admin) `ad`/`a`; Hunter (142's admin, Plan of 149, View of 150)
  `ad2`/`a2`; Kestrel (149's admin) `ad9`/`a9`; Ranger (142's member) `us`/`us`; Osprey (149's member) `us9`/`us9`. A
  person an admin adds on Admin → Users takes any password. Find 150's admin on Admin → Users if you need one.
- Set-ups only through the app's own controls (the master admin switch on Admin → Users; the Scheduler tick on Quals; a
  move between squadrons by the app's own posting or move control). A control you cannot reach: that part NOT WALKED,
  never a data change by script. The clock set and left RUNNING (walk-scripts.md §1).
- **The checks lock is held by the host for this walk.** Between scripts, run
  `node scripts/gatelock.mjs beat` from `raptor-port/`. Never run a unit suite, a build or a Playwright test file.

## Built readings — the walk RECORDs these, never PASS or FAIL them
- D3337's "his squadron on the day he signed" is built as his home squadron on the schedule day's own date, taken at
  publishing. (F-S4, F-S6, F-S42 are RECORD.)
- On a squadron his account only views: badge plain words, no switch, no "Back to the admin view". An admin of the
  squadron in view who switched to the member view reads "View only" but KEEPS the switch and "Back to the admin view".
- A non-master admin sees his own reports under "Your reports"; the squadron number shows whenever the app has more
  than one squadron; a master admin's own report rings his own bell until he opens Help; a newly made master admin
  finds older reports unseen.
- Help's lead sentence still reads "The schedulers see every report." — known, a word question for him; RECORD it, do
  not FAIL it.

## Your group
- **Walker A:** Groups 1 and 2 — W1 to W12 (the Signed line and the sign-off boxes), desktop and phone.
- **Walker B:** Group 3 — W13 to W28 (bug reports), desktop and phone.
- **Walker C:** Groups 4 and 5 — W29 to W33 (the badge, the ☰ menu, what must not move); the plain-user round
  (bug-check order §7.0a: Help's everyday tasks, Edit Schedule's sign and publish, the ☰ menu, start to finish, every
  control that opens or closes pressed); and the drawing check (walk-scripts.md §10): the built screens beside the
  approved drawings in `raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` (e8-d-badge-r-crop.png,
  e8b-d-badge-149-crop.png, e8-p-menu-r-crop.png, e11b-d-chosen-crop.png, m6-p-plannedby-chosen-crop.png) and
  `raptor-port/docs/mock/2026-12-05-s3-signed-line/` (t2-phone-view-drawn.png, t4-desk-edit-drawn.png) — each the same
  place, same size, side by side, every difference over about 2px listed.

## Rules of the walk
- Desktop: Chromium 1536x864. Phone: WebKit 402x874 at scale 3 (the library's PHONE). A picture right after each press
  and one settled; open every picture a verdict rests on before writing the verdict.
- A scenario with an EXPECTED line is PASS or FAIL; one marked RECORD is RECORD. Console errors, page errors and any
  4xx fail the lot (the library counts them).
- Stop after 3 failed attempts at one gesture and record it. A FAIL is first checked against the script's own world
  (walk-scripts.md §7) before it is reported.
- Stop every script and browser you started before you report. Write your whole report — a table: walk item, scenario
  ids, verdict, what the screen said, the deciding pictures' paths — then NOT WALKED with reasons, then anything you
  saw off-script — to `C:\Users\User\AppData\Local\Temp\claude\s\215878684019\scratchpad\walk-<x>-report.md`. Return a
  five-line summary only.
