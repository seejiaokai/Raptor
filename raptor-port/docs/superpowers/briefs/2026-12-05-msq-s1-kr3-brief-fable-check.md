# KR-3 brief — fresh Fable check (5 Dec 26)

Read: the brief; the plan §0–§5, §7, §8, §11, §13, §14, §16 head, §16.2; the KR-1a and KR-2 reports; `state/pick.ts`,
`state/store.ts` (the switch, the landing), `ui/guard.ts`, `state/guard.ts`, `state/doorwait.ts`,
`test-support/msq-guard-closeopen-kit.ts`, `ui/msq-guard-drops.test.tsx` (whole), `testing/entry-checker.ts`,
`tracker/role.js`, `ui/SquadronMenu.tsx`, `ui/Drawer.tsx`, `ui/UsersPanel.tsx editOnPress`, `state/belltap.ts enterForLine`,
`ui/DraftsModal.tsx commitName`; the full rows of D2825, D2827, D2835–D2838, D3349, D3350. Nothing was run and no file
changed: every finding is from reading, and is marked where a run would settle it.

**Verdict: the brief is sound on the plan and on the red list; eight things are missing, two of them would leave a
wrong or stale test green.** In order of harm.

---

## Area 2 first — the RED_UNTIL_KR4 list: exact

Counted against the file: 58 titles = D1 doors 13, D1 families 15, D2 12, D3 7, D4 3, D5 2, D6 4, D7 1, D8 1.
- **Taken off by the brief: 41** — D1's five door lines (pick ×2, switch ×3); all 15 family lines (14 "by the bar's list",
  1 "by the ☰ menu's list (a phone)" — every one pressed by `topPick` / `drawerPick`); D2's five; D3's seven (each "the
  pick of 149"); D4's three; D5's two (both `topPick`); D6's four.
- **Left on: 17** — D1's eight (bell line, lit bell, OIL tap, SANS reminder, holiday line, page door, the Undo of
  "+ New squadron", row 13); D2's seven (the same less the OIL tap, which has no ending and no D2 test); D7; D8.
- **D6's fourth test** ("the Tracker's question standing…"): the standing question is raised by `openTrkAsk`, which
  presses the top bar's pick; the second door is the name badge. Both are KR-3's — correct to take off.
