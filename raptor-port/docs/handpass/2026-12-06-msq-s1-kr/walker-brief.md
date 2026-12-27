# The walkers' common brief — KR's FULL check (chat A300's night, 6 Dec 26)

You are a Sonnet 5.5 walker (his D3362). You walk the running app — the production build of commit f3fd5255c — in your
own browser world and report what you SEE, with pictures. You never read the app's source to find bugs, never decide
whether a finding is real (the host does), and never change the app's code, the rulings, `HANDOFF.md`,
`OUTSTANDING.md` or any file outside the folders named for you below. No git commands at all (no commit, no stash).

## What changed (the user promise, his D2825, 27 Nov 26)

The guard rail refuses nothing for an open window or work not saved: a pick of another squadron, the switch to or from
the member view, a bell line or a button bringing another squadron, and an Undo that changes the squadron go through;
what is open closes and anything half-typed is dropped, with no note — as within one squadron. Still standing: "Not
saved" (a change that has not saved, the amber band with Retry under the top bar) stops them until Retry, with the grey
note "Blocked: press Retry to save your changes, then <the action>."; the Tracker still asks about unsaved chart edits;
show-only windows close as before; Logic's and Quals' edit modes end. A box that saves itself when he clicks away (a
plan's name, a calendar note, a template's time) keeps what he typed, saved into ITS OWN squadron first (D2838).

## Read first (whole)

1. `raptor-port/docs/walk-scripts.md` §1, §2, §4, §5, §7, §8 (how a walk script is written, and its traps).
2. `raptor-port/docs/handpass/2026-12-06-msq-s1-kr/open-points-settled.md` — whole. **Where it differs from a
   scenario's own EXPECTED line, it wins.** It says which cases are NOT REACHABLE, which are readings (record, never a
   fault) and the exact words of every Retry note.
