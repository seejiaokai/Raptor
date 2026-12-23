# KR-3 — the pick and the view switch stop refusing for open work: the builder's report (chat A297, 5 Dec 26)

A fresh Opus builder, from `2026-12-05-msq-s1-kr3-brief.md` (its "Added after a fresh Fable's check" section read as
winning). Working copy `al-traffic-lines-bug-check-ec060e`, branch `claude/msq-s1-guard-6ae5e1` at `85cd421ee`. Nothing
committed, nothing pushed, no stash used.

## STOPPED — the brief's stop condition was met

**Five of the 41 titles taken off `RED_UNTIL_KR4` still fail after the source change.** The brief: "A title you took off
that still fails after your source change is a STOP and report — never put back on the list, never the test changed."
So the build stopped there: the list and those tests are as the brief says to leave them; the re-points of the existing
door files, the new tests (F2's twin, F3, F5, F6, reading 3) and the final checks were **not done**.

None of the five is caused by the door's new order. Each was probed with a throwaway test file (deleted) — the findings:

| # | Title (shortened) | Why it still fails | Evidence |
|---|---|---|---|
| 1 | D3 — "a plan's name emptied … the pick of 149: dropped silently — no "A plan needs a name"" | **The shared press helper looks like the keyboard.** `test-support/msq-guard-testkit.ts press` sends a click with no click count (`detail` 0). The top bar's list reads a `detail` 0 click as opened by the keys (`ui/SquadronMenu.tsx`, `toggle(e.detail === 0)`), so its layout effect puts the keys on a row — and the plan-name box is left right then, before any pick, outside the door's closing, so it says its warning. (The ☰ list does the same: `ui/Drawer.tsx`, `keyboard: e.detail === 0`.) | The same steps with a click carrying `detail: 1`, as a real mouse click does: through, **no warning**, the keys back on the Schedules button, 142's plan names as they were. |
| 2 | D5 — "the template box's save, started by the closing, fails: … the window closed" | **Same cause.** The row taking the keys leaves the template time box when the list opens; its save starts before the pick, so the pick meets "a save still going" at step 3 (before any closing), and then "Not saved" at step 2 — refused with the window still open. | With a `detail: 1` click: 142 kept, the Retry note "Blocked: press Retry to save your changes, then pick 149.", **the window closed** — the test's own expectations. |
| 3 | D5 — "a press during that wait …: the window stays closed" | Same cause as 2. | As 2. |
| 4 | D6 — "an import of three charts stopped at the second's question by a pick: the first stays saved …" | **A leak from the D5 tests, not the door.** It passes alone, and after D4; it fails only when D5 has run before it. D5's helper `templateTypedAndWatched` (in the drops file) replaces the store's `setItem` and never puts it back, and its failing run (rows 2–3) leaves a save waiting. | `-t "an import"` alone: pass. `-t "D4\|D6"`: 7 passed. `-t "D5\|D6"`: the two D5 tests and this one fail. A probe of the same import, ended by the pick, keeps "KR FIRST" stored on 142 and in the chart list after picking 142 back. |
| 5 | D3 — "an approved leave's Remarks box (a leave filed on the Inputs page) typed and not left, the pick of 149: … the leave on 142 holds the words" | **The test's premise does not hold: in this set-up the box saves nothing even when left by hand, with no door at all.** | Probe, the same set-up: the box (a textarea) focused, typed, then blurred by hand — the leave's remarks stay empty, no note said, the window still up. The same with `closeOpen()` alone. Not looked into further (out of KR-3's two doors): either the test's set-up does not reach a leave the box can write to, or the box has a real fault for a leave filed this way. |

**What the orchestrator needs to decide (none is mine to settle — the brief forbids changing a test or the list):**
- Rows 1–3 (and so 4): whether the shared press for the top bar's and the ☰ menu's lists should send a mouse's click
  (`detail: 1`) — a change to `test-support/msq-guard-testkit.ts topPick` / `msq-guard-drops-kit.ts drawerPick` (or to
  `press` itself, which many files use) — or whether a pick by the keys with a box still focused is a case to design
  for. **My view, for the orchestrator:** a pick by the keys cannot start with a box still holding the keys (the keys are
  on the Schedules button already, so the box was left — and its warning said — before the door), so the press the tests
  need is a mouse's; and the D5 helper should put `setItem` back after its test. Both are test changes.
- Row 5: a look at why that box's own blur saves nothing in this set-up, before the test can stand.
- F2 as written ("a typed box is left outside the closing … because the menus move the keys before the door") is half
  right: the reorder below is still right for Safari and a phone, where a pressed button takes no focus; but in the test
  browser the box is left earlier, when the list opens (row 1). Its ☰ twin (F2's new test) would meet the same cause.

## What was built before the stop (in the working tree, uncommitted; a copy as a patch in the chat's scratchpad, `kr3.patch`)

- **`state/pick.ts`** — the pick's door in the KR plan §5's order: Not saved refuses (step 2); a save going waited for
  (3); the Tracker (3b/4) through `trackerAtDoor` — a pick that moves the Tracker asks through `trackerSwitchAskAtDoor`
  behind today's `movesTrackerAway(u)` gate (F5 — `krDoor`'s missing gate not copied); a pick that leaves the Tracker
  where it is answers a question left standing Stay and waits for it whole (`trackerStayStanding`, below); then
  `closeThenEnter(opts.skip, stop, enter)` (6–8). `enterPicked` no longer calls `closeShown()`; the belt
  `enterSquadron(u, holdNow() === 'war', true)` kept. `askBeforeEntering`, `pickRefused`, `pickWillAsk` keep their
  code; their comments and the door's numbered order rewritten; the unused `closeShown` import dropped. `GuardOpts`
  travels with the press to the closing (`opts.skip`), no module flag.
- **`state/store.ts`** — the switch, both ways: `switchFrom` asks `trackerSwitchAskAtDoor(…, back)` and goes on through
  `closeThenSwitch` → `closeThenEnter(opts.skip, stop, enterRoleView)`; `afterSwitchAsk` the same; `enterRoleView` no
  longer calls `closeShown()`. The door comment rewritten to the eight steps. Nothing of the landing (`landOwn`,
  `landAfterAsk`, `ownFirst`, `stepPage`) touched. (`viewSwitchAsks` is left exported and now unread — for KR-5's list.)
- **`tracker/role.js`** — `trackerStayStanding()`: a question standing is answered Stay (the existing `stayFn`) and the
  press waits for it to settle whole; null when none stands.
- **`ui/SquadronMenu.tsx`, `ui/Drawer.tsx`** — F2's reorder, that line only: the door first, the keys back to the list's
  button after (the ☰ menu still closes itself first for a refused or asking pick, `pickRefused` / `pickWillAsk` read
  before the door).
- **`ui/guard.ts`** — `NO_BLOCK_DOORS` ships with `'pick'`, `'toMember'`, `'toAdmin'`; its comment says so. (Checked: no
  KR-4 door uses any of the three names — the bell `'line'` / `'bell'`, the page door `'page'`, the Undo its direction.)
- **`ui/msq-guard-drops.test.tsx`** — 41 titles taken off `RED_UNTIL_KR4`, 17 left (D1's eight bell / page / Undo lines,
  D2's seven, D7, D8); the list's comment says what is left.

**Not decided, because of the stop:** KR-2's reading 3 (the Tracker's windows behind the member view's cover at the
switch back). Probed only so far as this: the cover holds only while chart edits are unsaved, and the switch back asks
the Tracker's question whenever they are, so after Save or Discard the cover should lift and the `trk` row read open —
whether the cover's stored value has caught up by the closing step is not yet checked.

## Tests run

| Check (from `raptor-port/`) | Result |
|---|---|
| Baseline, on the old code, before any edit: the brief's set — the 83 files from its grep plus every `msq-guard`, `msq-s2`, `accounts-ui`, `msq-trk`, `msq-night`, `msq-bell` file, `msq-guard-open` excluded — 134 files, `--maxWorkers=4` | PASS — 134 files, 3372 passed, 58 expected fail, 1 skipped, 9 todo (11 min) |
| `msq-guard-drops.test.tsx` after taking the 41 titles off, on the old code (red first) | 41 failed, 2 passed, 17 expected fail, 2 todo — **every title taken off failed; none passed on the old code** |
| `msq-guard-drops`, `-doors`, `-doors-switch`, `-closeopen` on the new code | drops: 5 failed / 38 passed / 17 expected fail / 2 todo — the five above; the 17 left on still fail as they should (none reached by KR-3); `closeopen` all pass; `-doors` and `-doors-switch`: 103 red between them — the refusal lines the brief maps as re-pointed, **not yet re-pointed** (stopped) |
| `msq-guard-drops` alone, again | the same five, stable |
| `npm run docsize` (after this report was written) | FAIL on one point only, not this step's: `.claude/rules/decisions/design.md` is 188 bytes over its hard limit — that file was changed in this folder by the orchestrating chat (its new ruling D3361), uncommitted, not by me. Nothing this step added trips the check (no reading words in a comment; the records all accounted for) |
| The broad set on the new code, `msq-guard-open`, `npm run lint:changed`, `npm run build` | **NOT RUN** — stopped |

## For the walk's scenario designers (once KR-3 is finished)

- Admin → Users' "Edit on 142 →" now goes through the pick's door: an opened row with a line picked and not saved is
  dropped, 142 comes into view and his whole row opens (F1).
- A pick with a box still being typed in, by the mouse in Chrome (the press moves the keys first, so the box's own leave
  runs before the door), in Safari / on an iPhone (a pressed button takes no focus — the door's closing leaves it), and by
  the keys: the three should land the same (rows 1–3 above).
- The ☰ list: a pick that goes through with a box typed — the menu stays open, the keys on its list's button after.
- A question left standing (by the keys) and then a pick that does not move the Tracker: the old question answered Stay,
  the new pick goes through.

```
Status: BLOCKED
Changes: state/pick.ts, state/store.ts, tracker/role.js, ui/SquadronMenu.tsx, ui/Drawer.tsx, ui/guard.ts (the two doors
  converted and in NO_BLOCK_DOORS; the menus' key order); ui/msq-guard-drops.test.tsx (41 titles off the red list) — all
  uncommitted, the door files' re-points not made.
Checks: baseline 134 files PASS (old code); drops red-first 41/41 FAIL (old code); drops on the new code 5 taken-off titles
  still FAIL — the stop; the rest NOT RUN.
Open items: the five titles (rows 1–5) — the press helper's click count, D5's helper not putting the store's setItem back,
  the approved-leave Remarks box saving nothing on its own blur in that set-up; then the rest of KR-3 (re-points, F2 twin,
  F3, F5, F6, reading 3, checks).
Readings: none recorded as his rule. The builder's choices so far, for the orchestrator: a pick that leaves the Tracker
  where it is answers a question left standing Stay and waits for it (the later press wins, as at the doors' save wait);
  the view on rows 1–3 above (a pick by the keys cannot start with a box still holding the keys).
```

## The host's close (chat A300, 6 Dec 26) — KR-3 finished; this section is the final state, and wins over the report above

The builder's report above stopped at the five titles; A297's host decided their causes (HANDOFF.md, A297's block) and the
builder carried on until he relaunched the app. Chat A300 took the work-in-progress commit over, checked it and closed it.

**The host's six decisions (A297), as built:**
1. The shared press (`test-support/msq-guard-testkit.ts press`) sends a counted click (`detail: 1`), as a mouse or finger
   does; a click with no count is the keys' (the menus read `detail === 0` as a keyboard open). A test that means a
   keyboard open uses `keyPress`. Rows 1–3 above pass on this alone.
2. D5's helper (`templateTypedAndWatched`) puts the store's `setItem` back after its test — row 4 passes.
3. The approved leave's Remarks test (row 5): a set-up fault — the box it typed in was a new bid's, writing to no leave;
   the set-up now opens the leave's own Remarks, and the test passes as written. No app fault.
4. A pick that leaves the Tracker where it is answers a question left standing Stay and waits for it (`trackerStayStanding`)
   — pinned in D9 ("the planner's reading") and `msq-guard-doors` ("trkask — by …"). **A reading, the builder's,
   accepted by the host — none is his rule.**
5. KR-2's reading 3 (the Tracker's windows under the member view's cover at the switch back): settled by a test in D9
   ("the builder's reading (KR-2's reading 3)") — the switch back asks the Tracker's question; Stay keeps the member view
   and the window; Discard goes to the admin view with the window closed. The `trk` row's `open()` is unchanged.
   **A reading, the builder's — none is his rule.**
6. F2's reorder stands: the door first, the keys back to the list's button after (`ui/SquadronMenu.tsx`, `ui/Drawer.tsx`),
   pinned by the ☰ twin of D3's "a plan's name emptied" (D3, "the same by the ☰ menu's list").

**What the builder added after the report above** (all in the drops file; seen failing on the old code by the host, A300, by the patch method — of the nine new or turned
tests run there, eight fail on the old code; the ninth, reading 3's pin, passes on both: a pin of what stays as it was,
not a fix): F2's ☰
twin; D9 — §5's order at the pick and the switch (F6 a: the Tracker's question before anything closes, Stay keeps the
window and its words, Discard closes it; F6 b: the switch to the member view saves a focused template time into 142 first,
its failing save refused with the Retry note and the window closed, a pointer-down during the wait dropping the switch);
F5's pin (a question standing, then a pick that does not move the Tracker); reading 3's pin. Plus F1 (`msq-s2-u3-edit`
V11b re-pointed: through, the unsaved pick dropped, 142 in view, his whole row opened) and F3 (the closing kit puts
`NO_BLOCK_DOORS` back as shipped; `msq-guard-closeopen`'s three set tests re-pointed to the bell's `'line'`).

**The existing tests that turned, file by file — every one re-pointed, none deleted; "Not saved" refusals stay word for
word** (old → new titles in `git show <KR-3 commit>`):
- `msq-guard-doors` (the pick): B1/B2 by each list, B4 (`${r.id}` by each list), B11, B16 (the Input window on his own
  Inputs, by both lists), B30, the document viewer, the Leave War and Tracker windows left behind a tab, B4b's "with an
  Input window open beside it" lines, B12, B13, the open rows and forms by each list, the Users row with Squadrons
  showing, the View-only premise — all to "through, closed, no note"; "Hunter with Plan, on 149" re-pointed from a window
  to a change not saved (its endings unchanged); one new: the Tracker's standing question and a pick of 150 (F5).
- `msq-guard-doors-switch`: the door table by each control (refusing only for Not saved), B4b's lines, B12, B13, the open
  rows and forms, B16 (his own Inputs, by the badge then the ☰ menu), Hunter by his Plan on 149.
- `msq-guard-g`: G1's two refusal clauses (the window: through, the mode ended; "LOW LEVEL": through, the words gone, 149's
  box empty, 142's empty too).
- `msq-guard-note`: the pick's place test, its cause now Not saved (the Retry lead).
- `msq-guard-rollcall`: the bar's pick line as reordered (F2).
- `msq-trk-follows-pick`: the Tracker's question, an import's box and Show All at the pick — through, closed, nothing
  landing in 149.
- `msq-guard-open`: A7's pick from his own Leave War with a person's window up (the host, A300 — see the checks).
- `msq-pick-windows`: the switch with a Leave War window open — through, the member view, no band. **The host found this
  one loosened** (its old "the window live" check dropped with no new check of the window) and added "the window closed by
  the switch" — passing.
- 205's lines and Admin → Users: `msq-s2-rejudge3` (four: the badge, the pick of 150, Hunter's View-only pick, Saber's
  pick of 149 — each through, the row closed, the typing dropped, `nothingSaved` kept), `msq-s2-rejudge4` (the security
  read 2's pick and its control), `msq-s2-rejudge5` (the pin: the row closed by the pick), `msq-s2-rejudge6` (Give access
  with a change: through, dropped, nothing written, no note), `msq-s2-rejudge8` (New person form: closed, through),
  `msq-s2-row` V4c (through, the line dropped, nothing sent), `msq-s2-u3-edit` V11b (F1).
- The host counted removed against added checks in every changed test file and read the four where removals won
  (`msq-s2-rejudge3`, `-4`, `-6`, `msq-s2-row`): each removal was the old "refused, then put back" half; each test still
  checks the new outcome (nothing saved or sent, no note). None of the changed files is in `docs/held-by-tests.md`.

**For G1 (his D3349 — "Discard what you typed?" before the closing where two or more boxes are filled):** none. Every
re-pointed or new test opens its form with one box filled or changed (the kit's openers and the families each type one
box; the Input window's words one Remarks box). G1-2 has nothing of KR-3's to re-point.

**Checks (from `raptor-port/`):**

| Check | Result |
|---|---|
| The brief's set on the finished code: the 134 files that press either door (its grep, plus `msq-guard msq-s2 accounts-ui msq-trk msq-night msq-bell`), `msq-guard-open` excluded, `--maxWorkers=4` | PASS — 134 files, 3421 passed, 17 expected fail (exactly KR-4's titles), 1 skipped, 9 todo (14 min). Against the builder's baseline on the old code (3372 passed, 58 expected fail): 41 off the red list, 8 new |
| `msq-guard-drops` alone | PASS — 51 passed, 17 expected fail, 2 todo |
| `msq-guard-open` once | 189 passed, 1 failed — A7's "a person's window on his own Leave War, then a squadron he only views picked by the bar", a pick line KR-3 turned (the brief's "only the lines your two doors turn red"); re-pointed by the host (through, the window closed, 150's View-only Sched, nothing open), passing, and seen failing on the old code. A7's other lines and the rest of §8.2's `msq-guard-open` row stay KR-4's |
| `npm run lint:changed` | PASS — no new finding |
| `npm run build` under the checks lock | RESULT_BUILD |
| `npm run docsize` | PASS (sizes over only on `HANDOFF.md` and `OUTSTANDING.md`, deferred for a code change, D29) |

**For the walk's scenario designers** — the builder's list above stands, plus: the ☰ list's pick with a plan's name box
emptied (the menu stays open, the keys back on its button, no "A plan needs a name"); the switch to the member view with
a template time focused (saved into 142, then the member view); the Tracker's question at the pick and at the switch with
an Input window open under it (Stay keeps the window and its words).

```
Status: READY FOR INDEPENDENT REVIEW (the code reads and the walk come after KR-4, as the plan sets — one FULL check for KR)
Changes: state/pick.ts, state/store.ts (the switch only), tracker/role.js, ui/SquadronMenu.tsx, ui/Drawer.tsx, ui/guard.ts;
  the kits (msq-guard-testkit press, msq-guard-closeopen-kit); the drops file (41 off the red list, 8 new); 15 test files
  re-pointed as listed
Checks: as the table
Open items: KR-4 (its brief, a fresh Fable's check, an Opus builder); the walk and the reads of KR as a whole
Readings: two, the builder's, accepted by the host, none his rule — a pick that leaves the Tracker in place answers a
  standing question Stay; the switch back with chart edits under the cover asks the question first (reading 3)
```
