# Build plan v3 — one unit for both counts, "new" by comparison (for Astra; his D4151, D4161–D4168, D4070)

> **Not yet taken in — round 13 (17 Dec 26, chat 451):** his D4200, D4201, D4202, D4203, D4204, D4205, D4206, D4207, D4208, D4209, D4210 (scheduler rulings page, §History and undo) restate D4196 and D4189 in full and narrow or extend others; where this plan follows one of those, the rulings page wins. This plan takes them before the blind reads of step (d).

> **Not yet taken in — round 12 (16 Dec 26, chat 448):** his D4189, D4190, D4191, D4192, D4193, D4194, D4195, D4196, D4197, D4198, D4199 (scheduler rulings page, §History and undo) replace D4049, D4076, D4131, D4132, D4134, D4137, D4146, D4151 and D4168 and narrow others; where this plan follows one of those, the rulings page wins. The plan takes them before the blind reads of step (d).

From `design.md` beside this file (sections cited as §n). High risk: the published record's pending count, new saved
data. Astra builds; a fresh Fable finds causes; Opus hosts and checks every result against the files.
v2's plan (`…/2026-12-15-c406-by-detail/design-v2/build-plan.md`) is kept by reference only where a step says so.

## Rules for every step

- Tests first, red, then the change. Every step ends building and green on its own tests.
- No step writes or reads the shared record of versions before the gate (after step 3).
- A step marked **review: yes** stops for a fresh blind read before the next starts (D4054, D4082); **review: no**
  is done when its tests pass.
- Nothing a person will see is built before its drawing is approved (D1625): the "New to you" difference list, the
  OIL cause line, the "no number" state.

## Step 0 — bring `main` in; measure speed first (D4162) — review: no

1. Bring `main` into the branch (v2 plan, Step 0, unchanged).
2. A speed harness, no product code: on a realistic busy week (the host supplies the size — rows, inputs, people),
   time (a) one save, (b) opening the week, on his PC and at phone speed, as the app is today. Then the same with a
   stand-in that adds, per save, one extra row holding (S1) the day's count slice and (S2) only the changed boxes,
   and at open one extra small read. Record bytes per version for both shapes.
3. Hand the numbers to the host for N1 (chat 436) and for him. **Pass mark:** no measurable added wait per save, no
   added wait before a week draws. Miss it → he is told before anything else is built (D4162).

Tests written first: none (a measurement). Output: a short table in the job's notes.

## Step 1 — the unit function, standing alone (§2) — review: yes

Why reviewed: everything after it counts through it, and it changes a live published count.

