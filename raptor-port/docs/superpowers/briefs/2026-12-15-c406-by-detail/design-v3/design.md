# "N new" by comparison, one unit for both counts — design v3 (his D4151, D4161–D4168)

> **Not yet taken in — round 13 (17 Dec 26, chat 451):** his D4200, D4201, D4202, D4203, D4204, D4205, D4206, D4207, D4208, D4209, D4210 (scheduler rulings page, §History and undo) restate D4196 and D4189 in full and narrow or extend others; where this design follows one of those, the rulings page wins. This design takes them before the blind reads of step (d).

> **Not yet taken in — round 12 (16 Dec 26, chat 448):** his D4189, D4190, D4191, D4192, D4193, D4194, D4195, D4196, D4197, D4198, D4199 (scheduler rulings page, §History and undo) replace D4049, D4076, D4131, D4132, D4134, D4137, D4146, D4151 and D4168 and narrow others; where this design follows one of those, the rulings page wins. This design takes them before the blind reads of step (d).

Written 16 Dec 26 by a fresh Fable helper (Fable 5.2) for chat 438, from the brief
`raptor-port/docs/superpowers/briefs/2026-12-16-draft-count-compare-design-brief.md`. Read only: nothing in the repo
was changed, built or run. Branch read: `claude/draft-count-handover-360`. It reworks the design of record
(`raptor-port/docs/superpowers/briefs/2026-12-15-c406-by-detail/design-v2/design.md`, "v2" below). **Where a v2 section
still holds it is named, not copied.** Astra builds from `build-plan.md` beside this file; the past answers it changes
are in `answers.md`; round 11 in `round11.md`; what stays his in `open.md`.

A claim marked **(checked)** was read in the file and function named; **(unchecked)** was not.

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
(D4165's note); the count follows a meeting or a note you moved yourself (D4079, D4146); Hex's own move counts on the
day left and the day reached, his remark with it (D4147, D4151); "Mark all as seen" always clears (the known state
becomes the day now).

Two branches, by his D4161–D4163:
- **Branch C (comparison)** — §2–§8. Only after try N1 of [DB-LIMITS-TEST] passes and its save and open times are
  acceptable (D4161, D4162). N1 exists on the local branch `claude/db-limits-test-398` (row N1 of
  `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-tries.md`, **checked** there; **not on
  `origin/claude/db-limits-test-398` when I read it** — the host should confirm it was pushed).
- **Branch H (history fallback)** — §9. If N1 fails, or he keeps "new" but the shared record is too slow: v2's
  history count, with §2's groups.
- If neither is fast enough he may drop "new" and keep only the change history (D4162) — §10 says what is left.

**The unit function (§2) and the pending change (§7) are the same on both branches.**

## 1. Words

- **Item** — a thing with its own hidden id: a wave, a flying line (formation) with its jets, a programme item, a duty
  block, a duty row, a sim row, a ground row, a written note on the schedule, a section note; an input (meeting,
  leave…); a calendar note; and per day: the day's title, the sign-off boxes, the hidden-warnings list, the day's OIL
  decisions, the issued-version pointer.
- **Box** — one stored value of an item (one address of `canonical.ts canonicalContent`, by row id; one person on one
  place; one sign-off box).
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
   the people of one list place, the written notes of a day, a day's calendar notes, the people on one calendar note.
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
4. **Per-day aggregates stay as they are:** the day's OIL line (one, folded into the input that explains it —
   **checked:** `dayPendingItemsIn`, `oilMovedInputsOnly`); each warning hidden or flagged again that still applies
   (1 each — `hidePending`); pending only: the frozen-warnings difference (`warnDelta`); the Logic-values entry
   (`oilrv:` — §6).

### 2.2 Which box is "when" and which "what" — one table, `aspectOf(addr)`

From the address list in `engine/restore.ts dayKeys` (**checked**, lines 53–135) and the input's own fields.

