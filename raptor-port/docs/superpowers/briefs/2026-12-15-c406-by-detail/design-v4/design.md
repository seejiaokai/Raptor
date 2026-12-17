# "N new" by comparison, one unit for both counts — design v4 (his D4161–D4167, D4189–D4199)

> **v4 supersedes v3 for round 12** (his D4189–D4199, 16 Dec 26). They replace D4049, D4076, D4131, D4132, D4134,
> D4137, D4146, D4151 and D4168 and narrow D4163, D4150 (R7, R16, R17, R24, R28, R31, R32), D3466, D4073, D4139,
> D4165, D170, D4047 and D3501. Everything of v3 that round 12 leaves standing is here whole, moved from
> `../design-v3/design.md`; each passage round 12 changed is marked **[v4: D…]**. v3's `answers.md` and `round11.md`
> stay where they are; §13 lists the rows of each that round 12 changes. The live rules are the scheduler rulings
> page, §History and undo — **it wins over any text here.**

v4 written 16 Dec 26 by a fresh Fable helper (Fable 5.2) for chat 448, from the brief
`raptor-port/docs/superpowers/briefs/2026-12-16-draft-count-round12-design-brief.md`. Only the four files of this
folder were written; nothing was built or run. Branch read: `claude/draft-count-handover-360`. v3 was written the same
day by another fresh Fable helper for chat 438; it reworked v2
(`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v2/design.md`). **Where a v2 section
still holds it is named, not copied.** Astra builds from `build-plan.md` beside this file; what stays his is in
`open.md` beside it.

A claim marked **(checked)** was read in the file and function named; **(unchecked)** was not. Checks marked
**(checked, v4)** were made in this pass; the others are v3's and were not re-opened.

## Round 12 in one table

| Ruling | What it changes here | Section |
|---|---|---|
| D4189 | The new "pending" grouping is built now behind a switch and switched on only together with "new" by comparison; the history fallback does not switch it on | §0, §7, §9 |
| D4190 | A meeting moved back after its move was marked seen: both days 1, marking either clears both — v3's item bookmark already did this; now his rule, not a reading | §3.2 |
| D4191 | An OIL setting put back: nothing new. Changed earnings count 1 new per day even if the fuller line is dropped. The clearing notice stays and counts nothing | §6 |
| D4192 | No sign-off box counts in either count, by either method. v3 §4.1 is deleted; the stored names leave the versioned slice | §4, §5.1 |
| D4193 | Inputs calendar notes never count in "new". They leave the unit table and the versioned records; their history listing stays | §2.2, §4, §5.1 |
| D4194 | Quals ticks, CAT and seat count in "new" only where they change what a published day prints | §4.3 |
| D4195 | "New" counts only what "pending" would count if the day were published: input documents, the LATE mark, the day's calendar title and "AL1 withdrawn" leave "new" | §4 |
| D4196 | Publishing, withdrawing, undoing or redoing a publish adds nothing. v3 §4.2 is deleted | §4, §3.3 |
| D4197 | Each changed in-time line and each changed traffic line of a wave that stays counts once | §2.1, §2.2 |
| D4198 | "New" is tracked until two weeks after the day's week ends; the bookmark holds the last change the person's screen showed | §3.2, §5.2, §5.5 |
| D4199 | S1, S3, S6, S8 confirm v3's readings; S9 confirms the listing of R41–R46 | §2.2, §3.3 |

## 0. The one idea

Today's pending count is `diff(last version issued, the day now)` run through one counting body
(**checked:** `engine/publish.ts dayPendingItemsIn`, which calls `engine/canonical.ts canonicalUnits`).
v3 makes "new" the same thing with a different starting point:

> **new(person, day) = units( what this person last knew of the day , the day now )**
> **pending(day) = units( the last version issued , the day now )**

`units` is ONE function for both (§2). "What this person last knew" (§3) is the day as it stood when they last
pressed "Mark all as seen", **plus every change they have made themselves since**. Anything that differs from that is,
by construction, someone else's doing — so no "who touched it last" test is needed for the count, and a change put
back (by Undo, by hand, by a switch pressed twice, by anyone) leaves no difference and counts nothing (D4163).

This one definition gives, with no special case: your own edit of the same box settles someone else's and a different
box does not (D4163); your own put-back shows nothing (D3466); a row you added whose start and end Hex filled reads 1
(D4165's note); the count follows a meeting you moved yourself (D4079); Hex's own move counts on the
day left and the day reached, his remark with it (D4147); "Mark all as seen" always clears (the known state
becomes the day as the person's screen showed it — D4198).

**[v4: D4195]** One more line fixes what may be compared at all:

> **"New" looks only at what "pending" would look at if the day were published.** Same records, same boxes, same
> units; only the base differs.

So nothing is "new only" any more except the base itself. A history line on its own is never a reason to count
(D4195).

Two branches, by his D4161–D4163:
- **Branch C (comparison)** — §2–§8. Only after try N1 of [DB-LIMITS-TEST] passes and its save and open times are
  acceptable (D4161, D4162). N1 exists on the local branch `claude/db-limits-test-398` (row N1 of
  `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-tries.md`, **checked** there by v3; **not on
  `origin/claude/db-limits-test-398` when v3 read it** — the host should confirm it was pushed).
- **Branch H (history fallback)** — §9. If N1 fails, or he keeps "new" but the shared record is too slow: v2's
  history count, with §2's groups.
- If neither is fast enough he may drop "new" and keep only the change history (D4162) — §10 says what is left.

**[v4: D4189] The unit function (§2) is one body, built now. It is switched on for "pending" and for "new" at the same
moment — when branch C goes live.** Until then today's pending count stays as it is on every screen. On branch H the
grouped history count for "new" does NOT switch the new pending count on (D4189's own words) — which leaves the two
numbers counting differently for good on that branch; `open.md` S12 puts that to him.

## 1. Words

- **Item** — a thing with its own hidden id: a wave, a flying line (formation) with its jets, a programme item, a duty
  block, a duty row, a sim row, a ground row, a written note on the schedule, a section note; an input (meeting,
  leave…); and per day: the hidden-warnings list, the day's OIL decisions, what the day prints of its people (§4.3).
  **[v4]** No longer items of either count: an Inputs calendar note and the calendar's day title (D4193, D4195), the
  sign-off boxes (D4192), the issued-version pointer (D4196).
- **Box** — one stored value of an item (one address of `canonical.ts canonicalContent`, by row id; one person on one
  place). **[v4]** A sign-off box is no longer a box of the count (D4192).
- **Unit** — one line of a count. §2.
- **Base** — the earlier state a count compares with: the issued snapshot for pending, the known state for new.

## 2. The unit function — one body for both counts (D4165, D4166, D4167)

`unitsOf(base, now, di)` replaces the grouping inside `canonicalUnits` and the input/people steps of
`dayPendingItemsIn`. The stored diff (`canonicalDiff`, `dayDeltaIn`) is NOT changed — only how its entries are
grouped into lines.

### 2.1 The rule

1. **A whole item added or removed: 1**, with everything on it (its children, its people, its times, its words).
   As today: `canonicalDiff`'s structure axis collapses to the top-most added or removed row (**checked:**
   `canonical.ts enumRows`, "ancestor-collapsing").
2. **A list put in a different order: 1 per list** — the rows of a section, the lines of a wave, the jets of a line,
   the people of one list place, the written notes of a day. (**[v4: D4193]** a day's calendar notes and the people
   on one calendar note are no longer lists of either count.)
   As today for rows and people lists (**checked:** `canonicalUnits`, `reordered`, the `move` entries); **new for the
   day's written notes**, which today compare by position (`dn:di.i` — **checked:** `canonical.ts` head comment "the
   positional note family") and so read 2 for a swap: v3 pairs them by their own `rid` (**checked:** `schema.ts Day.notes`
   — "each `{ rid?, t }` … rid minted at boot"). A list that only closes up behind someone who left adds nothing (as
   today).
3. **On an item kept:**
   - **who** — each person or placeholder put in, taken out or moved counts 1. A move between two places of the same
     day is 1 (the `reseat` pairing, unchanged). **After moves are paired, what is left on one item pairs one-for-one:
     one person out and one in on the same item is ONE replacement, both names on the line** — count
     `max(left, came)` per item, in a seat or a list alike, whoever else stays (D4166). Two people swapping two
     different seats are 2 (two moves, unchanged). The same people in a different order in one list is rule 2.
   - **when** — all of the item's changed time boxes together: 1.
   - **what** — all of the item's changed words and marks together: 1.
   - **[v4: D4197] line — on a wave that stays, each changed in-time line counts 1 and each changed traffic line
     counts 1.** They are not part of the wave's "when" or "what". The wave's name and night setting together are
     its "what": 1. Two formations' in-time lines changed in one wave: 2. A rename and one in-time line: 2. A whole
     wave added or removed is still rule 1 — once, with all its lines. How lines pair is §2.2a.
4. **Per-day aggregates stay as they are:** the day's OIL line (one, folded into the input that explains it —
   **checked:** `dayPendingItemsIn`, `oilMovedInputsOnly`); each warning hidden or flagged again that still applies
   (1 each — `hidePending`); the frozen face of an issued day (`warnDelta` — its people's printed CAT and seat now in
   both counts, D4194, §4.3); the Logic-values entry (`oilrv:` — §6).

