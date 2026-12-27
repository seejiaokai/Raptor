# "N new" as A by detail — the design (his D4073)

Written 15 Dec 26 by a fresh Fable helper (Fable 5.2) for chat 406, from the brief `D:/raptor-work/406/design/brief.md`.
Read only; nothing in the repo was changed or run. Branch read: `claude/draft-count-handover-360` (pull request 965).
Astra builds from this and from `build-plan.md` beside it (D4070).

What I opened: D4073's full row and the rows of D3461, D3462, D3466, D118, D3954–D3959, D4047–D4049, D172, D338, D736,
D109; the look-only rows of [DRAFT-COUNT-HANDOVER]; its backlog item; the scheduler page §History and undo; both blind
checks (`fable-detail.md`, `astra-detail.md`) and their brief; `fable-summary-v5.md` and the headings of
`redteam3-fable.md`; `engine/editlog.ts` and `state/changes.ts` whole; `ui/changesmodel.ts` lines 1–580 and 950–1120;
the line writers in `state/changelines.ts` (inputs, notes, Undo/Redo, warnings, note switch), `ui/board.ts` (every
branch of the board's button handler, row lines, cancel, plans, templates), `ui/interactions.ts`, `ui/oilsign.ts`,
`ui/oilmode.ts`, `ui/AvailWindow.tsx`; `engine/canonical.ts placeOf`; `engine/rowids.ts`. **Not opened:** the old
count's middle (changesmodel 580–950, to be deleted), `histbubble.ts`, `sched-commit.ts`, `undo/timeline.ts`,
`ChangesWindow.tsx` beyond its counting lines, the c401 folder, the `redteam3-astra/opus` reports. Claims that rest on
a code comment and not on code I read are marked **(comment)**.

---

## 1. The rule, in plain words

On a day's heading, "N new" answers one question: **since you last pressed "Mark all as seen", how many details of this
day has someone else touched?**

1. Take the lines of the change history that are on this day, made by someone else, that you have not marked seen.
2. File each under the detail it is about: SODB's start, SODB's remark, Ranger on SODB, the CUR CK box.
3. Several lines on one detail count once. Count the details.
4. Fixed points:
   - a new or deleted item counts once, with everything typed on it (D4073);
   - a move counts once, a swap twice (D109);
   - one changed input counts once, however many of its details changed, and each man added or taken off counts once
     more (D3956, D736);
   - each sign-off box counts once and stays new until marked seen (D4049);
   - a line that names no detail counts once, by itself (D4073);
   - a change and its own Undo count nothing only when you saw neither; an Undo or a Redo of something you had seen
     counts (D4073, D3466);
   - a detail put back by hand counts (D4073);
   - a detail you set yourself afterwards stops counting — that exact detail only (D3955, D4049);
   - a change counts on the day written on its own line (D4049).
5. The changes window lists every line the count rests on, so "Mark all as seen" always brings the count to nothing
   (D4047, D4073).

Nothing is saved for the count. It never reads the schedule as it stands, and never a copy of the sign-off boxes.

---

## 2. How a line becomes a detail — its address

Every address is worked out **from the line's own stored fields only** (`key`, `pl`, `pv`, `iid`, `iids`, `sub`, `fld`,
`sect`, `date`, `step`, `rv`, `steps`), with three pure string helpers that already exist and read no schedule:
`isPersonKey` (editlog), `rowIdsOfKey` (rowids — the hidden row ids inside a key, parent first), `placeOf` and `isList`
(canonical — whether a person's place is a fixed seat or a place in a list of people).

A line gives:
- **addresses** — one or more strings; lines sharing an address are one detail;
- a **chain** — the hidden ids of the rows it sits on, parent first (wave, formation, jet), used only for folding into
  a new or deleted item (§3.3);
- an **input** it belongs to, if any (§3.4);
- a **settle key** — what "you set this yourself afterwards" is matched on (§3.6), or none.

All addresses are per calendar day: the count for a day uses the lines that touch that day (`rowTouches`).

| # | Kind of line (who writes it) | Recognised by | Address(es) | Chain | Settle key |
|---|---|---|---|---|---|
| 1 | A typed box: time, callsign, mission, remark, area, stores, traffic, label, role text, in-time lines (`noteChange` / `markEdit` → `logEdit`) | `key` set, not a person key, no `pl` | `k:<key>` | `rowIdsOfKey(key)` | same |
| 2 | A standby row's MAIN/SPARE flip, its Flies tick, a wave's kind | `key` set and `pl` is `role`, `fly` or `wave` | `k:<key>|<pl>` | as 1 | same |
| 3 | A day note's words | `pl` starts `note:` | `note:<rid>` (never the key — a note's key renumbers, and is dropped when the note goes) | `[rid]` | same |
| 4 | A note made public / scheduler-only | `key` set, `lbl` ends ` · view-only` | `k:<key>|pub` | — | same |
| 5 | **New:** red box on or off; "Info only" on or off, on a typed row (§5) | `key` set, `pl` is `flag` or `info` | `k:<key>|<pl>` | as 1 | same |
| 6 | A man put on, taken off or replaced in a **fixed seat** — a cockpit seat, a sim's FCP/RCP, a desk's holder, a ground row's name (`placeOf(key)` is not a list) | person key | `k:<key>` and `m:<key>|<man>` for each man the line names (`from`, `to`) | `rowIdsOfKey(key)` | `k:<key>` |
| 7 | A man put on, taken off or replaced in a **list of people** — a programme crowd, a row's extra places, a sim's passengers (`isList(placeOf(key))`) | person key | `m:<list>|<man>` for each man the line names, **each its own detail**; the place number is never used | as 6 | `m:<list>|<man>` |
| 8 | A move — two neighbouring lines the window already pairs into one ("moved from … to …": `linesOf`, unchanged) | the pair | the two legs' `m:<place>|<man>` only (no bare `k:<key>`), **joined as one detail** (§3.2) | both | each leg's own (row 6 or 7) |
| 9 | A row added or removed: line, jet, wave, note, programme item, duty block or row, sim row, AMT block, ground item (`logRow`) | `pl` starts `row:` | `row:<last id of each chain>` — the row itself | the chain(s) in `pl` | none |
| 10 | A line, item, duty, sim or ground row cancelled or restored (`cxCommit`) | `pl` starts `cx:` | `cx:<key>` | `rowIdsOfKey` of that key | same |
| 11 | A warning hidden or flagged again | `pl` starts `hide:` or `hide-row:` | the `pl` | `[rid]` for `hide-row:` | same |
| 12 | A Blue/Red answer | `fld === 'mission-role'` | `role:<sub>` (the formation's hidden id) | `[sub]` | same |
| 13 | An input added or deleted; approved or taken back on the Leave War | `pl` is exactly `inp:<iid>` | input `<iid>`, as new or gone (§3.4) | — | none |
| 14 | An input's own detail: type, dates, times, title, to, remarks, till date, filed, OIL, documents, CX, red box, information only, LATE mark, F/O/A | `pl` is `inp:<iid>:<f>`, `f` not `people` | input `<iid>` (§3.4) | — | `inp:<iid>:<f>`; for times `…:times:s` and/or `…:times:e` (§5.3) |
| 15 | One man added to or taken out of an input | `pl` is `inp:<iid>:people` and the line carries `sub` | `inp:<iid>|man:<sub>` | — | same |
| 16 | An input of one handed to another man ("whose") | `fld === 'whose'` | `inp:<iid>|whose` | — | same |
| 17 | A Leave War line that names an input but has no `pl` (moved or approved on the war: `iid`, `iids`) | no `pl`, `iid` set | input `<iid>` (each of `iids`) | — | none |
| 18 | A sign-off box signed or cleared (`writeSign`) | `pl` starts `sign:` | `sign:<role>` | — | same |
| 19 | Published; withdrawn (`boundaryLines`) | no key, `sect` `day`, `lbl` starts `Published — ` or ends ` withdrawn` (the build's own `isPublishLine` / `withdrawVer`) | `ver` — the day's issued version | — | none |
| 20 | A Quals detail of one man | `sect === 'quals'`, `sub`, `fld` | `q:<sub>|<fld>` | — | same |
| 21 | **New:** a row moved by ▲▼ or by dragging; a section's Auto sort (§5) | `pl` starts `order:` | the `pl` — one detail per list, however many moves | — | none |
| 22 | An Undo's or a Redo's own line | `rv` set | none of its own — §3.5 | — | — |
| 23 | **Everything else: a line that names no detail.** Found: saved plan created; plan switched in; version loaded onto the working copy; day template applied; "Every section … sorted"; "Sign-offs cleared" (all four); the day's "no OIL earned" switch; one man switched on or off earning; an item "earns nobody any OIL" / "earns OIL again"; a calendar note of people (added, taken away, words, moved, a man added or taken off); Leave War lines about a man with no input id (a decision, an OIL award, a balance, a grade, a posting); "Leave grades", "Balances locked"; "Cleared N items of old clutter"; the history-cleared line; a roster add; any line kept before addresses existed (demo data, D56) | none of the above | **none — the line is its own detail and counts once** | — | none |

Rows 5 and 21 are the lines this build adds (§5). Row 23 is the ruling's "a line naming no detail counts once … never
dropped": the count's last branch is "its own detail", so a kind of line nobody thought of still counts.

**My readings in this table** (each is the agent's, not his):
- Row 7 against row 6: a replacement in a fixed seat is one detail (one line, D113's "one"); a replacement made by
  dropping a man on another's puck in a crowd is two (each man is one — D113, D736).
- Row 20: a Quals change is counted on the day it was made (D338 (7)) — see §8.
- Row 23 for the OIL switches: an item or a man switched off and on again reads 2 (two lines, no address). Chat 372
  already told him the old build reads 2 here.

---

## 3. The counting steps

One pass over the loaded lines (at most 2,000), oldest first, for the seven days of the loaded week; the answer is kept
until the history, the bookmark, the week or the person changes (§9).

Words used below: a line is **yours** if you made it; **unseen** if someone else made it and `isNewToMe` says so (after
your bookmark and not marked one by one); **seen** otherwise. A line made by no person is never counted, as today.

### 3.1 Which lines are in play on a day

A line is on day D when `rowTouches(line, D)` — the dates stored on the line itself, both spans of a line that moved
(D4049's reading: "the dates stored on the change's own line"). **The heading and the window use this one test**
(§6.3). A line spanning several days is in play on each.

Step A works out, per day, the set **E** of lines that count:
- an unseen line with no Undo or Redo against its step: in E;
- lines of a step that has Undo or Redo lines: decided by §3.5;
- yours and seen lines: not in E (they are used only to settle, §3.6).

### 3.2 Details, and a move counting once

Each line in E contributes its addresses. A **move** (row 8) joins its two legs into one detail; a fixed-seat line (row
6) joins its `k:<key>` and its `m:<key>|<man>` addresses into one. Implemented as a small union-find over address
strings: "N new" is the number of joined groups, after folding (§3.3–3.4) and settling (§3.6).

Why the man is part of a fixed seat's address:
- Bane put on seat 1, then moved to seat 2 → the put-on (`k:s1`, `m:s1|Bane`) and the move (`m:s1|Bane`, `m:s2|Bane`)
  join → 1. Pending says 1.
- Bane moved from seat 1 to seat 2, then Ace put on seat 1 → the move (`m:s1|Bane`, `m:s2|Bane`) and Ace (`k:s1`,
  `m:s1|Ace`) stay apart → 2. D109's own example reads 2.
- Rune taken off seat 1, then Tally put on it → both carry `k:s1` → 1 (D113: a replacement is one).
- A swap of two seats is two replacement lines on two seats → 2 (D109).
- A move dragged back by hand → both moves carry the same two legs → 1.
- A man moved A → B → C → the two moves share `m:B|man` → 1.

**This is gap 7:** the window lists a move under both items, but the count works on the paired line, so it is 1.

### 3.3 A new or deleted item counts once

Let S be the hidden ids named by the `row:` lines in E for the day (rows added or removed by someone else, unseen). For
every line in E with a chain: if any id of its chain is in S, the line is **folded** — it counts under
`row:<the first such id, parent first>` and contributes no address of its own.

- A new programme line with start, end, one pilot and a remark → all five lines fold → 1 (measured pending: 1).
- An existing line's start, one pilot added, remark → no row line in E → 3 (measured pending: 3).
- A wave removed with changes typed on its lines earlier, unseen → 1.
- A row added and then deleted, both unseen → both lines are `row:<same id>` → 1 (D4073: put back by hand counts).
- A row **you** added, then filled in by someone else → your row line is not in E, nothing folds → one per detail.
- A new wave to which lines are then added one by one, all unseen → every line's chain holds the wave's id → 1.
  **Reading (the agent's):** the wave is the new item and its lines are its details. Never nothing; it may read lower
  than pending would — not measured.
- A jet taken off an existing formation, and the formation's start changed → the jet's row line folds only that jet's
  seats and remarks → 2.

### 3.4 One input counts once

For each input `<iid>` with lines in E on the day (rows 13, 14, 17):
- if E holds a row-13 line for it (added, deleted, approved, taken back) — the input is new or gone: **every** line
  of that input in E, its people lines (rows 15, 16) included, folds into one detail `inp:<iid>`;
- otherwise its row-14 and row-17 lines are one detail `inp:<iid>` (D3956), and each row-15 or row-16 line is one more
  (D736).

So a meeting re-timed and re-worded is 1; with one man added, 2; a meeting filed for four, 1. Its row on the schedule is
the input itself (a time or remark typed on the row writes the input's own line — D739), so it is counted with it.

An input covering several days counts 1 on each day it covers and once in the week's number.

### 3.5 Undo and Redo across the bookmark (gap 1)

The build's `netLines` rule — "every undone step counts nothing" — goes. In its place, per step and per day:

Put the step's **events** in order: the change itself, then each Undo and Redo line naming it (`steps`). On day D an
event is **unseen** when one of its lines on D is unseen.
- What you knew: the state after the last event that is not unseen (yours or seen) — "done" after the change or a Redo,
  "not done" after an Undo, and "not done" if every event is unseen.
- What stands: "done" or "not done" after the last event.
- **Same → none of the step's lines count on D.** A change and its Undo you never saw: nothing (D3462, D4073). An Undo
  and its Redo you never saw, after a change you had seen: nothing — **reading (the agent's)**, the same reasoning one
  step on.
- **Different → the step's own change lines on D go into E**, whether or not you had seen them, and are filed, folded
  and joined like any other line. The Undo and Redo lines add nothing of their own. So: seen change, unseen Undo → the
  change's details count again (D3466: "1 new"); change, Undo and Redo all unseen → it counts as a plain unseen change.
- The change's lines count on D only while an unseen Undo or Redo line of that step is on D. (This keeps §7.2 true.)
- If the change's lines are not loaded, or none is on D (the 2,000 limit; a step that wrote none): the unseen Undo and
  Redo lines on D cancel in pairs, and one left over counts once as its own detail.
- **One exception — a publish.** A step holding a "Published — …" line never cancels with its Undo: its unseen Undo
  counts on the `ver` detail. Reason: undoing a publish empties the four sign-off boxes and writes no line for them
  **(comment** — `changesmodel.ts` at `netRows`, `state/sched-commit.ts schedPostRestore`**)**, so the day is not as you
  knew it. This closes Astra's case "you saw four signatures; Hex publishes and presses Undo" (today's rule: 0; here: 1).
  A withdrawal and its Undo cancel as any step does — its Undo gives the signatures back **(comment**, v5's summary**)**.
  **Reading (the agent's).**

An Undo touching two days writes one Undo line for each run of days. **Each day is judged by its own lines.** See §10
for the reading this drops.

### 3.6 Your own later change settles the exact detail (gap 3)

An unseen line L in E stops counting when **you** made a line M such that:
1. M is later than L in the history's order;
2. M's settle key equals L's settle key (§2's last column) — the exact detail;
3. M's own step is not undone now;
4. no "wholesale" line — a plan switched in, a day template applied, a version loaded (marked `pl: whole:…`, §5.4) —
   lies between L and M on that day.

A joined group (a move, an input) stops counting only when **every** unseen line in it is settled. So after Hex moves
Tally from SODB to MASS BRIEF and Saber sets MASS BRIEF herself, SODB still gives 1 (D3955).

Never settled, by construction (no settle key):
- a new or deleted item, and everything folded into it;
- an input added or deleted, and a war line with no `pl`;
- a line that names no detail;
- a row order; the day's issued version.

And the closing of the named holes:
- **A list of people is matched by the man, never the place number.** Hex takes Bane off a crowd; Saber later adds
  Viper, who lands where Bane stood: her line is `m:<list>|Viper`, his is `m:<list>|Bane` — not settled.
  Saber putting **Bane** back herself does settle it (D3466: your own put-back shows nothing new).
- **An input's start and end are two details.** Hex changes the start; Saber changes only the end: her line settles
  `…:times:e`, his is `…:times:s` — still 1 (D4049).
- **Not while your own change is undone** (condition 3).
- **Not across a plan switch** (condition 4): Astra's case — Hex changes Friday's start on Plan B; Saber switches to
  Plan A, changes that start there and switches back — keeps Hex's line counting. Both plans keep the same hidden row
  ids, so without the wall her edit would hide his.

### 3.7 Signatures and a publish (gap 6) — a question for him

What the rulings give: each sign-off box is its own detail and stays counted until marked seen (D4049); a publish is
the `ver` detail and reads 1 (D3957). Four unseen signatures and then an unseen publish would therefore read **5** on
every day that goes out while you were away, because every publish needs four signatures. D4073 says D3957 does not
settle that total.

**Proposed rule (Q2, recommended):** signatures on a day that are followed, later in the history, by a publish of that
day **go with the publish** — someone else's unseen publish counts 1 for the lot; your own publish settles them. The
window still lists all five lines. Built behind one switch (`SIGN_FOLDS_INTO_PUBLISH`), so either answer is one line.

Until he answers, build the recommended side and keep the other as the switch's second value, each with its test.

Not a question, and already as ruled:
- signed, then that box cleared, unseen → 1 (one detail, D4049);
- four signed, then "Sign-offs cleared", unseen → 5 (four details and one line that names no detail);
- a box emptied by the app itself (a change to the day's content moves out from under a signature; a publish spends
  them) writes no line and adds nothing: the change that caused it is what counts.

---

## 4. What stays, what goes

| Thing on this branch | Decision | Why |
|---|---|---|
| The bookmark — `state/changes.ts` (`upto` + `extra`, per squadron) | **Stays, unchanged** | It is the "Mark all as seen" record D4047 and D4073 rest on. |
| `pl` on a history line | **Stays** (carried from D4048's reading "the history's place … fields stay") | It is the detail's address. Three new values: `flag` / `info`, `order:…`, `whole:…`. |
| `pv` on a history line | **Stays** (same reading: "… and value fields stay") | Read in one place only: to tell an input's start from its end (§5.3). Nothing new is saved; taking it out would touch every writer for no gain. |
| `boxes` on a history line — the saved copy of the sign-off boxes | **Goes**: the type's field, the block in `push` that writes it, the lines of `elogLoad` that read it, and the `SCHED` / `SIGN_ROLES` / `signShown` imports in `editlog.ts` if nothing else there uses them | D4073: "never … a saved copy of the sign-off boxes". |
| `step`, `rv`, `steps` | **Stay** | §3.5 reads them. |
| `netRows`, `netAll`, `undoneSteps`, `signLine`, and the whole "what you last knew against what stands now" block (`Place`, `Op`, `newPlaces`, `liveCell`, `owners`, `membership`, `unitsOf`, `freshOf`, the `shownBoxes` / `storedBoxes` memo) | **Go** | D4073 replaces the count; no fifth fix round. The new count reads no live cell, no warning list, no sign-off box. |
| The plain net count (`dayCounts().all`, `chgDayCounts().all`) | **Goes, as the plan's last step, the host's call** | No heading shows a plain count since D3501; only tests read it. Left in, it is a second count nobody sees that can drift. |
| `elogInputDays`, `inputDetail`, and the "an input's detail lines show on the days it covers now" rule in `elogRowsForDates` | **Go** (gap 11, §6.3) | D4049: one rule for the heading and the window — the line's own dates. |
| The paired-move line (`linesOf`), items, groups, "Group by: Item / Who", the NEW tags, the gold dots | **Stay, unchanged** | D4073 changes the heading's count alone (D3958). |
| D4048's reading "the built test of one Undo over two days becomes one acknowledgement (D338 (5))" | **Dropped, by name** | See §10. |
| D4048 itself, and v3–v5's walls, stretches and owner chains | **Not carried** | Replaced by D4073. Only one "wall" idea survives, in §3.6 condition 4. |

---

## 5. Changes that leave no history line (gap 5) — each gets one

Confirmed by reading the code (the host confirmed the first two kinds in the app; **the host should press the others
before they count as confirmed**):

| # | Change | Where | Why no line today |
|---|---|---|---|
| W1 | Red box on/off on a flying line's jet | `ui/board.ts` `ds.lflag` (~l.1060) | `markEdit(key)` with no values — `logEdit` needs both |
| W2 | Red box on/off on a programme item | `ds.pflag` (~1152) | same |
| W3 | "Info only" on/off on a programme item | `ds.pinfo` (~1161) | same |
| W4 | Red box on a duty row | `ds.drflag` (~1231) | same |
| W5 | Red box on a sim row | `ds.srflag` (~1270) | same |
| W6 | Red box on a typed ground row (a row from an input already writes the input's "red box" line) | `ds.grflag` (~1330) | same |
| W7 | "Info only" on a typed ground row | `ds.grinfo` (~1342) | same |
| W8 | A row moved one place by ▲ / ▼ | `ds.mvup` / `ds.mvdn` (~1005) → `engine/reorder.ts applyMove` | no call to any writer |
| W9 | A row, a line, an in-time line or a wave dragged to a new place | `ui/rowdrag.ts` (~302) → `applyMove` | same |
| W10 | A section's ⇅ Auto sort (only "Sort all" writes a line) | `ds.sortsec` (~1016–1046) | same |
| W11 | A calendar note moved to another day: its line is dated the day it reached only, so the day it left shows nothing | `state/changelines.ts noteLines` (~525) | the line carries no `wdate` |

### 5.1 The lines to write

- **W1–W7:** one keyed line each, on the cell `markEdit` already marks, with `from` / `to` and `pl: 'flag'` or
  `pl: 'info'` — the pattern of the note's "view-only" line (`changelines.ts` ~828). Words: the input's existing ones —
  "`<the row's name>` · red box", off → on; "`<the row's name>` · information only", no → yes. A keyed line also gives
  the cell its gold dot and History bubble.
- **W8–W10:** one keyless line each, `pl: order:<list>`, where `<list>` is the hidden id of the wave (its lines), of
  the duty block (its rows), or `<section>` for a day-level list (`waves`, `ground`, `prog`, `sims.<kind>`, `notes`,
  `intimes:<wave id>`). Draft words: "`<section or wave>` · order changed" for a move, "`<section>` sorted" for Auto
  sort (beside the built "Every section on Mon sorted"). Written before `afterSchedMutate()`, as `logRow` is, so the
  line rides the edit's own command and its Undo names its step.
- **W11:** add `wdate: b.date` to the note's "moved" line, so it is on both days, as a moved input's line is.
- **These are words people read** (the changes window): Opus drafts, a fresh Fable reviews (D2441) — the host's step,
  before the build's look. They are new lines in an existing list, in existing patterns; whether D1625 asks for a
  picture first is the host's call — I would show him the four sentences with the design's questions.

### 5.2 Finding the ones nobody has named

A test, not a search by eye: drive every control of the board and the week that changes a day through its real handler
(the button handler's `data-` branches, the drag, the windows), and after each press assert that the history gained at
least one line whose `step` is that command's. Any control that fails is a finding; it gets a line in the same build.
The plan lists the controls. This is the build's first red test.

### 5.3 The input's "times" line (gap 3)

`changelines.ts` ~189 writes one line, `pl: inp:<iid>:times`, for a change to the start, the end, or both. Add to that
line `pv: [<start>|<end>|<all-day or half-day mark> before, the same after]` (raw values, not words). The count reads
it: the start changed → settle key `…:times:s`; the end → `…:times:e`; both, or a change of the all-day / half-day
mark, or a `pv` it cannot read → both. Counting is untouched (the input is one detail).

### 5.4 The wholesale lines get a mark

"Plan … created" and the plan switch (`board.ts` ~2027, ~1927), "Day template … applied" (~1868), a version loaded onto
the working copy (`interactions.ts` ~1880): add `pl: 'whole:plan' | 'whole:tpl' | 'whole:ver'`. The mark is **not** an
address — each such line still counts once by itself (row 23). It is read only by §3.6 condition 4. No words change.
Matching these lines by their words instead is what broke in v5 (red team 3, finding 1).

**Reading (the agent's):** making a line's own address more exact (`pl`, `pv` on lines the app already writes) is not
"saving something extra" in D4073's sense — no new record, no copy of the day. D4073 itself asks for these three.

---

## 6. What each surface shows

### 6.1 The day heading (and the ⓘ panel, the picker's gold dots, the admin's clock)

- A day not yet published: "N new" from this count; with nothing to count, the History button (D3501).
- A published day: "N pending" when something waits, its gold dot lit when this count is above nothing; with nothing
  waiting, "N new" from this count. **Reading (the agent's):** D4073 speaks of a day not yet published; one count is
  used for both, so the two can never disagree and nothing of the old count is kept alive.
- The ⓘ Day details panel reads the same function (D3960).
- The window's day picker dots: each day's own number.
- The admin's clock on Edit Schedule: the same count run once over the whole loaded week — a line or an input covering
  several days counts once there.
- The "OG" tag on a puck (D172): worn where a counted line put that man on that place — a fixed seat by its key, a
  list by `<list>|<man>`. As today, whether the puck still holds that man is checked as the puck is drawn. **Reading
  (the agent's):** that check draws the tag; it is not "reading the live schedule to work out the count", which reads
  nothing live.

### 6.2 The window's "New to you" tab and "All changes"

- Both tabs list **lines**, as built; every line new to you wears NEW; nothing is hidden, a change and its Undo
  included (D338, D3462).
- "Mark all as seen" marks every line the tab lists as new, for that day or week, for you alone; it is enabled whenever
  one line is new — so also on a day whose heading shows only the History button because a change and its Undo cancel.
- The tab's number: **stays a count of lines until he answers Q1** (D3958).

### 6.3 Gap 11 — the heading and the window file a line on the same day

Today `elogRowsForDates` also lists an input's detail lines on the days the input covers **now**. D4049 rules the
other way for the heading, the window and the History bubble. So the window's line set becomes exactly
`rowTouches(line, day)`:
- Hex adds a remark to Ranger's Tuesday meeting; Saber moves it to Thursday. Tuesday: "1 new", and its window lists
  Hex's remark and Saber's move (her line carries the days it left). Thursday: nothing new; its window lists the move.
  A tap on the Tuesday line still goes to the meeting on Thursday (the line's `iid`).
- **The difference to name:** Thursday's "All changes" no longer shows what was done to the meeting while it stood on
  Tuesday. That is D4049's own example. v5's Q4 stays true: a line made while the input stood in another week is
  listed only in that week.
- `chgDayHasLines` (whether the History button shows) uses the same test.
- The History bubble (`histbubble.ts`) — **not opened**; the plan has Astra check it files by the same rule.

---

## 7. Proofs, in words

### 7.1 No change is hidden

Claim: if the day's heading shows nothing new, every detail of the day is as you last marked it seen, or as you set it
yourself — with the stated limits below.

1. Every change to a day writes at least one line on that day (§5 closes the known holes; §5.2's test finds the rest
   and stays in the suite).
2. Every unseen line of someone else's on the day is in E, unless its step's state is the one you knew (§3.5). The Undo
   machinery restores the step's own snapshot, so "undone, and you never saw it done" is the day you knew. The one case
   where an Undo leaves more behind — a publish — never cancels.
3. Every line in E counts, in exactly one detail (its own address, the item or input it folds into, or itself when it
   names none — the last branch), unless **you** later set that exact detail yourself while it stood — then you know
   its value, because you typed it.
4. Folding and joining only merge counts; a group with one unsettled line still counts 1.

So a zero means: no unseen line, or only cancelled pairs and details you set yourself.

**The limits, each stated to him rather than hidden:**
- the 2,000-line limit (§8.1);
- a Quals change shows on the day it was made, not on the days whose pucks it changes (§8.3);
- a change made on another saved plan of the same day is listed and counted on that day, but the line does not say
  which plan (Astra's point; not solved here — it never hides, it may puzzle);
- two devices' clocks, at the database step (§8.2).

### 7.2 "Mark all as seen" always clears

1. The heading's count for a day rests only on lines that touch that day by `rowTouches` — and the window's "New to
   you" tab for that day lists exactly the lines new to you that touch it by the same function (§6.3).
2. Every counted detail needs at least one **unseen** line on that day: a plain detail is made of unseen lines; a
   detail counted through an Undo or Redo (§3.5) counts only while an unseen Undo or Redo line of that step is on that
   day.
3. The button marks every unseen line the tab lists, by the line's own identity. A line arriving between the drawing
   and the press is not marked and shows as new afterwards — correct.
4. After the press no unseen line is on the day; by 2, nothing counts.

The same holds for the week's window and the clock's number.

### 7.3 What reads one high, and why

| Case | Reads | Why |
|---|---|---|
| A detail changed and put back by hand, unseen | 1 (pending: nothing) | Ruled, D4073. |
| A row added then deleted, unseen | 1 | The same ruling. |
| An OIL switch off and on again | 2 | Two lines that name no detail. |
| Four boxes signed, then "Sign-offs cleared" | 5 | Four details and one line naming none. |
| A man swapped for another by dropping on his puck in a crowd | 2 (in a fixed seat: 1) | Each man in a list is one (D113, D736). |
| A typed Ground row's time and remark | 2, where an input's time and remark is 1 | As pending counts them (D3956); uneven, and so is pending. |
| Two Leave War corrections to one award | 2 | The lines carry no record id (D4073: counts once each). |
| A seen step with two details, then undone | 2 | Two details went back. The "New to you" tab lists one line (the Undo) — see Q1. |
| A Blue/Red answer on a line of a wave that is then removed | wave 1 + answer 1 | The answer's line names its formation only, not its wave. |

**What reads low — never nothing:** a wave's in-time lines are one box, so two lines changed read 1; one jet's stores
read 1; a new wave built line by line reads 1 (§3.3).

---

## 8. The three notes the brief asks for

### 8.1 The 2,000-line limit (gap 8)

The history in the browser keeps the newest 2,000 lines. An unseen line older than that is gone from the count **and**
from the window — today's build and every design share this. This design does not hide it further, and does not fix it:
- now: nothing is built; it is written in `ui-contracts.md` as a known limit;
- at the database step: the count's input becomes "every line after this person's bookmark on the loaded week's days",
  asked of the store, not "the newest 2,000". The counting function takes a list of lines and a bookmark and does not
  care where they came from, so nothing in it changes. Filed for [DB-ONE-MASTER-FIXES] in the plan's document step.

### 8.2 Two devices' clocks (gap 9)

The bookmark is a position by (wall clock, line id). Today there is one browser per store, so one clock. At the
database step a line from a device with a slow clock could sort behind a bookmark and never be new. The cure belongs to
that step: order by the store's own running number (`EditLog.seq`, which `data-model.md` already plans), and keep the
bookmark as that number. Noted in the same place.

### 8.3 Quals (gap 10)

A Quals change (CAT, seat) is a line dated the day it was made, counted on that day — **that is right as ruled**
(D338 (7): "a Quals change is a line dated the day it was made"). The days whose pucks it changes show nothing. To
count it there the count would have to read the schedule as it stands, which D4073 forbids. On a published day the
change already reads pending (D186). No question for him; said here so nobody "fixes" it into a live read.

---

## 9. Speed, and nothing saved

- **Nothing saved.** No new record. One field (`boxes`) stops being written. The bookmark is as it was.
- **One pass.** Addresses are string work on each line's own fields; `rowIdsOfKey` and `placeOf` split a key — no walk
  of the week, no `posKey`, no `itemOf` (which looks each line up in the live week). A line's parsed address is
  remembered against the line object, which never changes after it is kept (a note's key may renumber — which is why
  a note's address is its `note:<rid>`).
- **Kept between draws** on `${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${me()}` — the history, the
  bookmark, the week, the person. The old key's sign-off-box look, store version and warning list all go, with the
  measured cost they carried (about 45% of a week's paint with a week signed, per the code's own note).
- **Size.** 2,000 lines, a handful of map and set operations each; the settle check is one map from settle key to your
  latest standing line; folding is a set lookup per chain id. Fable's blind check estimated "well under a few
  milliseconds on a phone"; Astra's stand-in timed 0.13 ms on his PC. **Neither is a phone measurement** — the plan
  has a cost test at 2,000 lines (a budget of 15 ms in the test runner) and the host's walk times it on the phone
  profile.
- **The database step:** §8.1 and §8.2. The count is a pure function of (lines, bookmark, me); it moves unchanged.

---

## 10. Rulings each choice rests on — and the readings that are mine

| Choice | Rests on |
|---|---|
| Count details others touched since the bookmark, from the lines only, nothing saved, no live read | D4073 |
| Put back by hand counts | D4073 (narrowing D3461, D3462, D3466, D118) |
| A new or deleted item once | D4073 |
| A move once, a swap twice; a replacement in a seat once; each man in a crowd once | D109, D113, D736 |
| One input once, each man once more | D3956, D736, D4073 |
| Each sign-off box once, until marked, though later cleared | D4049 |
| Change + own Undo: nothing only if you saw neither; an Undo or Redo of a seen change counts | D4073, D3466, D3462 |
| Your own later change settles the exact detail only | D3955, D4049, D4073 |
| A change someone else puts back after you made or saw it: 1 | D3954, D3466 |
| The day on the line's own dates; one rule for heading and window | D4049 |
| Opening marks nothing; the button marks what the window lists, for you alone | D4047 |
| An unseen publish: 1 | D3957 |
| The tab goes on counting lines for now | D3958 |
| The OG tag stands | D172 |
| Members count too, each their own | D3466, D170 |
| A line naming no detail once; every omission gets a line | D4073 |
| Quals on the day it was made | D338 (7) |

**Readings — the agent's, to be told to him (none is his rule until he says so):**
1. An unseen Undo and its unseen Redo cancel, like a change and its Undo (§3.5).
2. A publish never cancels with its Undo (§3.5).
3. **Each day is judged by its own lines; one Undo over two days is two acknowledgements, one on each day.** This drops
   D4048's carried reading ("one acknowledgement, D338 (5)"). Reason: D4047 has the button mark what the window
   **lists**; to clear another day the press would have to mark lines it never showed. D338 (5) itself is untouched — a
   single line covering several days (a leave) is still cleared everywhere by one press, because it is one line.
4. A new wave and the lines added to it, all unseen, are one new item (§3.3).
5. A replacement by a drop on a puck in a crowd is two (§2 row 7).
6. A published day with nothing waiting uses this same count (§6.1).
7. Making `pl` / `pv` more exact on lines already written is not "saving something extra" (§5.4).
8. The OG tag checking the puck it is drawn on is not a live read by the count (§6.1).
9. `pv` stays although D4073 does not name it (§4).
10. Signatures go with a later publish — put to him as Q2, built both ways behind a switch.

---

## 11. Twenty-six cases

Saber is the one looking; Hex made the changes while she was away, unless it says otherwise. "Pending" is what the same
steps read on a published day: **measured** = chat 406 measured it in the app; **ruled** = by the ruling named;
**n/m** = not measured, my expectation. "New to you" and "All changes" are the number of lines each tab lists (as
built; Q1 may change the first number, never the list).

| # | Steps | Pending (published day) | "N new" (draft day) | New to you | All changes |
|---|---|---|---|---|---|
| 1 | Hex adds a programme line and types start, end, one pilot, a remark | 1 (measured) | 1 | 5 | 5 |
| 2 | Hex changes an existing line's start, adds one pilot, types a remark | 3 (measured) | 3 | 3 | 3 |
| 3 | Hex changes a start 09:00 → 10:00, then types 09:00 back | nothing (measured) | 1 | 2 | 2 |
| 4 | Hex moves Bane from MET to SODB | 1 (D109) | 1 | 1 (listed under both items) | 1 |
| 5 | …then drags him back by hand | nothing (ruled) | 1 | 2 | 2 |
| 6 | Hex moves Bane MET → SODB, then presses Undo; Saber saw neither | nothing | nothing (History button) | 2, both NEW | 2 |
| 7 | Saber marked Hex's move seen; Hex then presses Undo | nothing | 1 | 1 (the Undo) | 2 |
| 8 | Saber marked the move and its Undo seen; Hex presses Redo | 1 | 1 | 1 (the Redo) | 3 |
| 9 | Saber saw the move; Hex presses Undo, then Redo, both unseen | 1 | nothing | 2 | 3 |
| 10 | Hex swaps Rune and Tally across two cockpit seats | 2 (D109) | 2 | 2 | 2 |
| 11 | Hex takes Rune off a cockpit seat, then puts Tally on it | 1 (D113) | 1 | 2 | 2 |
| 12 | Hex takes Bane off MET's crowd, then Ace, who had moved up into Bane's place | 2 (D113) | 2 | 2 | 2 |
| 13 | Hex takes Bane off a crowd (place 2); Saber then adds Viper, who lands on place 2 | — | 1 | 1 | 2 |
| 14 | Hex re-times Ranger's meeting and edits its remark, one save | 1 (measured; D3956) | 1 | 2 | 2 |
| 15 | Hex re-times the meeting and adds one man | 2 (D736) | 2 | 2 | 2 |
| 16 | Hex files a meeting for four people | 1 (D736) | 1 | 1 | 1 |
| 17 | Hex changes the meeting's start; Saber, not having looked, changes only its end | — | 1 | 1 | 2 |
| 18 | Hex changes a line's start; Saber, not having looked, types her own start there | — | nothing | 1, NEW | 2 |
| 19 | Hex adds a remark to Ranger's Tuesday meeting; Saber moves it to Thursday | — | Tue 1, Thu nothing (D4049) | Tue 1; Thu 0 | Tue 2; Thu 1 |
| 20 | Hex signs all four boxes | counted in neither | 4 | 4 | 4 |
| 21 | Hex signs CUR CK, then clears it | — | 1 (D4049) | 2 | 2 |
| 22 | Hex signs four boxes and publishes | — | **1 (Q2, recommended)** or 5 | 5 | 5 |
| 23 | Saber saw the four signatures; Hex publishes, then presses Undo | — | 1 | 2 | 6 |
| 24 | Hex switches the day to a saved plan | — | 1 | 1 | 1 |
| 25 | Hex puts a red box on a programme item (today: no line at all) | 1 (n/m) | 1 | 1 | 1 |
| 26 | Hex drags a programme row to a new place twice (today: no line) | 1 (n/m) | 1 | 2 | 2 |

More, for the tests: a row added then deleted (1); a new wave with three lines added (1); an existing line cancelled
then restored (1); an OIL item switched off and on (2); "Sign-offs cleared" after four signatures (5); Hex's change on
Plan B, Saber's on Plan A, back to B (1); Saber's own change, then Hex puts it back (1, D3954); a member looking, not
an admin (the same numbers, his own bookmark).

---

## 12. Questions for him

Two. Each is one decision, has a worked example, and does not depend on the other. Astra rewords them before they
reach him (D4038); each needs its picture on the real app (D853) — the host's step.

**Q1 — the number on the window's "New to you" tab.**
*When it happens:* every time a scheduler taking over a day opens the changes window from its heading — many times a
week.
*Example:* Hex (scheduler) adds a programme line to Tuesday and fills in four boxes. Saber (scheduler) opens Tuesday.
The heading says "1 new". The tab says "New to you 5", and lists the five lines under one item.
*The decision:* should the tab's number be the heading's number?
- **A (recommended): yes — the tab shows the heading's number ("1"); the list under it is unchanged, every line still
  there, grouped by item.** One number means one thing on both. Cost: the number is no longer how many lines are
  listed.
- B: leave it counting lines ("5"), as ruled on 12 Dec (D3958). Cost: two numbers for the same thing; in a rare case
  the heading is the higher one (an Undo of a two-box change you had seen reads "2 new" over one listed line).

He leaned to a grouped tab when choosing D4073. D3958 stands until he answers.

**Q2 — a day someone signed and published while you were away.**
*When it happens:* whenever a day goes out and another scheduler or a member next looks at it — every published day,
for everyone who was not there.
*Example:* Hex (scheduler) gets Monday's four sign-off boxes signed and publishes it. Saber (scheduler) was off.
*The decision:* what does Monday's heading show her?
- **A (recommended): "1 new" — Monday went out.** The four signatures are part of that. The window lists all five
  lines. (If she had published it herself, nothing new.)
- B: "5 new" — the four boxes and the publish, each counted. Cost: every published day reads at least 5 to everyone
  who was away, so the number stops telling a quiet publish from a busy day.

D3957 gave "1 new" for a publish with nothing else changed; D4073 says that does not settle this total.

**Not questions — told to him with the design, for him to strike:** the ten readings in §10; the new lines' words
(§5.1) once drafted and reviewed.
