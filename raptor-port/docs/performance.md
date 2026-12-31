# Performance — the speed ledger and the guardrails

**Why this file exists.** RAPTOR was made fast on purpose, one measured round at
a time. That work is easy to erode: a later change to layout, interface, design
or a rule can quietly undo an invariant a speed round established, and the app
slides back into lag one innocent commit at a time. This file is the single
place that (1) records every speed improvement and the one rule each one must
never lose, and (2) states the guardrails any new change follows so the fast
structure holds.

**How to use it.** This is an INDEX and a CHARTER, not a fourth copy of the
rules. Each guardrail states the rule crisply and points to where it already
lives and is enforced (`probes/perf-port.cjs`, the e2e specs, the area rulings files' §Settled before this list
(`.claude/rules/decisions/scheduler.md`, `leave-war.md` — once `CLAUDE.md` §Stable decisions), `docs/ui-contracts.md`,
the `HANDOFF.md` round entries, now in `HANDOFF-ARCHIVE.md`). When
the rule and the code disagree, the enforced code and its own comment win — fix
this index, don't fork it.

> **Before you change layout, interface, design, or any rule that touches
> rendering: read Part 1.** Then run the change through the checklist at the end
> of Part 1. Part 2 is the record of why each rule exists.

---

# Part 1 — The guardrails

> **His settled rulings on speed are not in this file and do not load with it** (D1949, 10 Nov 26): the board's —
> its ceiling of 1150 page elements, the dragged ghost, the per-block swap — are on the scheduler's rulings page,
> `.claude/rules/decisions/scheduler.md` §Speed of the dense screens and §Settled; the Leave War grid's on
> `leave-war.md` §Settled. Each page loads with its own area's files; a change that moves a figure or a dead end here,
> for a screen whose page has not loaded, opens that page first.

## The one law: measure first, on the built bundle, at throttle

Every speed decision here was made on a fresh measurement, never a remembered
number. The discipline (owner + observations 54–59, `HANDOFF.md`):

- **Measure the built bundle**, not the dev server: `npm run build && npx vite
  preview`, driven in real Chromium.
- **Throttle the CPU.** 4× ≈ the owner's slow office laptop ("SIS"); 8× is the
  stress floor. A change that helps only at 1× has not helped the machine that
  matters.
- **Paired A/B runs.** A single reading is noise — nine reads of one unchanged
  commit spread 1.08×–1.23×. Compare before/after, several trials.
- **Time and attribute in SEPARATE runs.** Instrumentation that explains a cost
  changes it: the CPU profiler's fine sampling, the CDP `LayerTree` domain
  (inflates paint ~4×), and the `invalidationTracking`/`blink.invalidation`
  trace categories (inflate style 4–8×, emit nothing useful in this Chromium)
  all distort the number. Quote durations only from a plain
  `devtools.timeline` run; use the attributing run only to find *which*
  function, then confirm by an isolated single-toggle experiment. (obs 54)
- **Phase-split before choosing a fix.** Break the interaction into engine vs
  parse vs style-recalc vs layout vs paint vs composite, as a table. The
  scary-looking half (the one that could be *wrong*) and the expensive half are
  rarely the same half — this is what keeps a fix on the redraw side and leaves
  the rules engine untouched (parity 728/0). (obs 55, 57)
- **After-measure every interaction, not the headline.** Optimisation relocates
  cost as often as it removes it (a faster first-open that made month-jumps
  slower). Run a fixed list — open, tap, close, jump, return, scroll, drag,
  drop — before and after, and explain every row that did not move. (obs 56)
- **Attribute by experiment, not by stack frame** — minified/bundled stacks map
  to the wrong source lines. Toggle one thing, re-measure.

## The perf gate — the enforced budget

`npm run perf` (→ `node probes/perf-port.cjs`) boots the reference and the port
side by side at **4× CPU on a 390 px phone viewport** and asserts **four
things** (since 10 Aug 26):

1. **Board DOM ceiling — `#sbBoard` ≤ 1150 nodes.**
2. **Edit-week DOM ceiling — `#eWeek` ≤ 5450 nodes.**
   Both literals live in `DOM_CEILING` at `probes/perf-port.cjs` (~line 307).
   Node counts are the machine-independent half of the budget — the same integer
   everywhere — so they are checked against a recorded number.
3. **Check B — a day-1 edit rewrites ONLY day 1** (and the one day its crew-rest
   breach traces to; that is the single named exemption).
4. **Check D — the week keeps its scroll across an edit** (no jump back to
   Monday).

Three per-node *timing* comparisons are still measured and printed but **no
longer fail the run** — they caught nothing over the repo's life and went red on
unchanged code (times swing ~3× on the VM). Read them as a prompt; do not re-add
them as assertions and do not "fix" a wandering one by widening it.

**Complying with the gate:**
- A change that **adds DOM or changes a measured size** re-measures the ceiling
  and **raises it as a deliberate, argued edit in the SAME PR**, with the reading
  and reason in the `perf-port.cjs` comment. Never trim a real surface to fit an
  old ceiling; never pre-emptively raise one. A 2-node move that stays under is
  data, not a reason to re-cut.
- Geometry/paint correctness is a **separate** gate: `e2e/geometry.spec.ts` (a CI
  gate). jsdom reports every rect as 0×0, so `npm test` proves *which class* was
  emitted, nothing about what was *painted*. Any measured-size or geometry change
  adds/adjusts a geometry check in the same PR, **checking both desktop and phone
  — they are different CSS code paths.**
- The **Leave War year grid (~28k nodes) is OUTSIDE the perf gate** — it has its
  own e2e DOM band (raised to 29000, measured-first).

## The invariants — do not regress these

Grouped by area. Each is the short rule; the source has the full story.

### A. Rendering — the density surfaces
- **React owns chrome, strings own density.** Week, board and palette are built
  by verbatim HTML-string builders and swapped by innerHTML string-diff.
  **Do not convert the dense surfaces to per-cell React components** — that blows
  the phone per-node reconciliation budget and loses scroll/caret. (CLAUDE.md
  §Architecture rules)
- **Only the page on screen re-renders.** CURPAGE gates the week effects; Shell
  chrome is memoized; no `validate()` during render. (ui-contracts.md §Rendering)
  *The Undo / Redo pair on every page and the board's Sync + bell ([UNDO-TOPBAR], 28 Sep 26) are React chrome in that
  memoized bar — a few buttons, no dense surface; the perf gate measures `#sbBoard`, which they do not touch. The pair
  re-reads the undo timeline's own version (and the Tracker's, through `tracker/undo-bridge.js`), never the domain
  stores, so a button refresh wakes no reconciler.*
- **One `validate()` per mutation.** The drop's epilogue (`afterSchedMutate`)
  is the pass; anything that wants a post-write answer (barDrop, the drop
  delta, placeArmed's reason) reads AFTER it, never revalidates first.
  Pinned `ui/dropvalidate.test.tsx`. (ledger 21)
- **A day's inputs are read as per-person lines ONCE per pass, never kept across a write** (the one-rule job, step 1,
  12 Oct 26 — `engine/inputs.ts inputReadPass`, ledger 27). The rules about one man's day read copies of the inputs —
  one line a named person — and a copy made at every ask is a cost on a phone. So every body that asks many times and
  writes nothing opens a pass: the rules pass (`validate`), the day and board builders, the crew list's paint, one
  "may he take it?" (`avail.ts slotBar`), the week read into events, a day's OIL evidence, the green rings on every
  place a picked man may take (`highlights.ts paintSelRings`). **A new body that asks about many people or many places
  in a loop opens a pass round the loop**; a body that needs only some inputs picks the RECORDS first and makes lines
  of those (the ALL AVAIL crowd, the Leave War's re-read). Never a cache that outlives the pass: a request's filing
  is written outside the inputs door (`state/holderbase.ts`, a week load).
- **An edit on one day must not disturb the other days** — per-day string diff
  (gate check B). If you add a new cross-day trace, extend B's named exemption
  *precisely*; never loosen it to "some other days may change." Two named
  exemptions today: the day the edited day's crew rest traces to (6 Aug 26),
  and every day carrying the EDITED MAN's run trace (5 Sep 26 — a seat filled
  on one day can join a run, and each earlier day of it then points at the
  day it breaks).
