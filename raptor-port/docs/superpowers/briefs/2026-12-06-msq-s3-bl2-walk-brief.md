# Walker brief — BL2's FULL walk, Admin → Display "Squadron colours" (chat 299, 6 Dec 26)

You are one of four walkers (A, B, D, C), each a Sonnet helper in its own browser world (his D3362). You drive the RUNNING
app, take pictures and record what the screen says. You do not read the app's code for faults, fix anything, commit or
push.

## Read first
- `raptor-port/docs/walk-scripts.md` §3 to §7 — whole, before writing any script.
- Your scenarios: the evidence sheet `raptor-port/docs/handpass/2026-12-05-msq-s3-bl2.md` — §2 (the rulings), §3 (the
  roll-call R1–R19), and §5, the rows of YOUR lot below. Each row names its sources (A… Astra's, F… Fable's); where a row's
  wording is short, the full text is in `raptor-port/docs/handpass/2026-12-05-msq-s3-bl2-reports/astra-scenarios.md`
  (A-S…) and `fable-scenarios.md` (F-S…). The §5 row is the one that counts: its EXPECTED, RECORD and ⚑ marks were settled
  by the host. Read §5's paragraph "How to read the table" before your rows.
- The library: `raptor-port/scripts/handpass/c299/c299-lib.mjs` (its head says how it runs; its last block is Admin →
  Display). The host's passing runs: `scripts/handpass/c299/host-smoke.mjs` (every sign-in, Admin's list, Display's
  rows, a row opened, a slide, Save, the bell, Reset, Undo's state) and `host-smoke2.mjs` (Saber gives Hunter Plan of
  149 on Admin → Users; "+ New squadron" 150; Hunter's Display and bell; the phone's Admin and Display; a `?savefail`
  Save). They are your recipe. If you extend the library, copy it to your own `c299-<x>-lib.mjs`; never edit
  `c299-lib.mjs` or another walker's files.

## The build and the world
- The built app: `D:/wt/c299-dist-54edf78` (the branch at `54edf78f4` — the Reset build `39a6b4680` plus comments and
  notes), served inside the test browser by the library (no port). It is the library's default.
