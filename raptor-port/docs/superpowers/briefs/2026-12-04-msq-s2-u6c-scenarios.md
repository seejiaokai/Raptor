# S2 card answers + the posting guard — ONE combined walk list (chat 244, 4 Dec 26)

Combined by the host (Opus 5.5, chat 244) from Astra's 40 (`2026-12-04-msq-s2-u6c-scenarios-astra.md`, here **A1–A40**)
and a fresh, blind Fable's 100 (`2026-12-04-msq-s2-u6c-scenarios-fable.md`, here **F1–F100**), each blind to the other
(D2443). **The scenario text is in those two files — read each scenario named on your run there, whole.** This file
merges the duplicates into groups, gives each group to a walker, settles what the two left open and adds the host's own
from reading the change. Where a settlement here speaks to a case, it wins over the source text.

The change (branch `claude/msq-s2-u6c-242`, app code `058bed492`, frozen build `D:/wt/u6c-dist-3b1e19143`, bundle
`index-BSYqDXQl.js`):
1. **[PO-NEED-OUTCOME] (his D3164):** every Post out sheet keeps one choice lit — opens on Overseas Sqn; tapping the lit
   chip does nothing; the app refuses a posting with none ("Pick Overseas Sqn, Delete or SANS first." / ground crew "Pick
   Overseas Sqn or Delete first."). The three doors: the Leave War's one-day sheet (a day → ⋯ → Post out), the drag
   window's Post out, an existing posting's sheet (tap a posted-out day). An armed Delete is now left only by its card's
   Cancel (or Escape / outside / another chip) — tapping the lit Delete chip again no longer un-arms it.
2. **[MSQ-S2-U6-CARDS] on Admin → Users:** D3166 another squadron's fold, opened, laid out People · n / Outgoing · n /
   Incoming · n where anyone is leaving or joining (one list where nobody is); each man under Outgoing/Incoming wears the
   tag his own squadron's page draws. D3169 on Admin's other pages every jump under "Users" can be pressed, and a press
   opens Users with the search cleared. D3163 a squadron picked while Users is on screen opens the picked one at its top,
   "People" lit (builder's call, to show him); a row opened half under the pinned rows slides just enough that his name
   shows (PC and phone).

## Rules for the walkers

- **Sizes, worlds, cast, search strings, presses, marks, what is not allowed:** exactly as U6's combined list,
  `raptor-port/docs/superpowers/briefs/2026-12-03-msq-s2-u6-scenarios.md` §Rules for the walkers (its world table, the
  cast — Saber `ad`, Hunter `ad2` (142's admin, Plan of 149, View of 150), Ranger `us`, Kestrel `ad9` (149's admin, Plan
  of 150), Osprey `us9`, Mako `mako` (150's admin and only man) — and its checked search strings: `cinc` never `cin`,
  `heron` never `her`). Read that section whole. **The walk's day is 4 Dec 26** (Singapore, the PC's real day): Heron's
  and Basher's post-in 14 Dec 26 and Cinch's and Mako's post-out 4 Jan 27 are still ahead.
- **The ruled example (D3166) is made by a press, never stored:** in `cards`, post **Harrier** out of 149 on **16 Jul 27**
  through the Leave War's one-day sheet, the chip left as it opens (Overseas Sqn) — the kit's `postOut(s, 'Harrier',
  'overseas', '2027-07-16', today)` as Kestrel or Saber. Then 142's "▸ 149 · 9 people" opens on People · 8, Outgoing · 1
  (Harrier), Incoming · 1 (Heron). The drawing (`docs/mock/2026-12-03-msq-s2-u6-cards2/c84-a-d.png`, `c84-a-p.png`) was
  drawn with Harrier posted with NO choice, so its tag reads "posting out 16 Jul"; now his tag is the one his own page
  draws — see settlement S1.
- **A ground crewman:** find one on the Leave War grid in 142 and in 149 (the ground crew rows) — name him in your report
  before the step. **A man with no sign-in:** likewise.
- **An old no-choice posting (walker G only):** made the honest way — data the OLD build really wrote (§2a): on the
  frozen U6 build `D:/wt/u6-dist-04d3d97a1` (bundle `index-BiAznLCM.js`, before the guard), post the men out and tap the
  lit chip to un-pick it (the old "off the manpower, nothing else"); read the browser's whole store out by the page's own
  storage after the app has saved (no write), save it as a world file in your `.tmp` folder, then lay it into the NEW
  build with `layWorld`. Its existence is not a finding (D56); what the new build does when a person TOUCHES it is.
- **Marks:** PASS / FAIL / RECORD / SHOW HIM / NOT WALKED (reason). Every [READING] of Fable's: both sides pictured,
  SHOW HIM, never PASS.

## Settlements (the host's)

- **S1 — the tag in the fold.** D3166's words: "Outgoing · n over men leaving on a date to come (the tag his own page
  draws, 'posting out <date>')". The own page's tag for a man posted Overseas reads "posting out 16 Jul · Overseas Sqn".
  EXPECTED: the fold's tag and the own page's tag read alike, word for word (F44); the drawing's shorter tag is because
  its Harrier had no choice — RECORD the difference beside the drawing, not a FAIL. A Delete posting's "· auto delete":
  the same on both pages, or RECORD.
- **S2 — counts while searching or ticking:** the fold's small headings count whole, as the own page's do (D2652 N13 j);
  a part emptied by a tick keeps its heading and "Nobody matches." (D3085); while searching, only parts with a match show
  (D2647). Anything else FAIL.
- **S3 — "a date to come":** whatever day the build takes as the boundary, the fold, the squadron's own page and Admin →
  Squadrons must agree on it (F45). A disagreement is a FAIL; the boundary itself is RECORD.
- **S4 — the jump from another page with a Filter tick (F63), with an open row (F64), the "Users" entry (F67):** D3169
  names the search only. RECORD what the build does, both sides where Fable names two, SHOW HIM.
- **S5 — the picked squadron opens at its top** (D3163's builder's call): SHOW HIM, pictured first frame and at rest.
- **S6 — a lit chip pressed by keys** (F7): Space or Enter on the lit chip sends nothing — PASS only if nothing changes.
- **S7 — the armed Delete tapped again (A5, F2, F26):** EXPECTED the card stays (it is left by Cancel, Escape, a tap
  outside, or another chip), nobody deleted, never a sheet with none lit; on a phone Cancel must be reachable on screen.
- **S8 — the SANS man made ground crew (F11):** RECORD and SHOW HIM, whatever the build does.

## The host's own scenarios (from reading the change)

- **H1 — a man held past his date inside a fold.** The fold's "People · n" counts every live man not leaving or joining,
  while the heading counts "as of today", which leaves out a man whose posting date has passed but who stays (the
  last-admin hold, D306 — tagged "posted out <date>"). Make 150's Mako (150's only admin) such a man: the day moved past
  4 Jan 27 by the test browser's clock, page open (G); then from 142 open "▸ 150": EXPECTED the heading and the small
  headings add up, or the difference is visible and explained (as the own page shows him). Picture the heading, the
  parts and 150's own page side by side. A sum that does not add up with nothing on screen saying why is a FAIL
  candidate — RECORD with pictures.
