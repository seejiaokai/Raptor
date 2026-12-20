# Build plan v6 — one unit for both counts, "new" by comparison (for Astra; his D4161–D4167, D4190–D4195, D4197–D4199, D4202–D4210, D4290–D4295, D4070)

> **v6 supersedes v5's plan for round 14** (his D4290–D4295, 20 Dec 26; D4290 restates D4201 and D4292 restates
> D4200 — where moved text cites D4201 or D4200, the rule now stands as D4290 or D4292). Every step of v5's plan
> that round 14 leaves standing is here whole; what round 14 changed is marked **[v6: D…]**. What is new: the order
> of work around the speed trial (next section); step 4b's seen entries for a person's printed marks and their
> failing tests (D4291); step 5a's door rule, a test for every door with and without something new (D4290); the
> Undo left standing and redone (D4292); who last changed the brief setting (D4293 T7); the short OIL form (D4294).
> **No step waits for a question any more** — `open.md` holds nothing of his — **and no step waits for a drawing:**
> all seven are approved (D4295) and every step is checked against them. The scheduler rulings page, §History and
> undo, wins over any text here.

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

- **[v6 — replaces the host's holding note of 20 Dec 26] His D4290–D4295 are taken into every step below**
  (`../../2026-12-17-draft-count-round14-answers.md`). O1–O4 are answered A, T1–T14 stand as written, so no step
  waits for `open.md`.
- **[v6: D4295] Checked against the approved drawings, as it is built and after every fix** (D1424, D1494). The
  seven drawings DR1–DR7 are approved as drawn on the corrected round-14 page (version 1797756422-53b1, kept in
  `D:/raptor-work/493/page/`; `drawings-list.md` names each picture). Every step that draws anything runs the
  drawing check — each part's place, size, colour and text alignment against the drawing at his iPhone's and a
  desktop's size, every difference over about 2px listed with marked pictures side by side — red until each
  difference is fixed or he rules to keep it; beside the look by eye and the walk, never instead of them. A
  departure made on purpose is named to him with its picture and reason (D1424). A test holds each look-only
  choice and names D4295.

- Tests first, red, then the change. Every step ends building and green on its own tests.
- No step writes or reads the shared record of versions before the gate (after step 3). **[v6]** Step 3 itself now
  waits for the trial's result too (the order of work, below): the gate stands in front of it.
- A step marked **review: yes** stops for a fresh blind read before the next starts (D4054, D4082); **review: no**
  is done when its tests pass.
- Nothing a person will see is built before its drawing is approved (D1625). **[v6: D4295 — replaces v5's list of
  drawings still owed]** Everything this plan draws now has its approved drawing; `drawings-list.md` is the whole
  list and names the one each step is checked against. A new thing on screen that no drawing shows — a word, a
  mark, a state — is drawn and shown to him before it is built, as before.
- **[v4: D4189; v5: D4207] No number a person can see changes before the gate.** Steps 1–3 are built behind the one
  switch `UNITS_V2` (design §7), which ships OFF. With it off every number on every screen is today's. A test in
  every step holds that. **[v5]** Steps 7 and 8 change no number and do not wait for the gate (below).
- **[v4: D4195] One list of what may count** (design §4). No step adds a count for anything "pending" would not count
  on a published day. The never-count list — sign-off boxes, a publish, a withdrawal, an Undo or Redo of a publish,
  calendar notes, an input's documents, the LATE mark, the clearing notice — is held by a test through the doors in
  every step that draws a number (D4192, D4193, D4195, D4196, D4191). **[v5]** Two named exceptions, each with its
  own tests and no others: "new" also counts a standing withdrawal of the issue the person last marked seen **[v6:
  D4292]** or put out themselves, taken back by Withdraw or by Undo (D4200);
  "pending" also counts the brief setting and the kept warnings, which are never "new" (D4208). A day title joins
  the never-count list and writes no history line (D4203, D4210 P1).
- **[v5: D4202] Nothing marks seen but the press.** Every step that touches the window keeps a test that opening,
  reading and scrolling leave the person's row unchanged.

## The order of work — what waits for the speed trial and what does not (new in v6)

His answer of 20 Dec 26: *"run the speed trial first, as recommended"*. The trial — try N1 of [DB-LIMITS-TEST] — now
runs first in the database test's round 1 (it was in round 2). **It has no date.** If it passes, "new" is counted
by comparison (branch C); if it fails or is too slow, from grouped history (branch H) and **step 3 is not built**;
if neither is fast enough he may drop "new". So the steps that stand whatever the trial says come first:

| Order | Step | Waits for the trial? |
|---|---|---|
| 1 | **0** — bring `main` in; the speed harness | no — its numbers are the trial's input |
| 2 | **1** — the unit function | no — both branches and "pending" count through it |
| 3 | **2** — "pending" able to read it, behind the switch | no — the switch stays off |
| 4 | **6a, part 1** — who last changed each OIL setting and the brief setting; the clearing notice | no — saved data and a history entry, no count |
| 5 | **2b** — the printed day counted change by change, behind the switch (its brief line reads 6a part 1's record) | no |
| 6 | **7** — "Affects schedule · Everything" | no — changes no number, reads no versions |
| 7 | **8** — the calendar notes' history | no |
| 8 | **5a, part 1** — the door rule (D4290) | no — it asks only "is anything new to you here", which today's count answers; it changes which list a tap opens, never a number |
| — | **THE TRIAL'S RESULT** | |
| 9 if it passes | **3** the comparison engine → **4** the shared record and the bookmark → **4b** a person's printed marks and the seen entries → **5** the screens, the switch on → **5a, part 2** the button → **6a, part 2** and **6b** the OIL count and line | **yes — all of these** |
| 9 if it fails | **Branch H** (v2's steps with design §9's changes) → the switch on → **5a, part 2** → **6a, part 2** and **6b** | **yes**; steps 3, 4 and 4b are NOT built |
| 9 if he drops "new" | the switch on alone, in a change of its own (design §10) | yes |
| last | the checks at the end | — |

Steps 0–2b, 7, 8, 5a part 1 and 6a part 1 are the same code on every outcome, so nothing built before the result
is thrown away. **Do not start step 3 before the result** — it serves only a pass. Whether the early steps go live
before the rest is the host's call with him at "merge live"; none of them changes a number a person sees.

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
  both reordered = 2, one per list — **[v6: D4293 T3]** his rule now (v5 kept it as a test to flip): Hex reorders the
  in-time list and separately reorders traffic on the same wave → 2 in both counts.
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
line for the brief setting gains the affected flights — **[v6: D4295]** as drawn on DR5 (`brief-by`, `brief-long`;
`drawings-list.md` 5). **[v6: D4293 T7]** It also gains who last changed the setting and when, read from the small
record step 6a part 1 saves; tests first: Hex changes 1h30 → 1h45 and the five affected flights share ONE pending
line that reads "Hex · 09:12"; a setting last changed before the record existed shows the line with no name and
no time (`brief-anon`), never a guessed one; the line is never under "New to you" (D4208). `docs/engine-rules.md`
"The pending count's unit" in the same change.

## Step 3 — the comparison engine on versions held in memory (§3, §4) — review: yes

**[v6] Not started before the speed trial's result, and not built at all if it fails** (his answer of 20 Dec 26;
the order of work, above). It keeps its place in this file, ahead of the gate's text, only so that step numbers
and the references to them do not move.

Why reviewed: the rest depends on it.

Pure functions, fed by hand-made version lists; nothing saved:
`knownState(base, versions, pid)`, `itemBookmark(...)`, `newUnits(pid, di)`, `weekNew(pid)`.

Tests first:
- §3.4's properties (1–4 as property tests over generated edit sequences by two people; **[v4]** 5 as "the same
  function gives the same list for both counts"; 7 the never-count list; 8 the item bookmark never moves back; **[v5]** 9 no bookmark moves without the press
  (D4202); 10 nothing rests on an input the person deleted (D4206); 11, the button's number, is step 5a's;
  **[v6]** 12 and 13, the reach of a person's printed change (D4291), as property tests over generated Quals,
  posting and press sequences by two people; 14, the doors, is step 5a's).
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
  withdrawal → 0. **[v6: D4292 — his rules now; v5 kept these four as tests to flip]** An issue she put out
  herself, withdrawn by Hex and left → 1 (T5). Edits marked seen while pending, then issued as AL1 with nothing to
  press, then withdrawn → 0: "3 pending", no dot (T4). AL2 marked seen, AL2 then AL1 withdrawn → 1, the line "AL2
  withdrawn" opening to both (T6). His worked case in three tests: AL1 seen, withdrawn, a start changed, reissued →
  new 1; plus two people added unissued → heading "2 pending", "New to you" 3; out as AL2 unseen → "3 new". The
  unit never appears in "To go out" or in any pending number.
  **The Undo left standing, and redone (O3 A) — each a test written first:**
  (a) AL1 marked seen, Hex presses Undo on his publish and leaves it → new 1, heading "1 pending" with the dot,
  "New to you" one line "AL1 withdrawn", NEW; opened, it shows the Undo's entry; the start she had checked not new;
  (b) the same, then his Redo before she returns → 0, AL1 out again, nothing NEW;
  (c) the same as (a), she presses "Mark 1 as seen", then his Redo → 0, the day out again, nothing NEW;
  (d) Undo and Redo of a publish she never knew about, both missed → 0, both entries under "All changes" only;
  (e) her own Undo of her own publish → 0;
  (f) ORIG marked seen, Hex's Undo takes the original back → "1 new" on a draft, no pending;
  (g) (a) by the Withdraw button and (a) by Undo give the same count, the same heading and the same line;
  (h) a week's press made for Tuesday's change while Hex's AL1 is out on Monday, then AL1 withdrawn → Monday 1
  (the press covered Monday — "for the day or week").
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
  **[v6: D4291 — replaces v5's "Tuesday's press clears Tuesday only"] The reach of a person's printed change — the
  fourteen cases of design §4.3, each a failing test first, on hand-made versions:** (1) the same CAT on three
  published days, a press on Tuesday → 0, 0, 0 for her alone, "1 pending" on each, the week 3 → 0; (2) SXO also
  changed and shown only on Thursday → Tue 0, Wed 0, Thu 1 with the line naming the SXO alone; (3) CAT plus a SANS
  posting from Thursday → Tue 0, Wed 0, Thu 1, Fri 1, then a press on Thursday → Fri 0; (4) CAT changed again after
  the press → 1, 1, 1 reading "B → A"; (5) changed back after the press → 1, 1, 1; (6) Wednesday reissued between
  two presses → the same results as without the reissue; (7) a published day in a week not loaded at the press → 0
  when it is opened; (8) **a save that had not reached her screen** — Hex's B → A lands in the store before the
  press and after the list's position → 1, 1, 1 after the press; (9) two saves leaving Tuesday newly SANS and
  Thursday no longer SANS, a press on Tuesday → Thu still 1; (10) CAT marked on Tuesday and SANS marked on Friday
  → Thursday, showing both, 0; and a second press never brings back what a first cleared; (11) a press on Thursday
  naming CAT and SXO → Tue's and Wed's CAT 0; (12) her own change → 0 everywhere, pending 1; (13) the week's press
  → an entry for every mark on every `print` line listed; (14) a draft day and a day not listing him → 0, nothing
  written. Each also asserts nobody else's view changed and no "N pending" moved.
  **And the limit found beside it (design §4.3, `open.md` host row 15):** a CAT changed while Tuesday was a draft,
  Tuesday then published → 0 new for the CAT; a CAT changed before he was on Tuesday's issue, an amendment then
  adds him → 0 for his marks, 1 for the seat; a person who has never pressed on a newly published week → 0 for
  every Quals change made before that week went out; a CAT changed while Tuesday was out, Tuesday returned to
  draft and put out again → 1.
  **One test named so, easy to flip (`open.md` host row 14):** in case 2 Thursday's line names the SXO alone, not
  the CAT again.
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

**[v6] His answer of 20 Dec 26 (to chat 493): *"run the speed trial first, as recommended"* — N1 goes first in the
database test's round 1, straight after his sitting for the first look; it was in round 2. It has no date.** Step 3
serves only the branch where N1 passes: do not start it before N1's result. What is built before the result, and
what waits, is the table at the head of this plan.

1. Try N1 has passed and its storage shape (S1 or S2, §5.1) is chosen from its numbers. **[v4: D4198]** The clearing
   time is his: two weeks after the week ends.
2. He has been told N1's save and open times and has not dropped "new" (D4162).
3. **[v6 — replaces v5's "his answers to this folder's `open.md` — O1 before step 5a, O2 before step 4b — and his
   approval of the drawings"]** Nothing of his is owed: S10–S14 (D4206–D4209, D4292), O1–O4 (D4290–D4292), T1–T14
   (D4292, D4293) are answered and the seven drawings approved (D4295).

If N1 fails or is too slow: go to **Branch H** below instead of steps 3, 4, 4b and 5. **[v5]** Steps 5a, 6, 7 and 8
are built on either branch — **[v6]** 7, 8, 5a part 1 and 6a part 1 before the result, the rest after it.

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
  An input the person deleted has no entry after their next press. **[v6: D4291]** The same write carries the seen
  entries for people's printed marks (step 4b): only the owner can write them, and a member can.
- Clearing: a version at or before the oldest live bookmark is kept; nothing newer than the margin is removed; a day
  whose base is gone shows no number. **[v4: D4198]** A week's versions go two weeks after it ends; an input's stay
  while any week it covers is tracked.
- Undo and Redo each write versions by the person who pressed them.

Documents in the same change: `data-schema.md`, `data-model.md` (the versions table, the bookmark row),
`undo-contract.md`, `file-map.md`.

### Step 4b — a person's printed marks as a versioned record, and the seen entries (§4.3, D4194, D4291) — review: yes

**[v4]** Why its own step, and reviewed: it is the one place this job writes from another area's commands (the Quals
page, Admin → Users). Open the People & accounts rulings page first. Tests first: each command that changes a mark
`peopleAttrsNow` compares writes one version, with who; a command that changes nothing printed writes none; a rename
writes none (the label updates at once and is not a printed mark — D4194). Nothing in what a Quals change does to
sign-offs or to the issued print is touched. **[v5: D4205]** The posting commands are in scope too — "posted out" is
one of a named person's printed marks — and SANS is compared as the day's own date reads it.

**[v6: D4291 — replaces v5's "`open.md` O2 is answered before this step: if he chooses one press for all days…"]**
He chose one press for all days, with its limits. This step now has three parts, each with its tests first.

*The record (design §4.3, §5.1 record 4).* Its body is the five undated values and the list of SANS date runs.
- For a set of people covering every shape — never SANS; SANS from always; SANS from a date; an ended stretch; a
  SANS posting saved for a date ahead; a posting moved later; a posting taken back; a hand tick after a posting —
  and every date across six weeks: "is this date inside a run" equals `sansOnP(p, date)`.
- The checker over every registered command (v2's step 1a harness) asserts a version is written wherever `attrsOf`
  answers differently for any date before and after the command — so the Leave War's posting command (`lw.postout`:
  set, moved, taken back, outcome changed), which changes no field of the person while the posting waits, cannot
  be missed — and none where it answers the same.
- The posting's own run on its date writes a version by nobody; no day's SANS print changes across it, and nothing
  is new to anyone for it.
- Each version of the day's issue carries the ids of the people that issue lists; a publish, an amendment that adds
  or removes a person, and a withdrawal each give the right list.

*The seen entries (design §4.3 "Marking across days", §5.2).* Through the store, two signed-in people:
- the fourteen cases of step 3 again, now through `changes.seen` and the saved row — the same numbers;
- the row after each press holds an entry only for the marks the pressed list named, at the list's position; a
  press on a list that shows no `print` line writes none; nobody can write another person's entries;
- an entry never moves back: a press at an older position (a stale tab) leaves a newer entry as it is;
- a SANS entry holds the date runs the line's value read on, and only those (case 9).

*Ageing (design §5.5).* With a clock handed in:
- a SANS entry whose last date is in a week more than two weeks past is gone after the owner's next press; one
  reaching further back is cut to the oldest tracked week;
- an entry older than the oldest version kept of that person's record is ignored on read — the day shows what its
  own bookmark gives, never a guessed number — and is gone after the next press;
- a deleted person's entries are gone after the next press;
- a person's versions older than the earliest moment any tracked day first went out with him are cleared, and
  every count is the same before and after the clearing.

Documents in the same change: `data-schema.md` and `data-model.md` (the record's body, the row's third map, the
ids on the day's issue), `docs/engine-rules.md`.

## Step 5 — the screens read the new count; the switch goes on (§8) — review: no (walked instead)

Roll-call table first: every row of §8 **and of its [v4] table** — **[v6]** and its round-13 and round-14 tables — a
written has it / must not, because / MISSING.
Tests first, through the doors, for each row; the old "new" count (`changesmodel.ts` 340–960 and its tests) is
deleted in this step, each test that held an old rule named and rewritten or removed with its ruling.
**[v4: D4189; v5: D4207] `UNITS_V2` is turned on in this step's change and no other** — the heading's "pending" and
"new" change on the same day, the printed-day entries with them. (On Branch H the same switch is turned on in the
change that turns the grouped history count on; if he drops "new", in a change of its own.) The "off" tests of steps
2 and 2b are removed here with the old body's callers; the frozen old grouping stays for unstamped amendments.
**[v5: D4200]** The standing-withdrawal line is drawn in this step ("New to you", and NEW under "All changes") —
**[v6: D4295, D4292]** checked against DR4 (`drawings-list.md` 4), the Undo's picture `undo-a` included: the same
line whichever button took the issue back, opening to show which.
**[v6: D4291]** Roll-call rows added: every published day's gold dot and "New to you" list after a press on another
day (clears where the day showed only that person's marked change; stays where it shows more); Edit Schedule's
clock going 3 → 0; "N pending" unchanged on each — checked against DR5's `cat-before` and `cat-a`.
**[v4]** Screens that must show nothing new: a sign-off box (no gold dot, no NEW on its lines); View-only Sched's
issued face (History alone); a day past two weeks (History alone, "Mark N as seen" not offered).
The speed harness of step 0 is run again on the finished build; its numbers go in the closing report.

### Step 5a — the doors and "Mark N as seen" (design §14, D4290, D4202) — review: no (walked instead)

**[v6: D4290 — replaces v5's "Waits for: his approval of the drawing … and his answer to `open.md` O1"]** Nothing
is waited for: the door rule is his (O1 A, O4 A) and DR1 is approved. Two parts.

**Part 1 — the door rule. Built before the trial's result** (it asks only whether anything is new to the person
there; today's count answers that until the new one is live, and the same tests run again when it is).

One function, `doorTab`, is the only place a first tab is chosen; the chips (`ui/interactions.ts` 1113), the
Board's History button (`ui/SchedBoard.tsx` 789) and Edit Schedule's top clock (`ui/Shell.tsx` 457) all ask it.

Tests first, through the doors, phone and desktop — **every door, with and without something new:**

| Door | With something new to you there | With nothing new |
|---|---|---|
| A draft day's "N new" | opens "New to you" on its N lines | (no count: the day's History clock stands there) → "All changes" |
| A published day's "N pending" | gold dot showing → "New to you"; "12 pending" with 2 new lists the 2 | no dot → "To go out" on its N lines — Saber's own twelve changes, nobody else's |
| A published day's "N pending" just after "Mark N as seen" | — | the same tap now opens "To go out" |
| A published day with nothing pending and something new: "N new" | "New to you" | (History clock) → "All changes" |
| A day's own History clock, Edit Schedule and the Board | — | "All changes" on "Affects schedule" |
| A day's own History clock, View-only Sched's working draft | — | "All changes" on "Everything" |
| View-only Sched's issued face — the clock alone | (a member with something new on the working draft) still "All changes" on "Everything" | "All changes" on "Everything" |
| Edit Schedule's top clock | a number shows → the week's "New to you" | no number → the week's "All changes" on "Affects schedule" |
| History in the Scheduler Board's bar | that day has something new → "New to you" | "All changes" on "Affects schedule"; **also** when that day reads "N pending" with nothing new; the button's look is identical in both states (a picture compare) |
| Any clock of a week more than two weeks past | — (nothing there can be new) | "All changes", no number |
| A day whose number cannot be worked out | — | behaves as with nothing new |

And: no door, in any state, opens on a "New to you" that reads "Nothing new to you…" (design §3.4 property 14 — a
sweep over every door and state); no tap writes the person's row; the Board's button and the top clock still close
the window when it is open; a member's doors follow the same table for their own view.

**Part 2 — the button. Built with step 5 on Branch C, with the count's step on Branch H** — its number must be the
new "new".

Tests first, through the doors (phone and desktop):
- "Mark N as seen" is at the top of the list, above the first line, and stays in place while a long list scrolls
  (14 lines — **[v6: D4293 T12]** "Mark 14 as seen" in sight throughout); nothing remains in the window's foot for
  it.
- N is the number of lines in the list: 2 new → "Mark 2 as seen"; "12 pending" with 2 new → "Mark 2 as seen", and
  after the press "12 pending" with no dot; one change with five edits behind it → "Mark 1 as seen"; the week's
  window → the week's number.
- **[v6: D4293 T10]** Nothing new → no button and no greyed one; the tab, reached by tapping it, shows its empty
  line.
- **[v6: D4291]** The button names its own list's number even where the press also clears that person's change on
  other days: Tuesday reads "Mark 1 as seen", and after it Wednesday's and Thursday's dots are gone too.
- After the press: NEW marks, the day's gold dots and "N new" gone; nobody else's view changed.
- **D4202:** open each day and the week through every door, scroll every list to its end, wait, close → the
  person's row is byte-for-byte unchanged and every count is as before. A search test: `changes.seen` is called
  from this button's handler only.
- No separate read button exists on any heading (a search of the heading builders).
- A member: the same door and button, own view only. View-only Sched's issued face: no count.
- Keyboard: the button is reachable by Tab before the list; Enter and Space press it.

Roll-call: every place design §8 lists that draws a count or opens the window — has it / must not, because /
MISSING.

## Step 6 — the OIL line (§6, D4191, D4294) — review: no — its drawing approved (D4295, DR6)

**[v4: D4191] Split in two; only 6b can be dropped.**

- **6a — the notice and the count (required). [v6] In two parts.**
  - **Part 1 — built before the trial's result: the saved "who last changed" and the clearing notice.** The small
    record of design §6: for the brief setting and each value OIL reads, the person and time of the save that last
    moved it, written by `settings.rules` itself (**[v6: D4293 T7]** the brief setting is new here; D4191 for OIL).
    Tests first: Hex saves "Full day of OIL" 6h 01m → 4h → the record names Hex and the time for that setting only;
    a save that moves two settings names both; a save that changes neither leaves the record as it was; Undo puts
    the earlier name and time back; a setting never changed since the build reads blank; a squadron's admin only
    (the gate's existing rule, re-asserted); the `rules` record is kept while this part holds anything, though
    every value is back at standard. Then the clearing notice on each day a Logic change cleared signatures,
    written late if the week was closed, never NEW. `data-schema.md` and `data-model.md` in the same change.
  - **Part 2 — after the result, with the count's step: the `oil` unit.** Tests first: his example (Ranger and Pike
    HO → FO, four boxes cleared) reads 1 new and, issued, 1 pending; the four boxes add nothing; the notice is
    listed and never NEW; put back before she looks → 0, both edits in "All changes", no second notice; two changes
    → two entries, 1 new; still 1 new after the day is signed and published again.
- **6b — the fuller line (low priority; dropped if it costs more than expected).** Each person's OIL before → after,
  the setting's old and new value, on the counted line. **[v6: D4294 — replaces v5's "if dropped, 6a's line carries
  the notice's words and 'OIL changed'" as the whole of the short form]** If dropped, the short form shortens the
  notice only. Tests first, for the short form: "New to you" and "All changes" show the clearing notice with "OIL
  changed" added and NO list of people; **"To go out" still shows Ranger HO → FO and Pike HO → FO, each on a row of
  its own, under one change — "1 pending"** (today's rows, unchanged — `ui/pendlist.ts` 562); a day nobody had
  signed shows the earnings change with no clearing notice; the counts are the full form's in every case of 6a
  part 2. **[v5: D4210 P7]** One more test in 6a part 2: the boxes clear and nobody's earned OIL changes → the
  notice in history, 0 new, 0 pending. Both forms are checked against DR6 (`drawings-list.md` 6; the short form's
  pictures `short-draft`, `short-unsigned`, `short-pub`, `short-out`).

## Step 7 — "Affects schedule · Everything" (design §15, D4204) — review: yes (after the stamp)

**[v5]** Changes no number, reads no versions: it does not wait for the gate. **[v6: D4295]** Its drawing is
approved (DR2, `drawings-list.md` 2) and the build is checked against it. Why reviewed: a new stamp on every saved
history line, and lines hidden by default.

Tests first:
- **Every writer declares a class:** the checker over every registered command (v2's step 1a harness) fails a
  history line written without its stamp — the page it belongs to, and whether it affects the schedule.
- The table of design §15, one test per row, through the window: each kind of line is listed under the view the
  table says, and every "Affects schedule" line is also under "Everything".
- Quals: a CAT, seat, AAR or SC change is under "Affects schedule" on the day it was made, with a draft Tuesday
  open; another tick is under "Everything" only. A test fails when a check in `validate.ts` reads a qualification
  column the list does not name. **[v6 — the list, checked in the code]:** CAT, seat, the ground-crew flag, SANS,
  SXO, "posted out", and the ticks DAAR, NAAR (their instructor state too), SC DAY, SC NIGHT → "Affects schedule";
  Management, Scheduler, NVG, IMC, TF and any column a squadron adds → "Everything" only. One test per column.
- **[v6: D4293 T9]** A callsign change, a person added to the roster and a person deleted are under "Affects
  schedule".
- OIL: an award by hand → "Everything" only; an OIL day off → "Affects schedule".
- Undo and Redo sit in the view of the change they reverse.
- Where each page starts: Edit Schedule and the Scheduler Board "Affects schedule"; View-only Sched "Everything";
  the choice holds while the window is open and returns to the page's start when it is opened again. **[v6: D4293
  T1, T8]** Both his rules now; and the number on the "All changes" tab counts the lines of the view shown — 17
  under "Everything", fewer under "Affects schedule", for the same week.
- **[v6: D4290]** With nothing new to you, the Board's History button and Edit Schedule's top clock land on this
  tab, on "Affects schedule" (step 5a part 1's tests, run here against the real choice).
- Keyboard: Tab reaches the choice; the arrow keys switch it.
- Nothing else moves: "N new", "N pending", the "New to you" list and "To go out" are identical under either view;
  the record itself is unchanged (the same rows before and after switching).
- A property test: every history line a counted unit rests on is in "Affects schedule".
- A line with no stamp (kept before this build) is shown under "Affects schedule" unless its fields prove otherwise.
- A member on View-only Sched sees the same choice, read only.

Documents in the same change: `data-schema.md` (the stamp), `file-map.md`, `docs/word-list.md` (the two labels).

## Step 8 — the Inputs calendar notes' history (design §16, D4203) — review: no

**[v5]** Changes no number; does not wait for the gate. **[v6: D4295]** Its drawing is approved (DR7,
`drawings-list.md` 7). It replaces the calendar-note part of v2's listing work (v4's "Not in this build" note).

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
- **[v6: D4293 T11]** ONE save that rewords Monday's note to "Room 2" and moves it to Wednesday (no door does this
  today, so the test makes the change through the command layer): the rewording is listed on Monday, the move on
  Monday and on Wednesday. Today both lines would be dated Wednesday (`noteLines` dates every line of a change by
  the record after it).
- **[v6: D4293 T14]** The moved line's dates read "Mon 13 Jul → Wed 15 Jul" in the window, on both days, at phone
  and desktop — never "2026-07-13 → 2026-07-15".

Change: `noteLines` gives the move line the day it left and every line the note's id; nothing is added for titles
or order (v2's lines L7–L9 are not built). **[v6]** A words line written in the same change as a move is dated the
day the note left; the window draws the moved line's two dates through the same date words every other line uses.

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
**[v6: D4291 — the reach of a person's printed change, on this branch; tests first, through history lines only:**
the four tests of design §4.3's branch H rule, then the same cases as step 3 — (1) the same CAT on three days, a
press on Tuesday → 0, 0, 0, "1 pending" on each; (2) an SXO line that only Thursday counts → Thu 1 after
Tuesday's press, listing that line alone; (3) CAT plus a SANS posting from Thursday → **Tuesday never counts or
lists the posting's line**, and after Tuesday's press Thu 1, Fri 1; (8) a line written after the list's position
is not marked by the press → 1, 1, 1; a posting line (`fld: 'posting'`) counts although it is not a Quals line; a
moved posting counts only on the dates between its two dates; "posted out" does not count on a day where he is
only one of a crowd; a Quals line written while the day was a draft does not count on it after it is published.
Nothing new is saved for any of it.**]** **[v6: D4292]** Item 14's tests are step 3's, the Undo cases (a)–(h)
included. **[v6]** Design §9's items 18–20: both lists reordered 2 (D4293 T3); the doors (step 5a part 1); the
brief setting's who and when (step 6a part 1).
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
its approved drawing. **[v6]** And: every door of step 5a's table pressed with and without something new, on Edit
Schedule, the Scheduler Board and View-only Sched, as an admin and as a member, phone and desktop — the walker
names the list that opened each time; one person's CAT changed with three published days open, marked on Tuesday,
then every heading, the week's clock and each day's two lists read; the same with a SANS posting saved from
Thursday; the CAT changed again, and changed back, after the press; a second person's save made between the list
being drawn and the press, with a person's printed change in it; a day in another week opened after the press;
AL1 marked seen then taken back by Undo and left, then redone, by a second person; an amendment she put out
herself withdrawn by the other; the brief setting changed by a named person, its line read under "To go out"; the
short OIL form with "To go out" open beside "New to you". **The whole build is compared with DR1–DR7 picture by
picture at phone and PC size (D4295, D1494), each difference listed for him.**

## Not in this build

History-line gaps that the count no longer needs on branch C (the red box, Info only, a programme row's reorder
write no line — [DRAFT-COUNT-PREEXISTING]) stay that item's own job. Dropping "new" (design §10). **[v4]** The
calendar notes' history listing (ids on lines, the date notes — D4193, D4199 S9) is v2's listing work and is needed
on both branches; it no longer has any count riding on it, so it can be built and checked apart from steps 3–5 —
**[v5: D4203]** and is now step 8, smaller: ids on lines and the move on both days, no date notes. **[v5]** Also not
in this build: a Leave War History (H3, dropped — [HIST-PER-PAGE]); recording a member's own bid, Tracker results,
account changes or general Logic settings (D4204); a "scrolling counts as seen" of any kind (D4202); v2's lines L7,
L8 and L9 (D4203).
