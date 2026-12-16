# Build plan v4 — one unit for both counts, "new" by comparison (for Astra; his D4161–D4167, D4189–D4199, D4070)

> **v4 supersedes v3's plan for round 12** (his D4189–D4199, 16 Dec 26). Every step of v3's plan that round 12 leaves
> standing is here whole, moved from `../design-v3/build-plan.md`; what round 12 changed is marked **[v4: D…]**. The
> scheduler rulings page, §History and undo, wins over any text here.

From `design.md` beside this file (sections cited as §n). High risk: the published record's pending count, new saved
data. Astra builds; a fresh Fable finds causes; Opus hosts and checks every result against the files.
v2's plan (`…/2026-12-15-c406-by-detail/design-v2/build-plan.md`) is kept by reference only where a step says so.

## Rules for every step

- Tests first, red, then the change. Every step ends building and green on its own tests.
- No step writes or reads the shared record of versions before the gate (after step 3).
- A step marked **review: yes** stops for a fresh blind read before the next starts (D4054, D4082); **review: no**
  is done when its tests pass.
- Nothing a person will see is built before its drawing is approved (D1625): the "New to you" difference list, the
  OIL line, the "no number" state.
- **[v4: D4189] Nothing a person can see changes before the gate.** Steps 1–3 are built behind the one switch
  `UNITS_V2` (design §7), which ships OFF. With it off every number on every screen is today's. A test in every step
  holds that.
- **[v4: D4195] One list of what may count** (design §4). No step adds a count for anything "pending" would not count
  on a published day. The never-count list — sign-off boxes, a publish, a withdrawal, an Undo or Redo of a publish,
  calendar notes, an input's documents, the LATE mark, the clearing notice — is held by a test through the doors in
  every step that draws a number (D4192, D4193, D4195, D4196, D4191).

## Step 0 — bring `main` in; measure speed first (D4162) — review: no

1. Bring `main` into the branch (v2 plan, Step 0, unchanged).
2. A speed harness, no product code: on a realistic busy week (the host supplies the size — rows, inputs, people),
   time (a) one save, (b) opening the week, on his PC and at phone speed, as the app is today. Then the same with a
   stand-in that adds, per save, one extra row holding (S1) the day's count slice and (S2) only the changed boxes,
   and at open one extra small read. Record bytes per version for both shapes. **[v4]** The slice is smaller than
   v3's: no sign-off names, no issued-version pointer, no calendar notes, no day title (D4192, D4196, D4193, D4195);
   it gains a person's printed marks, written only by Quals and People changes (D4194).
3. **[v4: D4198]** Size the keep time from his figure, not the agents': versions are kept for the weeks still
   tracked — the loaded week, those ahead, and two weeks back. Record the bytes that is for a squadron of about 60
   people (his figure), and the size of one person's bookmark row with its per-input entries (design §3.2).
4. Hand the numbers to the host for N1 (chat 436) and for him. **Pass mark:** no measurable added wait per save, no
   added wait before a week draws. Miss it → he is told before anything else is built (D4162).

Tests written first: none (a measurement). Output: a short table in the job's notes.

## Step 1 — the unit function, standing alone (§2) — review: yes

Why reviewed: everything after it counts through it, and it changes a live published count.

Write `aspectOf(addr)` (§2.2's table) and `unitsOf(base, now, di)` as pure functions beside `canonicalUnits`, not yet
called by anything. `canonicalDiff` is not touched.

Tests first (headless, on days made by hand), each asserting the number AND the boxes on the line:
- §2.4's fourteen worked numbers, one test each, **and [v4] the round-12 numbers added under them** (in-time and
  traffic lines, stores on four jets, an area and its time, a scheduler-only note, a note made public).
- A coverage test: every address `restore.ts dayKeys` can produce maps to exactly one item and one aspect (fails when
  a new field is added without a row in the table).