- **H2 — the fold's Outgoing/Incoming fold and keep their state.** Press "Outgoing · 1" inside 149's fold (E10 = F52):
  it folds (▸/▾ drawn); open the row of a man inside it, then fold it — the row closes first, nothing lost silently;
  search a man inside a folded part → it opens on the match; clear → back as left.
- **H3 — the slide never fights a landing.** A bell tap that lands on a man (A33/F90) brings his row to the screen's
  middle and must not also slide; a row pressed open by hand slides; picture both.

## The groups, by walker

Each walker: its whole run in order; "if time" last; a cut named, never silent. Cap: **90 minutes of walking**.

### D — his PC (Chromium started at 1.25, 1536×730): the posting guard on the Leave War, and the plain-user round
- **PU-D** (plain-user round, D1557): A1, F96, F97, F100 — Leave War: place a leave, open and close every window; post a
  man out by each door, reopen, Undo post out; Admin → Users: search, Filter, open a row, Cancel, Save; the bell; every
  close (✕, Escape, outside tap).
- **D1** one-day sheet chips: A2, F1, F2, F7 (S6).
- **D2** the drag window: A3, F3 (PC part).
- **D3** an existing posting's sheet: A4, F4, F5 (PC parts).
- **D4** Delete armed, then chips: A5, F25, F26 (S7).
- **D5** a Delete date brought forward: A6, F27.
- **D6** a choice never carried from one man to the next: F8, F9, F10, F32.
- **D7** refusals keep a chip lit; the refusal names the real reason: F12, F13, F14, F30, F31.
- **D8** quick taps and double posts: F28, F29.
- **D9** top-bar Undo/Redo is not a posting door: A9.
- **D10** both sides of the seam, before and after publishing: A12, F36, F37.
- **D11** no Transfer, no leftover "nothing else" words anywhere: F38, F39, F97.
- **D12** close every layer, the page behind: A39 (PC).
- **If time:** F11 (S8).