| Item | when | what | who |
|---|---|---|---|
| Wave (`wl`, `it`, `tr` + `standalone`/`noconf`) | in-times `it:` | label + kind (night) `wl:`, traffic `tr:`, the two synthetic flags | — |
| Flying line = formation + its jets | `ff:….to`, `.ld`, `.br`, `.rl` (take-off, landing, brief, rally), area times `at:` | `ff:….cs` (callsign, cancel + reason, shift), `.msn`, areas `ar:`, each jet's `fr:` (remarks, cancel, red box, role, MAIN/SPARE, Flies) and stores `st:` | each seat |
| Programme item | `ap:….str`, `.end` | `ap:….prog` (name, cancel + reason, red box, Info only), `.sub`, `.rmks` | its who-list |
| Duty block | — | `dl:` (label, kind, flag) | — |
| Duty row | `dr:….str`, `.end` | `.role` (role, cancel, red box), `.rmks` | holder seat, extras list |
| Sim row | `sr:….str`, `.end` | `.label` (label, free-text who, cancel, red box), `.rmks` | FCP, RCP, passengers, extras |
| Ground row (not from an input) | `gr:….str`, `.end` | `.prog`, `.rmks` | name, extras |
| Written note / section note | — | its words; public or scheduler-only (`npub`) | — |
| Input (with the ground row it landed) | what the day prints of its times: start, end, dates, "till" | type, title, to, remarks, cancel, red box, Info only, F/O/A, OIL answer; **new only:** documents, LATE mark | each person (D736), one-for-one replacement 1 (D4166) |
| Calendar note (**new only**) | — | its words | each person on it; their order is rule 2 |
| Day title (**new only**) | — | its words | — |