- **D5:** both by the pick. **D3:** the eighth D3 test (Logic's "13h", a bell line) is titled "(may pass today)", is not
  on the list and is the bell's — nothing to do. **The phone ☰ family:** the pick — correct to take off.
- Nothing wrongly taken off, nothing wrongly left on.

**Add to the brief (two guards the list needs):**
> After the change the file must read **41 taken off, 17 left on**. A title you took off that still fails after your
> source change is a STOP and report — never put back on the list, never the test changed. A title left on the list
> that now PASSES (so `it.fails` goes red) is a STOP too: it means your change reached a KR-4 door (see `askBeforeEntering`
> below).

---

## Findings

### F1 — a third press of the pick's door is not named: "Edit on 142 →" (Admin → Users)
- **The brief says:** "the pick (the bar's list and the ☰ menu's list)".
- **True:** `ui/UsersPanel.tsx editOnPress` (l.~985–991) calls `pickSquadron(home)` with no `from`. It is pressed from
  inside an opened Users row. Once `'pick'` is in `NO_BLOCK_DOORS` it converts with the other two, with no code change.
- **Harm:** `ui/msq-s2-u3-edit.test.tsx` l.160 — "pressed with a line picked and not saved…: refused as a pick, the
  "Blocked:" note, still 149, the row and its pick as they were — changes at KR (D2825)" — goes red, and the brief's
  list of 205's lines (`rejudge3`, `rejudge4`, `msq-s2-row`) does not name this file (it was written after the plan).
  The builder either meets an unmapped red in a file he was not told about, or reads `UsersPanel.tsx` as off limits and
  stops. The walk's designers are not told the button now drops the row's typing either.
- **Change the brief:** in "KR-3 converts two doors", after the pick's line add:
  > The pick's door has a third press: Admin → Users' "Edit on 142 →" (`ui/UsersPanel.tsx editOnPress` →
  > `pickSquadron(home)`). It converts with the door — no line of `UsersPanel.tsx` changes. Its test
  > `ui/msq-s2-u3-edit.test.tsx` l.160 (titled "— changes at KR (D2825)") is re-pointed: through, the unsaved pick
  > dropped, 142 in view, his whole row opened; l.169 (Not saved) and l.229 (the Tracker's Stay) stay. Name it for the
  > walk's designers.

### F2 — the bar's list and the ☰ list move the keys BEFORE the door, so §5 step 6a's blur runs outside the closing
- **The brief says:** the pick is `state/pick.ts`; the only menu matter named is `pickWillAsk`.
- **True:** `ui/SquadronMenu.tsx` `pick` is `setOpen(null); btn.current?.focus(); void pickSquadron(…)`; `ui/Drawer.tsx`
  `pick` (l.~197–201) does `btn.current?.focus()` before `pickSquadron` whenever the menu stays open. That focus leaves
  the typed box before `closeOpen` runs, so the box's own leave runs with `closingForDoor()` false:
  `DraftsModal commitName` then says "A plan needs a name".
- **Harm:** D3's test "a plan's name emptied… dropped silently — no "A plan needs a name"" presses `topPick`, whose
  `press` does not move focus in jsdom — so the box is still focused when `btn.focus()` runs, and the warning is said.
  **Read, not run:** that test should stay red after a correct `pick.ts` change, until the menu's order changes. The
  builder is then tempted to change the test or leave the title on the list. The ☰ list has the same order and no
  test of it (D3 uses the bar only), so on a phone browser where a pressed button takes no focus the "silent drop"
  would not be silent and nothing would show it.
- **Change the brief:** add under the pick:
  > `ui/SquadronMenu.tsx` and `ui/Drawer.tsx` both move the keys to their button BEFORE calling `pickSquadron`; that
  > leaves a typed box outside the closing step (§5 6a), so a value its box refuses is warned about, not dropped. Both
  > are yours to reorder — the door first, the keys after — and only that line; keep the menu tests green
  > (`msq-sqn-menu`, `msq-view-only-menu`, `topbar-pair`, `msq-pick-*`). Pin the ☰ list by a twin of D3's "a plan's
  > name emptied" pressed by `drawerPick`, seen failing first.

### F3 — KR-2's own test file and kit go STALE, not red, and are not in the map
- **The brief says:** item 2 maps "only the lines your two doors turn red"; `msq-guard-closeopen` is not named.
- **True:** `test-support/msq-guard-closeopen-kit.ts noBlockClear()` is `NO_BLOCK_DOORS.clear()`, run in
  `ui/msq-guard-closeopen.test.tsx`'s `afterEach` (l.50). Once the set ships with three names, the first test's
  teardown empties it for the rest of the file. Then "NO_BLOCK_DOORS is empty as shipped" (l.410) and "(the control)
  with the set left empty the pick is refused for the Input window, as before" (l.429) still PASS — asserting the
  opposite of what ships; "the pick… not refused; the switch to the member view (not in it) still is" (l.413) passes or
  fails by test order.
- **Harm:** three pins that say the doors still refuse stay green after the doors stop refusing; "only the lines that
  turn red" guarantees nobody touches them. Any later test in that file that presses a real door would run it half
  converted.
- **Change the brief:** add to item 2:
  > `ui/msq-guard-closeopen.test.tsx` and its kit: `noBlockClear()` must put the set back as shipped (never `clear()`);
  > l.410 → "ships with the pick and the two switch doors, and no other"; l.413 → re-pointed to a door still out (the
  > bell's `'line'`); l.429 → the same control on `'line'`. Report them as re-pointed though none turns red.

### F4 — the check run misses about thirty test files that press the two doors, and no census exists to map against
- **The brief says:** `npx vitest run msq-guard msq-s2 accounts-ui msq-trk msq-pick msq-night msq-bell`; "the full unit
  suite is KR-4's"; "every line that turns red is named".
- **True:** the plan's "KR-1's census of refusal lines" was never written (neither KR-1 report holds one). Test files
  outside that filter press the pick or the switch on the real controls: `ui/memberview`, `ui/msq-sqn-menu`,
  `ui/msq-view-only-menu`, `ui/msq-s3-asis-later`, `ui/msq-s3-badge-sign`, `ui/msq-s3-bell`, `ui/msq-s3-reports`,
  `ui/msq-admin-config`, `ui/msq-board-sqn`, `ui/msq-traffic-viewonly`, `ui/msq-users-filter`, `ui/topbar-pair`,
  `ui/welcomeback`, `ui/odds`, `ui/rolestable`, `ui/schedule-insights-menu`, `state/msq-fix2-*` (3), `state/signin-kinds-*`
  (4), `state/perms`, `state/reshape-plan-audit-read`, `leavewar/groupinput`, `leavewar/holnotice`,
  `leavewar/postout-takeback`. `closeOpen` closes far more than `closeShown` did (a changed settings window, an
  opened-unchanged row, every Leave War sheet), so a test that picks or switches with something open and expects it
  still there changes without ever having said "refused".
- **Harm:** reds found only at KR-4's full run, mixed with KR-4's own, the "none unmapped" promise broken for KR-3.
- **Change the brief:** replace the first check with:
  > Run every test file that presses either door, found by
  > `grep -rlE "pickSquadron|switchRoleView\(|topPick|drawerPick|sqm-row|roleBadge|drawerRole|accEdEditOn|krDoor" src --include=*.test.*`
  > plus `msq-guard msq-s2 accounts-ui msq-trk msq-night msq-bell`, with `--exclude "**/msq-guard-open.test.tsx"`
  > (the filter `msq-guard` otherwise runs the 12-minute file inside this run and again at the end).

### F5 — `askBeforeEntering` is shared with the bell's door (KR-4's), and `krDoor` leaves out the pick's own gate
- **The brief says:** "3b/4 the Tracker (`trackerSwitchAskAtDoor`)"; `krDoor` is "the shape KR-3 gives the pick".
- **True:** `state/belltap.ts enterForLine` (l.67) calls `state/pick.ts askBeforeEntering`. And `krDoor` calls
  `trackerSwitchAskAtDoor` for every pick, where the real pick asks only when `movesTrackerAway(u)`.
- **Harm:** swapping the call inside `askBeforeEntering` changes an unconverted door (the bell gets steps 3b and 4 a
  step early). Copying `krDoor` drops the gate: a pick that leaves the Tracker where it is would newly ask "Save them
  before switching to…?".
- **Change the brief:** add under the pick:
  > `askBeforeEntering` stays exported and unchanged — the bell's door calls it. The pick calls
  > `trackerSwitchAskAtDoor` itself, behind today's `movesTrackerAway(u)` (`krDoor` leaves that gate out: do not copy
  > it). `pickRefused` and `pickWillAsk` keep their code; with `'pick'` in the set they answer for Not saved only. Pin
  > by a test what a pick that does NOT move the Tracker does while a question stands (reached by the keys), and mark
  > your choice as your reading.

### F6 — nothing pins §5's order at the switch, or "Stay closes nothing" at either door
- **The brief says:** each door "follows §5's order exactly"; the tests are the drops file's and the re-points.
- **True:** D3, D4 and D5 are pick-only. D6's Stay tests check the squadron, the view and the chart only — not that an
  open window is still there. So a switch that closes before the Tracker's question, or that does not wait for a save
  its closing started, passes every test the brief lists. B12/B13 are "re-pointed" with no target stated for B13.
- **Harm:** the one place §5 can be broken silently — closing at step 4 instead of step 6 — is unguarded at both
  doors; at the switch so are steps 6a and 7.
- **Change the brief:** add to "Tests, red first":
  > New, seen failing first, for EACH door: (a) a window with words open and chart edits unsaved — the question;
  > Stay → the window still open with its words; Discard → through, the window closed (this is B13's re-point);
  > (b) for the switch to the member view: a template time focused → saved on 142, then the member view; that save
  > failing → the Retry note "…then switch to the member view.", the admin view kept, the window closed; a
  > pointer-down during the wait → no switch, nothing said.

### F7 — reading 3 can be "fixed" in a row the unconverted doors still refuse by
- **The brief says:** decide whether the switch back needs the Tracker's windows behind the cover closed.
- **True:** that row is `ui/guard.ts trackerWindowUp` (`!trackerCover() && …`), read by `whatIsOpen` — which the bell,
  the page door, the card and the Undo still refuse by until KR-4.
- **Harm:** dropping the cover test from the row makes those four doors refuse for a window nobody can see.
- **Change the brief:** add to that paragraph:
  > If you close them, do it in the switch's own closing (the bridge's `trackerCloseOpen()`), never by changing the
  > `trk` row's `open()` — KR-4's doors still refuse by it.

### F8 — small wording that invites a wrong move
- **"B4b … stay" (both door files):** `msq-guard-doors` B4b holds "`<id>` with an Input window open beside it: refused,
  and `<id>` still open" for every show-only row — these turn red. Change to: "B4b stays but for its 'an Input window
  open beside it: refused' lines, re-pointed (both closed, through)".
- **"Both doors' names join `NO_BLOCK_DOORS`":** there are three names. Change to: "`'pick'`, `'toMember'`, `'toAdmin'`
  join `NO_BLOCK_DOORS` (no KR-4 door uses any of the three — checked)".
- **D2827 B** sits in the plan's §5 table on the switch's row. Add: "D2827 B is KR-6's — not built here."
- **The door comments** (the numbered order above `pickSquadron` and `switchRoleView`, `pickRefused`'s and
  `pickWillAsk`'s) will be untrue. Add: "rewrite them to the new order in the same change; drop `pick.ts`'s unused
  `closeShown` import".

---

## Areas with nothing wrong

- **Names and places (area 1):** every function, file, set and label the brief names exists as said — `pickFrom`,
  `afterAsk`, `enterPicked`, `switchFrom`, `afterSwitchAsk`, `enterRoleView`, `landOwn`, `landAfterAsk`, `ownFirst`,
  `stepPage`, `closeOpen` and its seam, `closeThenEnter`, `trackerSwitchAskAtDoor`, `NO_BLOCK_DOORS` (empty), `krDoor`,
  the B-labels in both door files, G1's two clauses in `msq-guard-g` (l.411, l.423), 205's lines (approximate, right
  tests). The head commit and the KR-1b commit exist; the batch commit is an ancestor. "58 before" is right.
- **The entry checker:** needs no change; with the three names in the set it asks "is anything still open" at the
  entry, and `closeThenEnter` re-asks the guard before entering, so the leave is fresh after a wait. The switch's
  second entry (`enterSquadron` inside `enterRoleView`) falls in the same turn.
- **The window's chip:** `InputWindow.tsx CHIP_SWITCH` already carries `skip: ['inputedit', 'inputdlg']`; "left open"
  needs no code.
- **The Leave War hold:** the belt `enterSquadron(u, holdNow() === 'war', true)` is named; D4 pins it.
- **The keys' path:** the same `pick` as a press; the wait's key-down listener is added after the press's own key-down.
- **Every caller is a press** (`Shell`, `Drawer`, `SquadronMenu`, `InputWindow`, `UsersPanel`) — none calls a door from
  an effect, so the closing's `flushSync` is safe (the KR-2 report's warning).
- **Off limits:** the list matches the files; no KR-4 door shares a door name with KR-3's.
- **G1:** item 3 and the `GuardOpts` rule match §16.2.

Lower, for the walk's designers only: a pick from the ☰ list whose closing starts a save that then fails says the Retry
note with the menu still open (the menu decided to stay open before the door ran) — as a save-going refusal does today.