Write `aspectOf(addr)` (§2.2's table) and `unitsOf(base, now, di)` as pure functions beside `canonicalUnits`, not yet
called by anything. `canonicalDiff` is not touched.

Tests first (headless, on days made by hand), each asserting the number AND the boxes on the line:
- §2.4's fourteen worked numbers, one test each.
- A coverage test: every address `restore.ts dayKeys` can produce maps to exactly one item and one aspect (fails when
  a new field is added without a row in the table).
- Replacement pairing: one out + one in on one item = 1, seat and list; two out + one in = 2; with a move elsewhere
  paired first; a man swapped out to a seat elsewhere is still his own unit (`state/inputcount.test.ts`'s case).
- Written notes paired by id: swap = 1 (order); one reworded = 1; one added = 1.
- The invariant kept from today: the unit list is empty exactly when the diff is.

## Step 2 — pending switches to the unit function (§7) — review: yes

Why reviewed: hard to undo once an amendment has gone out in the new unit.

Tests first:
- **Golden, must stay byte-identical before and after:** `dayDelta` and the signature's `pd` on a fixed set of days
  (each kind of change in §2.4, an input change, an OIL change, a hide).
- Issued amendments: a record with stored `units` / `ukinds` reads the same number after the change; a record with
  neither reads its diff's length; a new amendment stores the new unit and `uv: 2`.
- Through the doors (browser): the day head, "To go out" tab and list, Amendments panel, "Discard N edits", the
  publish message each read the same new number for: a slipped flight (1), a meeting's time and remark (2), the only
  person replaced plus a start (2), the same with another staying (2).
- The input's when / what split: `inpWhenKey + inpWhatKey` covers exactly what `inpDetailKey` covers.

Change: `dayPendingItemsIn` groups through `unitsOf`; the one-person early return goes; `alIssue` stamps `uv: 2`;
the old grouping stays as a frozen function used only to list an unstamped issued amendment's lines, if the roll-call
finds a screen that re-derives them. Update `docs/engine-rules.md` "The pending count's unit" and
`docs/data-schema.md` / `data-model.md` (`uv`) in the same change. Existing tests that hold the old unit are listed,
each rewritten here with its ruling named (the builder greps `D109`, `D113`, `D736`, `D178` in test titles).

**Whether this step goes live by itself or waits for "new" is his choice (`open.md` Q5).** Either way it is built
here, behind nothing.

## Step 3 — the comparison engine on versions held in memory (§3, §4) — review: yes

Why reviewed: the rest depends on it.

Pure functions, fed by hand-made version lists; nothing saved:
`knownState(base, versions, pid)`, `itemBookmark(item, bookmarks, versions)`, `newUnits(pid, di)`, `weekNew(pid)`.

Tests first:
- §3.4's six properties (1–4 as property tests over generated edit sequences by two people).
- §3.3's table, one test per row.
- Signatures (§4.1): signed 1; signed then cleared 0 from blank; cleared after seen signed 1 per box; blank through a
  content change 0; a publish in between 0; signed after a publish 1.
- The issued version (§4.2): Unpublish 1; withdrawn and re-published 0; AL withdrawn 1; AL out 0.
- Round 11: V1 2, V2 1, V3 2, V4 Tue 1 / Thu 1, V5 1 each Mon–Fri and 1 for the week, V6 0, V7 1, V8 1 and 1.
- The walk's lessons (§7.11 of the bug-check order) that apply — the sizing step names them.

## THE GATE — nothing below starts until all three are true

1. Try N1 has passed and its storage shape (S1 or S2, §5.1) and clearing time are chosen from its numbers.
2. He has been told N1's save and open times and has not dropped "new" (D4162).
3. His answers to `open.md` are recorded.

If N1 fails or is too slow: go to **Branch H** below instead of steps 4–6.

## Step 4 — the shared record and the bookmark (§5) — review: yes

Why reviewed: new saved data; hard to undo.

Tests first:
- Every command that changes a day, an input, a calendar note or a day title writes exactly one version per changed
  record in the same save, with the signed-in person; a refused or rolled-back command writes none. (A checker over
  every registered command, as v2's step 1a did for history lines — reuse its harness.)
- A record's first version writes its "before" as version 0.
- `stateAt` rebuilds each test day exactly (digest equal) for S1 or S2 as chosen.
- "Mark all as seen" writes only the person's own row; a member can; nobody can write another's (`perms.ts`,
  `data-model.md` §11 together).
- Clearing: a version at or before the oldest live bookmark is kept; nothing newer than the margin is removed; a day
  whose base is gone shows no number.
- Undo and Redo each write versions by the person who pressed them.

Documents in the same change: `data-schema.md`, `data-model.md` (the versions table, the bookmark row),
`undo-contract.md`, `file-map.md`.

## Step 5 — the screens read the new count (§8) — review: no (walked instead)

Roll-call table first: every row of §8, a written has it / must not, because / MISSING.
Tests first, through the doors, for each row of §8; the old "new" count (`changesmodel.ts` 340–960 and its tests) is
deleted in this step, each test that held an old rule named and rewritten or removed with its ruling.
The speed harness of step 0 is run again on the finished build; its numbers go in the closing report.

## Step 6 — the OIL cause line (§6) — review: no — only after its mock-up is approved; dropped if it grows

Who last changed each OIL value; the per-day line and its late writer; the `oil-cause` unit; the pending line's
words. Tests first: his example (Ranger and Pike HO → FO, four boxes cleared) reads 1 new and, issued, 1 pending; the
four boxes add nothing; put back → per his answer to Q3.

## Branch H — only if the gate fails (design §9)

v2's plan, steps 1–4, with design §9's eight changes: the address table through `aspectOf`; people by net result;
the list-order unit; the end-date line; the OIL switches' addresses; a switch's child lines written from
`unitsOf(before, after)`; Sort all's per-list lines. Step 1 and Step 2 above are already done and are shared.
Review: yes after the address change, yes after the child lines (saved history shape).

## Checks at the end

FULL bug check (saved data, the published record): roll-call, a walk of the running app with Astra's and a fresh
Fable's scenarios combined, the four blind readers, the evidence sheet. Walk scenarios must include: handover with
every §2.4 case on a draft day and on a published day; two people editing one flight; Mark all as seen mid-edit; a
meeting moved by each person; an old week past the clearing time.

## Not in this build

History-line gaps that the count no longer needs on branch C (the red box, Info only, a programme row's reorder
write no line — [DRAFT-COUNT-PREEXISTING]) stay that item's own job. Dropping "new" (design §10).