Readings in this table that are mine, each put to him in `open.md` ("smaller points"): a jet's words belong to its
flying line (four jets' stores changed on one line read 1); a wave's in-times are its "when" and its traffic part of
its "what"; an area time counts with the line's times and the area with its words.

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

`{ item, aspect: 'add'|'remove'|'order'|'who'|'when'|'what'|'oil'|'hide'|'warn'|'ver'|'sign', boxes: [{addr, from, to}],
jump, keys }` — every changed box with its before and after, so a line shows every old and new time ("all the times
in sight"). `keys` are the row-id addresses, as `PendUnit.keys` today, which is how a line finds its history entries
(who, when, "the edits behind it").

### 2.4 Worked numbers (both counts unless said)

Flight slipped (brief, take-off, landing) 1 · start and end of a row 1 · a meeting's time and remark 2 · Pike replaces
Ranger and the start moves 2, Blade staying or not · Pike added and start moved 2 · two seats filled in stages 2 ·
swap inside one list 1 · swap between two seats 2 · name and red box 1 · two written notes swapped 1 · wave renamed and
made night 1 · new meeting for four 1 · plan switched in with six differing rows 6 · Sort all reordering three lists 3.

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

Then `new(P, day) = unitsOf(known(P, day), now, day)`, less the pending-only axes (`warnDelta`; the printed CAT and
seat a Quals change moves — these are derived from records the day does not own; under comparison they are history
only. A reading, in `open.md`).

### 3.2 The bookmark

- One bookmark **per person, per squadron, per day (date)**: the position in time of that person's last "Mark all as
  seen" that covered the day (a day's window marks that day; the week's window marks its seven). It replaces
  `upto`/`extra` of `settings/seen:<pid>` (**checked:** `state/changes.ts`, the `Seen` type and `markSeen`) for the
  count; marking single lines (`extra`) has no meaning any more. Still one row per person, written only by its
  owner through the one command `changes.seen` (unchanged permission).
- No bookmark for a day: the account's `seenFrom` (**checked:** `changes.ts seenFromOf`), else "before everything" —
  every item on the day reads as added, as every line reads new today for a seeded account.
- **A day-bound item** (everything in the day's own row) uses its day's bookmark.
- **An item that can change day** (an input, a calendar note) uses the latest of the bookmarks of the days it stood on
  when each was pressed: `P(item) = max{ bookmark(D) : the item's version at bookmark(D) covered D }`. So: seen once
  is seen (a leave marked on Monday stops counting on Tuesday too — as today, where its one line is listed on every
  day it covers); a remark Hex put on Tuesday's meeting, unmarked, still counts after Saber moves the meeting to
  Thursday, though Thursday itself was marked later (D4079). **It changes D4137** (after a seen move is undone,
  marking either day clears the meeting on both) — `open.md` Q4.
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
| Hex rewords a note and drags it Mon → Wed (D4151) | Monday, old words | Wednesday, new words | Mon 1, Wed 1 |
| Hex rewords; Saber drags it (D4146) | Wednesday, old words | Wednesday, new words | Wed 1, Mon nothing |
| A move Saber had marked, undone then redone by Hex (D4136 as narrowed) | moved | moved | nothing |
| A change Saber had marked, put back by Hex (D3466) | changed | as before | 1 |
| Hex changes, Saber puts it back herself (D3466) | Saber's value (the old one) | the old one | nothing |
| Hex unpublishes, changes a start, publishes again (D4131 as narrowed) | ORIG, old start | ORIG, new start | 1 |
| Saber deletes a note Hex reworded, unseen (R45) | gone | gone | **nothing — `open.md` Q1** |

### 3.4 Properties the build must hold as tests

1. Only P's own saves after the bookmark → `new = 0`, always.
2. "Mark all as seen" → `new = 0` at once, always.
3. A box put back to its known value by anyone → no unit rests on it.
4. The count does not read the change history: delete every history line and every number is the same.
5. `new` and `pending` over the same base and the same day give the same list (one function), less the two
   pending-only axes and plus the new-only items (§4).
6. The week's number is not a sum of days: an item that can change day is compared once as an item (whole add 1,
   whole remove 1, each person 1, when 1, what 1) if it touches the loaded week in the known state or now; day-bound
   units add up (V5: Mon–Fri 1 each, the week 1).

## 4. What each count covers

- **Both:** everything that goes out — the canonical fields of the day (`canonical.ts DAY_CANONICAL_FIELDS`:
  written notes, programme, waves, sims, duties, ground, the four section notes and which are public), inputs and
  their filing, the day's OIL line, hidden warnings that still apply.
- **New only:** calendar notes; the day's title (`DayRmk`); an input's documents and LATE mark; the sign-off boxes
  (§4.1); the issued-version pointer (§4.2); the OIL cause line where nothing is issued (§6).
- **Pending only:** the frozen-warnings difference and the printed CAT / seat (derived).
- **Neither (history only):** a publish and the signatures it used (D4076, D4077); saving, renaming or deleting a
  spare plan; section order and other layout (`secOrder`, `gman` — excluded fields); live warnings; Quals; anything
  put back.

### 4.1 Signatures (D4168) — new only, never pending

The stored facts: `SCHED.sign` holds a name per box; a box is never emptied by an edit — it SHOWS empty while its
binding no longer matches (**checked** in v2's head: `publish.ts signShown`, `signBoundOk`; the binding's fields
**checked:** `schema.ts SignBinding`, incl. `orv`, the Logic values at signing).

- One unit per box whose **stored name** differs between known and now — signed, cleared by the Clear button, or
  signed by a different person.
- A newly stored name that is not showing now (its binding has since broken) does not count — there is nothing to
  see; the change that broke it counts by itself.
- A box that only went blank because the schedule or a Logic setting changed under it does not count: its stored
  name has not changed. This is what makes "boxes a Logic setting cleared are covered by the line" true with no
  special case (D4164, D4168). **It is also a choice he has not been shown — `open.md` Q2** (a start changed on a
  day he saw fully signed: 1 new, not 5).
- **A publish resets the boxes' base to blank.** When the day's issued version differs between known and now, the
  known boxes are read as empty: signatures a publish used add nothing, whoever published (D4076), and boxes signed
  after it for the next amendment count from blank. "Sign-offs cleared" before a publish adds nothing once the day is
  out (D4132) — it falls out of the same rule.
- Only the working copy's boxes are compared. Boxes of another saved plan are not on the day; they count when that
  plan is switched in (a reading — it changes one clause of D4139; `open.md`, smaller points).

### 4.2 The issued version — "less out than you last saw" counts 1

Compare the day's issued version (`cv`, **checked:** `schema.ts ScheduleDayRow.cv`) in known and now: **1 when the day
is now on a lower version than the person knew, or on none** (Unpublish, "AL n withdrawn", a publish undone). Nothing
when it is the same or higher — a publish or an amendment going out counts nothing (D4076, D4139). Withdrawn and
published again with a start changed: 1, the start (D4131 as narrowed by D4163).

## 5. Branch C — the shared record

### 5.1 What is versioned

A **version** = one saved record's content at one point, with who saved it and when. Four kinds of record:

1. **The day** — the count's slice of `weeks/<wk>#<di>` (**checked:** `schema.ts ScheduleDayRow`): `d` (the canonical
   fields plus `oild`), `sg` (the four stored names), `wo` (hidden warnings), `cv`. NOT `dr` (the spare plans), `c`/`p`/`ad`
   (marks), `sb`.
2. **An input** — the whole `Input` record, by its id.
3. **A calendar note** — the `PlanNote` record, by its id (`id`, `date`, `text`, `ids`, `ord` — **checked:**
   `schema.ts PlanNote`).
4. **The day's title** — by date. And, for §6, **the Logic page's OIL values** (three numbers) with who set them.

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

It writes the person's bookmark for the day (or the seven days) = the position of the newest version of anything on
it. Nothing else is written; no copy is taken (D4161). A person pressing it while someone else is mid-edit sees the
state as of that position; edits after it count.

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
- A week's versions are cleared whole a set time after the week ends (proposed: four weeks — the agents' figure, set
  by N1's growth numbers). After that the days of that week show the History button and no number (`open.md`,
  smaller points). A bookmark older than the limit is treated the same way: no number rather than a wrong one.
