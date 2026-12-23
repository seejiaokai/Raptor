# G1 ninth fix round — the blind code read (fresh Opus)

I read an exported copy of `128ab1b41` (branch `claude/msq-s1-guard-6ae5e1`), blind. I opened no other reader's report, no
blanked block and no folder the task line ruled out. I changed nothing in the copy and left nothing under `raptor-port/src`.

**Verdict: no findings.** Neither change opens a new way to lose typed work silently, to refuse a press that still
stands, or to let a person do, see or open anything their rights do not allow. Every new test fails before the fix and
passes after it, and each fails at the assertion it is meant to fail at. Three notes for the record follow (N1–N3); none
of them is a fault reachable today.

## How I checked
- I read the diff and, whole or in full context: `state/store.ts` (the landing, `pressDoor`, `ownOnto`, `setPage`,
  `ownFirst`, `ownSquadronFirst`, `stepPage`, `goneSince`), `state/pick.ts`, `state/doorwait.ts` (`discardFirst`,
  `closeThenEnter`), `ui/UsersPanel.tsx` (`mayEditOn`, `editOnHome`, `editOnPress`, `rowLocks`), `ui/adminopen.ts`,
  `ui/topstate.ts` (`openNotice`, `lineOpensNothing`, `planRow`, `postLine`, `openInputOnPage`), `state/belltap.ts`
  (`requestTap`), `leavewar/sync.ts` (`openWarAt`, `openNewPeriod`, `openInputWindow`, `openInputsPage`, the posting
  pass's delete), `leavewar/ui/sheetask.ts` (`askWarSwitch`), `state/person-delete.ts` (`deleteCutoff`, `applyDelete`),
  `ui/userslist-model.ts` (`listable`, `hasUsersRow`).
- **Tests after the fix (in rc10):** `msq-guard-fix8-stands.test.tsx` whole — 18 passed. `msq-guard-drops.test.tsx -t
  openNewPeriod` — 2 passed. `msq-guard-rollcall.test.ts -t G1-fix9` — 2 passed.
- **Tests before the fix:** in my own scratch copy (src plus config, node_modules linked, removed afterwards) I reversed
  only the two source hunks of `G1-DIFF.patch` (store.ts, UsersPanel.tsx) and kept the new tests:
  - item 1 "Add a person" + card + deleted → **fails**: `[u142, admin]` instead of `[u149, admin]` (Discard went to 142);
  - item 1 Tracker's question + deleted → **fails**: `[u142, false]` instead of `[u149, true]` (the chart edits dropped,
    142 picked);
  - item 1 save wait + deleted → **fails**: `unit u142` instead of `u149`;
  - item 1 control (not deleted) → passes;
  - item 2 covering period made while the card stands → **fails**: Help's report gone, the Leave War opened;
  - item 2 control (dates still free) → passes;
  - D11 Hunter on 150 (re-pointed) → passes before and after (its point, the landing a save stops, does not depend on
    the fix — correct);
  - D11 Ranger, Create refused → **fails**: `[null, u142, leavewar, null]` — before the fix a member's direct call took
    him to 142's Leave War and dropped his window.

## Task 1 — item 2: every caller that reaches `pressDoor` with no door while a press is already recorded this turn
`ownOnto` (`state/store.ts` 282–287) changes the reused door only when the caller hands a `still` or a `gone`. So the
question is which door-less callers hand either.