### 2.2 Which box is "when" and which "what" — one table, `aspectOf(addr)`

From the address list in `engine/restore.ts dayKeys` (**checked**, lines 53–135) and the input's own fields.

| Item | when | what | who |
|---|---|---|---|
| Wave (`wl` + `standalone`/`noconf`) **[v4: D4197]** | — (each in-time line `it:` and each traffic line `tr:` is a unit of its own, aspect `line` — §2.2a) | label + kind (night) `wl:`, the two synthetic flags | — |
| Flying line = formation + its jets | `ff:….to`, `.ld`, `.br`, `.rl` (take-off, landing, brief, rally), area times `at:` | `ff:….cs` (callsign, cancel + reason, shift), `.msn`, areas `ar:`, each jet's `fr:` (remarks, cancel, red box, role, MAIN/SPARE, Flies) and stores `st:` | each seat |
| Programme item | `ap:….str`, `.end` | `ap:….prog` (name, cancel + reason, red box, Info only), `.sub`, `.rmks` | its who-list |
| Duty block | — | `dl:` (label, kind, flag) | — |
| Duty row | `dr:….str`, `.end` | `.role` (role, cancel, red box), `.rmks` | holder seat, extras list |
| Sim row | `sr:….str`, `.end` | `.label` (label, free-text who, cancel, red box), `.rmks` | FCP, RCP, passengers, extras |
| Ground row (not from an input) | `gr:….str`, `.end` | `.prog`, `.rmks` | name, extras |
| Written note / section note | — | its words; public or scheduler-only (`npub`) | — |
| Input (with the ground row it landed) | what the day prints of its times: start, end, dates, "till" | type, title, to, remarks, cancel, red box, Info only, F/O/A, OIL answer | each person (D736), one-for-one replacement 1 (D4166) |

**[v4]** Out of the table, in neither count, history only: an input's documents and its LATE mark (D4195); an Inputs
calendar note — its words, its people, their order, its move, its deletion (D4193); the calendar's day title
(`DayRmk`, **checked, v4:** `schema.ts` 742 — "ISO → the day's free-text title"; it is not one of
`DAY_CANONICAL_FIELDS`, so pending never counted it — out by D4195; a reading, `open.md` smaller point 1).

No longer readings: a jet's words and stores belong to its flying line — four jets' stores changed on one line read 1,
a jet added or removed 1 each (D4199 S1); an area time counts with the line's times and the area with its words
(D4199 S3). The schedule's written notes and the four section notes count in both, **scheduler-only ones included**,
and so does a change between public and scheduler-only (D4195 — **checked, v4:** `restore.ts dayKeys` writes `sn:`,
`pn:`, `dtn:`, `gn:` for every day with the `␟public` mark riding the words, and `dn:` for each written note).

### 2.2a In-time and traffic lines (D4197)

**Checked, v4:** a wave holds `intimes: string[]` and `traffic: string[]` (`schema.ts` 430–432) — plain lines, no id
of their own — and the compare holds each list as ONE value (`restore.ts dayKeys`: `it:di.gi` and `tr:di.gi` are the
whole list as JSON). So today two changed in-time lines are one entry of the stored diff. The stored diff stays that
way (§7); only the grouping opens the two values and pairs their lines:

1. Lines that read the same before and after are matched first, in order (longest common run).
2. Between matched lines, what is left pairs one-for-one in order: an old line and a new line in the same gap are one
   **changed line: 1**, showing old → new.
3. What is left over is a line **added: 1** or **removed: 1**.
4. The same lines in a different order and nothing else: the list's order, 1 (rule 2).

"Two in-times for two formations, each changed" is 2 by step 2. Steps 3 and 4 are my reading — he ruled on changed
lines only (`open.md` smaller point 2).

**The input row.** Today one input is one item for all its details, people apart (D178, D736 — **checked:**
`dayPendingItemsIn`, `item.val`, `pplApart`). v3 splits the details entry into when and what by comparing the two
records' time part and words part separately (`engine/inputs.ts inpDetailKey` is the one key today — **checked** it
exists at line 341, **its field list unchecked**; the builder splits it into `inpWhenKey` / `inpWhatKey`, whose
concatenation must equal today's key so nothing escapes). An input filed, taken off the programme, or arriving on or
leaving a day is rule 1 — one, with everything (D114, D736, unchanged). "What the day prints" is unchanged: a leave
whose last day moved changes the printed end date on the days that stay (D189), so those days read "when: 1" (V5).

**The one-person early return goes** (**checked:** `publish.ts dayPendingItemsIn`, `if(A.length===1&&B.length===1){…return}`
— it makes the only person's replacement the input's one item and so folds a time change in). The general branch
below it now runs for every input, with rule 3's replacement pairing. The piece inside that early return that hands
back the unit of a man swapped out to a seat ELSEWHERE (the `back` units; its test is named in the comment:
`state/inputcount.test.ts`) must be kept in the general branch — a man dragged from a jet onto a meeting's only
person is still two changes (the meeting's replacement, the jet's seat).

### 2.3 What a unit carries

