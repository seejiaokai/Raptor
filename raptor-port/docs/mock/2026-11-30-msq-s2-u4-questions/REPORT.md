# U4's four questions — the drawings on the running app (chat 224, 30 Nov 26)

Drawn by a fresh Opus helper (brief: the host's, kept in this report's head below); report saved by the host, who opened
the pictures used on the questions page (q1-rec-p-nobody, q2-recA-p-nobody, q2-recA/recB-p-osprey, q3-rec/today-p-a,
q4-rec/today-p-nobody). Nothing in `src/` changed.

## How it was made
- Build `npx vite build --outDir .tmp/u4-dist` (bundle index-CuHhWgci.js) of `claude/msq-s2-users-685735` at `68c6fa7a6`
  (the batch's app code), served by vite preview on 4746. The checks lock was free.
- Kit copied, originals untouched: `u4-lib.mjs` (from n223 `rp-lib.mjs`: ORIGIN 4746, the bundle, phone shot at 3x),
  `u4-world.mjs` (from `rp-world.mjs`). Worlds by presses only, fresh contexts on real storage, never `?fresh=1`:
  `world.json` (base); `wait.json` (base + Nova nova@mail Pilot CAT OCU and Blaze blaze@mail WSO CAT OCU, each by
  "Request access" asking 149); `arch.json` (base + Merlin, 149, Pilot CAT B, no sign-in, archived by Kestrel with the
  row's own Archive button — "Merlin archived", no question box). Staged by `u4-stage.mjs`.
- Kestrel (ad9) signed in each time, landing on 149 ("149 TALON"). Box values set by their own input events, never typed;
  the phone's zoom stayed 1 (measured). A neutral heading tapped before each picture.
- Desktop Chromium 1536x864 at 1x (pictures 608 wide); phone WebKit 402x874, touch, 3x (pictures 1056 wide).
- Re-run: `node docs/mock/2026-11-30-msq-s2-u4-questions/u4-draw.mjs [d|p] [q1,q2,q3,q4]` from `raptor-port/`, a build
  served on 4746, BUNDLE set in `u4-lib.mjs`. Read-only checks: `u4-explore.mjs`, `u4-probe.mjs`, `u4-tree.mjs`,
  `u4-q4check.mjs`.

## The one transform (every drawn frame)
Hides app nodes with display:none (nothing removed); where the page-level "Nobody matches." stands, clones the page's
own in-list line (`#accNoMatch`) — measured equal in size (11px), weight, colour and left edge (607/607 desktop, 37/37
phone); marks with a teal dashed outline (2px #0D9488, 4px clear) on the element itself, box unchanged (0px); "New" only
on the cloned line. Each drawn picture asserted its hidden parts still hidden before the shot. Today frames: nothing
injected, no mark. Hidden by name: Waiting's heading and list (or "Nobody is waiting for access."); People's heading,
Showing line, column heads, rows; Waiting's rule (the Add form's own rule kept); the Archived fold; every squadron fold
with no row shown (D2647).

## What the running app showed against the brief
- **Today's page does not collapse on a search at all, even in the drawn case** (nobody waiting, no tick, no archived
  man, form shut): "Viper" on 149 still shows Waiting with "Nobody is waiting for access.", the rule, "People · 10"
  with its column heads and in-list "Nobody matches.", and both folds closed. A fold with a match opens by itself
  (Ranger opens "▾ 142"; Merlin opens the Archived fold). The page-level "Nobody matches." exists nowhere yet: it is
  U4's build (s2-06, s2-07 are drawings). So every recommended frame also shows U4's ruled collapse; the page's head
  line says which part each question is about.
- **Q2:** with Merlin archived the heading reads "People · 9" (the brief: 10). Answer B as worded in the brief
  ("▸ Archived · 1" beside a page-level "Nobody matches.") is not today's page: today also draws Waiting's line,
  People's heading, column heads and in-list line above the fold — B as worded widens the drawn case to a squadron
  with an archived man.
- **Q3:** (b)'s premise is false with "Pilots": 149 has pilots (Condor, Harrier, Kestrel, Merlin, Osprey, and Hunter
  (142's admin, Plan of 149) on its list), so the tick does not empty People ("Showing 6 of 11 · Clear"). The premise
  is reached with **Personnel** (149 has none; 142 has Cotter, Ratchet, Widget): People · 10, "Showing 0 of 11 · Clear",
  in-list "Nobody matches.", "▾ 142" open on its three — today already equals the recommendation, so nothing drawn.
  With a search typed the Showing line reads "Showing 0 of 0" (the "of" falls to the search's matches), not "0 of 10";
  with no search it reads "of 11" under "People · 10" (Hunter (142's admin) counted under the line, not in the heading).
  Rec (a) also hides Waiting's line and "▸ 150" (the drawn-case collapse widened to the tick case — the helper's
  reading, kept by the host: an answer A widens the drawn case, the brief's "one condition").
- **Q4:** "Viper" is free on 142, 149 and 150 (every row read); Jester (s2-10's request) is an active 142 man here, so
  Nova and Blaze were used. "+ Add a person" leaves the top row while the form is open; the form keeps "Viper" through
  both searches and after clearing (read back).
- **Q1:** the brief's words for "a search matching one 149 man" already describe today's top part; the drawn frame
  differs only by the folds. In q1-rec-nobody Waiting's rule stays between the requests and the line (without it the
  line sat on the list's bottom edge) — the helper's choice; one line in `u4-draw.mjs` removes it.
- Console: no console error, page error or failed request in any session.

## The pictures (40, each looked at by the helper)
- Q1 (wait.json): `q1-today-{d,p}-nobody` (real), `q1-rec-{d,p}-nobody` (drawn), `q1-today-{d,p}-osprey` (real),
  `q1-rec-{d,p}-osprey` (drawn).
- Q2 (arch.json): `q2-today-{d,p}-{osprey,merlin,nobody}` (real); `q2-recA-{d,p}-{osprey,merlin,nobody}` and
  `q2-recB-{d,p}-{osprey,nobody}` (drawn; recB-nobody carries one mark only, on the fold).
- Q3 (world.json + Filter): `q3-today-{d,p}-a` (real), `q3-rec-{d,p}-a` (drawn), `q3-today-{d,p}-b-pilots` and
  `-b-personnel` (real).
- Q4 (world.json): `q4-today-{d,p}-{nobody,osprey}` (real), `q4-rec-{d,p}-{nobody,osprey}` (drawn).
- Crops leave out the top bar; the cards name the squadron (149).

## Facts
- Requests on 149's page: "nova@mail asked as Nova · NV · Pilot · CAT OCU · 30/11 11:25", the same for blaze@mail.
- 149's People heading 10 (base), 9 after the archive; its list draws one row more than the heading (Hunter).
- 142's fold reads "142 · 61 people" open or closed and while searching.