- **A changed day rewrites only its changed BLOCKS** (`ui/dayswap.ts`). Diff each
  block's *canonical* markup (a freshly parsed node, never the live decorated
  one); any shape mismatch falls back to whole-node replace. Do not diff by live
  `outerHTML`; do not match blocks by index across a count mismatch.
- **DOM output stays byte-identical** across every memoization/windowing
  refactor — that is what keeps reference parity 728/0 and lets jsdom draw the
  whole thing.
- **Never repaint under the caret** — the `editingText()` guard + deferred
  txtCommit.
- **Post-render decoration is hung AFTER the diff, never baked into the builder
  string** — selection/search/warning classes, the armed ring, eligibility
  rings (outline-only: no nodes, no layout), the ~6 s fresh-add box. A new
  decoration adds a paint function in `highlights.ts`, never a class in the
  markup. (feature-impact.md) **And a decoration's own lifecycle — its fade,
  its removal — repaints through that pass alone, never a `notify()`**
  (5 Sep 26, ledger 23): the fresh-add box's two timers used to fire a dozen
  full repaints ~6 s after every week load, for a box the week never draws.

### B. Scroll and motion
- **Never write `scrollLeft` mid-fling** — it kills native touch momentum. Defer
  any `scrollLeft`-writing reflow to scroll REST.
- **The frozen header/columns follow one-way, off a rAF loop** — never write the
  mirror's position back onto the grid; compositor-driven where supported, rAF
  fallback where not; stop the pump when idle. (obs 9; ui-contracts.md §frozen
  date bar — the reusable recipe)
- **Day-column headers are `position:static`, NOT sticky** — a blanket sticky on
  ~365 headers made the scroll engine re-evaluate all of them every frame
  (median frame ~283 ms → ~17 ms at 6× when made static). Do not restore sticky.
- **B54 scroll-hold** — the week/palette/wave-offsets keep their scroll through
  any edit (gate check D). Any new whole-week/whole-day writer preserves scroll
  and consumes carry state once.