`{ item, aspect: 'add'|'remove'|'order'|'who'|'when'|'what'|'line'|'oil'|'hide'|'warn'|'print', boxes: [{addr, from, to}],
jump, keys }` (**[v4]** `line` added — D4197; `print` added — D4194, §4.3; v3's `ver` and `sign` are gone — D4196,
D4192) — every changed box with its before and after, so a line shows every old and new time ("all the times
in sight"). `keys` are the row-id addresses, as `PendUnit.keys` today, which is how a line finds its history entries
(who, when, "the edits behind it").

### 2.4 Worked numbers (both counts unless said)

Flight slipped (brief, take-off, landing) 1 · start and end of a row 1 · a meeting's time and remark 2 · Pike replaces
Ranger and the start moves 2, Blade staying or not · Pike added and start moved 2 · two seats filled in stages 2 ·
swap inside one list 1 · swap between two seats 2 · name and red box 1 · two written notes swapped 1 · wave renamed and
made night 1 · new meeting for four 1 · plan switched in with six differing rows 6 · Sort all reordering three lists 3.

**[v4]** Added by round 12: two formations' in-time lines changed in one wave 2 · two traffic lines changed 2 · a wave
renamed and one in-time line changed 2 · a whole wave added 1 (D4197) · stores on four jets of one flying line 1 ·
a jet added 1 (D4199 S1) · an area and its area time changed 2 (D4199 S3) · a scheduler-only note reworded 1 · the
same note made public 1 (D4195) · four sign-off boxes signed, cleared or re-signed 0 (D4192) · a document attached to
an input 0 · the LATE mark changed 0 (D4195) · a calendar note reworded, moved or deleted 0 (D4193).

## 3. Branch C — what a person last knew

### 3.1 The definition

For a person P, per box:

> **known(box) = the box's value at the later of (P's bookmark for it, P's own last change of it).**

Equivalently: start from the state at P's bookmark and apply, in order, only P's own later saves. Structure follows
the same rule: a row P added is known (with what P put on it), a row P deleted is known gone, a list P reordered is
known in P's order.

- Nobody else has changed the record since the bookmark → known = now → nothing new. (This is the common case and
  needs no reading of past versions — §5.)
- P has changed nothing since the bookmark → known = the state at the bookmark.
- A save made with nobody signed in (a boot or reconciler change) is applied to everyone's known state — as today
  such a history line is new to nobody (**checked:** `state/changes.ts isNewToMe`, `!r.pid`).

Then `new(P, day) = unitsOf(known(P, day), now, day)`. **[v4: D4194, D4195]** v3 left the whole `warnDelta` axis out
of "new" as a reading; D4194 brings its people part in (the printed CAT and seat — §4.3). What is left of that axis —
the frozen warnings list and the printed brief lead — is not ruled: §4.3 and `open.md` S13.

### 3.2 The bookmark

- **[v4: D4198] A bookmark is the last change the person's screen had shown, never the clock time of the press.**
  The window works its list out from the versions the client has loaded, up to a position X. "Mark all as seen"
  writes X — not "now", and not the newest position in the store. A save by Hex that reached the store but not
  Saber's screen before she pressed is after X and still counts. This is what the button does today (**checked,
  v4:** `state/changes.ts markSeen` marks only the lines the window listed).
- **[v4: D4198] A day is tracked until two weeks after its week ends.** For a week ending Sunday 19 July, "new" works
  through Sunday 2 August; from Monday 3 August every day of that week shows the History button and no number,
  however recently it was edited or marked. The end of tracking is not a press of "Mark all as seen" — no bookmark
  moves; the change history and what is waiting to go out are untouched. Both branches.
- One bookmark **per person, per squadron, per day (date)**: the position of that person's last "Mark all as
  seen" that covered the day (a day's window marks that day; the week's window marks its seven). It replaces
  `upto`/`extra` of `settings/seen:<pid>` (**checked:** `state/changes.ts`, the `Seen` type and `markSeen`) for the
  count; marking single lines (`extra`) has no meaning any more. Still one row per person, written only by its
  owner through the one command `changes.seen` (unchanged permission).
- No bookmark for a day: the account's `seenFrom` (**checked:** `changes.ts seenFromOf`), else "before everything" —
  every item on the day reads as added, as every line reads new today for a seeded account.
- **A day-bound item** (everything in the day's own row) uses its day's bookmark.
- **An item that can change day** (an input — **[v4]** no longer a calendar note, D4193) has a bookmark of
  its own, `P(item)`: the position of the person's latest press, on any day or the week, made while the item
  covered that day or that day's list showed a line for it. So: seen once
  is seen (a leave marked on Monday stops counting on Tuesday too — as today, where its one line is listed on every
  day it covers); a remark Hex put on Tuesday's meeting, unmarked, still counts after Saber moves the meeting to
  Thursday, though Thursday had been marked after Tuesday — that press was made before the meeting was there (D4079).
- **[v4: D4190] This is now his rule, not a reading** (it replaced D4137): Hex moves a meeting Tuesday → Thursday,
  Saber marks it seen, Hex moves it back by hand or by Undo. Both days read "1 new" (Tuesday: arrived; Thursday:
  gone). She presses "Mark all as seen" on either day and both clear; the week's press too. Only her own view
  changes; history keeps the separate Undo entries (adjacent days still share one — D4190).
- **[v4] v3's formula is replaced, because it fails this case.** v3 worked `P(item)` out from the day bookmarks alone:
  `max{ bookmark(D) : the item's version at bookmark(D) covered D }`. After the move back, a Thursday press moves
  Thursday's bookmark to a position where the meeting no longer covers Thursday, so Thursday stops supporting the
  item and `P(item)` FALLS BACK to an older Tuesday press — Thursday would not clear, and changes she had already
  marked could come back as new. The same happens whenever she presses again on a day she herself moved an item off.
  **So the item's bookmark is saved, not derived:** a press on day D at position X writes `bookmark(D) = X` and, for
  every input that covers D at X or has a line in D's list, `item[iid] = X`. It only ever moves forward. An input
  with no entry of its own uses the account's `seenFrom`, else "before everything". Still one row per person, written
  only by its owner; entries for inputs whose every week is past tracking (D4198) are dropped at the next press. The
  row's size is one of step 0's measurements (build plan).
- One consequence he has not been shown: a press on a day the item covers clears the item on its other days even
  where that day's own list had no line for it (a meeting extended Tuesday → Wednesday reads "1 new" on Wednesday
  only — D4199 S6; a Tuesday press made for something else clears Wednesday too). D4190 says "seen everywhere once
  marked on any day it covers"; the page also says the button "marks only the … changes shown to you". `open.md` S14.
- A leave the Leave War re-files under a new id on a move (**checked** in v2's head: `changelines.ts warInputLines`
  writes `iids`, the new id first) must carry its old id on the new record's first version, so the item is one item
  through the move. Without it a moved leave reads "one removed, one added" — the same numbers per day, but two for
  the week instead of one. **(Whether every Leave War door writes that link: unchecked.)**

### 3.3 Checks of the definition against his rulings

