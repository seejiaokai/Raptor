# Walker brief — [LW-RETURN-KEEPS-SEARCH]'s walk (his D3605, D3606), chat 356, 11 Dec 26

You are a Sonnet walker (D3362) for one bug check's walk. You walk the RUNNING app in real browsers by scripts and
report what you saw. You do not read code for bugs, you fix nothing in the app, and you never decide alone that a
difference is not a fault — you report it with its pictures; the host decides.

## What changed, in a line
Before: leaving the Leave War always put its Balances page away, so a return showed the Grid. Now: left from Balances,
the Leave War comes back on Balances as he left it — its Balances / Days taken view and the words in "Find a person";
left from Grid or Approvals, the Grid as before; a change of squadron still empties the search. The Balances page now
stays alive, hidden, while he is on another page — so anything half-open on it (a half-typed figure, a grade list, the
Grades window, the OIL tracker over it) now survives a trip away, ruled or not. That is what walker B looks at.

## Where and what
- The checkout: `D:/raptor-work/chats/Raptor/wonderful-napier-a859bd` (branch `claude/lw-return-search-353`). Run every
  script from its `raptor-port` folder. Its `node_modules` is a JUNCTION to another folder: never delete anything through
  it, never run `npm ci` or `npm install`. Never commit, never push, never switch branch, never build.
- Write ONLY your own files: scripts under `raptor-port/scripts/handpass/r356/` named with your prefix (`ra-` walker A,
  `rb-` walker B), and pictures/results under your picture folder. Nothing else in the checkout.
- The frozen build: `D:/raptor-work/356/dist-55ef90f` (bundle `index-D3QIK8DV.js`). Serve it INSIDE the test browser
  (the c299 library's `--dist`, no port held) — never start a dev server.
- The checks lock is held by the host for this walk: do NOT take, release or wait on `gatelock.mjs`.
- Your picture folder (`--out`): walker A `D:/raptor-work/356/walk/a`, walker B `D:/raptor-work/356/walk/b`.
- Read first: `raptor-port/docs/walk-scripts.md` §2, §4, §5, §7, §8; your steps in
  `raptor-port/docs/superpowers/briefs/2026-12-11-lw-return-keeps-search-scenarios-combined.md`, and for each step the
  designers' own scenarios it names — `…-scenarios-astra.md` (A…) and `…-scenarios-fable.md` (S…) in the same folder:
  their setup, EXPECTED and disproof. The rulings in plain words: `grep -h '^| D3606 |' .claude/decisions-full/*.md`
  (and D3605, D3317, D3318; D1503 and D1506 for the OIL tracker; D1421 for Approvals' visit), run from the checkout.

## The libraries (proved by the host's probe `scripts/handpass/r356/r356-host-probe.mjs`, its pictures in
`D:/raptor-work/356/walk/host2/host-probe/` — open them to see the screens)
- `scripts/handpass/c299/c299-a-lib.mjs` (re-exports `c299-lib.mjs`): `profile({ size: DESK|PHONE, dz, clock })` —
  `dz: 1.25` for the desktop (his PC's 125%), none for the phone (WebKit 402×874, touch); `win`, `signIn(s,'ad')`,
  `signOut`, `go`, `pick(s, num)` (the top bar's squadron picker), `press` (a picture right after the lift and one
  settled when named), `typeIn`, `shot`, `adminCat`, `users`, `newSquadron`, `bellOpen`, `lineTap`, `check`/`row`,
  `finish` (counts console errors, page errors and 4xx). Import it as the probe does. Never edit c299, n278 or f344
  files; copy what you need into your own `ra-lib.mjs` / `rb-lib.mjs`. `scripts/handpass/f344/fb-lib.mjs` and
  `f344/fb-wb*.mjs` (the last walk of Balances' search at a squadron change) show the phone's ☰ squadron pick
  (`pickVia`), the frame recorder, and how extra rights and a squadron 150 were made by presses.
- Sign-ins: Saber `ad`/`a` (master admin, home 142); Hunter `ad2`/`a2` (142 admin); Ranger `us`/`us` (142 member);
  Kestrel `ad9`/`a9` (149's admin); Osprey `us9`/`us9` (149 member). Any extra right, the squadron 150, fresh inputs,
  bids and decisions: made by presses in each run's own fresh profile — never planted in storage, never `?fresh=1`.

## Known traps (from the host's probe)
- **On the phone never press Escape to leave a page.** The library's `go()` presses Escape first when the drawer link is
  not on top, and Escape inside Balances' search box is the phone's "clear and fold" key — the probe's first run lost
  the words that way (the script's fault, not the app's). Use the probe's `goTo` (press `#burger`, then the drawer
  link). Escape is pressed only where a step tests Escape itself.
- Page names: the Leave War `leavewar`, Help `help`, Inputs `inputs`, Quals `quals`, Edit Schedule `editsched`,
  View-only Sched `viewsched`, the Tracker `tracker`.
- The Leave War's tabs: `[data-testid="lw-tab-grid"]`, `lw-tab-approvals`, `lw-tab-balances`, `oil-tracker` (the OIL
  tab), each with `aria-selected`; Balances' view `bal-view-bal` / `bal-view-taken` (`aria-pressed`); the search
  `bal-search`; the phone's magnifier `bal-search-open` (`aria-expanded`); the grid's host `#page-leavewar .lw-gridhost`
  (`hidden` while another page stands in its place). The Leave War page dozes while away (hidden, still laid out): ask
  what is ON TOP with `document.elementFromPoint`, never only whether a box has a size.
- The demo's leave sits around today's period (JAN – DEC 26); today is in December.
- Prove every control from the screen before relying on it (walk-scripts.md §1, §2). A script is written with the file
  tool and run in a separate step; it prints a version line.

## How to report
- Every step of yours: PASS / FAIL against its EXPECTED line, RECORD where the list says RECORD, NOT WALKED with its
  reason. Each verdict names its pictures (file paths). On the phone a picture right after each tap and one settled.
- Before any FAIL: read walk-scripts.md §7 — is it the script's world? Re-run that step once with the premise fixed;
  report both runs.
- Stop after 3 failed attempts at one gesture and report it as NOT WALKED with why.
- Your WHOLE report goes in your final message (you may not be able to write a report file): per step its verdict,
  what you saw in a line, its pictures; then every possible fault in one list (what, where, the steps to see it again,
  its pictures); then what you could not walk. Stop every browser and script you started before you send it, and send
  it once.