- **A repaint that wrote nothing writes no `scrollLeft`** (5 Sep 26, the
  owner's iPhone recording). The B54 hold runs only when the repaint actually
  rewrote the week (`wrote` in `EditWeek`/`ViewWeek`). The palette's
  day-follow repaints ~110 ms after a swipe settles; on iOS a `scrollLeft`
  written back to itself while the snap is still settling stops the snap where
  it stands — Safari does not re-snap after a programmatic scroll, Chromium
  does, which is why this never reproduces here. Pinned `ui/snaphold.test.tsx`.
- **Single-writer during a glide** — while a `scroll-behavior:smooth` arrow glide
  is in flight, the proxy scrollbar and any repaint are pure followers; the glide
  owns the week's scrollLeft. (ui-contracts.md §desktop arrow glide)
- **The phone's cross-week glide keeps the real week PAINTED under its two
  snapshots** (5 Sep 26, ledger 24) — covered and untouchable
  (`pointer-events:none`), never `visibility:hidden`: a hidden element is never
  painted, so the reveal came back with no tiles and the phone drew the new
  week in from black over ~0.4 s. The incoming snapshot lifts two frames after
  the reveal, over identical pixels. And the snapshot box is as tall as the
  TALLER of the two weeks, measured on both sides of the swap — sized from the
  leaving week alone it clipped a tall arriving Monday at a short ground week's
  height, and below that seam whatever lay underneath showed (black while the
  week was hidden, the landed week's own rows once it was painted — the 16:46 /
  17:23 "split"). Each snapshot is also ONE opaque day card, inserted on-screen
  under the leaving one and left two frames before it moves (cost and a
  precaution, not the fault). Don't size a snapshot from one week, don't clone
  the whole week into one, don't start one off-screen. Pinned
  `ui/weekglide.test.ts`.
- **A repeatedly-tapped control must not move under the user** — reserve the
  space or anchor growth away from the control (e.g. RangePicker pads to a
  constant six rows).

### C. Style and layout cost
- **Never toggle an inherited CSS property on `body`/root as an interaction
  marker.** `body.tdrag{touch-action;user-select}` re-styled ~8,952 elements per
  arm/drop for zero real effect. Body-level state classes carry NO declarations
  — they are JS markers only. (guard `ui/css-invalidation.test.ts`)
- **Never write a CSS custom property on an ancestor of the grid from JS** — the
  browser re-styles every element under it (~7,000 here, ~0.4–0.8 s on the slow
  laptop). Placeholder widths are inline on the cells; `--lwx-max` lives on the
  frozen bar's own box, not `.mx-outer`.
- **Memoise on the store `version`, never on a mutable domain object** — store
  writes mutate in place, so the version is the one signal that never lies.
- **Give a frequently-single-changed grid its per-row paint layers** —
  `.mx tbody tr { position: relative }`: a single-cell change repaints one row
  (~8 ms) instead of the whole grid (~230 ms). Keep it.

### D. Drag and drop
- **The ghost rides its own transform layer** — `will-change:transform`, left/top
  pinned at 0, moved only by `translate()`. Never return it to left/top (that
  relayouts and repaints the whole page every move).
- **Hover highlights off during a drag** (`body:not(.tdrag)`) — a hover flip
  under the ghost repaints the page. Don't re-enable them under a drag.
- **On pointer-up, read before you write** — hit-test under the point (ghost
  still up, excluded from the stack) and measure the target FIRST, then take the
  ghost down and clear the body markers. Interleaving reads and writes forces an
  extra layout. (obs 59)
- **Nothing on the page is natively `draggable`** — every drag rides the pointer
  machine in `drag.ts`; `body.dnd` is added one tick after dragstart, never
  synchronously.
- **The hover reason is asked on TARGET CHANGE, never per move** (`drag.ts
  hoverWhy`, 5 Sep 26), and printed as a child of the ghost so it rides the
  ghost's one transform — no second moving layer. slotBar's cross-day probe
  (`restIfPlaced`) clones one leg and re-runs the crew-rest body for one man;
  keep it that shape — never a buildDay or a validate() per hover or per ring.
- **A drag's DECORATION costs one measurement at arm and one at landing**
  (6–7 Sep 26, the one-lift build — owner: "there should not be a perceived drop
  in speed"). Nothing new runs per pointermove; the overlay frames
  (`src/ui/lift.ts boxOf`) read their rects exactly twice per drag; there is no
  React state for the frame or the flash; the store's move commits BEFORE the
  landing is measured, in the same commit, through a dep-list-free layout effect
  — never an rAF chasing React's scheduler. The landing flash is ONE opacity
  animation on ONE veil pseudo-element (`will-change` on the veil and nowhere
  else), so it adds no DOM node and no ceiling moves. `.lift` is never keyed on a
  body/root class, and `--lift-box` is a CONSTANT on `:root` — never a custom
  property toggled on `.mx-outer` or any grid ancestor (that restyles thousands
  of cells). One declared cost: restarting a flash on an element already flashing
  needs a single `void el.offsetWidth` reflow, at a drop, in a frame already
  laying out.

- **No `filter` on a palette puck, no `opacity` on a preview day, and the
  roster aside stacks above the week's z-indexed pucks** (`z-index:5`) — the
  three rules that hold the desktop edit week at ~105 compositor layers instead
  of 261 (5 Sep 26, ledger 22). A filtered element and a translucent group can
  never share a layer with what they overlap, and everything painted above a
  sticky aside is assumed to overlap its whole scroll range. Pinned
  `ui/layers.test.ts`.
- **Every hover boundary crossed on the week repaints and re-layerises the page
  (~17 ms at 4×)** — `.form:hover`'s tint and the seat hover outline. A new
  hover affordance on the dense surfaces is a per-crossing cost; measure it.

### E. Leave War (the heavy grid — ~28k nodes)

**The month lines (23 Dec 26, [LW-MONTH-EDGES] — D3024).** One 2px box a line, at most eleven, moved to its place by a transform,
never one element's shadows (their painted area is the whole year); only the
line passing the names is written; in a pinch where they are cut is worked out from the stretch (`pinchzoom.ts onStretch`),
nothing measured (D991). Measured against the shadows it replaced, paired on the built bundle, CPU 4x, six runs each
(`scripts/handpass/lw-monthline-perf.mjs`; median and range, ms). A pinch held for 90 steps on a phone: script 1,850
[1,710–2,015] → 784 [658–816], raster 601 [576–627] → 533 [527–566]; paint 7,927 → 7,196, inside the spread, nearly all of it
the grid's own. A year-long swipe on a phone or a desktop, and Ctrl+scroll on a desktop: every figure inside the run-to-run
spread, no difference seen (a desktop swipe's paint 1,392 → 1,362). The time between frames: no difference seen anywhere.

**The grid stays where it lands, and opening is no slower for it (29 Dec 26, [LW-GRID-LANDINGS]).** The landing and the reading of
its rows now come in the same frame as the redraw that brings them; three things keep that from costing time, and none may go:
- **The grid made ahead of its first visit keeps the month the period opens on.** Nobody sees it, and its scroll stands at the year's
  start: read there, "the months in view" were January's, and the first visit drew December and its rows again before anything
  showed, 0.7 to 1.0 s later on a desktop (`measureStrip` notes them only of a grid on screen).
- **The rows of a period are said before its first redraw** (`reanchor.ts landingWindow`, from `openDay`), so the measure after the
  landing asks for no second redraw of the whole grid. A wrong guess costs a redraw, never a wrong row.
- **A landing's own scroll is not a scroll in motion:** the drawing keeps its resting beat after it.
And nothing is measured, or landed, by a child's layout effect in the commit that changes the period (`remeasureRef` is empty between
the two): with the last period's months it drew the new period's last month first, a whole redraw thrown away.
Measured in pairs on the built bundle, old and new at the same moment, CPU 4x, eight pairs each; medians, ms, and the median
difference by pair. Opening, first sight, the grid made ahead: desktop 1,216 → 1,181 (−112), phone 3,369 → 3,306 (0). To the last change:
a month press, desktop 1,190 → 1,167 (−13), phone 2,331 → 2,380 (+18); a month press then a flick forward, desktop 3,759 → 3,787 (+55),
phone 4,984 → 4,825 (+6); the return from Approvals, desktop 425 → 407 (−8), phone 960 → 929 (+54); a scroll across four months,
long tasks, desktop 5,110 → 5,192 (+131), phone 4,142 → 4,486 (+262). That last difference is the second browser of a pair, not the
build: with the two sides swapped the OLD build was the slower by 230 to 261. No striped day came into view in any of them.

**The names as the schedule's puck (28 Oct 26, [LW-NAME-PUCKS] — D1468–D1471, D1476).** One node more a drawn name (the puck holding the name and its chip, where the bar and badge were two): measured paired on the built bundle at 4x CPU (`scripts/handpass/lw-name-pucks-perf.mjs`), the desktop grid 24,348 → 24,397 nodes and the phone's 11,178 → 11,276 (the row and its frozen copy); the tab opened to the names drawn 455–469 → 471–478 ms on a desktop and 1,057–1,557 → 1,080–1,471 ms on a phone, inside each size's own run-to-run spread. The day cells are untouched.

**One bid redraws its own month, not the grid (23–24 Oct 26, M3 — [LW-MONTH-MEMO-UNPINNED]).** Measured in the unit grid (16 drawn rows, the redraw counter of `matrix-rows-memo.test.tsx`): one `setCell` drew 5,840 day cells again — every day of every drawn row — because four inputs every month is handed (`evKind`, the drawn days and their month slices, `lockedCols`) were rebuilt on every store change (keyed on `version`). Keyed now on what each reads (the period, the event types, the role, today — a bid leaves the period the same object, checked), and `PersonMonth` compares its own person's slices, then only its own days, a day the merge rebuilt with the same content read by content (`MatrixRows.tsx sameMonth`): after, 28 — February's days alone. The store's `version` no longer reaches a month; everything a month draws arrives in its props (a new day or new open dates replace `lockedCols` / the period — D1266 still holds). The built bundle's tap-to-bid timing is measured in the M3 walk. **WIDENED 30 Oct 26 ([LW-MONTH-MEMO-UNPINNED], the second
half):** his D1359's joined bar (25 Oct 26, after this guard) makes a cell read its NEIGHBOURS' views two days either side — across
a month's edge — and each bid's run key (remarks, till tick, documents), none of which the guard compared: a month could skip a
redraw it needed (30 Nov approved beside 1–3 Dec left December's 1 Dec a bar's start). The month now compares its man's views and
his war records (`recs`, a prop — the bar reads them from it, never from the store) over its days and `JOIN_REACH` (2) days each
side; code and state over its own days. Measured (the same counter): a mid-month bid still draws 28 cells; a bid on the 1st draws
59 — its month and the month before, whose last two days read it. On the built bundle, his PC's desktop with the whole year drawn,
one bid written and two frames waited: median 100–102 ms before, 101–115 ms after (mid-month); 83–85 ms before, 81–84 ms after
(a month's edge) — within the run-to-run noise (`scripts/handpass/lw-sf-perf.mjs`, two runs each).

**The day panel and the bid windows' new rows (23–24 Oct 26, M3).** The day panel's open day is its own listener set (`ui/DayPanel.tsx`), never a store field the rows read, and the headings carry no button of their own (one listener on the heading row, the date off `data-d`; one heading takes Tab) — opening or stepping the panel repaints no row and no month (pinned: `matrix-rows-memo.test.tsx`). The bid windows' day line and leave-button figures are read when the window opens and again only when its days, half or the war change (a memo, BidPicker / SelectSheet); the grid's node count is untouched by either (no node added per cell or heading). Timings on the built bundle are measured in the M3 walk.

**A month left of the view, drawn mid-scroll (23 Oct 26, M2 — his video of the live app: a fling back from December left the months striped, January a second after the stop).** `colwindow.ts leftGrowAbsorbable` lets a left month over an estimated width be drawn while the scroll moves at a drag's speed (`DRAW_LEFT_MAX_SPEED`), its width error taken off the left placeholder in the same commit (Matrix `padErrRef`) so nothing on screen moves; January is drawn the moment a fling reaches it. Measured paired (`scripts/handpass/lw-m2-scroll.mjs`, phone 390, CPU 4x): a steady drag back — a stripe in view 38 frames running before, ≤ 15 after (unthrottled, the browser test); a fast eleven-month fling — unchanged (striped ~0.95 s both, longest frame 289 ms both); without the speed gate the fast fling was worse (1.24 s, 444 ms), so the gate stays. The January part waits on his iPhone (Safari's edge bounce does not replay here).

**The runway at the war's end (23 Oct 26, M1 — his look: fast scrolling showed the stripes).** Measured paired with main (`scripts/handpass/lw-m1-scroll-perf.mjs`, phone 390, CPU 4x): no month draws slower on M1; the page now lands on today, and from late in the year a swipe back met months never drawn — striped until the scroll stops (`stepAllowedInMotion`: a month left of the view with an unknown width is never drawn in motion). `colwindow.ts rollingTarget` now lends the runway the war's end cuts off to the months behind — never more months than mid-year draws; the war's start unchanged. A swipe back from October: striped 1004 ms → 0, its long tasks 845 → 0 ms; forward swipes and month taps unchanged.
- **Kept alive between visits, not unmounted** — leaving hides it with
  `content-visibility:hidden` (re-shows in 1–2 ms vs a 411–863 ms relayout from
  display:none). Only Leave War gets this.
- **Memo firewall** (`LeaveWarPage.tsx LwBody`, memo, no props) — a Raptor notify
  must not re-walk the hidden 28k-node tree. Don't hand `LwBody` props and don't
  render Raptor module state inside it; every fact crosses the seam through the
  LW store's own notify.
- **Draw a WINDOW of whole months over year-wide PLACEHOLDER cells** — one
  draw-toward-a-target engine (`colwindow.ts stepToward`): phone rolls a small
  window ahead of the finger and prunes only at REST; desktop-on-screen fills the
  whole year; desktop-off-screen caps at `HIDDEN_MONTHS` and draws only while the
  user is idle (`state/idle.ts msSinceInput > 2s`). Undrawn months are one
  placeholder cell per side, real month width, so the scroller is year-wide from
  first paint.
- **The on-screen signal is a listener set (`leavewar/state/screen.ts`), NOT the
  store** — a store write would repaint the whole grid.
- **Shrink on leave, rebuild on return** (desktop) — don't keep the full year
  parked; reveal a small grid (~0.4 s vs ~1.9 s restyle).
- **Pre-warm is idle-gated** — mounting the tab hidden after login must never
  slow login-to-week.
- **Every row (header included) carries the SAME cell structure** — WebKit
  reconciles rows of differing cell counts differently from Blink; a mismatch was
  the iPhone column-misalignment bug. This container ships no WebKit, so the
  owner's iPhone is the gate.
- **Day cells stay one memoised `PersonMonth` per month** — inline rendering
  re-reconciled all ~21,000 cells on every month draw.
- **The four rows at the foot of the Manning block hear two stores and wake
  nothing else** (Required P / W, Available P / W — the Inputs / SANS calendar
  job, 8 Oct 26; `leavewar/ui/FlyRows.tsx`). Their figures are the scheduler's
  records and their counts are the war's, so the component subscribes ITSELF to
  both signals (`sync.ts usePlanVersion`, `useWarFacts`): `Matrix` and the memo
  firewall above are untouched, and a scheduler notify still reaches nothing
  else in the hidden tree. Each drawn month's cells are ONE memo, keyed on a
  signature of what the one resolver ANSWERED for that month (`sync.ts
  flyMonth`) — never on the records dated inside it: a running figure or a
  weekday rule that began months earlier moves the answers, and a memo keyed on
  the month's own rows would miss it. The signature is built from what each cell
  SHOWS — its text and its class — so an Available row's amber and red points
  (the Leave War overhaul, D1190–D1202) repaint it: they live on the row in the
  war's settings, a change moves `useWarFacts`, and the verdict is part of the
  class; the pairs' faint tint (D1194) is a class on the ROW, not on a cell, and
  costs no node. They follow the row contract above to the
  letter (`who`, `bal`, the two placeholders, one cell per drawn day), and a
  cell at rest has NO children — the typing box and the working are drawn
  once, outside the row, and the corner mark is a class and a title. Measured on the built bundle,
  8 Oct 26 (`scripts/handpass/cal-lw-nodes.mjs`): 1,482 nodes of the grid's
  23,857 with the whole year drawn on a desktop (6.2%), 506 of 8,441 over a
  phone's four months — one node a drawn day and row; the e2e band (31,700)
  was not raised and has ~7,800 to spare. Don't hand these rows props from
  `Matrix`'s render, don't key the memo on the month's records, don't give a
  resting cell a child.
- **What the calendars read from the war is PULLED and kept per date**
  (`sync.ts warFactsVersion` / `dayFacts`, the same job). The version is
  worked out on read from a handful of identity comparisons (the roster, the
  count rows, the event types, each period) — no second store, no write, no
  grid repaint; a date's answer is kept until that version moves, and dropped
  whole then. It is NOT the OIL-only Raptor notify, which stays narrow so a
  leave bid never repaints the board. The SANS month, the Inputs month and
  the "Calendar" window are ordinary React months of 35 to 42 dates, outside
  the perf gate; on a phone the Inputs month measures its lanes once per
  resize (`inputscal-model.ts fitLanes`), never per paint.

## The device gate
This container runs Blink (Chromium) only — **no WebKit binary**. Anything whose
correctness depends on WebKit's table/sticky/contenteditable behaviour (grid
column reconciliation, contenteditable editing, touch fling) is **verified on the
owner's iPhone against the job's GitHub preview link**, not here. A green suite here is
necessary, not sufficient, for those.

## The change-checklist
Run a layout / interface / design / rendering-touching change through this before
calling it done:

1. **Did I measure?** Built bundle, 4× (and 8× if it's a heavy path), paired
   runs, phase-split table. No number quoted from memory.
2. **Did I check every interaction, not just the one I improved?** Open, tap,
   close, jump, return, scroll, drag, drop — any row that got slower is called
   out and explained.
3. **Does it grow the DOM or change a measured size?** Re-measure the ceiling and
   raise it deliberately in this PR; add/adjust the `e2e/geometry.spec.ts` check;
   check desktop AND phone.
4. **Does it touch any invariant in the list above?** If so, it must preserve it
   — or, if the invariant is genuinely being revised, say so explicitly, with the
   measurement that justifies the revision, and update the source + this index.
5. **Did I keep the DOM byte-identical** where a builder/diff/memo path expects
   it (parity 728/0, jsdom whole-render)?
6. **Is it a WebKit-sensitive change?** Then it's owner-iPhone-gated before
   "done", and the revert is one commit.
7. **Did I record any measured-and-rejected idea** as a dead end (below + a
   comment at the code site), so the next session doesn't re-chase it?

## Dead ends — measured worse, DO NOT retry without new measurement
- **Table-column virtualisation of the Leave War roster** — passed every gate,
  dx=0 in Chromium, then misaligned ~1 column on the owner's iPhone (WebKit
  reconciles rows of differing cell counts differently, and there's no WebKit
  here to catch it). Reverted. The 5 Sep placeholder design (every row identical
  cell structure) is the sanctioned alternative shape — still iPhone-gated.
- **Drag-ghost variants** — `translateZ(0)`/translate3d/`contain:strict`/
  `backface-visibility`/no-decorations/non-hit-testable ghost/`position:absolute`
  all equal or worse; toggling ghost `pointer-events` around one hit-test 22 ms
  worse. A "translateZ unlocked the fast path" claim was a broken-experiment
  artefact — retracted. The ~230-layer residual was cut to 105 on 5 Sep by
  three local rules, not a page-wide change (ledger 22); the drop itself turned
  out JS-bound, not paint-bound.
- **More layers, not fewer** (5 Sep, layer census by switching one suspect off
  in the live page): `will-change:transform` on every `.day`, on the week
  strip, or on the roster — 261 → 537 (every descendant overlapping a
  composited sibling then needs a layer of its own); `position:static` on the
  roster aside — 442. **No change at all:** `backdrop-filter` off the week-nav
  and hscroll (−0), the top bar static (−2), the roster's inner scroller
  `overflow:visible`, `contain:paint` / `isolation:isolate` on the preview
  or the roster, `overflow:visible` on the preview or the days, `.rpuck`
  static. The three that worked are ledger 22. Per-move cost with the pointer
  unable to reach the week: layerize 9 ms/20 moves vs 200 — the hover
  boundary, not the layer count, is what plain mouse movement pays for.
- **Paint-isolation on the edit week** — `.day`/`.dsec`/`.day>*` as
  `position:relative`, `contain:paint`, `contain:layout paint`,
  `isolation:isolate`, `will-change:transform`, week-as-own-layer — all equal or
  worse (off-screen days already culled; the repaint is the two visible days).
- **`refreshHighlights` "quiet path"** (one selector list + attribute query vs
  the ~660-puck loop) — 2× slower (a seven-selector list matches all ~17k
  elements). The loop stays.
- **Month-draw**: flat backgrounds vs hatch gradients (paint unchanged);
  `will-change:transform` on the scroller/table (unchanged); a CSSOM rule for
  placeholder width (61 ms vs 5 ms inline); batching the measure chain (already
  2 objects).
- **Parking primitives** — `visibility`/`pointer-events`/`inert` each cost a
  ~6.4k-element recalc to flip (they inherit); `content-visibility:hidden` skips
  the warm's layout so the first show pays it anyway. `visibility:hidden` kept
  for correct semantics; `position:absolute` rejected (wrong width).
- **"Batch the geometry reads"** — dropped; the trace showed layout was never the
  cost (~90 ms).
- **A per-day HTML cache for the seven day strings** — not done: what invalidates
  a day is global state, so a cache is a correctness risk for a modest gain.
- **An external Google-Fonts `<link>`** — never reintroduce; unreachable behind
  the agent proxy, hangs the page load event, times out e2e login.

---

# Part 2 — The speed ledger

Every shipped speed round, newest last. Each: what it does (plain) · the
mechanism · the invariant it must not lose · measured result · files. Full story
is in the dated `HANDOFF.md` entry.

**The measurement stance for all of them:** built bundle, real Chromium, CPU
throttled 4×/8×, devtools-timeline for the style/layout/paint split, CPU profile
through sourcemaps for the JS split, paired A/B runs.

1. **Narrow board-notify lane.** A board day-swipe doesn't stall the seven-day
   week. · `store.ts` `notifyBoard()`/`subscribeBoard()` lane, separate from the
   global `notify()`. · *Invariant:* day-only board nav never triggers the global
   notify. · `state/store.ts`.

2. **Month-windowed roster** (18 Aug). Rows whose person isn't in the visible
   months disappear. · `Matrix` hides a row missing every on-screen month; fires
   only on a visible-row-set signature change, month granularity. · *Invariant:*
   row-set changes fire on signature change only, never mid-month; jsdom shows
   all. · `Matrix.tsx` (`anchorRef` restores the sideways position a removed
   row's columns would otherwise yank).

3. **Row-window deferred to scroll rest** (19 Aug). A fling keeps its momentum. ·
   Strip readout runs live; the roster reflow (which writes scrollLeft) is
   debounced to rest. · *Invariant:* anything that writes scrollLeft runs at rest,
   never mid-fling. · `Matrix.tsx`, `leavewar.spec.ts`.

4. **rAF pump for the frozen-header mirror** (19 Aug). The header tracks smoothly
   instead of chasing. · A rAF loop re-syncs the mirror every frame while
   scrolling, stops ~200 ms after rest. · *Invariant:* mirror tracks on rAF, not
   the scroll event; stops when idle. · `Matrix.tsx`. (obs 9)

5. **Month readout is a ref, not React state** (20 Aug). Scrolling stops
   re-rendering the whole ~25k-node grid to move one highlight. · Readout is a
   ref painted onto the buttons by hand; strip geometry cached in content space. ·
   *Invariant:* a per-scroll display update never goes through React state on a
   whole-grid component. · Blocking 1573→680 ms, worst frame 129→69 ms.
   · `Matrix.tsx`.

6. **Frozen columns drawn once in an out-of-scroller overlay** (20 Aug). Sideways
   drag stops re-solving ~160 sticky pins per frame. · Callsign+counter columns
   drawn a second time in a `.mxband` overlay parked outside the scroller; real
   columns unstuck. · *Invariant:* frozen columns painted once out of the
   scroller; nothing sticky re-solves per frame; `bandTop` never set on scroll. ·
   `Matrix.tsx`, `matrix.css`, `frozencols.test.tsx`.

7. **Overlay rows copy measured heights** (20 Aug). Frozen names stay aligned with
   their balances down the whole roster. · `syncBandHeights` copies each real
   row's measured height onto its overlay twin. · *Invariant:* overlay heights are
   measured off real rows, never assumed uniform; every band key resolves to one
   real row. *(Gate lesson: walk the whole list for a cumulative error, don't
   sample one.)*

8. **Header-mirror follows one-way** (20 Aug). The frozen header stops halting a
   fling. · Removed the mirror→grid write-back; mirror only follows; keep it
   `overflow-x:auto` (hidden makes WebKit clamp scrollLeft to 0). · *Invariant:*
   the mirror follows one-way; never write its position back onto the grid. ·
   `Matrix.tsx`, `matrix.css`.

9. **Date-label parsing memoised** (25 Aug). Switching weeks with a year of inputs
   stops being slow. · Memoised the parse; scans stay O(N) deliberately. ·
   *Invariant:* cache only what data changes can never affect. · engine-rules.md.

## Leave War keep-alive, the Slow-Computer Cut, and the Leave War grid rounds

10. **Leave War keep-alive** (1 Sep). Returning to the tab is near-instant. · Kept
    mounted once visited, hidden with `content-visibility:hidden`; `active` prop +
    `LwBody` memo firewall stops every Raptor notify re-walking the hidden 28k
    tree. · *Invariant:* only the on-screen page walks on a notify; a hidden heavy
    page is content-visibility, not display:none, not unmounted. · return ~0.1–0.2 s
    vs ~1 s. · `Shell.tsx`, `scheduler.css`, `lwkeepalive.test.tsx`.

11. **The Slow-Computer Cut** (3 Sep, five changes, one PR). Edit opens and drops
    land faster; smaller first download. · (a) body drag-marker classes carry no
    declarations; (b) edit week + palette warm once in idle after admin login;
    (c) WeekCal stops re-measuring seven day boxes per tick with the calendar
    closed; (d) Leave War is a lazy chunk (~38 KB gz JS + ~11 KB gz CSS off first
    load); (e) edit page parked in-flow `visibility:hidden`, not display:none, so
    the warm's layout is reused. · *Invariants:* no inherited property toggled on
    body as a marker; edit page parked in-flow, never display:none/absolute. ·
    Open Edit 1.95→1.37 s @4×; one drop 0.94→0.64 s @4× (style recalc
    325→76 ms). · `scheduler.css`, `EditWeek.tsx`, `css-invalidation.test.ts`,
    `editwarm.test.tsx`, `Shell.tsx`.

12. **Leave War Speed Phase 1** (3 Sep, display-side memoization). Opening/tapping
    stops rebuilding all 18k cells repeatedly. · Header lookups scoped to the
    header tbody; memoise `evKind`/`lockedCols`/`figureCtx`/quals on the store
    *version*; roster row is a memoised `PersonRow` (callbacks through one ref);
    `toUTC`/`heldQuals` caches. · *Invariant:* memoise on the store version, never
    a mutable domain object; `PersonRow` stays memoised, no fresh function prop
    reaches it; DOM byte-identical. · `Matrix.tsx`, `period.ts`, `availability.ts`.

13. **Leave War Speed Phase 2 — the Column Window** (3 Sep). The grid draws a
    window of months, not the whole 365-column year. · `colwindow.ts` (pure) +
    Matrix; whole months at real widths; grows at rest toward a runway, prunes
    with hysteresis; left side grows only at the left bound on a coarse pointer
    (a left column change writes scrollLeft, fatal to a fling). · *Invariant:* only
    drawn months exist; every consumer reads `drawnDays`/`drawnDates`/
    `drawnMonths`; jsdom draws the whole year. · First open 10.5→3.8 s @4×; come
    back to tab 4.0→0.4 s. · `ui/colwindow.ts`, `Matrix.tsx`, `colwindow.test.ts`.

14. **Desktop background fill + year-wide scrubber** (4 Sep). Scrolling far months
    is smooth; the scrollbar is a stable year-proportional scrubber. · Scrubber
    spacer is the whole war at an estimated width; desktop fills the whole year one
    month per idle beat, pausing under active scroll, grow-only. · *Invariant:*
    scrubber is the whole year at a stable estimate; desktop fill is grow-only and
    pauses under scroll; phone keeps the windowed runway. · 0/24 rests freeze
    >100 ms. · `colwindow.ts`, `Matrix.tsx`.

15. **Shrink-on-leave + rolling prefetch + pre-warm** (5 Sep, one `stepToward`
    engine). Coming back is fast; the phone flick stops sticking; desktop first
    open is instant. · Leaving shrinks the desktop grid to a few months (reveal
    re-styles a small grid, not a parked full year); on-screen signal is a listener
    set, not the store; idle-gated pre-warm after login; phone rolls a window ahead
    of the finger. · *Invariant:* don't keep the year parked — shrink it; on-screen
    signal is a listener set, never the store; pre-warm is idle-gated. · come-back
    4.0→0.4 s @4×; first open pre-warmed 2.8→0.5 s. · `leavewar/state/screen.ts`,
    `state/idle.ts`, `colwindow.ts`, `Shell.tsx`.

16. **Placeholders + draw-while-moving** (5 Sep). The scroller is year-wide from
    first paint; months draw in place while scroll still moves. · Undrawn months
    are one placeholder cell per side, real width; the fill draws in motion (right
    always; left only over a width measured under the rows now on screen —
    `widthExact`, since a row that left can narrow a month ([LW-MONTHJUMP-PHONE],
    23 Sep 26); any other left grow and prunes wait for rest). · *Invariant:* every
    row (header included) has identical cell structure (WebKit); never draw a
    month left of view mid-scroll unless its width is EXACT under the current rows
    (`widthGen`: store version, row window, folds, manning rows, the Archive). ·
    `colwindow.ts`, `Matrix.tsx`.

17. **The cost of drawing one month, halved** (6 Sep). Each drawn month costs about
    half; fill and scroll are smoother. · (a) placeholder widths moved from a
    custom property on `.mx-outer` (any write there re-styled ~7,000 elements) to
    inline styles on the cells; (b) day cells memoised per-month (`PersonMonth`);
    (c) `.mx tbody tr { position: relative }` gives each row its own paint layer. ·
    *Invariants:* no custom-property write on a grid ancestor; per-month cell
    memo; per-row paint layer. · late-year month 1.9→~0.95 s @4×; year fill
    ~18→~10 s. · `Matrix.tsx`, `matrix.css`.

## Puck drag and drop, one validate per drop, and the CI speed-up

18. **Puck drag: ghost on its own transform layer** (6 Sep). Dragging a puck is
    smoother — the ghost no longer relayouts/repaints the page each move. · Ghost
    carries `will-change:transform`, left/top pinned at 0, moved by one
    `translate()`; hover rules scoped `body:not(.tdrag)`. · *Invariant:* the ghost
    rides its own transform layer; hover suppressed during a drag. · ~168→~120 ms
    /move @4×. *Honest floor:* the page's ~230 compositor layers; cutting them is
    the only further lever (proposed not done). · `drag.ts`, `scheduler.css`,
    `drag.test.tsx`.

19. **The Drop: a changed day rewrites only its changed blocks** (6 Sep). Dropping
    a puck lands faster. · `ui/dayswap.ts` — per-block canonical-markup diff inside
    the day, whole-node fallback on any shape mismatch; pointer-up hit-tests with
    the ghost still up, removes it after, leaves body markers to `tdClear()`. ·
    *Invariant:* a changed day rewrites only its changed blocks; read (hit-test)
    before write (teardown). · drop task ~600→~400–490 ms @4×; the rules engine
    (~45 ms) left byte-for-byte unchanged, parity 728/0. · `ui/dayswap.ts`,
    `EditWeek.tsx`, `ViewWeek.tsx`, `drag.ts`, `dayswap.test.ts`.
    *(Captured as task-observer obs 57–59.)*

21. **One validate() per drop; the drop delta** (5 Sep). A drop no longer runs
    the rules engine twice (three times for a swap): `barDrop` used to
    revalidate before asking slotBar, on top of the pass in `afterSchedMutate`.
    It now asks AFTER that pass, and the drop's voice is the DELTA of WARN
    before vs after (`state/dropflag.ts`) — the validator's own words, for
    every rule, on whichever day the breach landed. · *Invariant:* exactly one
    `validate()` per drop (pinned `ui/dropvalidate.test.tsx`); the delta is a
    list diff, never a second copy of a rule; the pulse is opacity-only. ·
    Derived, not re-traced: the 6 Sep drop trace put the two passes at ~45 ms
    @4× together, so one pass is ~22 ms off the drop task — re-trace before
    quoting a number. · `drag.ts`, `state/view.ts`, `state/dropflag.ts`,
    `highlights.ts`, `scheduler.css`, `toast.ts`.

20. **(Infra) Merge-to-live parallelised** (3 Sep). CI-to-live ~17 min → the
    slowest gate. · `deploy.yml` runs the four gates as six parallel jobs; the
    Leave War unit leg sharded 2×. No app code. · 17m26s → 8m28s. · `deploy.yml`,
    `playwright.config.ts`.

## Compositor layers, the fresh-add box and the cross-week glide

22. **Fewer compositor layers on the desktop edit week** (5 Sep). Dragging a
    puck on the desktop is smoother: the page re-layerises on every move, and
    it now has 105 layers to decide instead of 261 (the phone's 9 untouched;
    21 is the drop-delta round, PR #359). · Three CSS rules, each found by
    switching one suspect off in the live page and re-counting (a `LayerTree`
    census — an attributing run, never timed): the palette's faded pucks
    desaturate with a translucent grey in `background-blend-mode:saturation`
    instead of `filter:saturate()` — a filtered element can never be squashed
    into a shared layer (59 layers); the next-week preview is dimmed by a
    page-background `::after` veil instead of `opacity:.5` — a translucent
    group cannot share a layer either (47); the roster aside gets `z-index:5`
    so the week's z-indexed pucks paint below it instead of being assumed to
    overlap its sticky scroll range (44). · *Invariant:* no `filter` on a
    palette puck, no `opacity` on a preview day, the aside above the strip's
    z-indexed pucks (`ui/layers.test.ts`). · Armed drag at 4×, 7 paired
    trials, category sums from a plain `devtools.timeline` run (a paired
    index, not wall-clock): drag per-move 68.4 → 51.9 ms median (Layerize
    30.5 → 15.8 ms a move; raw runs 58–81 vs 46–55); the drop 836 → 820 ms —
    unchanged, it is JS-bound (~210 ms of handler inside the pointer-up, then
    ~40 style, ~45 layout, ~66 paint, ~72 raster, ~56 layerize); plain hover
    per-move 17.3 → 17.7 — unchanged, that is the hover-boundary cost
    (bisected by nesting depth: cheap until the pointer can reach `.form`).
    Visual delta: the faded pucks' letter chips a touch more vivid (the filter
    washed them too); the preview ≤0.1% of pixels. · `scheduler.css` (three
    commented rules), `ui/layers.test.ts`.
23. **The fresh-add box repaints itself, not the page** (5 Sep; 21 is the
    drop-delta round on PR #359, 22 the compositor-layer round on PR #361). A
    one-second stall ~6 s after every week load is gone — and on the phone,
    the black screen after a fast fling that happened to land in that second
    (the owner's 13:39 recording). · Every week load accepts a few inputs into
    the ground programme; each add flashes its ~6 s blue box with two timers
    (the fade at 5.45 s, the removal at 6 s), and each timer fired
    `renderScheduler()` and `renderEditWeek()` — full `notify()`s — so twelve
    full repaints (seven day strings rebuilt each time, ~70 ms at 4×) ran back
    to back for a box that only the board draws (`paintFreshAdds` hangs it
    under `#schedBoard`). The timers now call `HOOKS.paintFreshAdds()` — the
    decoration pass over the board's live nodes — and nothing else. ·
    *Invariant:* a post-render decoration's lifecycle repaints through its own
    pass, never a notify(). Pinned `state/freshflash.test.ts` (five flashes:
    zero full repaints, ten decoration passes; fails on the old code). ·
    Measured at 4× on the phone viewport (a fast vertical fling, then 3 s
    idle): long tasks (>40 ms) in the window 14 → 3, and the timer train
    itself (87, 80, 129, 106, 165, 120, 67, 71, 69, 58 ms back to back from
    +2.05 s) → none; the three left are the fling's own paint. On iOS tiles are
    painted on the main thread, so that train was a blank screen. Found by
    wrapping the page's timers from load and reading the trace's TimerFire ids
    — not by theorising about the renderer. · `state/view.ts`,
    `engine/hooks.ts`, `ui/highlights.ts`.
24. **The cross-week glide pre-paints the arriving week** (5 Sep; 21–23 are
    the drop-delta, compositor-layer and fresh-flash rounds on their own PRs).
    Swiping from one week into the next on the phone no longer lands on a
    half-black day (the owner's 16:02 recording: the slide itself 250 ms, then
    the new Monday painted in from the top over ~0.4 s with its lower half
    black). · The glide used to set `visibility:hidden` on the real week for
    the slide — and a hidden element is never painted, so the week was revealed
    with no tiles at all. It now stays visible but covered by the two
    edge-to-edge snapshots, with `pointer-events:none` so a second finger still
    finds nothing to scrub; the browser paints it during the slide. The finish
    drops the outgoing snapshot at once, re-lands and uncovers the week, and
    lifts the incoming snapshot — the landed week's own picture — two animation
    frames later (`afterTwoFrames`), so the handover is over identical pixels.
    · *Invariant:* the real week is never hidden during a glide; the incoming
    clone outlives the reveal by two frames. Pinned `ui/weekglide.test.ts`. ·
    Not measurable here (Chromium paints a revealed page in one frame; the
    progressive main-thread tile paint is WebKit's) — the owner's iPhone is the
    gate. · `ui/weekglide.ts`.
    **Second pass, same day (the owner's 16:46 and 17:23 recordings — "the
    top part swipe is like split animation").** With the real week now painted
    underneath, the slide itself showed a card cut in two: its header slid in
    while its lower rows sat still at the landing position, with a hard
    horizontal seam between them. The first theory was a paint race — the
    arriving snapshot was the whole week's markup, committed a screen
    off-screen, so the phone (main-thread tile paint) entered it top-first —
    and the first fix (one day card per snapshot, pre-painted on-screen for
    two frames, opaque page background) did not move the seam at all: "still
    the same" on a fresh load. What the frames actually said: the seam sat at
    the SAME pixel in every frame and on every cross into the tall week, and
    only on crosses INTO it; back-crosses were clean. A paint race drifts and
    varies; a fixed seam is a box edge. The box: the clone's height came from
    `root.getBoundingClientRect()` taken BEFORE the swap — the week being
    left. Leaving a week of ground days (~240 px of card) for one whose Monday
    runs off the screen, the arriving clone was clipped at 240 px; below that,
    whatever lay underneath showed — the page background while the real week
    was hidden (the 16:02 "lower half black"), the landed week's own rows once
    it was painted (the split). Fix: the clone box is the taller of the two
    weeks, measured on each side of the swap (`h`), opaque under a short card.
    The one-day, pre-painted snapshots stay as cost and precaution, described
    as such. · *Invariant:* a glide snapshot is as tall as the taller of the
    two weeks, one opaque day card, painted on-screen before it moves. Pinned
    `ui/weekglide.test.ts` (height on both crossing directions, one card each,
    the right days, `var(--bg)`, inserted at `translateX(0)` under the leaving
    clone, the slide two frames later). · *Dead end, recorded:* the off-screen
    tile-paint theory for THIS symptom — a fixed seam is geometry; check the
    element's box before theorising about tiles. Chromium never showed the
    clip either, because its week was never taller than the viewport's clone
    in the drive (the demo weeks are the same height) — the iPhone found it.

## One lift for every drag

25. **One lift, every drag — a decoration that measures at nothing** (6–7 Sep).
    Every drag in the app now draws one even inset box on the thing being
    carried and flashes where it landed, on twelve surfaces, and the owner's
    bar was explicit: "there should not be a perceived drop in speed." · The
    decoration is a class or ONE overlay frame placed from a single
    `getBoundingClientRect` set at arm and another at landing (`src/ui/lift.ts
    boxOf`); nothing runs per pointermove, no React state holds the frame, the
    store's move commits before the landing is measured (a dep-list-free layout
    effect in the same commit), the flash is one opacity animation on one veil
    pseudo-element, `will-change` is on that veil and nowhere else, and
    `--lift-box` is a constant on `:root` — never a custom property toggled on
    a grid ancestor. · *Invariant:* §D's new bullet, in full. ·
    **Measured** with the scripted Leave War row drag (iPhone 13 emulation,
    built bundle, the same pointer path each time, `mock/perf.cjs`'s preview
    half, three runs per reading):

    | | long tasks | that task | max frame gap | every other frame |
    |---|---|---|---|---|
    | before this build | 1 | ~85–104 ms | ~83–100 ms | 17 ms |
    | after | 1 | 108–124 ms | 117–133 ms | 17 ms |
    | after, frame painted but HIDDEN (`display:none`) | 1 | 114–136 ms | 117–150 ms | 17 ms |

    Read it as: the drag still costs exactly ONE long task and one frame gap
    over 50 ms — the app's own pick-up redraw, which existed before this work —
    and every other frame is 17 ms, unchanged. The absolute number of that one
    redraw reads ~15–20 ms higher than the figure recorded before the build,
    and the third row is why that is NOT attributed to the decoration: with the
    frame's paint suppressed and all of its JS still running, the same task
    measures the same or slower, so the difference is the machine on the day,
    not the box. The honest summary is that the decoration is below this
    method's noise floor, which is what the design predicted (one measurement
    at arm, one at landing) — and that a future round wanting a real figure for
    the arm itself needs a finer instrument than a long-task count. ·
    `src/ui/lift.ts`, `src/ui/scheduler.css` (the recipe block),
    `src/leavewar/ui/Matrix.tsx`, `src/ui/rowdrag.ts`, `src/ui/QualsPage.tsx`,
    `src/ui/InputsCal.tsx`, `src/ui/drag.ts`, `src/ui/caldrag.ts`. · *No
    ceiling moved*: the veil is a pseudo-element and both frames live outside
    the counted subtrees — board 1023/1150, week 5098/5450, the Leave War
    `.mx *` band unchanged.

## A week read with a deleted man worked out (the read-time overlay)

26. **What the overlay costs once someone is deleted** (`[DB-READINESS]` phase 6 (d), measured in its FULL check, 30 Sep
    26). `npm run perf` boots the demo, where nobody is deleted, so `engine/overlay.ts overlayDeletedWeek` returns at once
    and the gate cannot see it (4/0, timings level with the build before phase 6). Measured apart
    (`scripts/handpass/p6-perf-deleted.mjs`, desktop, no throttle, 300 calls per sample): one `validate()` takes
    **≈0.61 ms** with nobody deleted; after two deletes **≈0.90 ms** here against **≈0.72 ms** on the build before phase 6
    (on a never-saved week 2: ≈1.18 against ≈1.01). The extra ≈0.2 ms is the overlay in `stashDays` and, above all,
    `weekctx.ts bundle`'s seed branch cloning the whole seed week on every read once a cutoff is due (the cache holds the
    pure seed) — under 1% of a painted edit at 4× (oneEdit ≈145 ms). *Not built, recorded:* a memo of the overlaid seed on
    (week, `deletedSig()`) would take it back; on a shared store there is no seed, so it matters most in the demo. The 30-second
    check (group B) will run the same overlay on a day already on screen — measure it there. · *No ceiling moved.*

## The inputs read as one line a person (the one-rule job, step 1)

27. **What the per-person view costs, and what the pass gives back** (`[ALL-AVAIL-AS-MEMBER]` step 1, 12 Oct 26 — the
    plan `docs/superpowers/plans/2026-10-11-one-rule-plan.md` §4.2, Fable's F10). Every rule about one man's day now
    reads frozen copies of the inputs, one a named person (`engine/inputs.ts inputLines` / `inputLinesOn`), instead of
    the stored records. Measured on the built bundle, a phone's width, 4× slowdown, paired runs — 8 of the build before
    against 5 of the build after, the middle run of each (`scripts/handpass/onerule-timing.mjs`; the table
    `…/onerule-timing-table.mjs`), on the demo (53 inputs) and with 250 more filed (303):

    | The act | 53 inputs: before → after (ms) | 303 inputs: before → after (ms) |
    |---|---|---|
    | the rules pass (`validate`) | 16.6 → 15.3 | 45.8 → 39.5 |
    | the week read into events | 1.9 → 1.8 | 5.8 → 4.5 |
    | the crew list drawn, nothing armed | 2.7 → 2.2 | 10.8 → 7.6 |
    | the crew list drawn, a flying seat armed | 17.1 → 10.0 | 68.7 → 42.9 |
    | Monday drawn (Edit Schedule) | 7.1 → 7.1 | 22.1 → 22.5 |
    | a Saturday with an ALL AVAIL duty drawn | 5.9 → 5.8 | 8.7 → 7.5 |
    | that Saturday's OIL worked out | 0.6 → 0.4 | 2.2 → 1.3 |
    | a puck dropped on a seat, to the screen | 251 → 247 | 385 → 375 |
    | the whole week redrawn | 67.2 → 67.8 | 100 → 100 |
    | a man picked: a ring on every place he may take | 546 → 516 | 736 → 653 |
    | ONE "may he take it?" asked 183 times in a row, nothing shared | 11.6 → 14.4 | 44.2 → 67.8 |

    The last row is the one cost left, and it is not a thing the app does: a single ask on its own now copies that
    day's inputs — about 0.13 ms more an ask at 4× with 303 inputs (0.02 ms on the demo) — where the app asks once (a
    puck held over a place, the note after a drop). Everywhere the app asks MANY times it is inside a pass and the same
    or faster. **What the first cut cost, and why each pass exists:** with only the plan's four passes the crew list at
    rest was 1.3× slower (the whole list copied for two readers that need one day — they read the day now), a Saturday's
    OIL 2.8× slower and its day 1.4× (the ALL AVAIL crowd copied every input once a window — it picks the inputs that
    could keep a man out first, once for the whole walk, then makes lines of those), and the week read into events 1.2×
    slower when asked on its own (it opens a pass). `npm run perf`: 4 passed, the week 5131 nodes and the board 1018
    before and after · *No ceiling moved.*

28. **The pinned row arrives in the frame that sends the real row under the bar** (his D1789, 8 Nov 26 —
    [LW-FROZEN-BAR-GAP]; chat 8, `claude/pr-leave-war-4988a8`). The Leave War's dates row and Quals' heading row no
    longer blink cut or missing for a frame or two. · The stuck-or-not flip is committed with `flushSync` from the
    window's scroll listener, and ONLY when it flips (pinned ↔ free) — a scroll of a row already pinned or already free
    sets nothing; a call from an effect stays as it was (React will not flush inside one). `Matrix.tsx` and
    `QualsPage.tsx` `pin(force, now)`. · *Invariant:* never `flushSync` per scroll event, never from an effect — the
    flip re-renders the grid. · Measured (built bundle, Chromium, paired A/B, 5 runs at 4× CPU, 3 unthrottled; the
    before build `c11a5506e`): blink frames in the page's own frame log Leave War desktop 1–2 → 0, phone 1 → 0, Quals desktop 1–2 → 0, phone 1 → 0 —
    but counted on the PAINTED frames the browser's own scroll still shows the row cut for one frame (desktop wheel two →
    one, a phone flick one): the blink is halved, not gone; the last frame is the browser's, before the page's code runs
    (the walk, `docs/handpass/2026-11-08-lw-group6.md` finding A; `[LW-PIN-LAST-FRAME]`);
    the frame of the flip itself a little longer in 3 of 4 cases at 4× (the mount now lands in that frame instead of a
    later one — Leave War desktop 683 → 600 ms, phone 217 → 350, Quals desktop 83 → 133, phone 33 → 50, each inside the
    run-to-run spread but one phone outlier); median and p95 frames and the stays-pinned scroll unchanged within one or
    two frame steps (a first Leave War phone difference was run order — gone with the order swapped). Pins:
    `e2e/leavewar.spec.ts`, `e2e/geometry.spec.ts` "same frame" (red before, green after). Evidence:
    `docs/handpass/2026-11-08-lw-group6.md` §The frames. *No ceiling moved.*

---

# Where the rules live (pointer map)

- **The performance thread — residuals recorded, not built.** Several speed
  wins are measured and deferred (the seven day-strings sort, the JS-bound
  drop, hover-boundary repaints, the `body.dnd` decorations, the one
  `validate` call); two are the owner's call because they change wording or
  feel. *(Copied 24 Sep 26 from `HANDOFF.md` §In flight, archived that day — its only live home; the backlog
  item is `[PERF-RESIDUALS]`.)*

- **The enforced budget:** `probes/perf-port.cjs` (`DOM_CEILING`, checks B & D) ·
  `e2e/geometry.spec.ts` (paint/geometry) · the Leave War e2e DOM band.
- **The stable decisions:** `.claude/rules/decisions/scheduler.md` §Settled before this list (board
  ceiling 1150, ghost/compositor, per-block swap) and `leave-war.md` §Settled before this list (the window engine)
  — moved there from `raptor-port/CLAUDE.md` §Stable decisions on 24 Sep 26.
- **The rendering contracts:** `raptor-port/docs/ui-contracts.md` §Rendering,
  §Drag, §The frozen date bar (the reusable recipe), §The Leave War tab is kept
  alive, §The Leave War grid draws a window of months.
- **The change process:** `raptor-port/docs/feature-impact.md` §checklist
  "Layout" (re-measure + geometry check, both platforms).
- **The measurement methodology:** `.claude/skill-observations/log.md`
  observations 9, 41, 54–59; the `HANDOFF.md` round entries.