| Case | Known | Now | Result |
|---|---|---|---|
| Hex 07:40 → 07:50 → 07:40 (D4163) | 07:40 | 07:40 | nothing |
| Hex changes the start; Saber changes the same start | Saber's value | Saber's value | nothing (D4163) |
| Hex changes take-off; Saber changes landing (Astra's edge a) | old take-off, Saber's landing | new take-off, Saber's landing | 1 — the line's "when", showing take-off old → new only |
| Hex moves Tally SODB → MASS BRIEF; Saber adds Viper to MASS BRIEF (D4074's example) | Tally on SODB, Viper on MASS BRIEF | Tally and Viper on MASS BRIEF | 1 (Tally moved) |
| Saber adds a row; Hex fills start and end (D4165's note) | the row, blank | the row with times | 1 (when) — and 2 if he also types a remark |
| Hex remark on Tuesday's meeting; Saber moves it to Thursday (D4079) | on Thursday, no remark | on Thursday, remark | Thu 1 (what), Tue nothing |
| Hex adds the remark and moves it himself (D4147) | on Tuesday, no remark | on Thursday, remark | Tue 1 (gone), Thu 1 (arrived, remark with it) |
| **[v4]** Hex rewords an Inputs calendar note and drags it Mon → Wed; or Saber drags it; or either deletes it (D4193 — replaced D4151, D4146) | not compared | not compared | **nothing on any day**; the note's history follows it to Wednesday with "Note was on Mon 13 Jul" (D4199 S9) |
| A move Saber had marked, undone then redone by Hex (D4136 as narrowed) | moved | moved | nothing |
| **[v4]** A meeting's move Saber had marked, moved back by Hex (D4190) | on Thursday | on Tuesday | Tue 1, Thu 1; a press on either clears both |
| A change Saber had marked, put back by Hex (D3466) | changed | as before | 1 |
| Hex changes, Saber puts it back herself (D3466) | Saber's value (the old one) | the old one | nothing |
| **[v4]** Saber marked AL1 seen; Hex withdraws AL1, changes the SODB start 07:45 → 07:40, publishes again as AL1 (D4196 — replaced D4131) | 07:45 | 07:40 | **1** — the time. The withdrawal and the publish add nothing. The same for an original withdrawn, changed and published again |
| **[v4]** …then Hex adds Ranger to one meeting and Pike to another, not issued (D4196) | 07:45, neither added | 07:40, both added | heading **"2 pending"** with the gold dot (pending compares with AL1 as reissued: the two people). "New to you" lists 3 — the time and the two people (D4130: the tab is the day's "new", which the heading does not show while something is pending) |
| **[v4]** …then the two go out as AL2, all three unseen (D4196) | as above | as above, issued | heading **"3 new"** |
| **[v4]** Hex withdraws AL1 and leaves it withdrawn (D4196's "even if it stays withdrawn" — the host's reading) | AL1's content | the same content | **nothing new — `open.md` S10.** The day is not silent: what AL1 carried reads "N pending" again (**unchecked** that a withdrawn amendment's changes stay on the working copy) |
| **[v4]** Hex signs four boxes, clears them, signs again under another name; or changes a start so all four clear (D4192) | — | — | 0 for the boxes in every case; 1 for the start |
| **[v4]** Hex moves take-off 09:00 → 09:10; Saber changes the landing before marking (D4199 S8) | 09:00, Saber's landing | 09:10, Saber's landing | 1 — the line shows only 09:00 → 09:10 |
| **[v4]** Hex extends Ranger's Tuesday meeting through Wednesday (D4199 S6, narrowing R16) | Tuesday only | Tuesday and Wednesday | Wed 1 (arrived). Tue nothing unless Tuesday now prints something different (a "till" date) — then Tue 1, its "when" |
| **[v4]** Saber deletes a MEETING whose remark Hex changed, unseen (the meeting half of the old Q-F) | gone | gone | **nothing — `open.md` S11** |

### 3.4 Properties the build must hold as tests

1. Only P's own saves after the bookmark → `new = 0`, always.
2. "Mark all as seen" → `new = 0` at once, always.
3. A box put back to its known value by anyone → no unit rests on it.
4. The count does not read the change history: delete every history line and every number is the same.
5. `new` and `pending` over the same base and the same day give the same list (one function). **[v4: D4195]** There
   are no new-only items left; the one pending-only remainder is `open.md` S13. Test: for any day and any two states
   A and B, `unitsOf(A, B)` used as "new" equals `unitsOf(A, B)` used as "pending".
7. **[v4]** A sign-off box signed, cleared or re-signed, a publish, a withdrawal, an Undo or Redo of a publish, a
   calendar note, an input's document, the LATE mark: none can change any number (D4192, D4193, D4195, D4196) — one
   test each, through the doors.
8. **[v4]** `P(item)` never moves backwards (§3.2).
6. The week's number is not a sum of days: an item that can change day is compared once as an item (whole add 1,
   whole remove 1, each person 1, when 1, what 1) if it touches the loaded week in the known state or now; day-bound
   units add up (V5: Mon–Fri 1 each, the week 1).

## 4. What each count covers

**[v4: D4195] One list for both counts.** "New" counts a change only where "pending" would count it if the day were
published. On a draft day the same test runs without giving the day a pending count.

- **Both:** everything that goes out — the canonical fields of the day (`canonical.ts DAY_CANONICAL_FIELDS`:
  written notes, programme, waves, sims, duties, ground, the four section notes and which are public — scheduler-only
  notes included, D4195), inputs and their filing, the day's OIL line and the OIL cause line (§6 — D4164, D4191,
  D4195), hidden warnings that still apply, and on a published day what it prints of its people (§4.3 — D4194).
- **New only:** nothing. (v3 listed calendar notes, the day's title, an input's documents and LATE mark, the sign-off
  boxes and the issued-version pointer. All six are out: D4193, D4195, D4192, D4196.)
- **Pending only:** nothing by ruling. One remainder is not ruled — the frozen warnings list and the printed brief
  lead of an issued day (§4.3, `open.md` S13); this design keeps them pending-only until he says.
- **Neither (history only, never NEW, no place in "New to you"):**
  - every sign-off box, on every plan — signed, cleared by hand or by a change under it, re-signed by someone else,
    used by a publish or not (D4192);
  - a publish, a withdrawal, an Undo or Redo of a publish, "Sign-offs cleared" (D4196, D4077);
  - an Inputs calendar note — reworded, people added or reordered, moved, deleted, undone (D4193) — and the
    calendar's day title (D4195, my reading);
  - an input's documents and its LATE mark (D4195);
  - a Quals tick, CAT or seat that changes nothing a published day prints (D4194);
  - the clearing notice a Logic change leaves (D4191);
  - saving, renaming or deleting a spare plan; section order and other layout (`secOrder`, `gman` — excluded
    fields); live warnings; anything put back (D4163).

### 4.1 Sign-off boxes — in neither count (D4192; v3's §4.1 is deleted)

v3 counted one unit per box whose stored name differed (D4168). D4192 replaced D4168, D4049 and D4132: no box counts,
by comparison or by history, even one Saber had marked seen before Hex cleared it.

- The stored names (`SCHED.sign`, `sg`) are not compared and are not part of the versioned slice (§5.1).
- v3's "a publish resets the boxes' base to blank" and "only the working copy's boxes are compared" have nothing left
  to do; both go. S5 (signatures on a spare plan) drops with them.
- Hex changes a start and all four boxes clear: 1 — the start. The OIL line still SAYS which boxes cleared (§6); the
  saying adds no count.
- Signing, clearing and re-signing still write their history lines, as today; they are listed under "All changes"
  only. No line of this kind ever wears NEW (§8).
- Nothing changes in what a signature binds to or what clears it (§7, "must not move").

### 4.2 The issued version — in neither count (D4196; v3's §4.2 is deleted)

v3 counted 1 when a day stood on a lower version than the person knew (D4076's "1 new" for a withdrawal). D4196
replaced D4131 and D4076: publishing an original or an amendment, withdrawing it, undoing a publish or redoing it
adds nothing by itself, whoever does it — "even if it stays withdrawn" (the host's reading of his words; `open.md`
S10).

- `cv` is not compared and is not part of the versioned slice. It is still read live, to choose which count the
  heading shows and whether §4.3 applies.
- What the schedule itself shows still counts. Withdrawn, a start changed, published again: 1. Taking back an
  original returns the day to draft, whose heading shows "N new" — the same comparison, the same known state.
- Only one count shows on a heading: pending first, with the gold dot when some of it is new; else new; else the
  History button (D3501, D4196). View-only Sched's issued face has the History button alone. The window goes on
  listing unseen schedule changes under "New to you" while the heading shows pending.

### 4.3 What a published day prints of its people (D4194) — new in v4

**Today (checked, v4):** an issued version keeps the CAT, seat and a few more marks of each person on it (`snap.pa`),
and `publish.ts` (the function holding `storedWarnKey … liveWarnKey`, ~line 888) compares three things in ONE entry,
`warn:<day>`: the frozen warnings list, those people's marks now (`peopleAttrsNow`), and the printed brief lead
(D186). Any difference is one pending entry for the day, however many people changed.

**Pending:** unchanged — one line per issued day while the print differs. Hex changes Ranger's CAT; a published
Tuesday that prints Ranger's CAT on a puck gains "1 pending". Two people's CATs changed: still 1 for the day (today's
behaviour; his example names one — `open.md` smaller point 3).

**New (branch C):** a fifth kind of versioned record — **a person's printed marks** (exactly the fields
`peopleAttrsNow` compares; who set them and when), written by the Quals and People commands that change them. For a
published day D and person P: known marks = each person's marks at `bookmark(D)` plus P's own later changes. One unit
`print` for the day when, for some person in the issued version's list, known marks ≠ marks now. So:
- CAT changed and changed back before she looks: nothing (D4163).
- Saber changes the CAT herself: nothing new to her; still pending.
- A day that prints nothing of Ranger, and every draft day: nothing (D4194 — "only where they change what a published
  day prints"; a draft day prints live values and has nothing issued to differ from).
- The amendment goes out before she looks: the heading turns from "1 pending" to "1 new" until she marks it, as any
  change does (D4196's AL2 example).
- The line: the person, the mark, old → new, who changed it on the Quals page and when.

**New (branch H):** a Quals history line is NEW on day D only while D is published and that person's marks differ
from D's issued version; all such lines on a day count 1 together.

**Not ruled:** the other two parts of the same entry. A frozen warning that appears or goes with no schedule change
(a Quals tick lapses a currency), and a Logic change to the brief lead a day printed, are "pending" today. By D4195's
words they would be "new" too; D4194 names only ticks, CAT and seat. This design leaves both pending-only and asks —
`open.md` S13. Counting them in "new" would need the day's warnings as they stood at each person's bookmark, which
nothing saves and no command writes (warnings are worked out, not stored): its cost is in S13.

## 5. Branch C — the shared record

### 5.1 What is versioned

A **version** = one saved record's content at one point, with who saved it and when. **[v4]** Four kinds of record —
fewer and smaller than v3's:

1. **The day** — the count's slice of `weeks/<wk>#<di>` (**checked:** `schema.ts ScheduleDayRow`): `d` (the canonical
   fields plus `oild`) and `wo` (hidden warnings). NOT `sg` (the stored names — D4192), NOT `cv` (D4196), NOT `dr`
   (the spare plans), `c`/`p`/`ad` (marks), `sb`.
2. **An input** — by its id: the fields the count reads (§2.2's row). Its documents and LATE mark need not be in the
   version (D4195); if S1 stores the whole record they ride along unread.
3. **The Logic page's OIL values** (three numbers) with who set them — for §6.
4. **A person's printed marks** — for §4.3 (D4194).

Gone from v3's list: a calendar note and the day's title (D4193, D4195). A calendar note's HISTORY lines still carry
the note's own id, for the listing (D4193, D4199 S9 — v2 §5.1, §6.3); that is history, not a version.

Each version row: `{ record, squadron, week, pos, pid, cmd, body | changes, dg }`.
`pos` is the history's own ordering (`at`, id — **checked:** `changes.ts LinePos`), so a bookmark and a version compare
directly. `cmd` names the command (a plan switched in, a template, a version loaded, Sort all, an Undo) so the list can
group lines "under the switch" (D4167). `dg` is a digest of the content after the save (`canonical.ts digest` exists
for the day — **checked**), used to prove a rebuilt state is exact.

**When a version is written:** by the save itself, in the same all-or-nothing group as the change, from the
command's own before/after (the command layer already holds each changed record's whole before and after in memory;
only keys and ops are saved today — both taken from `D:/raptor-work/433/fable/storage-fable.md`, which cites
`docs/undo-contract.md` 110–118 and `docs/data-schema.md` 74; **I did not re-open those two lines**). A record's first
version under this build also writes its "before" as version 0 with no person, so there is always a base (demo data
needs no migration — D56).

**Two storage shapes satisfy this; N1 picks, the code above them does not care:**
- **S1 — the whole record after each save** (`body`). Simplest, exact by itself; a busy day's slice on every save is
  the growth N1 must measure (its row asks "whether occasional whole-day copies are needed").
- **S2 — only the boxes that changed** (`changes: [{addr, from, to}]` plus rows added or removed whole), the live
  record being the anchor: a past state is rebuilt by walking back from now. Small rows; the rebuild is more code, and
  `dg` proves each step.
Everything in §3 is written against three functions — `versionsAfter(record, pos)`, `stateAt(record, pos)`,
`authorsAfter(record, pos)` — so S1 and S2 are two implementations behind them. **Recommendation: S1 if N1's save
time and growth pass; else S2.**

### 5.2 How "Mark all as seen" moves the bookmark

**[v4: D4198]** It writes the person's bookmark for the day (or the seven days) = **the position of the newest version
the list on the person's screen was worked out from** — never the clock time of the press, never the newest position
in the store. With it, for each input that covers the day or has a line in its list, that input's own entry (§3.2).
Nothing else is written; no copy is taken (D4161). Hex's save that reached the store a moment before the press but
not Saber's screen is after her bookmark and still counts. The client therefore keeps, with each list it draws, the
position it was drawn from, and the command carries that position; the store refuses a position newer than its own
newest (a guard against a wrong clock, not a rule he asked for).

### 5.3 Working out the known state

For each record on the day: if `authorsAfter(record, bookmark)` holds nobody but P → known = now (no bodies read).
Otherwise take `stateAt(record, bookmark)` and apply P's own saves in order — for each of P's versions, every box it
changed against the version before it (and rows it added, removed, reordered) is set on the known state; a change of
P's inside a row the known state does not have (Hex added it, unseen) is skipped — the row stays "added", 1. Pure
function, `knownState(base, versions, pid)`; §3.4's properties are its tests.

### 5.4 Speed (D4162) — the design rules

- **A save never waits for the count.** The version row rides the save the change already makes. What N1 measures is
  the extra row's cost; the client's extra work is one serialisation (S1) or one diff the screen already does (S2).
- **Opening a week reads no versions before it draws.** After the week is on screen, one small question — "is there
  any version in this week, after my oldest bookmark, by someone else?" Only if yes are bodies fetched, and only for
  those records. The headings' chips have fixed places (his D3498, per `OUTSTANDING.md` line 478), so a number
  arriving a moment later moves nothing. In today's per-browser build everything is local and there is no wait.
- **Kept between draws** per day on (newest version position, bookmark, person, squadron) — the shape of today's
  `passMemo` (**checked:** `publish.ts dayPendingItems`).
- **Measured first** (build plan, step 0), in the app as it is and in N1: time per save and to open a week, with and
  without. If either is slower, he is told before any build (D4162).

### 5.5 Growth and clearing

- A version is needed while any live bookmark is at or before it. So for each record: keep every version after the
  oldest live bookmark of its day, and the one version at or before that bookmark; the rest may go.
- **[v4: D4198] Tracking ends two weeks after the week ends** (v3 proposed four; he chose two). From the Monday two
  weeks after the week's Sunday, every day of that week shows the History button and no number, and the week's day
  versions may be cleared whole. An input's versions are kept while any week it covers is still tracked; a person's
  printed marks and the Logic OIL values while any tracked week could read them. The rule is by the calendar, the
  same for everyone — not by when the day was last edited or marked. It changes neither what is waiting to go out
  nor how long the change history is kept (the 2,000-line limit is a separate thing — D4198).
- The week's own number (the clock on Edit Schedule) for a week past tracking: none — the History door only.
- Clearing only ever removes versions older than a safety margin, so it cannot race a bookmark being written.
- **Whenever a known state cannot be built** (cleared, a digest that does not match, not yet loaded): the day shows no
  number — never a guessed one — and the History button as on any day with history (D4198).

## 6. The OIL line (D4164, D4191) — the count is required; the fuller words are low priority and may be dropped

**[v4: D4191]** v3 treated the whole of this section as droppable. D4191 splits it in three:

| Part | Counts? | Droppable? |
|---|---|---|
| **The clearing notice** — one history entry on each day where a Logic change cleared signatures, amendments being signed included: who changed which setting, why the boxes cleared. Written when the week is next opened if nobody had it open (R29, R30) | never — it is about sign-off boxes (D4192, D4195) | no — "the clearing notice remains" |
| **The count** — "1 new" for others on each day where what people earn differs from what the person knew; "1 pending" while an issued day's earnings differ | yes | no — "even without the fuller line" |
| **The fuller line** — the setting, who changed it, each person's OIL before → after, "sign-offs cleared" | it is the counted line's words | yes, if it costs more than expected (D4164, D4191) |

- **When the count fires:** a Logic OIL value changes and, for a day, what anyone earns differs (worked out from the
  day's OIL evidence under the old and the new values). **Not** when only signatures broke on it: v3's "or the
  Logic-broken state of the boxes" is gone (D4191: "clearing a signature alone cannot count").
- **New:** one unit `oil` per day while `earned(known day, known Logic values) ≠ earned(day now, Logic values now)`
  and no schedule or input change explains it (where one does, it is the day's ordinary OIL line, folded into that
  input as today). At most 1 per day however many setting changes (D4191: "two entries but at most 1 new"). It goes
  on counting after the day is signed again and published, until marked seen (R32).
- **Put back before she looks (D4191 — replaced D4134, narrows R31):** Hex lowers "Full day of OIL" 6h 01m → 4h,
  Ranger's five hours earn a full day, four signatures clear; Hex restores it. Known earnings = earnings now →
  **nothing new.** Both edits of the setting stay in "All changes". The names coming back writes no second notice.
  The notice of the clearing itself stays in history and is not NEW.
- **Pending:** 1 on an issued day where earnings differ from the issue: this entry already exists (**checked** by v3:
  `dayPendingItemsIn`, the `oilrv:` entries — "never folded: it is nobody's input, and its own act"); the line gains
  its words.
- **The boxes it cleared add nothing** (D4192).
- **What is new saved data:** who last changed each OIL value and when (the Logic page's record today — **unchecked**,
  as v2 and v3 say); under branch C the Logic OIL values are a versioned record (§5.1), which gives it for free.
  D4191 requires it either way ("remember who last changed each OIL setting and when").
- **If the fuller line is dropped:** the counted line still has to say something. Its least form is the notice's own
  words plus "OIL changed" — no per-person list. Under branch C the unit needs no history entry to exist; under
  branch H a count must rest on a listed line (D4073: "list every counted change so Mark all as seen clears it"), so
  a day whose earnings changed but had no signatures to clear still needs one short entry written. Either way one
  line of words goes to him first (D2441, D1625).
- **Its words and look:** Opus drafts, a fresh Fable reviews (D2441); `oil-line-mockup-spec.md` beside this file,
  shown to him before any build (D1625).

## 7. What pending changes, and what must not move

Changes: §2's grouping; the early return gone; written notes paired by id. So, on a
published day: a slipped flight 3 → 1; a row's start and end 2 → 1; a meeting's time and remark 1 → 2; the only
person replaced plus a start 1 → 2; a replacement among others plus a start 3 → 2; name plus red box stays 1; two
notes swapped 2 → 1. **[v4: D4197]** two in-time lines changed in one wave 1 → 2 (today the whole list is one value —
§2.2a); the same for two traffic lines. **[v4: D4192]** nothing changes for sign-offs: pending has never counted a
box. **[v4: D4194]** nothing changes for a printed CAT or seat: one entry per day, as today.

**[v4: D4189] When it switches on.** The grouping is built and checked now, and held behind ONE switch,
`UNITS_V2`, read in one place — the counting body. Off (the state it ships in): every number on every screen is
today's, bit for bit, and an amendment issued stores today's unit with no stamp. On: both counts read `unitsOf`, and
a new amendment stores the new unit with `uv: 2`. The switch is turned on in the same change that turns "new" over
to comparison (branch C going live) — never before, and not by branch H (D4189: "that fallback does not switch on
the new pending count"; `open.md` S12). It is a constant in the code, not a setting anyone can reach on screen, and
it is turned once: after an amendment has gone out stamped `uv: 2` it is not turned back (the stamp keeps old and new
amendments readable either way). Both states are tested for as long as the switch exists; the "off" body is deleted
in a later change of its own, the frozen old grouping kept only for unstamped amendments (below).

Every reader of the one body changes with it and none by itself (**checked** by search for the readers:
`ui/html.ts` — the day head, 1900, 2906, 2931 and the confirm at 140; `ui/board.ts` 1915; `ui/ALPanel.tsx` 34;
`ui/ChangesWindow.tsx` 146–147 "To go out"; `ui/pendlist.ts` 642 the list itself; `engine/drafts.ts` 168;
`dayDiscardCount` in `ui/SchedBoard.tsx` 503, `ui/interactions.ts` 1805 and `html.ts` 140).

Must not move:
- **The stored diff and the sign-offs.** A signature binds to the whole pending comparison, `pd`, built from
  `dayDelta` entries (**checked:** `engine-rules.md` "What a signature binds to (D103)"), not from units. The build
  proves `dayDelta` is byte-for-byte the same before and after on a fixed set of days.
- **Issued amendments keep the counts they went out with (D4165).** `alCount` reads the record's stored `units`,
  else the diff's length (**checked:** `publish.ts alCount`, line 172), and `ukinds` its split. Nothing recomputes
  them. New amendments store the new unit and a stamp `uv: 2`; a record without it is the old unit. **If any screen
  re-derives an issued amendment's LINES from its diff (unchecked — `ALPanel.tsx`, `pendlist.ts`), it must use the old
  grouping for a record without the stamp**, so its lines and its number agree: the old grouping is kept as a frozen
  function for that one use.
- **What earns OIL, what clears sign-offs, what goes out.** Untouched.

## 8. Every place the app draws either count

| Place | Reads today (checked by v3 unless said) | v3, standing in v4 |
|---|---|---|
| Day heading "N pending", its gold dot | `html.ts` → `dayShownPendCount` (1900, 2906, 2931); the dot from `dayNewToYou` (1873) | pending by §2; dot lit when new > 0 |
| Day heading "N new" (draft day, or issued with nothing pending); History button when nothing | `html.ts dayNewToYou` → `changesmodel.ts chgDayNew`; `chgDayHasLines` (1971) | new by §3; History button rule unchanged (D3501) |
| Scheduler Board day head | `board.ts` 1915 | same two functions |
| View-only schedule's working copy | the same heading builder (per D4079's row; **unchecked** in code) | same |
| ⓘ Day details panel | v2 §6.1 says the same function (D3960) — **unchecked** | same |
| Edit Schedule's clock (admin), the week's number | `Shell.tsx` 315, 453 → `weekNew()` | §3.4 property 6 |
| Changes window: "New to you" tab number and list | `ChangesWindow.tsx` (`fresh.length` per v2) | the day's new; the list is the units, one line each, each opening to its history entries (D4163); grouped under a switch (D4167) |
| Changes window: day picker gold dots | `ChangesWindow.tsx` 144 `dayFresh()` | each day's new |
| Changes window: "To go out" tab number and list | `ChangesWindow.tsx` 146–147, `pendlist.ts` 642 | pending by §2 — same line shape as "New to you" |
| Changes window: "All changes" | the history, as built | unchanged; a line wears NEW only where a counted unit rests on it (same boxes, after the person's known position, someone else's) — so nothing wears NEW above a count of 0 (D4133's point, kept) |
| "Mark all as seen" | `changes.ts markSeen` | §5.2; enabled exactly when new > 0 |
| Gold dot and History bubble on a row | `histbubble.ts` (v2 §6.1) | dot where a counted unit rests on the row; the bubble's history and its "was on" notes unchanged (D4148) |
| "OG" tag on a puck | v2 §6.1 (D172) | worn where a counted who-unit put that person on that place |
| Amendments panel: waiting counts by kind | `ALPanel.tsx` 34 `itemCounts(dayPendingItems)` | pending by §2 |
| Amendments panel / day head: an issued amendment's "N items" | `ALPanel.tsx` 74, `html.ts` 2952 → `alCount` | stored number, never recomputed |
| Sign-off line "N changes to publish", publish message, plan-switch message | named in `publish.ts` comment above `dayPendingItemsIn`; call sites **unchecked** | pending by §2 |
| "Discard N edits" on loading a version | `dayDiscardCount` (`html.ts` 140, `SchedBoard.tsx` 503, `interactions.ts` 1805) | §2 through the same body |

**[v4] Rows added or changed by round 12:**

| Place | v4 |
|---|---|
| Any heading, when pending and new both exist | one count only: "N pending" first, gold dot when some of it is new; "New to you" goes on listing every unseen eligible change, issued or not (D4196, D3501) |
| View-only Sched's issued face of a published day | the History button alone, never a number; it opens the full history, members included (D4196, D3501) |
| Any day of a week past tracking (two weeks after it ends) | the History button alone, no number, no gold dot, "Mark all as seen" not offered for it; "N pending" on such a day is untouched (D4198) |
| Changes window: "All changes" | signing, clearing, re-signing, "Sign-offs cleared", a publish, a withdrawal, an Undo or Redo of a publish, calendar-note entries, a document, the LATE mark, the clearing notice: listed, never NEW (D4192, D4193, D4195, D4196, D4191). The rule in the table above already gives this — a line wears NEW only where a counted unit rests on it — and these rest on none |
| Changes window: a calendar note's entries | follow the note to its current day, "Note was on Mon 13 Jul" under earlier entries; the day it left lists only its move away; Undo and Redo beside their change; an unmatched old demo entry stays on its old day with no date note (D4193, D4199 S9) |
| History bubble for a moved meeting | "Planning was on Tue 14 Jul" under the filing and the remark, never under the move; a phone shows the last three entries; a deleted meeting keeps the name each entry had when written (D4199 S9) |
| A wave's in-time and traffic lines in "To go out" and "New to you" | one line per changed line, old → new (D4197) |
| The day's OIL line | §6: one line, at most 1 per day; the clearing notice separate and uncounted (D4191) |
| A published day's printed CAT or seat | "To go out": one line for the day, as today; "New to you": the same line while unseen (D4194, §4.3) |
| Gold dot on a sign-off box | none, ever (D4192) |

History listing — which day lists an input's or a note's line, the "‹name› was on ‹days›" notes, the bubble — is v2
§5.1, §6.3 and stays whole (D4141–D4144, D4148, D4149; for calendar notes D4193 and D4199 S9, which replaced D4146
and D4151 with the same listing). It no longer decides any number.

## 9. Branch H — if the database test fails (D4163's second half)

v2 stands (its §1–§9), with these changes; D4073's "history lines only, nothing saved", D4074 ("only Mark all as seen
clears"), a hand put-back counting, and v2 §3.5's Undo rules all stay.

**[v4: D4189] On this branch the pending count stays today's.** The grouped units below are used for "new" only;
`UNITS_V2` stays off. A slipped published flight reads "3 pending"; the same slip on a draft day reads "1 new".
That is what D4189 says and what its Q-J was meant to avoid — `open.md` S12.

1. **Addresses become (item, aspect).** v2 §2 rows 19 and 20 give `item|when` or `item|what` through §2.2's table —
   the same `aspectOf` the unit function uses; row 14 (an input's own detail) gives `inp|when` or `inp|what` by its
   field. One changed input no longer counts once for everything (D3956, D736 as narrowed by D4165). **[v4: D4197]**
   a wave's in-time or traffic line gives `wave|it|<line>` / `wave|tr|<line>` — one detail per line; today's history
   line for an in-time edit must name which line changed (**unchecked** whether it does; if not, the line is
   extended, its words to him first).
2. **People by net result, not by chained legs.** Per item and person, the lines' legs are netted per place: seat 1
   Ranger on, Ranger off, Pike on → Pike on; seat 2 Ranger on → two units (V1 = 2). One out and one in left on the
   same item pair as one replacement (D4166), in a list as in a seat (v2 row 18's "twice" ends).
3. **A swap inside one list is the list's order: 1** (V2) — two person lines of one step on one list naming the same
   people write, or are read as, that list's `order:` detail.
4. **A leave's last day moved writes a line on each day whose printed end date changed** (V5) — a new line; its words
   go through the wording rule (D2441) and to him.
5. **The OIL switches get an address** (the day's switch; one per person; one per item), so on-then-off is one detail:
   1 (V6 under history).
6. **A plan switched in, a version or template loaded records its differences** (Astra's edge d): at the switch, the
   command's before and after are run through `unitsOf` and one child line is written per unit — item, aspect, the
   boxes' before → after — under the switch's own line. Each counts (D4167); the window lists them under the switch.
   Sort all writes one `order:` line per list it reordered; each counts.
7. **[v4: D4192] Signatures never count** — v3's item 7 (v2 §3.7 with D4168's last sentence) is deleted. A signing,
   clearing or re-signing line is never NEW and never in "New to you", even where Saber had marked the signature seen
   before Hex cleared it (D4192 narrows D3466 and D4073 here).
8. V7 reads 2 (the hide is a line); V8 1 and 1.
9. **[v4: D4195] An eligibility test in front of every line.** A line can be NEW only if its address is one pending
   would count: it maps through `aspectOf`, or it is an input's filing / when / what / who, a hidden warning, the
   day's OIL, or item 12's print. Everything else — a publish, a withdrawal, an Undo or Redo of a publish (D4196),
   "Sign-offs cleared", a calendar-note line (D4193), a document, the LATE mark (D4195), the clearing notice (D4191)
   — is listed under "All changes" only. A line that names no detail counts once only if its kind is eligible
   (D4195: "even when a line names no detail").
10. **[v4: D4190] A meeting is marked as one thing.** "Mark all as seen" on any day that lists a NEW line of an input
    marks every NEW line of that input, on whatever day each is listed. Hex's move back after a seen move: 1 and 1;
    one press on either day clears both. A move and its Undo both missed: neither is NEW, and the next "Mark all as
    seen" anywhere takes both lines (D4190, D4138).
11. **[v4: D4191] The day's OIL by net result.** The unseen lines of each Logic OIL setting are netted: first "from" =
    last "to" → nothing new, both lines under "All changes". Otherwise at most 1 for the day's OIL. A day whose
    earnings changed with no signatures to clear needs a short line written (§6).
12. **[v4: D4194] Quals lines** — §4.3's branch H rule.
13. **[v4: D4198] Two weeks.** A line on a day whose week ended more than two weeks ago is never NEW; the day shows
    the History button.

Branch H needs v2's step 1 (every change writes a history line) — branch C does not need it for the count.

## 10. If he drops "new" (D4162)

Pending as §2 and §7. Headings show "N pending" or the History button; the window keeps "All changes" and "To go
out"; "New to you", "Mark all as seen", NEW marks, gold dots and the OG tag go. A product change of its own — put to
him with pictures then, not designed here. **[v4: D4189]** With "new" dropped there is no comparison to switch on
with, so D4189 does not say when — or whether — the new pending grouping goes live; that question is part of
`open.md` S12.

## 11. Risks

1. `knownState` is the new machinery; a fault there shows a wrong number. Mitigation: pure function, §3.4's
   properties as tests, the digest check, "no number rather than a wrong one".
2. Pending is a live count on published records: the regroup must leave `dayDelta`, the stored diff, `pd` and every
   issued amendment's number untouched — each a test written first.
3. Undo restores a whole saved state (`state/history.ts histSnap` — **checked** it is whole-state, 60 deep): each
   record it rewrites gets a version by the person who pressed it; a mixed restore must not be read as that person
   knowing boxes they did not change — the version diff, not the snapshot, decides.
4. Two tabs or two people saving at once: versions order by `pos`; N1's try F2 and C3 cover the save; the count is
   recomputed from what is stored, never accumulated.
5. The 2,000-line history limit (**checked:** `engine/editlog.ts` line 112) no longer affects any number on branch C;
   a line may lack "who and when" once its history entries are gone — it then shows the version's own person and
   time.
6. Members mark seen too: one small row per person; versions do not grow with people (the reason for D4161).
7. **[v4]** The switch (D4189) means two counting bodies live side by side for a while. Risk: a screen reading one
   and its neighbour the other. Mitigation: the switch is read in the one body only; a test fails if any reader of
   §8 reaches the old grouping except through it.
8. **[v4]** A long gap between building the grouping and switching it on (it waits for N1): the off-state code can
   drift. Mitigation: the on-state tests run in every check from the day it is built.
9. **[v4]** In-time and traffic lines have no id (§2.2a): a line inserted above others must not read as every line
   below it changed — the pairing's first step exists for that, and has its own tests.
10. **[v4]** The per-input entries in a person's bookmark row (§3.2) grow with the inputs of five tracked weeks. One
    row per person still; its size is measured in step 0.
11. **[v4]** §4.3 adds a versioned record written from the Quals and People pages — a second area's commands
    (People & accounts) now write versions. Its page is opened before that step (the project's rule for that area).

## 12. What I did not settle

- The size of a busy day's slice and so S1 against S2 — N1.
- Whether an issued amendment's lines are re-derived anywhere (§7).
- How the Logic page saves an OIL value (§6).
- Whether every Leave War move that re-files a leave links the old id (§3.2).
- `inpDetailKey`'s exact fields for the when / what split (§2.2).
- The look of the "New to you" difference list with entries opening under a line and lines grouped under a switch:
  drawn on his five-decision page as "Would read · not built"; whether that counts as his approved drawing (D1625) is
  the host's call — I would show one mock-up of it with the OIL line's.
- **[v4]** Whether a withdrawn amendment's changes stay on the working copy as pending (§3.3, S10's example).
- **[v4]** Which Quals and People commands change a printed mark, and the exact fields `peopleAttrsNow` compares
  (§4.3) — I read the compare, not its callers.
- **[v4]** Whether today's history line for an in-time or traffic edit names the line (§9.1).
- **[v4]** Whether the app's week always ends on a Sunday (D4198's example does; the two-week rule is written from
  "the week's last day").

## 13. What round 12 changes in v3's `answers.md` and `round11.md` (both stay in `../design-v3/`)

`answers.md` — rows whose verdict changes; every other row stands:

| Row | v3's verdict | Now |
|---|---|---|
| D4131 | restate: "…A day withdrawn and left withdrawn reads 1 new" | **archived — replaced by D4196.** Withdrawn, changed, republished: 1 (the change). Left withdrawn: nothing (S10) |
| D4137 | restate, needs his word (Q4) | **archived — replaced by D4190**, which is the restatement |
| D4139 | restate, incl. "AL n withdrawn adds 1" and "a sign-off box counts while it differs" | narrowed by D4192 and D4196: no box counts on any plan; a withdrawal adds nothing. Its other clauses stand |
| D4049 | archive | **archived — replaced by D4192** |
| D4134 | archive once D4164's line is built | **archived — replaced by D4191**; the notice stays even if the fuller line is dropped |
| D4150 | restate in parts | R7, R16, R17, R24, R28, R31, R32 narrowed as their marks in the row say: R7 a withdrawal or Undo of a publish adds nothing (D4196); R16 an extension counts on the added day (D4199); R17, R24 not for calendar notes (D4193); R28 no box counts (D4192); R31, R32 a full return clears "new" (D4191) |
| D4146, D4151 | unchanged | **archived — replaced by D4193.** The listing they described stands (D4193, D4199 S9); the count they described is gone |
| D4076, D4132 | unchanged | **archived — replaced by D4196 and D4192.** Same results for a publish; a withdrawal no longer adds 1 |
| D4168 (named in v3's head) | the basis of v3 §4.1 | **archived — replaced by D4192** |
| D3466 | restate | narrowed by D4192: a seen box cleared by someone else is not "1 new" |
| D4073 | keep until the test | narrowed by D4192, D4193, D4195: signature, clearing and calendar-note lines never count on the fallback either |
| D170, D4047 | unchanged | narrowed by D4195 (only eligible changes can be new) and D4198 (new for at most two weeks after the week ends) |
| D4163 | — | narrowed by D4189 on timing only |
| D4165 | — | narrowed by D4197 for in-time and traffic lines only |
| D3501 | — | narrowed by D4198 for old weeks |

`round11.md` — V1–V8 all stand (none involves a sign-off, a publish or a calendar note). Changed: **R40** — a
calendar note reworded, given a person or dragged counts nothing on any day (D4193; v3 said Wednesday 2). **R41
(count)** — a calendar note is no item of the count (D4193). **R41 (listing), R42, R43, R44, R45 (listing), R46** —
no longer open: accepted as written (D4199 S9). **R45 (own deletion)** — settled for a calendar note (nothing,
D4193); open for a meeting (`open.md` S11).