| Caller (door-less road to `pressDoor`) | What it hands | What the merge does |
|---|---|---|
| `ownPageRefused(p)` in `openAdminUsers`, `openWarAt` and `openNewPeriod` | nothing | none — the kept door comes back as before |
| `openAdminUsers` → `setPage('admin', pass)` with `pass = {}` (Quals' "+ Add person", the "Edit on 142 →" landing) | nothing | none |
| `openAdminUsers` / `openWarAt` / `openInputOnPage` / `openNotice` callers with `door: 'line' / 'bell' / 'card'` | a named door | not this road: a fresh door is built |
| `openNewPeriod` → `setPage('leavewar', { ...pass, still })` (HolidaysPanel's two buttons, `pass = {}`) | `still`, no `gone` | **the only caller the merge changes.** The kept door is the one its own `ownPageRefused('leavewar')` just recorded, `{ door: 'page', opts: {} }`, so the result `{ door: 'page', opts: { still } }` is exactly what a fresh door would have been. The `still` is now judged after the card (`ownFirst`), after a save wait (`ownFirst`, `landAfterAsk`), inside the landing's Tracker question (`landOwn` → `trackerSwitchAskAtDoor`), and before the closing — nothing extra refused, no `gone` run (it has none), the kept door's `gone` (none) not lost |
| `openInputWindow`, `openInputsPage`, Drawer and Shell page links, Login, WelcomeBack, probe bridge → `setPage(p)` / `setPage(p, {})` | nothing | none |
| `logout.ts` → `setPage('tracker', { discard })` | `discard` only | none; and it is called only where the Tracker is offered (same-squadron road), which never reaches `pressDoor` |
| `interactions.ts` → `setPage('leavewar', pass)` after `askWarSwitch` | `discard` at most | none; same-squadron road |
| `stepPage` (Undo / Redo) → `pressDoor(undefined, undefined)` | nothing | none |
| `setPage`'s own run again after its card (line 354) | the whole `o` | runs in the card's `.then`, a later turn: `PRESSED` is already cleared, so a fresh door with all of `o` is built |

So today the merge changes only `openNewPeriod`'s road, and there it only adds the check its own comment promises.
Explicit negatives: I found no caller whose `still` now wrongly refuses, no caller whose `gone` now wrongly runs, and no
kept door whose `gone` is now lost. Nothing in the code compares a door to `PRESSED` by identity, so returning a copy is
safe. The press's `then` travels unchanged, because `ownOnto` spreads `k`.

Rights: the merge can only add a check (`was() && own()`) or put the caller's own `gone` in place of the kept one, so it
cannot open anything a person's rights do not allow. Checked: `refuse` and `askDiscardAt` get the same opts as before plus
`still` and `gone`, which neither reads to grant anything.

## Task 2 — item 1: is a deleted man refused on every road?
`mayEditOn` (`ui/UsersPanel.tsx` 1086–1089) is read at:
- **the draw:** `editOnHome`, so the link is no longer drawn on a deleted man's row;
- **the first check:** `editOnPress`, line 1108;
- **the pick's `still`:** line 1116. `state/pick.ts` judges that at `pickFrom` (`goneNow`, before anything), after
  "Discard what you typed?" (`discardFirst` → `pickFrom` → `goneNow`), after a save wait (`pickFrom` again), inside the
  Tracker's question (`trackerAtDoor(u, () => stands(u, opts))`, before Save or Discard acts), after it (`afterAsk`),
  before the closing (`closeThenPick`), and after a save the closing started (`closeThenEnter`'s `stop`);
- **the landing:** `landed`, line 1109.

All five roads are covered. The three tests prove the card, the Tracker's question and the save wait, and each fails
without the fix.

Is anyone wrongly refused?
- **An archived man:** not turned away. `!man.archived` is not in the check, as before.
- **A man posted in or out today:** `homeOn(pid, todayIso()) === home` is unchanged. A posting whose outcome is
  "delete" marks him deleted only once it is due (`poDueNow` at today; `deleteCutoff` is today or later, and the pass
  runs only due postings). So a man with `deleted` set has truly left from today, and refusing him is right: he is on no
  list (`ui/userslist-model.ts listable`). An "overseas" posting archives him and is still allowed.
- **A placeholder (`special`):** placeholders are on no Admin → Users list (`listable`), so no link or landing is lost.

Other places that judge "this man still stands":
- `topstate.ts` `postLine` / `lineOpensNothing` (the posting line) already test `deleted` and `special`.
- `planRow` (the Plan line) tests `deleted`, `archived` and `special`, and the row itself (`hasUsersRow`).
- `rosterMatch` tests `special` and `archived`.
- `rowLocks` (line 1151) only greys boxes, on a row the draw closes once the man is deleted.
- The bell's access-request tap judges the request, not a man.

I found no other place with the gap.

## Task 3 — the tests
- **Item 1, three tests and a control** (`msq-guard-fix8-stands.test.tsx` ~311–392): each asserts its premise before the
  press or the answer — 149's Admin, "▸ 142" drawn, the link drawn, the card naming "Add a person", the Tracker's
  question, Ranger deleted with his home history unchanged, the card still standing, the pick waiting. Each fails before
  the fix at its own assertion (above). The deletion is a direct write of the four marks, `applyDelete`'s own, rather
  than a real `deletePerson`. That fits "a deletion coming in from another admin"; the real path also drops his account,
  which the check does not read.
  - The save-wait test's premise `UNIT === 'u149'` would also hold for a press refused outright. The control test, same
    set-up, reaching 142 shows the wait was real. Acceptable.
- **Item 2, test and control** (~401–437): the premises — 150 in view with his own pages 142's, the card standing, Help
  as typed, the covering period made — are all asserted. It fails before the fix for the right reason.
- **The re-pointed D11 test** (`msq-guard-drops.test.tsx` ~1203–1213): the re-point is sound. Ranger, a member, can no
  longer reach the "landing stopped by a save" point once his own `still` is judged, so Hunter, whose press stands, now
  carries it. The test still tells the cases apart: with no save refused it would land on 142. It is weaker than its
  neighbours: it asserts no premise that 150 is in view or that the card stood (`discardIfAsked` presses only if one is
  up) — see N3.
- **The new Ranger test** (~1214–1222) asserts the card stands before Discard, then that his window is still open and
  no ask is pending. It fails before the fix.
- **The roll-call scan** (`msq-guard-rollcall.test.ts` ~1762–1805) passes, and its own check — the merge taken out, a
  planted caller, half a merge — is real. It pins the exact source text of `ownOnto` and `pressDoor`, so a harmless
  rewording breaks it (tidiness 1).

## Notes — not findings (nothing reaches them today)
- **N1 — a merged door cannot tell which half failed.** At `state/store.ts` line 285, where both the kept door and the
  caller hand a `still`, the combined `was() && own()` runs one `gone`: the caller's where it has one, else the kept
  door's. A failure of the kept press's own `still` would then run the caller's `gone`, and the kept press's own `gone`
  (a bell line's "tap again") would be lost. The reverse also happens: the caller's `still` failing runs the kept door's
  `gone`. No caller today hands both on this road (table above). If one is ever added, judge the two in turn — the kept
  door's `still` first with its own `gone`, then the caller's with its own.
- **N2 — only `still` and `gone` are merged.** A door-less caller's `discard` (his answer), `skip` or `asks` is still
  dropped when the kept door is reused, as it was before this round. Today every such caller (logout's
  `{ discard }`, `interactions.ts`'s `pass`) runs only on the same-squadron road, which never reaches `pressDoor`. Worth
  a roll-call line if a caller ever hands them door-less on the other-squadron road.
- **N3 — test coverage.** Item 2 is proven on the card road only. Its `still` now also reaches the landing's Tracker
  question and the save waits, and no test covers those, though the code path is the same one item 1's tests cover for
  the pick. The re-pointed D11 Hunter test could assert `[UNIT, pageUnit('own')]` and that the card stood before
  `discardIfAsked`, as its new neighbour does.

## Tidiness note (filed, not fixed)
1. **Is anything in the changed lines more complicated than it needs to be?** Two things:
   - `ownOnto`'s one-line ternary for `still` (`was && own && was !== own ? … : own ?? was`) packs three cases into one
     expression. Three plain `if`s would read better.
   - The roll-call's `OWN_ONTO` pins the function's exact text, so the next tidy-up of these lines fails a test that is
     about behaviour. A behaviour test that hands a door-less `still` on a reused door would hold the same rule without
     the text pin.
2. **Is anything duplicated that should be shared?** `mayEditOn`'s "a current, not deleted, not special record" is the
   same rule as `userslist-model.ts listable`, written again. Calling `listable`, or `hasUsersRow(home, today, pid)`,
   would keep "has a row to open" in one body.
3. **Do the names and comments say what the code does?** Yes, on the whole. The `ownOnto` comment is accurate.
   `pressDoor`'s older comment above `PRESSED` still says the kept door is "the first ask's door", which the new
   paragraph then qualifies. Fine as it stands.
