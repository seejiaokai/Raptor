# Build plan v5 — one unit for both counts, "new" by comparison (for Astra; his D4161–D4167, D4190–D4195, D4197–D4210, D4070)

> **v5 supersedes v4's plan for round 13** (his D4200–D4210, 16–17 Dec 26; D4200 replaces D4196, D4207 replaces
> D4189). Every step of v4's plan that round 13 leaves standing is here whole, moved from
> `../design-v4/build-plan.md`; what round 13 changed is marked **[v5: D…]**, and the **[v4: D…]** marks are kept.
> v4's "Mark all as seen" is written "Mark N as seen" throughout (D4201); where moved text cites D4196 or D4189,
> the rule now stands as D4200 or D4207. New steps: 2b (the printed day, counted change by change), 5a (the one door),
> 7 ("Affects schedule · Everything"), 8 (the calendar notes' history). New file beside this one:
> `drawings-list.md`. The scheduler rulings page, §History and undo, wins over any text here.

> **v4 superseded v3's plan for round 12** (his D4189–D4199, 16 Dec 26). Every step of v3's plan that round 12 leaves
> standing is here whole, moved from `../design-v3/build-plan.md`; what round 12 changed is marked **[v4: D…]**. The
> scheduler rulings page, §History and undo, wins over any text here.

From `design.md` beside this file (sections cited as §n). High risk: the published record's pending count, new saved
data. Astra builds; a fresh Fable finds causes; Opus hosts and checks every result against the files.
v2's plan (`…/2026-12-15-c406-by-detail/design-v2/build-plan.md`) is kept by reference only where a step says so.

## Rules for every step

- **[round 14, 20 Dec 26] His D4290–D4295 stand over any text below that differs** (`../../2026-12-17-draft-count-round14-answers.md`): O1–O4 are answered A, so no step waits for `open.md` any more; **D4295** approves the seven drawings — the build is checked against them, phone and PC.

- Tests first, red, then the change. Every step ends building and green on its own tests.
- No step writes or reads the shared record of versions before the gate (after step 3).
- A step marked **review: yes** stops for a fresh blind read before the next starts (D4054, D4082); **review: no**
  is done when its tests pass.
- Nothing a person will see is built before its drawing is approved (D1625): the "New to you" difference list, the
  OIL line, the "no number" state — **[v5]** and the one door with "Mark N as seen", "Affects schedule ·
  Everything", the standing-withdrawal line, the printed-day lines, the calendar note's lines on their days.
  `drawings-list.md` is the whole list; each step below names the drawing it waits for.
- **[v4: D4189; v5: D4207] No number a person can see changes before the gate.** Steps 1–3 are built behind the one
  switch `UNITS_V2` (design §7), which ships OFF. With it off every number on every screen is today's. A test in
  every step holds that. **[v5]** Steps 7 and 8 change no number and do not wait for the gate (below).
- **[v4: D4195] One list of what may count** (design §4). No step adds a count for anything "pending" would not count
  on a published day. The never-count list — sign-off boxes, a publish, a withdrawal, an Undo or Redo of a publish,
  calendar notes, an input's documents, the LATE mark, the clearing notice — is held by a test through the doors in
  every step that draws a number (D4192, D4193, D4195, D4196, D4191). **[v5]** Two named exceptions, each with its
  own tests and no others: "new" also counts a standing withdrawal of the issue the person last marked seen (D4200);
  "pending" also counts the brief setting and the kept warnings, which are never "new" (D4208). A day title joins
  the never-count list and writes no history line (D4203, D4210 P1).
- **[v5: D4202] Nothing marks seen but the press.** Every step that touches the window keeps a test that opening,
  reading and scrolling leave the person's row unchanged.

## Step 0 — bring `main` in; measure speed first (D4162) — review: no

1. Bring `main` into the branch (v2 plan, Step 0, unchanged).
2. A speed harness, no product code: on a realistic busy week (the host supplies the size — rows, inputs, people),
   time (a) one save, (b) opening the week, on his PC and at phone speed, as the app is today. Then the same with a
   stand-in that adds, per save, one extra row holding (S1) the day's count slice and (S2) only the changed boxes,
   and at open one extra small read. Record bytes per version for both shapes. **[v4]** The slice is smaller than
   v3's: no sign-off names, no issued-version pointer, no calendar notes, no day title (D4192, D4196, D4193, D4195);
   it gains a person's printed marks, written only by Quals and People changes (D4194), **[v5]** and the day's issue
   — one number, written only by a publish, a withdrawal and their Undo or Redo (D4200).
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
  changes). **[v5: D4210 P2]** A line added and a line removed are now his rule, not a reading; in-times and traffic
  both reordered = 2 as designed (one per list) — one test, named so, easy to flip (`open.md` smaller point 3).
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