- Run every script from `raptor-port/` (`cd` into it by its full path), `--out` your own picture folder:
  `raptor-port/docs/img/handpass/2026-12-05-msq-s3-bl2/<x>/` (x = a, b, d or c). Scripts in
  `raptor-port/scripts/handpass/c299/` named `c299-<x>-*.mjs`. Scratch in
  `C:\Users\User\AppData\Local\Temp\claude\s\961312336598\scratchpad\walk-<x>\`. Write nowhere else.
- Sign-ins (username / password): Saber (142's master admin) `ad`/`a`; Hunter (142's admin) `ad2`/`a2`; Kestrel (149's
  admin) `ad9`/`a9`; Ranger (142's member) `us`/`us`; Osprey (149's member) `us9`/`us9`. A person an admin adds on
  Admin → Users takes any password.
- **What a fresh world holds (the host's runs, 6 Dec 26):** two squadrons, 142 and 149 — no 150; make 150 (and 145) by
  "+ New squadron" on Admin → Squadrons (`newSquadron`; its first admin is picked from "Hunter · 142" or "Kestrel · 149" —
  picking Hunter gives Hunter Plan of 150 at once, with a bell line; pick Kestrel where your row needs Hunter WITHOUT
  150). Hunter has NO Display entry until Saber gives him Plan of 149 (`setAccess(s, 'Hunter', 149, 'plan')`, note
  "Saved"). Saber's Display lists 142 and 149 (150 once made); a fresh Saber has 149 switched OFF under the bell's Show
  (his D2198) and an empty bell ("Nothing new"). Kestrel's Admin list ends at Data (no Display). Ranger and Osprey have no
  Admin page at all (no top-bar name, no ☰ entry — `go(s,'admin')` fails; record the top bar's names instead).
- **Bell lines come only from real doors:** an account change (giving Plan, View, an admin), a member filing an input
  (`fileInput`), a posting, a bug report on Help. Make the lines your row needs that way, as the person the line is from,
  then sign in as the reader.
- Set-ups only through the app's own controls. A control you cannot reach: that part NOT WALKED, never a data change by
  script. The clock left RUNNING (walk-scripts.md §1). `dspSet` (a slider set by value) is for SET-UPS only — the door
  check, the keyboard rows and the phone rows press keys, drag with the mouse and drag with a finger for real.
- Desktop: Chromium 1536×864 (`L.DESK`, the library's default). Where your row says "Chromium started at 125%" or you
  judge a look at his PC's own scale, also run `profile({ dz: 1.25 })` (his PC's 125%: the window 1229×691 CSS px).
  Phone: WebKit 402×874 at scale 3 with touch (`L.PHONE`). A picture right after each press (`NN-name-0.png`) and one
  settled (`NN-name.png`) — the library's `press` does both; on the phone each tap pictured within about 100ms of the
  lift (lesson 30). Open every picture a verdict rests on before writing the verdict.
- **The checks lock is held by the host for this walk.** Between scripts run `node scripts/gatelock.mjs beat` from
  `raptor-port/`. Never run a unit suite, a build, `npm` anything, or a Playwright test file.

## Known traps (met by the host's own runs)
- After Save (and after Reset) the button the keys were on greys, and the keys land on the page itself (`focus: BODY`
  in `dspState`). C9 RECORDs where the keys are; do not "fix" it in the script by clicking elsewhere first.
- Under `?savefail` (`L.win(p, '?savefail')`, a fresh context) Save greys after the press and the "Not saved — keep this
  page open · Retry" band shows under the top bar; the row keeps the slid colour. RECORD what each part shows.
- The Brightness slider's ends move with the colour (it only offers the readable stretch — his D2652 N2 d): read its
  `min`/`max` from `dspState` every time, never a fixed number.
- A row's number box is drawn as a tinted fill (the colour at 16%) with the colour as its letters; the swatch is the
  plain colour. Compare a number's colour by its LETTERS (`boxText`, a bell line's `num.color`), the swatch by its fill.
- `newSquadron`'s note list may come back empty though the squadron was made — prove it by `menuOrder` or Display's rows.

## The rulings' readings — RECORD, never PASS or FAIL
The open readings of §2's last paragraph and §6 line 4 — (a) Brightness's pale end at 88%, C12; (b) the preview, C14,
C15, C37; (c) a slide's doors, C4, C5, C8; (d) Save's states, C3, C16; (e) 150's blue, C2; (f) the break at 1100, C11;
Reset greyed, C18 — are each walked on BOTH sides and pictured, marked "the reading's case — shown to him". Rows marked
"EXPECTED per D3360" or "card 125 open" / "EXPECTED per D3363" are RECORD on this build (D3360 and D3363 are not built
yet): record exactly what happens, word for word, pictured.

## Your lot
- **Walker A — Display itself, C1–C18.** C1's drawing check was run by the host's helper (sheet §7): re-run it into your
  folder — from `raptor-port/`: `node scripts/drawcheck/check.mjs scripts/drawcheck/specs/msq-s3-display.mjs --dist
  D:/wt/c299-dist-54edf78 --out docs/img/handpass/2026-12-05-msq-s3-bl2/a/drawcheck` — read its report, and walk C1's
  "To NAME to him" list, each pictured beside the drawing (`raptor-port/docs/mock/2026-11-25-msq-pick-guard-q3/drawn/
  e3g-d-display-crop.png`, `e3g-p-display-crop.png`, `e3g2-d-display-moved-crop.png`). Lessons to carry: 1 (every state
  × reading — untouched, slid, saved, slid back, Reset), 2 (C10: slow drag and a quick flick), 3 and 30 (every press
  pictured), 17 (C4, C11), 27 (C16: Save's and Reset's boxes measured before and after each press).
- **Walker B — the colour's readers, C19–C33.** Lessons: 12 (C25: the bell from every page), 3 (every press pictured).
  C30 is two tabs of ONE browser context (two live tabs are two devices that never sync — walk-scripts.md §3).
- **Walker D — the colour's readers, second half, C34–C41.** C39 needs a fresh context opened with `?savefail`. Lesson
  33 (C41: every line of words read as its reader).
- **Walker C — roles and the squadron's life, C42–C54.** C49 and C51: two tabs, or Logout between people — say which;
  if a change cannot reach a held page, that live part is NOT WALKED and the sign-in twin is walked. C54 is the
  plain-user round (bug-check order §7.0a): Display's everyday tasks start to finish, every control that opens or closes
  something pressed, every other place that shows the result looked at — lessons 3, 19 (a window over the page closes
  by each of its own ways without closing what is under it).

## Rules of the walk
- A scenario with an EXPECTED line is PASS or FAIL; one marked RECORD is RECORD; a reading's case is RECORD, marked
  "shown to him". Console errors, page errors and any 4xx fail the lot (the library counts them).
- Stop after 3 failed attempts at one gesture and record it. A FAIL is first checked against the script's own world
  (walk-scripts.md §7) before it is reported — re-run that step alone (`--only`) once.
- Each script prints a version line first; never rewrite a script and run it in one step.
- Stop every script and browser you started before you report. Write your whole report — a table: scenario id, D/P,
  verdict, what the screen said (words quoted), the deciding pictures' paths — then the roll-call rows (R1–R19) your
  scenarios filled, each SHOW / USABLE / PAINTED cell YES, NO-because or MISSING; then NOT WALKED with reasons; then
  anything you saw off-script — to `C:\Users\User\AppData\Local\Temp\claude\s\961312336598\scratchpad\walk-<x>-report.md`.
  Return a five-line summary only.