- Replacement pairing: one out + one in on one item = 1, seat and list; two out + one in = 2; with a move elsewhere
  paired first; a man swapped out to a seat elsewhere is still his own unit (`state/inputcount.test.ts`'s case).
- Written notes paired by id: swap = 1 (order); one reworded = 1; one added = 1.
- **[v4: D4197] In-time and traffic lines (§2.2a):** two lines changed = 2, each showing old → new; one line changed
  = 1; a line inserted above two unchanged lines = 1, not 3; a line removed = 1; the same lines reordered = 1; a
  rename plus one in-time line = 2; rename plus night = 1; a whole wave added = 1 whatever its lines; the same for
  traffic. And: the stored diff still holds ONE `it:` entry for the wave (the grouping opens it; nothing stored
  changes).
- The invariant kept from today: the unit list is empty exactly when the diff is.

## Step 2 — pending is ABLE to read the unit function, behind the switch (§7) — review: yes

Why reviewed: hard to undo once an amendment has gone out in the new unit.

**[v4: D4189] This step no longer changes what anyone sees.** v3 left "live now or with new" to him (its Q5); he
chose: built now, switched on only with comparison.

Tests first:
- **Golden, must stay byte-identical before and after, switch on or off:** `dayDelta` and the signature's `pd` on a
  fixed set of days (each kind of change in §2.4, an input change, an OIL change, a hide, two in-time lines).
- **Switch off (the shipped state):** every reader in design §8 gives today's number for a slipped flight (3), a
  meeting's time and remark (1), the only person replaced plus a start (1), two in-time lines (1); an amendment
  issued stores today's unit and no `uv`.
- **Switch on (test builds only):** through the doors (browser) the day head, "To go out" tab and list, Amendments
  panel, "Discard N edits" and the publish message each read the same new number for: a slipped flight (1), a
  meeting's time and remark (2), the only person replaced plus a start (2), the same with another staying (2), two
  in-time lines (2); a new amendment stores the new unit and `uv: 2`.
- Issued amendments, either state: a record with stored `units` / `ukinds` reads the same number; a record with
  neither reads its diff's length.
- No reader reaches the old grouping except through the switch (a search test over the readers of §8).
- The input's when / what split: `inpWhenKey + inpWhatKey` covers exactly what `inpDetailKey` covers — less the
  documents and the LATE mark if they are in that key today (**unchecked**; they count in neither — D4195).
- **[v4: D4192]** a sign-off box signed, cleared, re-signed: pending 0, switch on or off (today's behaviour, now
  pinned).

Change: `dayPendingItemsIn` groups through `unitsOf` when `UNITS_V2` is on and through today's body when off; the
one-person early return goes in the "on" path only; `alIssue` stamps `uv: 2` only when on; the old grouping stays as
a frozen function. Update `docs/engine-rules.md` "The pending count's unit" (both states, and which is live) and
`docs/data-schema.md` / `data-model.md` (`uv`) in the same change. Existing tests that hold the old unit stay green
with the switch off; each gets a twin for "on", its ruling named (the builder greps `D109`, `D113`, `D736`, `D178`
in test titles).

## Step 3 — the comparison engine on versions held in memory (§3, §4) — review: yes

Why reviewed: the rest depends on it.

Pure functions, fed by hand-made version lists; nothing saved:
`knownState(base, versions, pid)`, `itemBookmark(...)`, `newUnits(pid, di)`, `weekNew(pid)`.

Tests first:
- §3.4's properties (1–4 as property tests over generated edit sequences by two people; **[v4]** 5 as "the same
  function gives the same list for both counts"; 7 the never-count list; 8 the item bookmark never moves back).
- §3.3's table, one test per row — **[v4]** including every row marked [v4].
- **[v4: D4192] Signatures:** v3's six signature cases are replaced by one rule, six ways: signed, signed then
  cleared, cleared after seen, blank through a content change, a publish in between, signed after a publish — each
  0. A start changed that clears four boxes — 1.
- **[v4: D4196] The issued version:** v3's four cases are replaced: Unpublish 0; withdrawn and re-published 0; AL
  withdrawn 0 (the reading in `open.md` S10 — one test, named so, easy to flip); AL out 0. His worked case in three
  tests: AL1 seen, withdrawn, a start changed, reissued → new 1; plus two people added unissued → heading "2
  pending", "New to you" 3; out as AL2 unseen → "3 new".
- **[v4: D4190]** Tue → Thu seen, moved back by hand: 1 and 1; a press on Tuesday clears both; a press on Thursday
  clears both; the week's press clears both; the same with Undo. Then the regression v3's formula had: she marks
  Thursday, moves the meeting to Friday herself, presses Thursday again — nothing she had marked comes back.
- **[v4: D4193]** a calendar note reworded, given a person, reordered, moved, deleted, undone, by either person: 0 on
  every day and for the week.
- **[v4: D4194]** on versions of a person's printed marks: CAT changed, the day published and printing it → new 1,
  pending 1; changed and changed back → 0; her own change → new 0, pending 1; a day not printing that person → 0; a
  draft day → 0; two people changed → 1 for the day.
- **[v4: D4195]** a document attached, the LATE mark changed, a scheduler-only note edited, by Hex: 1 — the note. The
  note made public: 1.
- **[v4: D4191]** OIL: setting lowered, Ranger HO → FO, four boxes clear → new 1 (not 5), issued → pending 1; put
  back before she looks → 0; two changes left standing → 1; a setting change that clears boxes but changes nobody's
  earnings → 0.
- **[v4: D4199]** S6: Tuesday's meeting extended through Wednesday → Wed 1, Tue 0; with a printed "till" that
  changes → Tue 1 too. S8: his take-off, her landing → 1, the line showing only 09:00 → 09:10.
- **[v4: D4198]** a day in a week that ended 14 days ago → still counted; 15 days → no number (a clock handed to the
  function, never read inside it). A bookmark written at the list's position, with a later save already in the
  store → that save still counts.
- Round 11: V1 2, V2 1, V3 2, V4 Tue 1 / Thu 1, V5 1 each Mon–Fri and 1 for the week, V6 0, V7 1, V8 1 and 1.
- The walk's lessons (§7.11 of the bug-check order) that apply — the sizing step names them.

## THE GATE — nothing below starts until all three are true

1. Try N1 has passed and its storage shape (S1 or S2, §5.1) is chosen from its numbers. **[v4: D4198]** The clearing
   time is his: two weeks after the week ends.
2. He has been told N1's save and open times and has not dropped "new" (D4162).
3. His answers to `open.md` are recorded — S10 and S11 at least; S12 before any fallback work; S13 before step 4b.

If N1 fails or is too slow: go to **Branch H** below instead of steps 4–6.

## Step 4 — the shared record and the bookmark (§5) — review: yes

Why reviewed: new saved data; hard to undo.

Tests first:
- Every command that changes a day or an input writes exactly one version per changed record in the same save, with
  the signed-in person; a refused or rolled-back command writes none. (A checker over every registered command, as
  v2's step 1a did for history lines — reuse its harness.) **[v4]** A command that changes only a sign-off box, only
  the issued pointer, only a calendar note, only the day's title, only a document or the LATE mark writes NO version
  (D4192, D4196, D4193, D4195) — the same checker asserts it.
- A record's first version writes its "before" as version 0.
- `stateAt` rebuilds each test day exactly (digest equal) for S1 or S2 as chosen.
- "Mark all as seen" writes only the person's own row; a member can; nobody can write another's (`perms.ts`,
  `data-model.md` §11 together). **[v4: D4198]** It writes the position the list was drawn from; the per-input
  entries with it; a position ahead of the store's newest is refused.
- Clearing: a version at or before the oldest live bookmark is kept; nothing newer than the margin is removed; a day
  whose base is gone shows no number. **[v4: D4198]** A week's versions go two weeks after it ends; an input's stay
  while any week it covers is tracked.
- Undo and Redo each write versions by the person who pressed them.

Documents in the same change: `data-schema.md`, `data-model.md` (the versions table, the bookmark row),
`undo-contract.md`, `file-map.md`.

### Step 4b — a person's printed marks as a versioned record (§4.3, D4194) — review: yes

**[v4]** Why its own step, and reviewed: it is the one place this job writes from another area's commands (the Quals
page, Admin → Users). Open the People & accounts rulings page first. Tests first: each command that changes a mark
`peopleAttrsNow` compares writes one version, with who; a command that changes nothing printed writes none; a rename
writes none (the label updates at once and is not a printed mark — D4194). Nothing in what a Quals change does to
sign-offs or to the issued print is touched.

## Step 5 — the screens read the new count; the switch goes on (§8) — review: no (walked instead)

Roll-call table first: every row of §8 **and of its [v4] table**, a written has it / must not, because / MISSING.
Tests first, through the doors, for each row; the old "new" count (`changesmodel.ts` 340–960 and its tests) is
deleted in this step, each test that held an old rule named and rewritten or removed with its ruling.
**[v4: D4189] `UNITS_V2` is turned on in this step's change and no other** — the heading's "pending" and "new" change
on the same day. The "off" tests of step 2 are removed here with the old body's callers; the frozen old grouping
stays for unstamped amendments.
**[v4]** Screens that must show nothing new: a sign-off box (no gold dot, no NEW on its lines); View-only Sched's
issued face (History alone); a day past two weeks (History alone, "Mark all as seen" not offered).
The speed harness of step 0 is run again on the finished build; its numbers go in the closing report.

## Step 6 — the OIL line (§6) — review: no — its mock-up approved first

**[v4: D4191] Split in two; only 6b can be dropped.**

- **6a — the notice and the count (required).** Who last changed each OIL value and when; the clearing notice on each
  day a Logic change cleared signatures, written late if the week was closed; the `oil` unit. Tests first: his
  example (Ranger and Pike HO → FO, four boxes cleared) reads 1 new and, issued, 1 pending; the four boxes add
  nothing; the notice is listed and never NEW; put back before she looks → 0, both edits in "All changes", no second
  notice; two changes → two entries, 1 new; still 1 new after the day is signed and published again.
- **6b — the fuller line (low priority; dropped if it costs more than expected).** Each person's OIL before → after,
  the setting's old and new value, on the counted line. If dropped, 6a's line carries the notice's words and
  "OIL changed".

## Branch H — only if the gate fails (design §9)

v2's plan, steps 1–4, with design §9's thirteen changes: the address table through `aspectOf` (in-time and traffic
lines one detail each); people by net result; the list-order unit; the end-date line; the OIL switches' addresses; a
switch's child lines written from `unitsOf(before, after)`; Sort all's per-list lines; **[v4]** signatures never
(D4192); the eligibility test in front of every line (D4195, D4196, D4193); a meeting marked as one thing (D4190);
the day's OIL by net result (D4191); Quals lines (D4194); two weeks (D4198). Step 1 above is shared. **[v4: D4189]
Step 2's switch stays OFF on this branch** unless he rules otherwise on `open.md` S12; "new" calls `unitsOf` for its
groups without it.
Review: yes after the address change, yes after the child lines (saved history shape).

## Checks at the end

FULL bug check (saved data, the published record): roll-call, a walk of the running app with Astra's and a fresh
Fable's scenarios combined, the four blind readers, the evidence sheet. Walk scenarios must include: handover with
every §2.4 case on a draft day and on a published day; two people editing one flight; Mark all as seen mid-edit; a
meeting moved by each person; an old week past the clearing time. **[v4]** And: his AL1 case end to end on Edit
Schedule, the Scheduler Board and View-only Sched (working draft and issued face); a meeting moved, seen, moved back,
marked from each day in turn; four boxes signed, cleared and re-signed with the count watched; a calendar note
reworded, dragged and deleted with every heading watched; a CAT changed on the Quals page with a published day
open; an OIL setting changed and put back; two in-time lines on a published wave; a save by a second person landing
between a list being drawn and "Mark all as seen" being pressed.

## Not in this build

History-line gaps that the count no longer needs on branch C (the red box, Info only, a programme row's reorder
write no line — [DRAFT-COUNT-PREEXISTING]) stay that item's own job. Dropping "new" (design §10). **[v4]** The
calendar notes' history listing (ids on lines, the date notes — D4193, D4199 S9) is v2's listing work and is needed
on both branches; it no longer has any count riding on it, so it can be built and checked apart from steps 3–5.