### Step 2b — the printed day, counted change by change (design §4.3, D4205, D4208) — review: yes

**[v5]** Why its own step, and reviewed: it changes a live published count and sits on what the four signatures
bind to. Behind the same switch; nothing a person sees changes while it is off.

Tests first:
- **Golden, byte-identical, switch on or off:** `warnDelta` still returns ONE `warn:<day>` entry with the same
  address and fingerprints, and `pd` is unchanged, on days where: one person's CAT differs; two people's; a CAT and
  SXO of one person; a named person posted out; the brief setting; a kept warning new, cleared, reworded; several
  at once. A day signed before the change keeps or loses its four boxes exactly as before.
- **Switch off:** each of those days reads "1 pending" (today's one entry).
- **Switch on:** D4205's nine cases, one test each, number AND lines: (1) Ranger's CAT 1; (2) his CAT and SXO 1,
  both named on his line; (3) Ranger's and Pike's 2, a line each; (4) Ranger posted out 1, still 1 with his CAT;
  (5) the brief setting 1, the line naming all five flights; (6) a kept warning new 1; (7) cleared 1; (8) reworded
  1, never 2; (9) three published days 1 each. Then: a CAT that also raises a kept warning 2; an edit worth one
  raising three kept warnings 4; rings and flags alone add nothing; a live qualification or currency warning adds
  nothing (D4208).
- The kept exceptions, each pinned: a deleted person not compared; a crowd-only person has no "posted out"; SANS on
  the day's own date; the single-act SANS-availability rule; a rename changes no count.
- One function feeds both: for every test day, the lines `pendlist.ts` draws are exactly the units counted.
- The fallback: an entry whose parts name nothing still reads 1, worded as today (a made-up snapshot).
- A new amendment stores the split number with `uv: 2`; the lines of a stamped issued amendment are rebuilt from the
  two issued snapshots either side of it.

Change: lift the three comparisons out of `pendlist.ts faceWords` into one engine function (design's `faceParts`)
that both the grouping and the list read; `unitsOf` opens the `warn:` entry through it when `UNITS_V2` is on. The
line for the brief setting gains the affected flights — **new words on screen: drafted by Opus, reviewed by a fresh
Fable (D2441), drawn first (`drawings-list.md` 5).** `docs/engine-rules.md` "The pending count's unit" in the same
change.

## Step 3 — the comparison engine on versions held in memory (§3, §4) — review: yes

Why reviewed: the rest depends on it.

Pure functions, fed by hand-made version lists; nothing saved:
`knownState(base, versions, pid)`, `itemBookmark(...)`, `newUnits(pid, di)`, `weekNew(pid)`.

Tests first:
- §3.4's properties (1–4 as property tests over generated edit sequences by two people; **[v4]** 5 as "the same
  function gives the same list for both counts"; 7 the never-count list; 8 the item bookmark never moves back; **[v5]** 9 no bookmark moves without the press
  (D4202); 10 nothing rests on an input the person deleted (D4206); 11, the button's number, is step 5a's).
- §3.3's table, one test per row — **[v4]** including every row marked [v4].
- **[v4: D4192] Signatures:** v3's six signature cases are replaced by one rule, six ways: signed, signed then
  cleared, cleared after seen, blank through a content change, a publish in between, signed after a publish — each
  0. A start changed that clears four boxes — 1.
- **[v5: D4200 — replaces v4's "AL withdrawn 0"] The day's issue:** a publish 0, by anyone, of anyone's signed day;
  Undo and Redo of a publish 0, separately and together; withdrawn and put out again unchanged 0. **A standing
  withdrawal:** AL1 marked seen, withdrawn and left → new 1 (the withdrawal), heading "1 pending" with the dot, the
  start she had checked not new; "Mark 1 as seen" → dot gone, "1 pending" stays. ORIG marked seen, AL1 issued and
  withdrawn unseen → 0 for the withdrawal, 1 for Hex's start. ORIG marked seen, the original taken back → "1 new"
  on a draft, no pending. No bookmark at all → 0. AL2 marked seen, AL2 and AL1 withdrawn → 1, not 2. Her own
  withdrawal → 0. An issue she put out herself, withdrawn by Hex → 1 (`open.md` smaller point 5 — one test, named
  so, easy to flip). Edits marked seen while pending, then issued as AL1 with nothing to press, then withdrawn → 0
  (smaller point 4 — likewise). His worked case in three tests: AL1 seen, withdrawn, a start changed, reissued →
  new 1; plus two people added unissued → heading "2 pending", "New to you" 3; out as AL2 unseen → "3 new".
  The unit never appears in "To go out" or in any pending number. AL1 marked seen, then taken back by Hex's Undo
  of his publish and left → 1, as the Withdraw button; his Redo → 0 (`open.md` smaller point 13 — one test, named so,
  easy to flip).
- **[v4: D4190]** Tue → Thu seen, moved back by hand: 1 and 1; a press on Tuesday clears both; a press on Thursday
  clears both; the week's press clears both; the same with Undo. Then the regression v3's formula had: she marks
  Thursday, moves the meeting to Friday herself, presses Thursday again — nothing she had marked comes back.
- **[v4: D4193]** a calendar note reworded, given a person, reordered, moved, deleted, undone, by either person: 0 on
  every day and for the week. **[v5: D4203, D4210 P1]** A day title set, changed or cleared: 0.
- **[v5: D4206]** Hex changes a meeting's remark, Saber deletes the meeting unseen → 0, and nothing of it under "New
  to you"; Hex deletes a meeting Saber had marked seen → 1 on the last day it covered; Saber edits a different box
  of a meeting that stays → Hex's remark still 1.
- **[v5: D4209]** Tuesday's meeting extended through Wednesday plus Tuesday's SODB start: 1 and 1; a press on
  Tuesday → both 0; another change on Wednesday still 1; a save after the list's position still 1.
- **[v4: D4194]** on versions of a person's printed marks: CAT changed, the day published and printing it → new 1,
  pending 1; changed and changed back → 0; her own change → new 0, pending 1; a day not printing that person → 0; a
  draft day → 0; **[v5: D4205]** two people changed → 2, a line each (v4 said 1 for the day); one person's CAT and
  SXO → 1; three published days → 1 each and 3 on the week's clock; the amendment out before she looks → still new;
  **[v5: D4210 P4]** the day returned to draft before she looks → 0 for the CAT. **[v5: D4208]** The brief setting
  and a kept warning new, cleared or reworded → new 0 in every state, before and after the amendment goes out.
  Tuesday's press clears Tuesday only (as designed; `open.md` O2 — one test, named so, easy to flip).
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

**[20 Dec 26] HIS ANSWER (20 Dec 26, to chat 493): *"run the speed trial first, as recommended"* — N1 goes first in round 1, straight after his sitting for the first look; it was in round 2.** Step 3 serves only the branch where N1 passes: do not start it before N1's result.

1. Try N1 has passed and its storage shape (S1 or S2, §5.1) is chosen from its numbers. **[v4: D4198]** The clearing
   time is his: two weeks after the week ends.
2. He has been told N1's save and open times and has not dropped "new" (D4162).
3. **[v5]** S10–S14 are answered (D4200, D4206–D4209). What must be recorded now: his answers to this folder's
   `open.md` — O1 before step 5a, O2 before step 4b — and his approval of the drawings each step names.

If N1 fails or is too slow: go to **Branch H** below instead of steps 4, 4b and 5. **[v5]** Steps 5a, 6, 7 and 8 are
built on either branch.

## Step 4 — the shared record and the bookmark (§5) — review: yes

Why reviewed: new saved data; hard to undo.

Tests first:
- Every command that changes a day or an input writes exactly one version per changed record in the same save, with
  the signed-in person; a refused or rolled-back command writes none. (A checker over every registered command, as
  v2's step 1a did for history lines — reuse its harness.) **[v4]** A command that changes only a sign-off box, only
  a calendar note, only the day's title, only a document or the LATE mark writes NO version (D4192, D4193, D4195) —
  the same checker asserts it. **[v5: D4200]** A publish, a withdrawal and the Undo or Redo of either write exactly
  one version of **the day's issue** (design §5.1 record 5) and none of the day's content slice.
- A record's first version writes its "before" as version 0.
- `stateAt` rebuilds each test day exactly (digest equal) for S1 or S2 as chosen.
- "Mark N as seen" writes only the person's own row; a member can; nobody can write another's (`perms.ts`,
  `data-model.md` §11 together). **[v4: D4198]** It writes the position the list was drawn from; the per-input
  entries with it; a position ahead of the store's newest is refused. **[v5: D4209]** The per-input entry is
  written for every input that covers the day, whether or not the day's list showed a line for it. **[v5: D4206]**
  An input the person deleted has no entry after their next press.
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
sign-offs or to the issued print is touched. **[v5: D4205]** The posting commands are in scope too — "posted out" is
one of a named person's printed marks — and SANS is compared as the day's own date reads it. `open.md` O2 is
answered before this step: if he chooses one press for all days, the person's row gains an entry per person whose
marks were listed, written as the per-input entries are.

## Step 5 — the screens read the new count; the switch goes on (§8) — review: no (walked instead)

Roll-call table first: every row of §8 **and of its [v4] table**, a written has it / must not, because / MISSING.
Tests first, through the doors, for each row; the old "new" count (`changesmodel.ts` 340–960 and its tests) is
deleted in this step, each test that held an old rule named and rewritten or removed with its ruling.
**[v4: D4189; v5: D4207] `UNITS_V2` is turned on in this step's change and no other** — the heading's "pending" and
"new" change on the same day, the printed-day entries with them. (On Branch H the same switch is turned on in the
change that turns the grouped history count on; if he drops "new", in a change of its own.) The "off" tests of steps
2 and 2b are removed here with the old body's callers; the frozen old grouping stays for unstamped amendments.
**[v5: D4200]** The standing-withdrawal line is drawn in this step ("New to you", and NEW under "All changes") — its
drawing first (`drawings-list.md` 4).
**[v4]** Screens that must show nothing new: a sign-off box (no gold dot, no NEW on its lines); View-only Sched's
issued face (History alone); a day past two weeks (History alone, "Mark N as seen" not offered).
The speed harness of step 0 is run again on the finished build; its numbers go in the closing report.

### Step 5a — the one door and "Mark N as seen" (design §14, D4201, D4202) — review: no (walked instead)

**[v5]** Waits for: his approval of the drawing (`drawings-list.md` 1) and his answer to `open.md` O1. Built with
step 5 on Branch C, with the count's step on Branch H — the button's number must be the new "new".

Tests first, through the doors (phone and desktop):
- A tap on "N new" and a tap on "N pending" each open the window for that day on "New to you"; neither tap writes
  the person's row. The History clock opens "All changes". The board's clock and the top-bar clock open as today.
- "Mark N as seen" is at the top of the list, above the first line, and stays in place while a long list scrolls
  (14 lines); nothing remains in the window's foot for it.
- N is the number of lines in the list: 2 new → "Mark 2 as seen"; "12 pending" with 2 new → "Mark 2 as seen", and
  after the press "12 pending" with no dot; one change with five edits behind it → "Mark 1 as seen"; the week's
  window → the week's number.
- Nothing new → no button, the tab's empty line. O1's answer, one test, named so.
- After the press: NEW marks, the day's gold dots and "N new" gone; nobody else's view changed.
- **D4202:** open each day and the week through every door, scroll every list to its end, wait, close → the
  person's row is byte-for-byte unchanged and every count is as before. A search test: `changes.seen` is called
  from this button's handler only.
- No separate read button exists on any heading (a search of the heading builders).
- A member: the same door and button, own view only. View-only Sched's issued face: no count.
- Keyboard: the button is reachable by Tab before the list; Enter and Space press it.

Roll-call: every place design §8 lists that draws a count or opens the window — has it / must not, because /
MISSING.

## Step 6 — the OIL line (§6) — review: no — its mock-up approved first

**[v4: D4191] Split in two; only 6b can be dropped.**

- **6a — the notice and the count (required).** Who last changed each OIL value and when; the clearing notice on each
  day a Logic change cleared signatures, written late if the week was closed; the `oil` unit. Tests first: his
  example (Ranger and Pike HO → FO, four boxes cleared) reads 1 new and, issued, 1 pending; the four boxes add
  nothing; the notice is listed and never NEW; put back before she looks → 0, both edits in "All changes", no second
  notice; two changes → two entries, 1 new; still 1 new after the day is signed and published again.
- **6b — the fuller line (low priority; dropped if it costs more than expected).** Each person's OIL before → after,
  the setting's old and new value, on the counted line. If dropped, 6a's line carries the notice's words and
  "OIL changed" — **[v5: D4210 P6]** now his rule: "OIL changed" is added to the clearing notice, no list of people,
  its words shown to him first either way. **[v5: D4210 P7]** One more test in 6a: the boxes clear and nobody's
  earned OIL changes → the notice in history, 0 new, 0 pending.

## Step 7 — "Affects schedule · Everything" (design §15, D4204) — review: yes (after the stamp)

**[v5]** Changes no number, reads no versions: it does not wait for the gate. It waits for its drawing
(`drawings-list.md` 2). Why reviewed: a new stamp on every saved history line, and lines hidden by default.

Tests first:
- **Every writer declares a class:** the checker over every registered command (v2's step 1a harness) fails a
  history line written without its stamp — the page it belongs to, and whether it affects the schedule.
- The table of design §15, one test per row, through the window: each kind of line is listed under the view the
  table says, and every "Affects schedule" line is also under "Everything".
- Quals: a CAT, seat, AAR or SC change is under "Affects schedule" on the day it was made, with a draft Tuesday
  open; another tick is under "Everything" only. A test fails when a check in `validate.ts` reads a qualification
  column the list does not name.
- OIL: an award by hand → "Everything" only; an OIL day off → "Affects schedule".
- Undo and Redo sit in the view of the change they reverse.
- Where each page starts: Edit Schedule and the Scheduler Board "Affects schedule"; View-only Sched "Everything";
  the choice holds while the window is open and returns to the page's start when it is opened again.
- Keyboard: Tab reaches the choice; the arrow keys switch it.
- Nothing else moves: "N new", "N pending", the "New to you" list and "To go out" are identical under either view;
  the record itself is unchanged (the same rows before and after switching).
- A property test: every history line a counted unit rests on is in "Affects schedule".
- A line with no stamp (kept before this build) is shown under "Affects schedule" unless its fields prove otherwise.
- A member on View-only Sched sees the same choice, read only.

Documents in the same change: `data-schema.md` (the stamp), `file-map.md`, `docs/word-list.md` (the two labels).

## Step 8 — the Inputs calendar notes' history (design §16, D4203) — review: no

**[v5]** Changes no number; does not wait for the gate; waits for its small drawing (`drawings-list.md` 7). It
replaces the calendar-note part of v2's listing work (v4's "Not in this build" note).

Tests first:
- Hex rewords Monday's note and moves it to Wednesday: Monday lists the rewording and the move; Wednesday lists only
  the move; the same for everyone; no "Note was on…" anywhere for a note.
- Each of the six kinds of line (added, taken away, words, moved, a person added, a person taken off) carries the
  note's id; the words of lines already written are unchanged.
- Ranger's account deleted: one line for each note he comes off (D337, D710).
- A day title set, changed or cleared; a day's notes reordered; the people in a note reordered: no history line, no
  count. A person added to a note in the same drag as a reorder: his line, nothing for the order.
- Undo and Redo of a note's change sit beside it.
- A moved meeting still takes its whole history, "Planning was on Tue 14 Jul" under the filing and the remark
  (D4199 S9 — the input's listing is untouched).
- Every calendar-note line is under "Everything" only (step 7).

Change: `noteLines` gives the move line the day it left and every line the note's id; nothing is added for titles
or order (v2's lines L7–L9 are not built).

## Branch H — only if the gate fails (design §9)

v2's plan, steps 1–4, with design §9's thirteen changes: the address table through `aspectOf` (in-time and traffic
lines one detail each); people by net result; the list-order unit; the end-date line; the OIL switches' addresses; a
switch's child lines written from `unitsOf(before, after)`; Sort all's per-list lines; **[v4]** signatures never
(D4192); the eligibility test in front of every line (D4195, D4196, D4193); a meeting marked as one thing (D4190);
the day's OIL by net result (D4191); Quals lines (D4194); two weeks (D4198). Steps 1, 2 and 2b above are shared.
**[v5: D4207 — replaces v4's "the switch stays OFF on this branch"] Step 2's switch is turned ON in the change that
turns this branch's "new" on** (S12 A). **[v5]** And design §9's items 14–17: a standing withdrawal (D4200) — with
the position of each day's last press saved in the person's own row, once the host has confirmed that is within
D4073; your own deletion settles the input (D4206); a meeting marked on any day it covers (D4209); nothing but the
press (D4202); a wave's lines added, removed, reordered (D4210 P2). Quals lines count once per person per published
day (D4205); the brief setting and kept warnings are never NEW (D4208). Steps 5a, 6, 7 and 8 are built on this
branch too.
Review: yes after the address change, yes after the child lines (saved history shape).

## Checks at the end

FULL bug check (saved data, the published record): roll-call, a walk of the running app with Astra's and a fresh
Fable's scenarios combined, the four blind readers, the evidence sheet. Walk scenarios must include: handover with
every §2.4 case on a draft day and on a published day; two people editing one flight; "Mark N as seen" mid-edit; a
meeting moved by each person; an old week past the clearing time. **[v4]** And: his AL1 case end to end on Edit
Schedule, the Scheduler Board and View-only Sched (working draft and issued face); a meeting moved, seen, moved back,
marked from each day in turn; four boxes signed, cleared and re-signed with the count watched; a calendar note
reworded, dragged and deleted with every heading watched; a CAT changed on the Quals page with a published day
open; an OIL setting changed and put back; two in-time lines on a published wave; a save by a second person landing
between a list being drawn and "Mark N as seen" being pressed. **[v5]** And: AL1 marked seen then withdrawn and
left, by a second person — the heading, the dot, the line, the press — and the same never marked seen; an original
taken back; the count tapped on a draft day and on a published day, with and without anything new; a long "New to
you" list scrolled to its end and closed without pressing, every count watched; "Mark N as seen" pressed on one
day of a meeting that covers three; a meeting deleted by the person taking over before looking at it; two people's
CAT, a posting out, the brief setting and a kept warning each changed with a published day open, "To go out" and
"New to you" read side by side; "All changes" switched between its two views on Edit Schedule, the Scheduler Board
and View-only Sched, as an admin and as a member, by tap and by keyboard; a calendar note reworded, moved, its
people reordered and a day title typed, with Monday's and Wednesday's lists read. Every new on-screen word against
its approved drawing.

## Not in this build

History-line gaps that the count no longer needs on branch C (the red box, Info only, a programme row's reorder
write no line — [DRAFT-COUNT-PREEXISTING]) stay that item's own job. Dropping "new" (design §10). **[v4]** The
calendar notes' history listing (ids on lines, the date notes — D4193, D4199 S9) is v2's listing work and is needed
on both branches; it no longer has any count riding on it, so it can be built and checked apart from steps 3–5 —
**[v5: D4203]** and is now step 8, smaller: ids on lines and the move on both days, no date notes. **[v5]** Also not
in this build: a Leave War History (H3, dropped — [HIST-PER-PAGE]); recording a member's own bid, Tracker results,
account changes or general Logic settings (D4204); a "scrolling counts as seen" of any kind (D4202); v2's lines L7,
L8 and L9 (D4203).