- Clearing only ever removes versions older than a safety margin, so it cannot race a bookmark being written.
- **Whenever a known state cannot be built** (cleared, a digest that does not match, not yet loaded): the day shows no
  number — never a guessed one — and the History button as on any day with history.

## 6. The OIL cause line (D4164, with D4134) — low priority, last, dropped if it costs more than expected

- **When:** a Logic OIL value changes and, for a day, what anyone earns differs (worked out from the day's OIL
  evidence under the old and the new values), or signatures' bindings break on it (`SignBinding.orv`).
- **What is new saved data:** who last changed each OIL value and when (the Logic page's record today — **unchecked**,
  as v2 says); under branch C the Logic OIL values are a versioned record, which gives it for free.
- **The count:** new — 1 per day while what people earn (or the Logic-broken state of the boxes) differs from what the
  person knew: one unit `oil-cause`, in place of the day's OIL line, never beside it. Pending — 1 on an issued day
  where earnings changed: this entry already exists (**checked:** `dayPendingItemsIn`, the `oilrv:` entries — "never
  folded: it is nobody's input, and its own act"); the line gains its words.
- **The boxes it cleared add nothing** (§4.1 — their stored names did not change).
- **The line:** one per day in the history, written when the week is next opened if nobody had it open (D4134, R30),
  naming the setting, who, each person's OIL before → after, "sign-offs cleared" where they were. Its words: Opus
  drafts, a fresh Fable reviews (D2441); its look: `oil-line-mockup-spec.md`, shown to him before any build (D1625).
- **What changes in his earlier answers:** under comparison a setting changed and put back counts nothing (it read
  "1 new" until marked, D4150's R31) — `open.md` Q3. It still counts after the day is signed again and published
  (R32 holds: what people earn still differs from what the person knew).
- **Cost, for the "drop it" call:** the who-and-when record is needed by D4134's line anyway; D4164 adds the
  before → after list and firing where no signature cleared. Small beside the rest. If dropped: D4134's line stands
  as it is.

## 7. What pending changes, and what must not move

Changes (the same on both branches): §2's grouping; the early return gone; written notes paired by id. So, on a
published day: a slipped flight 3 → 1; a row's start and end 2 → 1; a meeting's time and remark 1 → 2; the only
person replaced plus a start 1 → 2; a replacement among others plus a start 3 → 2; name plus red box stays 1; two
notes swapped 2 → 1.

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

| Place | Reads today (checked unless said) | v3 |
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

History listing — which day lists an input's or a note's line, the "‹name› was on ‹days›" notes, the bubble — is v2
§5.1, §6.3 and stays whole (D4141–D4144, D4146, D4148, D4149). It no longer decides any number.

## 9. Branch H — if the database test fails (D4163's second half)

v2 stands (its §1–§9), with these changes; D4073's "history lines only, nothing saved", D4074 ("only Mark all as seen
clears"), a hand put-back counting, and v2 §3.5's Undo rules all stay.

1. **Addresses become (item, aspect).** v2 §2 rows 19 and 20 give `item|when` or `item|what` through §2.2's table —
   the same `aspectOf` the unit function uses; row 14 (an input's own detail) gives `inp|when` or `inp|what` by its
   field. One changed input no longer counts once for everything (D3956, D736 as narrowed by D4165).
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
7. **Signatures** as v2 §3.7 with D4168's last sentence: a missed signature counts until marked seen or used.
8. V7 reads 2 (the hide is a line); V8 1 and 1.

Branch H needs v2's step 1 (every change writes a history line) — branch C does not need it for the count.

## 10. If he drops "new" (D4162)

Pending as §2 and §7. Headings show "N pending" or the History button; the window keeps "All changes" and "To go
out"; "New to you", "Mark all as seen", NEW marks, gold dots and the OG tag go. A product change of its own — put to
him with pictures then, not designed here.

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

## 12. What I did not settle

- The size of a busy day's slice and so S1 against S2 — N1.
- Whether an issued amendment's lines are re-derived anywhere (§7).
- How the Logic page saves an OIL value (§6).
- Whether every Leave War move that re-files a leave links the old id (§3.2).
- `inpDetailKey`'s exact fields for the when / what split (§2.2).
- The look of the "New to you" difference list with entries opening under a line and lines grouped under a switch:
  drawn on his five-decision page as "Would read · not built"; whether that counts as his approved drawing (D1625) is
  the host's call — I would show one mock-up of it with the OIL line's.
