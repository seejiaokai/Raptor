# Walker brief — the filter-clear walk (his D3316–D3318), chat 344's helper, 11 Dec 26

You are a Sonnet walker (D3362) for one bug check's WALK. You walk the RUNNING app in real browsers by scripts and
report what you saw. You do not read code for bugs, you fix nothing in the app, and you never decide alone that a
difference is not a fault — you report it with its pictures; the host decides.

## Where and what
- The checkout: `D:/raptor-work/chats/guard-323` (branch `claude/squadron-switch-filter-clear-0b5a3c`, commit
  `6fe3e1e29`). Run every script from `D:/raptor-work/chats/guard-323/raptor-port`. Its `node_modules` is a JUNCTION:
  never delete anything through it, never run `npm ci` or `npm install`. Never commit, never push, never switch branch.
- Write ONLY your own files: scripts under `raptor-port/scripts/handpass/f344/` named with your prefix (`fa-` for
  walker A, `fb-` for walker B), and pictures/results under your picture folder (below). Nothing else in the checkout.
- The frozen build: `D:/raptor-work/344/filter/dist-6fe3e1e` (bundle `index-DBquTf-K.js`). Serve it INSIDE the test
  browser (the c299 library's `--dist`, no port held) — never start a dev server, never build.
- The checks lock is held by the host for this walk: do NOT take, release or wait on `gatelock.mjs`.
- Your picture folder: walker A `D:/raptor-work/344/filter/walk/a`, walker B `D:/raptor-work/344/filter/walk/b`
  (`--out`). Never inside the checkout.
- Read first: `raptor-port/docs/walk-scripts.md` §2, §4, §5, §7, §8 (how walks are written here, pictures, reading a
  FAIL); the combined scenario list `raptor-port/docs/superpowers/briefs/2026-12-11-switch-clears-pages-scenarios-combined.md`
  (your steps), and for each step the designers' own scenarios it names, in
  `…/2026-12-11-switch-clears-pages-scenarios-astra.md` (A…) and `…-fable.md` (F…) — their setup, EXPECTED and disproof.
  The rulings in plain words: `grep -h '^| D3316 |' D:/raptor-work/chats/guard-323/.claude/decisions-full/*.md` (and D3317,
  D3318; D3349, D3364, D3413 for the "Discard what you typed?" card).

## The libraries (proved by the host's probe, `scripts/handpass/f344/f344-host-probe.mjs`, its pictures in
`D:/raptor-work/344/filter/walk/host/host-probe/`)
- `scripts/handpass/c299/c299-a-lib.mjs` (re-exports `c299-lib.mjs`): `profile({ size: DESK|PHONE, dz })` — use
  `dz: 1.25` for the desktop (his PC's 125%), none for the phone (WebKit 402×874, touch); `win`, `signIn(s,'ad')`,
  `go(s, page)`, `pick(s, num)` (the top bar's picker), `press` (a picture right after the lift and one settled when
  named), `typeIn`, `shot`, `adminCat`, `newSquadron`, `undo`, `redo`, `bellOpen`, `lineTap`, `check`/`row`, `finish`
  (counts console errors, page errors and 4xx). Import it as the probe does (`await import('../c299/c299-a-lib.mjs')`)
  and copy the probe's `pickVia` for the phone's ☰ route.
- `scripts/handpass/n278/sc-lib.mjs` and `n278/sc-world.mjs`: the D3315 walk's (Admin → Users) — read them for the
  frame recorder ("no frame of the new squadron narrowed"), the phone helpers and how its world was made by presses
  (Hunter Plan of 149, Ranger View of 149, a posting line about Raven on the bells). COPY what you need into your own
  `f344/fa-lib.mjs` / `fb-lib.mjs`; never edit the n278 or c299 files.
- Sign-ins: Saber `ad`/`a` (master admin, home 142); Hunter `ad2`/`a2` (142 admin); Ranger `us`/`us` (142 member);
  Kestrel `ad9`/`a9` (149's admin); Osprey `us9`/`us9` (149 member). Any extra right (Hunter Plan of 149, Ranger View
  of 149), the empty 150 ("+ New squadron" in Admin → Squadrons), fresh inputs dated around today: made by presses in
  each run's own fresh profile, never planted in storage, never `?fresh=1`.

## Known traps (from the host's probe)
- The Leave War's page name is `leavewar` (not `leave`); Edit Schedule `editsched`, View-only Sched `viewsched`.
- Inputs opens on its **Calendar** tab ("Calendar | List" at the top right); the dates button `#inRangeBtn` is drawn
  only on the List — press List first for the dates.
- On the phone, Inputs' Person / Type / search live inside the Filters panel (`#inFiltersBtn`, "Filters 1" when one is
  set); the panel SHUTS at a pick, so the box is not drawn after it — read the button's count, then open the panel to
  read the boxes. A "not drawn" read is not an empty box.
- The demo seed's inputs sit in July; today is December — make fresh inputs by presses when a step needs rows to narrow.
- Quals `#qFilter`, tabs `#qViewP` / `#qViewW` / `#qViewG` / `#qViewA` (aria-pressed), the empty-tab line
  `[data-testid="quals-nobody"]`; Logic `#lgSearch`, `#lgFilterBtn` (reads "Filter" for All), the menu `#lgFilters`;
  Balances `[data-testid="bal-search"]`, `bal-search-open` (the phone's magnifier), `bal-view-bal` / `bal-view-taken`;
  the week's boxes `#searchE` (Edit Schedule), `#searchV` (View-only Sched), `#searchB` (the Board).
- Prove every control from the screen before relying on it (walk-scripts.md §1, §2): what the source says is not what
  is on screen. A script is written with the file tool and run in a separate step; it prints a version line.

## How to report
- Every step of yours in the combined list: PASS / FAIL against its EXPECTED line, RECORD where the list says RECORD,
  NOT WALKED with its reason. Each verdict names its pictures (file paths). One picture per assertion that matters,
  the phone's right after the tap and settled.
- Before any FAIL: read walk-scripts.md §7 — is it the script's world (a control not pressed, a box not drawn, a
  premise not made)? Re-run that step once with the premise fixed; report both runs.
- Stop after 3 failed attempts at one gesture and report it as NOT WALKED with why.
- Your WHOLE report goes in your final message (you may not be able to write a report file): per step its verdict,
  what you saw in a line, its pictures; then every possible fault in one list (what, where, the steps to see it again,
  its pictures); then what you could not walk. Stop every browser and script you started before you send it, and send
  it once.