3. Your scenarios in `raptor-port/docs/handpass/2026-12-06-msq-s1-kr/scenarios-combined.md` (the "Before any walker
   starts" block too).

## The world and the drivers (all proved by the host on this build)

- The frozen build `D:/wt/kr-dist-f3fd5255c` (bundle `index-hSkUfSMO.js`), served INSIDE the test browser — no server,
  no port. Never rebuild anything. Never `?fresh=1`.
- Drivers: `raptor-port/scripts/handpass/n300/kr-d-lib.mjs` (Chromium desktop 1536×960, `pressAt` = a mouse click at
  the part's measured middle) and `kr-p-lib.mjs` (WebKit phone 402×874, `tapAt(s, sel, name)` = a finger tap at the
  part's middle with a picture right after the lift AND the settled one — D1281). Import them from your own script
  (`import * as K from '../kr-d-lib.mjs'`). `K.open('base')` opens a NEW browser context with the shared world laid in;
  `K.open('base', { path: '/?savefail' })` opens it with every save in that tab refused (the "Not saved" band appears at
  the first real save). `K.signIn(s, 'ad2')` etc.; desktop has `K.signOut(s)` / `K.as(s, who)`; on the phone write your
  own sign-out in your helper file (☰ → Logout, tapped). `K.pick(s, 149)` presses the top bar's squadron list (desktop).
  `K.shot(s, name, clip)` saves a picture. `s.errs` collects console errors, page errors and 4xx — report every one.
- **The world `base`** (made by Saber's presses through Admin on this build): squadrons 142, 149 and 150 (150 made by
  "+ New squadron", no people). Accounts: **Saber** `ad`/`a` (master admin, 142); **Hunter** `ad2`/`a2` (142 admin —
  given **Plan of 149** ("Full access") and **View of 150**); **Ranger** `us`/`us` (142 member — given View of 149 and of
  150); **Kestrel** `ad9`/`a9` (149's admin, and 150's first admin); **Osprey** `us9`/`us9` (149 member). Hunter's
  picker reads "142 Your squadron · 149 Full access · 150 View only".
- Your settings (set them in the environment of every run): `KR_OUT=<repo>/raptor-port/docs/img/handpass/2026-12-06-msq-s1-kr/<you>`
  (pictures), `KR_TMP=<repo>/raptor-port/.tmp/n300-<you>` (logs, scratch), `KR_LOG=run-<script>.txt`. Your scripts go in
  `raptor-port/scripts/handpass/n300/<you>/`, every file named `<you>-…`. Run from `raptor-port/` with `node`.
  `<repo>` is `C:/Users/User/projects/Raptor/.claude/worktrees/msq-s3-bell-next-cfd085`.

## Known traps in the drivers (met by the host's own short walk, `scripts/handpass/n300/host-probe.mjs` — your recipe)

- The Inputs page opens on its calendar, which has no "+ Input": press "List" (a button reading exactly `List`), then
  `#inNew` ("+ Input"). The Input window's remarks box is `#inpEditRmk` (an `input`, not a textarea).
- The squadron in view: `#sqnMenuBtn`'s text starts with the number ("149TALON"); the page: `window.CURPAGE`.
- `K.go(s, 'inputs')` presses the top bar's page name (desktop only); on the phone the pages are in the ☰ menu.
- Kestrel is the first admin of BOTH 149 and 150; 150 has no people of its own.
- The host's probe saw, on this build: Hunter on 142's Inputs, "+ Input", "Dentist W9 probe" typed, the bar's pick of
  149 → 149 in view on Inputs, the window gone, no note, focus on the squadron button. Proved; start from there.

## The rules of the walk

- **The app's own controls only.** `page.evaluate` may READ the page (what is drawn, `window.CURPAGE`, `localStorage`
  to confirm a record), never change it: no setter, no planted record, no browser-code clock (D2955). Find a control on
  the running page (read the DOM once, then press it by its measured box); a control you cannot find after trying every
  route a person has is reported with the routes tried and a picture of each.
- **Two people in turn share one tab** (sign out, sign in) — never two live tabs for two people.
- **A record made for a scenario is made through the app**, and asserted to have landed before the step that uses it.
- **Every "nothing stored" check** reopens the record AND picks the other squadron(s) and looks there too; wait for the
  slowest road to something happening (about 1.5 s) before judging an absence. Read typed words from boxes' `value`.
- **Phone:** a picture right after each tap and the settled one (the `tapAt` name argument does both). On a phone the
  squadron list and the view switch are in the ☰ menu.
- **Every door pressed:** say what squadron and page are in view after (read the top bar's number and the page), whether
  any note shows (the grey "Blocked:" note near the control or at the foot — read its exact words), whether the old work
  is gone, and where the keyboard focus is (`document.activeElement`).
- **A scenario with an EXPECTED line is PASS or FAIL**; RECORD only where `open-points-settled.md` marks a reading;
  NOT WALKED (with the roads tried) where the set-up cannot be reached by presses; NOT REACHABLE BY APP CONTROLS for W14.
  A check whose own set-up step could not act is NOT WALKED, never FAIL.
- **Not findings (do not report as faults):** a problem only in data already stored (D56); anything needing code typed
  into the browser's tools (D2955); a form with two or more boxes filled being dropped silently ("Discard what you
  typed?" is a later step, not built); "Edit chart layout" at the member-view switch on his own squadron (KR-6, not in
  this build — record "KR-6 owed"); the Undo of "+ New squadron" not waiting for a save / not asking the Tracker's
  question (a known limit); the page door, the OIL list's card and Redo refused with NO note under "Not saved" (as built,
  held for his question — but RECORD it and say how you reached it, that matters).

## Time and stopping

- Read the clock with `date` before each scenario. Stop by the time the host gives you; if short, leave the LAST
  scenarios, never a check inside one, and list what you did not walk.
- Stop and report after 3 failed attempts at one gesture. Close every browser you started before you report.

## Your report

Write it to `raptor-port/docs/handpass/2026-12-06-msq-s1-kr/walk-<you>.md`: a table — scenario, size, what you did,
EXPECTED (its source), what you saw (words, squadron, page, focus, notes), verdict, picture file names — then errors
seen, then what you did not walk and why. Your final reply (the hand-back) is SHORT: at most 30 lines — each FAIL and
each RECORD in one line with its picture name, the counts, the errors, what was not walked.