### P — his iPhone (WebKit 402×874 ×3, touch; on its side 874×402)
- **PU-P** (plain-user round by taps): A1, F96 (phone parts).
- **P1** the three doors by touch: A2–A5 and F1–F6 phone parts; F6 (each sheet's chips measured); F26's Cancel reachable.
- **P2** the fold laid out on a phone: F40 (phone), A15 (phone), F55 (402 parts) — beside `c84-a-p.png`.
- **P3** a row opened half under the pinned rows: F82 (phone), F88, A27 (phone); F84's last row.
- **P4** a squadron picked while scrolled: F81, A25 (phone) (S5).
- **P5** the phone's jumps after a search and another Admin page: F72.
- **P6** ground crew by touch: A8 (fresh sheets), F39's phone look.
- **P7** close every layer by touch in WebKit: A39 (phone).
- **If time:** A29 (iP150/iP200 stand-ins — say so), F92 is his look card (not walked).

### E — his PC (Chromium 1.25, 1536×730): another squadron's fold (D3166) and the rows inside it
- **E1** the ruled example + the drawing check re-run: F40, A15, F95 — the build's own script
  `docs/mock/2026-12-04-msq-s2-u6c-build/b-242.mjs` (`built`, then `compare`) with `K_DIST` at the frozen build, into
  your own folder (copy it); S1.
- **E2** nobody moving; each mix; small and empty squadrons: F41, F42, A16.
- **E3** date order, not A–Z: F43, A17.
- **E4** side by side with the squadron's own page: F44 (S1).
- **E5** the fold follows a posting made, changed, taken back: F46, A18.
- **E6** a man with rights in several who is also leaving or arriving: F48.
- **E7** rows opened inside the parts; the short row; access saves; D3167/D3168: F49, A19, A22, F93, F94, A34, A35 (own
  Undo roads only — two tabs do not sync).
- **E8** search with the fold: F50, A20, A21 (S2).
- **E9** Filter ticks with the fold: F51, A21 (S2).
- **E10** the small headings as controls: F52, H2.
- **E11** the jumps never mistake the fold's headings for the page's own: F53, A26.
- **E12** a fold opened and closed at the page's end: F54.
- **E13** measure every kind of row in the fold: F55 (PC), A40 (PC).
- **E14** who sees which folds: F56, A19 (roles).
- **E15** archived, deleted, already-run men never under Outgoing: F58.
- **If time:** F57 (sizes: 830, 2560, PC67).

### F — his PC (Chromium 1.25, 1536×730, plus widths and zooms): the jumps from other Admin pages (D3169), the pick and the slide (D3163)
- **F-1** the ruled example from every other Admin page × every jump: F59, A23 (S4 for the Users entry).
- **F-2** a search matching nobody, spaces only: F60.
- **F-3** a group truly empty: F61.
- **F-4** on Users itself nothing changed: F62.
- **F-5** a Filter tick left on, then a jump: F63 (S4).
- **F-6** an open row with an unsaved pick + a search, then a jump: F64 (S4).
- **F-7** the Add form, Waiting for access, the "Users" entry: F65, F66, F67 (S4).
- **F-8** quick presses: F68, A30.
- **F-9** a squadron picked on another page, then a jump: F69.
- **F-10** the column steady; keys; a mouse jump then Space: F70, A24, A31.
- **F-11** reduced motion: F71.
- **F-12** a squadron picked while Users is scrolled: F75, F76, F77, F78, F80, A25 (S5).
- **F-13** picked with things in hand: F79.
- **F-14** a row opened half under the pinned rows, in every list: F82 (PC), F83, F84, F85, F86, F87, F89, F90, A27,
  A28, H3.
- **F-15** the bell's landing not replayed: A33.
- **F-16** reload on another Admin page; roles: F73, F74.
- **If time:** F91, A32 (830, 2560, PC67, a narrow-to-wide drag on Squadrons with a search typed — F72's PC part).

### G — his PC (Chromium 1.25, 1536×730): old saved postings, the day passing, roles, the failed save
- **G0** make the old store on the old build (see "An old no-choice posting"): an aircrew man ahead, an aircrew man whose
  date has passed, a ground crewman ahead, and a 149 man ahead (for G9).
- **G1** it still reads everywhere: F16.
- **G2** existing sheet on a stored none (aircrew, ahead): F17, F18, A7.
- **G3** the ground crewman's stored none: F19, A8 (old part).
- **G4** Delete on a stored none: F20.
- **G5** Undo post out on a stored none: F21.
- **G6** the one-day sheet and the drag window on a man with a stored none ahead: F22.
- **G7** a stored none whose date has passed: F23.
- **G8** top-bar Undo/Redo around a stored none: F24.
- **G9** a stored none inside a fold: F47.
- **G10** the fresh practice data: no seeded posting with none: F99.
- **G11** the day passing with the page open — DATE PAST MIDNIGHT by the test browser's clock: F34, F45, A13, A14, H1.
- **G12** roles: F35, A10.
- **G13** the last admin: A11, F15.
- **G14** a failed save (`?savefail`, his D1666 switch — a stand-in, named): A38.
- **If time:** F98 (print preview of the Leave War with each outcome, Chromium; WebKit's print is not drivable here —
  say so).

## Set aside, each with its reason (§7.0)

- **A36, A37, F33, and F49's "another admin" part** — a second live session: two tabs of this build never sync until a
  reload, so no walk here can make another admin's change under an open sheet or row. Walked only by the one-tab road
  (an own Undo under the open row: E7). The concurrent case is NOT EXERCISED and goes in "What was NOT walked".
- **F92, A29's real-phone parts** — what only his iPhone shows (Safari's scrolling, bounce, keys, toolbar): his look
  card. P walks the test browser's stand-ins and says so.
- **F13 lesson 7 / 21 beyond F92** — no gesture model changed.
- Not in scope (the brief): a scheduler who is not an admin (D785); a Post out on Admin → Users (none built — F39 checks
  none appears); Transfer (D2659); data already stored, as data (D56).

## Lessons of §7.11 — where each is covered

As each designer's closing list says (Astra's last paragraph; Fable's "Lessons of §7.11"); the host adds: L32 — every
[READING] and S1–S8 above; L33 — D11 and F97 (the words read as their reader); L23 — E4 (each place's rule side by side).
Not applicable: L13 beyond P3's pinch (no pinch surface changed); L18 beyond G's F98 (no print code changed).
