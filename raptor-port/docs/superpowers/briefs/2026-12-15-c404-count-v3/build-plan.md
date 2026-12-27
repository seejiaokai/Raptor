# Build plan — the simpler "N new" count (his D4047, D4048, D4049) — for Astra, chat 404, 15 Dec 26

Written by a fresh Fable 5.2 helper from `fable-design-v3.md` (same folder; read it first, whole — §1 is the rule).
Nothing here was run. Where this plan says "check", I could not settle it by reading: check it in the code, and if it
is not as assumed, do what the step says for that case and say so in your report. Do not invent a rule: a case the
design does not answer is **BLOCKED** for the host, never a guess.

Branch `claude/draft-count-handover-360`. All paths below are under `raptor-port/`. Commands run from
`raptor-port/` by its full path. Type-check with `npm run build` (`tsc --noEmit` reports 0 on broken code here).

## 0. What this job is, in four lines

- "N new" on a day's heading, the clock's number, the window's gold day dots and the "OG" tag are worked out **only
  from the change history's lines** (`ELOG.rows`) and each person's seen record (`isNewToMe`). Never from the live
  schedule (`DAYS`, `SCHED`, `INPUTS`, `signShown`, the warnings) and never from a saved copy of the sign-off boxes.
- The changes window, the History bubble and the count list a line on the days **stored on that line** (`rowTouches`) — one rule.
- Nothing is marked seen by opening the window (D4047). `ChangesWindow.tsx` already works that way: **do not change it.**
- The window's own lists, groupings, words and layout do not change. No button, size or word on screen changes.

## 1. What comes out, what stays

**Comes out**

| Where | What |
|---|---|
| `src/engine/editlog.ts` | `elogInputDays` (whole); `inputDetail` (whole, once nothing reads it); in `elogRowsForDates` everything but the plain filter — it becomes `ELOG.rows.filter(r => days.some(d => rowTouches(r, d)))`; the field `boxes` on `ELogRow`; its writer in `push` (the `weekDates().forEach(… r.boxes …)` block inside `keep`); its reader in `elogLoad` (the `if (x.boxes …)` block). Then drop the imports that nothing uses any more (`inputsOnDay`, `inputSpanIso`, `signShown` if unused — check each; `SCHED`, `SIGN_ROLES` stay if still used). |
| `src/ui/changesmodel.ts` | `newPlaces` (whole) with what only it uses: the types `Place`, `Op`, `NewPlace`; `NOCUT`; `liveCell`; `owners`; `spanContains`; `placeOn`; inside it `readBoxes`, `contentBox`, `observed`, `present`, `liveRows`, `boxNow`, `shown`. In `chgDayHasLines` the `elogInputDays` / `inputDetail` part (it becomes: a day has lines when a row touches it). The imports that go unused. |
| Tests | `src/ui/draft-count-fix4.test.tsx` block **D1** (the re-listing — six tests) and the one assertion on `r.boxes` in block D2; `src/engine/editlog-unit.test.ts` "an input's details follow its live dates only in the squadron it belongs to" (it tests `elogInputDays`); the `'engine/editlog.ts'` entry of `RECORDS` in `src/engine/inputs-readers.test.ts` (editlog no longer reads inputs — run that guard and follow what it asks). |

**Stays, untouched**

- `pl`, `pv`, `step`, `rv`, `steps` on every line, their writers and `elogLoad`'s reading of them.
- `isNewToMe`, `markSeen`, `SEEN_VER` (`src/state/changes.ts`) — not one character.
- `src/ui/ChangesWindow.tsx`, `changesopen.ts`, `changesjump.ts`, `histbubble.ts`, `html.ts`, every stylesheet.
- In `changesmodel.ts`: `linesFor`, `linesOf`, `byWho`, `byItem`, `itemOf`, `entriesOf`, `whoEntry`, `anchorOf`,
  `netRows`, `netAll`, `undoneSteps`, `signLine`, `isPublishLine`, `publishVer`, `withdrawVer`, `isPubSwitch`,
  `verPush`, `verPop`, `signedName`, `membership`, `chgDayCounts` and its `all`, `shownBoxes`, `storedBoxes`,
  `memoKey`, `MEMO`, `SHOWN`, `LINES`, `OG`, `ogPlaces`, `HOOKS.newToMe`, `weekRows`, `dayFresh`, `chgDayNew`,
  `weekNew`, `dayCounts` (same signatures). **Leave the memo keys as they are** — they key on more than the new count
  reads, which is safe; trimming them is a later tidy, not this job.
- Round 4's engine change for merged warnings (`src/engine/validate.ts`, `src/engine/warnhide.ts`) and the
  `hide-row:` writer in `changelines.ts`. The count uses `readHidePlace` from it and nothing else.

## 2. The new counting code

**One new file, `src/ui/newcount.ts`, holds the whole rule.** It is pure: lines in, cells out.

```ts
import { rowTouches, isPersonKey, type ELogRow } from '../engine/editlog'
import { placeOf as personPlace, isList } from '../engine/canonical'
import { rowIdsOfKey } from '../engine/rowids'
import { readHidePlace } from '../engine/warnhide'
import { SIGN_ROLES } from '../engine/publish'          // the constant only

export type NewCell = {
  id: string                 // the cell
  kind: 'seat' | 'crowd' | 'cell' | 'note' | 'row' | 'cx' | 'hide' | 'inp' | 'detail' | 'member' | 'sg' | 'ver' | 'role' | 'line'
  date: string | null        // null: an input's cell, or a cell of its own over several days
  key: string                // the stored key / the pl place / the box's role
  input?: string             // 'inp:<iid>' for inp, detail, member
  man?: string               // crowd, member
  from: string               // the tail's first "before"
  to: string                 // the tail's last "after"
  rep: ELogRow               // the carrying line (a press: its first line)
  carrier: ELogRow[]         // the carrying line, or every line of the carrying press
  days: string[]             // the loaded week's days it counts on (rule 8)
  unit?: string              // cells that count as one thing share it (a publish and the boxes it emptied)
  folded: boolean            // rule 6: its row or input is gone, or new as arrived — counts nothing itself
}
export function newCells(rows: readonly ELogRow[], isNew: (r: ELogRow) => boolean, wk: readonly string[], atCap: boolean): NewCell[]
export function unitsOf(cells: readonly NewCell[]): number
```

It may import nothing else. No `DAYS`, `SCHED`, `INPUTS`, `signShown`, `slotVal`, `txtGet`, `posKey`, `workingWarn`,
`PEOPLE`, `CURWEEK`, `me`. (`personPlace`, `isList`, `rowIdsOfKey`, `isPersonKey`, `readHidePlace` are used today on
the stored, row-anchored keys — check each reads only its argument; if one reads live data, say so and stop.)

### 2.1 `newCells` — the passes

**Pass 1 — every line becomes changes.** Walk `rows` in array order (that is history order). Keep, per cell id, a list
of changes `{ before, after, known, carrier }` and a running value (the last `after`; this is built from the lines,
it is not the live schedule). `const E = (v) => v === '—' ? '' : v || ''`. `known = !isNew(r)`. For a line with no `rv`:

| The line | Cell id (kind) | before → after |
|---|---|---|
| `r.pl` starts `sign:` and has `pv` — or `signLine`-shaped by its label with a single role (old lines) | `sg|<date>|<role>` (sg) | `pv[0]` → `pv[1]`; an old line with no `pv`: running value (none yet: `'?'`) → the name in the label, or `''` for "Sign-off cleared" |
| "Sign-offs cleared" with `pl === 'sign:*'` (step 5 writes it) | the four `sg|<date>|<role>` | each role's part of `pv[0]` (four ids joined by `,`, in `SIGN_ROLES` order) → `''`; a role whose before is already `''` gets no change |
| "Sign-offs cleared" with no `pl` (kept before this build) | `l|<seq>` (line) | `''` → `'1'` (rule 10) |
| a publish line (`publishVer(r)`) | `ver|<date>` (ver), unit `pub|<seq>` | running → `verPush(running, ver)`. **And rule 4:** for each role whose `sg` cell has a running value that is not `''`: a change running → `''`, same known, same carrier, unit `pub|<seq>`, marked `noReverse` |
| a withdrawal line (`withdrawVer(r)`) | `ver|<date>` (ver) | running → `verPop(running, ver)` |
| `r.key` and `isPubSwitch(r)` | `<date>|<key>|pub` (cell) | `r.from` → `r.to` |
| `r.key`, `r.pl` starts `note:` | `<date>|<r.pl>` (note) | fold(E(from)) → fold(E(to)) |
| `r.key`, a person key in a crowd (`isPersonKey(key) && isList(personPlace(key))`) | one change per man named: `<date>|<personPlace(key)>|<man>` (crowd) | the man in `from`: `<key>` → `''`; the man in `to`: `''` → `<key>` (a line naming two men is two changes) |
| `r.key`, any other person key | `<date>|<key>` (seat) | E(from) → E(to) |
| `r.key`, `r.pl` is `role`, `fly` or `wave` | `<date>|<key>|<r.pl>` (cell) | `pv[0] ?? E(from)` → `pv[1] ?? E(to)` |
| `r.key`, anything else | `<date>|<key>|` (cell) | `pv[0] ?? fold(E(from))` → `pv[1] ?? fold(E(to))` |
| `r.pl === 'inp:<iid>'` exactly | `inp:<iid>` (inp), no date | `pv[0]` → `pv[1]` |
| `r.pl === 'inp:<iid>:people'` | both lists (JSON in `pv`) of length 1 and different: `inp:<iid>:whose` (detail) one man → the other. Otherwise one change per man in one list and not the other: `inp:<iid>|<man>` (member) `''` → `'1'` or `'1'` → `''`. An unreadable `pv`: `l|<seq>` | |
| `r.pl` starts `inp:<iid>:` (any other detail) | that `pl` (detail), no date, `input = 'inp:<iid>'` | `pv[0] ?? fold(E(from))` → `pv[1] ?? fold(E(to))` |
| `r.pl` starts `row:` | split on `|`; each: `<date>|<part>` (row) | `pv[0]` → `pv[1]` |
| `r.pl` starts `cx:` | `<date>|<pl>` (cx) | `pv[0]` → `pv[1]` |
| `r.pl` starts `hide` | `readHidePlace(pl)` → `<date>|hide:<its key>` (hide); keep its `owner` row id if it has one | `pv[0]` → `pv[1]` |
| `r.fld === 'mission-role' && r.sub` | `role|<date>|<sub>` (role) | E(from) → E(to) |
| anything else | `l|<seq>` (line), date = `r.date` only when the line has no `end` / `days` / `wdate`, else null | `''` → `'1'` |

`fold(s)` = trim and collapse runs of white space to one space. (Check how the editor compares typed words —
`logEdit` refuses a no-change by `say(a) === say(b)`; if there is one shared fold function, use it instead and say which.)

Remember, per `r.step`, the changes that line made (not the `noReverse` ones): `byStep.get(step).push(change)`.

**Rule 6a — a sighting.** When a **known** line (not a press) changes a cell whose owner is a row or an input, add a
known change `'1'` → `'1'` to that owner's "is it there" cell at this point in the history:
- a `detail` or `member` cell → `inp:<iid>`;
- a `seat`, `crowd`, `cell` cell → for each id in `rowIdsOfKey(key)`: `<date>|row:` cell **whose last path part is that id**
  (see "row ids" below); a `cx` cell → the ids of `rowIdsOfKey(pl.slice(3))`; a `hide` cell with an owner → that id;
  a `role` cell → its `sub`.
A sighting is not reversed by an Undo and is never a carrier (it is always known).

**Row ids.** A `row:` place is a path, parent first (`<wave>.<formation>.<jet>`). Index every row cell by the **last**
part of its path and its date — as `parentId` does today. "Its row is gone" for a detail = **any** id of its owners has
a row cell on that date whose last change (known or not) ends `''`.
*Check:* does removing a **wave** write a `row:` place for each formation and jet under it (`src/ui/board.ts`,
`logRow` / `rowsPl` callers)? If it names only the wave, a formation's cells and Blue/Red answers are not found by the
rule above. Then: in that writer only, pass the chains of the rows under it as well (the helper already joins several
with `|`; the words do not change), and say so in the report. Tests B3 and A12 (below) are the proof either way.

**Pass 1b — an Undo or Redo press.** Lines are one press when they are next to each other in `rows`, have the same
`rv`, the same `pid` and the same `steps` (joined) — and `steps` is not empty. Handle a press once, at its first line:
- `pressKnown` = any of its lines is known. Carrier = all its lines.
- Gather the changes of every step it names (`byStep`), in history order. Undo: walk them newest first and add, to
  each one's cell, the change `after → before`. Redo: oldest first, `before → after` again. Known = `pressKnown`.
- If no named step has a change (or `steps` is empty): nothing — unless `atCap`, then one cell `l|<seq of its first line>`, `''` → `'1'`.
- An Undo of a publish reverses the `ver` change only; the boxes stay empty (`noReverse`).

**Pass 2 — the tail rule, per cell.** `k` = index of the last known change (sightings included); the tail is what
follows. Empty → not new. `tail[0].before === tail[last].after` → not new. Else a `NewCell`: `from`, `to`, `carrier`
of the tail's last change, `rep = carrier[0]`.
A before of `'?'` (an old sign-off line with no `pv`) equals nothing, so such a cell is new (rule 10).

**Pass 3 — rule 6, `folded`.**
- a detail whose row is gone (above), or whose input's `inp:<iid>` cell's last change ends `''` → `folded`;
- a detail whose row cell, or whose `inp:<iid>` cell, is itself a `NewCell` with `from === ''` (new as arrived) → `folded`;
- a `hide` cell with no owner is never folded.
`folded` cells are returned (the OG tag reads them) but count nothing.

**Pass 4 — rule 8, `days`.** For a cell with a `date`: `[date]` if that date is in `wk` **and** a carrier line touches
it (`rowTouches`); if no carrier line touches it (it should not happen — a press's lines cover its steps' days), use
the week days the carrier lines do touch, so a count can never sit where no line is listed. For a cell with no date:
every day of `wk` a carrier line touches.

### 2.2 `unitsOf` — the "N pending" way of counting

Take today's `unitsOf` (`changesmodel.ts`) as it is and move it into `newcount.ts`, fed by `NewCell` instead of
`NewPlace`. Its counting does not change: person cells grouped by place (`people()`), a man off one place and on
another the same day one move, a swap two, a replacement in one seat one, a crowd with the same men in another order
one, one input once (`inputs`), a man into or out of an input one each, the rows of one line one (`lines` by
`rep.seq`), a cell of its own one. Three changes only:
- skip `folded` cells;
- a `crowd` cell contributes its man to `before` when `from !== ''` and to `after` when `to !== ''` of its crowd's
  group (place `personPlace(key)`, `list: true`); a `member` cell the same for its input's group;
- cells sharing a `unit` count once together (a `Set` of units), not once each.

### 2.3 Wiring it in (`changesmodel.ts`)

```ts
function freshOf(isNew: IsNew): Fresh {
  const wk = weekDates(CURWEEK)
  const cells = newCells(ELOG.rows, isNew, wk, ELOG.rows.length >= ELOG.cap)
  const byDay: Record<string, number> = {}
  for (const d of wk) byDay[d] = unitsOf(cells.filter(c => c.days.includes(d)))
  return { byDay, week: unitsOf(cells.filter(c => c.days.length)), og: ogOf(cells, wk) }
}
```

`ogOf` — the "OG" tag's places, the same map as today (`Map<ridKey, { date, person }>`):
- a `seat` cell with `to !== ''`: `og.set(key, { date, person: to })`;
- a `crowd` cell with `to !== ''`: `og.set(to, { date, person: man })` (its value is the place he reached);
- an `inp` cell new as arrived, and a `member` cell with `to === '1'`: keep today's block that finds the input's row on
  the day (`DAYS[di].ground … row.src === iid`, `rowPlaces`, `ridKey`) for each of the cell's `days`. This block reads
  `DAYS` **only to find where a puck is drawn**; it stays in `changesmodel.ts`, never in `newcount.ts`, and no number comes from it.
`folded` cells are included (a new row's pucks keep their tag — A21d, A26). `HOOKS.newToMe` is not changed: it still
checks the puck drawn is that person and the day is not published.

`freshMemo`: drop the `warnings` part (`workingWarn()` is no longer read by the count); leave its key.

## 3. The window and the History bubble — one listing rule

Nothing to build beyond §1's removals: `linesFor` → `elogRowsForDates` → `rowTouches`; `weekRows` →
`elogWeekRows` → the same; `chgDayHasLines` → `rowTouches`; the bubble (`histbubble.ts`) already filters by
`rowTouches`. After the removals, `grep -n "elogInputDays\|inputDetail\|\.boxes" src/engine/editlog.ts src/ui/changesmodel.ts` must print nothing.

## 4. The tests — written first, seen failing where they should

New file **`src/ui/draft-count-v3.test.tsx`** (the world: `useMsqWorld`, `signInAs`, `PID` from
`../test-support/msq-world`; copy the helpers of `draft-count-fix4.test.tsx` — `as`, `fileMeeting` / `editMeeting`,
`fromCrewList`, `press`, `settle`). Every title starts with its ruling's number. For each, a helper `clears(di)`:
count above 0 ⇒ `linesFor([date]).some(l => l.fresh)`; then `markSeen` of those lines returns true and the day reads 0.
Saber is the one looking; Hunter is "Hex".

Before any code, run the file and write down, test by test, **red or green on today's code** — the column below is
what I expect; report where it differs.

| # | Title starts | Sequence | Expect | Today |
|---|---|---|---|---|
| T1 | D4048 — a move counts one | Hunter drags a man from one programme row to another, Friday | Fri 1; clock 1; `clears` | green |
| T2 | D4048, D3462 — put back by Undo | T1, then Hunter's Undo | Fri 0; three or more lines listed, all fresh | green |
| T3 | D4048, D3462 — put back by hand | T1, then dragged back to the same place | Fri 0 | green |
| T4 | D4048, D3462 — cancelled and restored (not a puck) | Hunter cancels an item, restores it | 0 | green |
| T5 | D4048, D109 — a swap is two | Hunter swaps two men between two seats | 2 | green |
| T6 | D4048, D3466 — seen, then put back by someone else | T1; Saber marks; Hunter drags back (and, apart, Undo) | 1 each way | green |
| T7 | D4048, D3957 — published by someone else | Hunter signs four boxes and publishes Monday | Mon 1 | green |
| T8 | D4048 — a publish taken back after you saw the signatures | Hunter signs four; Saber marks; Hunter publishes, then Undo | Mon 1 (the boxes are empty again); `clears` | check |
| T9 | D4049 — a signature counts until seen though a change emptied its box (E1) | Hunter signs CUR CK Friday, then puts Ranger on a programme row (`signShown` reads empty) | Fri 2; both listed; `clears` | **red** (1) |
| T10 | D4049 — a change shows on the day it was made for (E3) | Hunter adds a remark to Tuesday's meeting; Saber moves it to Thursday | Tue 1, Thu 0, clock 1; Tuesday's window lists the remark; `clears(Tue)` | **red** |
| T11 | D4049 — only the detail you set stops being new (E2) | Hunter moves the meeting Wed–Thu → Thu–Fri; Saber adds a remark | Wed 1, Thu 1, Fri 1, clock 1; marking Thursday's list clears all three | **red** |
| T12 | D4049 — your own change of the same detail | T11, but Saber changes the dates herself instead | 0 everywhere | check |
| T13 | D4049 — a remark made in another week shows there (E5) | Hunter moves Thursday's meeting to next Tuesday, adds a remark, moves it back | this week: every day 0, clock 0, no fresh line of the remark listed; `loadWeek` next week: Tue 1, `clears` | **red** |
| T14 | D4048, D4049 — a box signed again after a change emptied it (E4) | Hunter signs CUR CK; Saber marks; Hunter puts a man on; Hunter signs again | Fri 2; `clears`. **Mark this test `// E4 — the agent's reading, for his word`** | **red** (1) |
| T15 | D4048 — a box cleared by hand and signed again, unseen | Hunter signs (Saber marks), clears the box by hand, signs again | 0 | check |
| T16 | D4048 — a new signature in a box you last knew empty | round 4's Opus finding 1 and Astra finding 1 (both orders — the meeting edited with this week open, and with next week open): `proofs/zz-proof-opus-1…`, `zz-proof-astra-1…` first test | Thu 1 both ways | **red** |
| T17 | D4048 — an unseen signature survives your own change and its put-back | Fable finding 3 (`proofs/zz-proof-fable-3…`) | 1 | check |
| T18 | D4048 — a count the window cannot clear cannot happen | Astra finding 2 (rejected meeting moved): Thu 1 with the remark listed on Thursday, Tue 0; Opus finding 2 and Fable finding 1 (`proofs/…`) with `clears` on every day | as the rule gives; every day `clears` | **red** |
| T19 | D4048 — the clock counts a person joining a meeting that grew | Astra finding 3 | Thu 2, Fri 2, clock 2; week's mark clears all | **red** |
| T20 | D4048, D3462 — a rejected input deleted and brought back by Undo | Astra finding 4 | 0, two fresh lines | **red** |
| T21 | D4048 — an overseas duty rejected and put back under Unavailable | Astra finding 5 | 0 (needs step 5's `filed` value) | **red** |
| T22 | D3954 — a row you typed on, deleted by someone else (rule 6a) | Hunter adds a ground row; Saber types its title; Hunter deletes the row | 1 | green |
| T23 | D4048 — a hidden warning whose man has gone still counts | round 4's D7 sequence | Mon 1; `clears` | **red** (0) |
| T24 | D338, D4048 — one Undo over two days is one acknowledgement | the A1 sequence: a meeting moved Thu → Tue by Hunter and seen; his Undo | Tue 1, Thu 1; mark Tuesday's list only → Tue 0, **Thu 0** | **red** (0,1) |
| T25 | D4047 — opening the window marks nothing | Hunter's change; render `ChangesWindow` on the day, switch tabs and days, close | count unchanged throughout; then press "✓ Mark all as seen" → 0, and only that day's lines are marked (another day's count stays) | green |
| T26 | D4047 — the week's button marks the week | changes on three days; the week's list; press | every day 0, clock 0 | green |
| T27 | D4048 — the count reads only the history | the source of `src/ui/newcount.ts` imports only the five modules of §2 and holds none of the words `DAYS`, `SCHED`, `INPUTS`, `signShown`, `slotVal`, `txtGet`, `posKey`, `workingWarn`, `boxes` (read the file as text — the way `src/test-support/no-app-import.test.ts` does) | passes once the file exists | red |
| T28 | D4048 — no line keeps a copy of the boxes | sign a day, make any change, `elogLoad()`: no row has `boxes` | — | **red** |

**The design red team's sequences** (`docs/superpowers/briefs/2026-12-14-c401-simpler-count/redteam-opus.md` findings
1, 2 and `redteam-astra.md` findings 1, 2, 3 (both sequences), 4, 5, 6, 12): one test each in the same file, titled
`D4048 — two things are never one cell: <what>`, the sequence as the reader wrote it, the number the reader says it
**should** be. Run them on today's code too and report red or green. Astra 4 ("back into the crowd at another
position: 1") is the check of the crowd place: if the line for an add at the end does not store the place reached,
report it — do not change `engine/slots.ts`.

**Synthetic-line tests**, in `src/ui/newcount.test.ts`, in the style of `changes-fresh.test.ts` (`row`, `put`, `undo`,
`redo` helpers, a `seen` set): the tail rule on each kind of cell; a press of two lines known by one; a press with no
step line (nothing; at the cap: 1); a publish emptying four boxes (unit); a "people" line naming three men; rule 6
(row gone; input gone; arrived) and 6a; rule 8's placing (a day cell; an input cell over three days; the fallback).
Title each with D4048 (6a: D3954; placing: D4049).

**The random run** — `src/ui/draft-count-random.test.tsx`, adapted from
`docs/superpowers/briefs/2026-12-14-c397-fix4-reads/proofs/zz-fuzz-fable.test.tsx.txt` (fix its imports to `../`;
no log file; fixed seeds — 40 seeds × 25 steps; keep its acts: file / edit / move / reject / accept / delete an input,
people in and out, a man on and off rows, sign, clear, add and remove a row, hide a warning, Undo, Redo, switching
between Saber and Hunter, and Saber's "mark this day" / "mark the week"). After **every** step, as each of the two:
- (a) for every day: count above 0 ⇒ `linesFor([day])` has a fresh line;
- (b) on a copy of the seen state — or by doing it and carrying on — marking a day's fresh lines makes that day 0;
- (c) marking the week's fresh lines makes every day and `weekNew()` 0;
- (d) `elogLoad()` leaves every count as it was;
- (e) reading `linesFor`, `byItem`, `byWho`, `dayFresh` changes no count;
- the clock above 0 ⇒ the week's list has a fresh line.
Title: `D4048, D4047 — for any sequence: a count above 0 is listed, and "Mark all as seen" clears it`. On a failure
print the seed and the trace. This file is slow: it is one unit test file, run on its own.

**Built tests whose expected numbers change.** Change only these, each with a comment naming the ruling; for a block
marked *re-derive*, write the sequence's lines down, apply §1 of the design by hand, put that reasoning in the test's
comment, and list old → new in your report. **Any other test that goes red is a finding to report, not to edit.**

| File, test | Old → new | Why |
|---|---|---|
| `draft-count-fresh.test.tsx` "A1 (D3466) — Undo and Redo each reach both non-neighbour days, seen separately" | `[1,1]` → `[0,1]` → `[0,0]` becomes `[1,1]` → `[0,0]` → `[0,0]`; retitle "…one acknowledgement (D338 (5), D4048)" | one press |
| `changes-fresh.test.ts` "C01 —" tests 2 and 3 | marking either Undo line clears **both** days | one press |
| `draft-count-fix4.test.tsx` D1 (six tests) | removed; T13 and T18 take their place | D4049: the re-listing is out |
| same, D2: the two "Hunter signs, Saber sees it…" tests, "the box reads Hunter, exactly as Saber last knew it", "my Undo restored my signature…" | 1 → 2 | E4 — mark each `for his word` |
| same, D2 "keeps the empty box after Redo and a reload" | delete the `reversals…boxes` assertion; the count stays 1 | no saved boxes |
| same, D3 (two tests), D5 (three), D6 (two), D8 | *re-derive* | D4049; lines only |
| same, D4 | after Saber's remark `[0,0,0,1,…]` → `[0,1,0,1,…]`; `weekNew()` stays 1 | D4049 |
| same, D7 | 0 → 1 | the design's §2 table |
| `draft-count-fix3.test.tsx` C1 (two tests) | 1 → 2 (the second: `edit` → `edit + 1`) | E4 |
| same, C2 "proof 3" and its control | *re-derive* — the remark counts on the day stored on its line | D4049 |
| `draft-count-fresh.test.tsx` A28 (two tests) | *re-derive* (they may have leaned on the live warnings) | lines only |

Expected to stay green untouched — report any that do not: `changes-fresh.test.ts` (all but C01's two),
`draft-count-fresh.test.tsx` (all but A1 and perhaps A28 — A11, A12, A14, A21d, A21f, A23, A25, A26 especially),
`draft-count-fix2.test.tsx` (B1–B6), `draft-count-fix3.test.tsx` C3, C4, `draft-count-after-undo.test.tsx`,
`draft-count-surfaces.test.tsx`, `draft-count-memo-cost.test.tsx`, `draft-count-memo-shown.test.tsx`,
`draft-heading-count.test.tsx`, `draft-heading-places.test.tsx`, `changesmodel.test.ts`, `histbubble.test.tsx`,
`src/state/multi-sqn-elogundo-long.test.ts`, `src/state/multi-sqn-job2-elogundo.test.ts`.

## 5. The order of the steps

Each step ends with its checks; do not start the next on a red you cannot explain. `V <file>` =
`npx vitest run <file>` from `raptor-port/`. The build is `npm run build` — it needs the checks lock: ask the host
before each one (steps 4, 6, 9 only).

1. **Baseline.** `V` each file named in §4's last paragraph and the table; note the counts. Change nothing.
2. **Tests first.** Write `draft-count-v3.test.tsx` (T1–T26, T28 and the red team's sequences). `V` it; record red /
   green per test against §4's column. T27 and `newcount.test.ts` come with step 3.
3. **`src/ui/newcount.ts`** and `src/ui/newcount.test.ts` (with T27). Nothing calls it yet. `V src/ui/newcount.test.ts`.
4. **Wire it** (§2.3): `freshOf`, `ogOf`; delete `newPlaces` and what only it used (§1). `V` `draft-count-v3`,
   `changes-fresh`, `draft-count-fresh`, `draft-count-fix2`, `-fix3`, `-fix4`, `-surfaces`. Make only §4's listed
   changes to built tests. Build.
5. **The writers.**
   a. `src/state/changelines.ts`, the `filed` line: `pv: [filOf(b, b.acc) || '', filOf(a, accNow(a)) || '']`. Words unchanged.
   b. `src/ui/interactions.ts`, the "Sign-offs cleared" command: inside the command, **before** `signClear`, read the
      four boxes as shown (`signNow(di, role)` from `ui/oilsign.ts`, in `SIGN_ROLES` order); write the line with
      `{ sect: 'day', pl: 'sign:*', pv: [those four joined by ',', ',,,'] }`. Words unchanged.
   c. `src/engine/editlog.ts`: stop writing and reading `boxes`; drop the field (§1). This file's bodies are otherwise
      verbatim: the diff is these lines and nothing else.
   `V` `draft-count-v3` (T21, T15, T28 now green), `src/ui/oilsign.test.tsx`, `src/ui/editlog-writers.test.tsx`,
   `src/engine/elog-durable.test.ts`.
6. **The listing rule** (§1, §3): `elogRowsForDates`, `elogInputDays`, `inputDetail`, `chgDayHasLines`; the
   `editlog-unit` test and the `inputs-readers` entry. `V` `src/engine/editlog-unit.test.ts`,
   `src/engine/inputs-readers.test.ts`, `draft-count-v3`, `draft-heading-count`, `changesmodel.test.ts`,
   `histbubble.test.tsx`. Add one test to `draft-count-v3`: `D4049 — the History bubble lists a change on the day it
   was made for` (T10's sequence; the bubble's own list for the meeting on Thursday does not hold the Tuesday remark —
   use the function `histbubble.ts` exports for an input's lines on a day; do not change that file). Build.
7. **The random run** (§4). `V src/ui/draft-count-random.test.tsx`. A failure here is a fault in step 3: fix the rule's
   code, never the property; if the property itself is wrong for a ruled case, BLOCKED with the seed.
8. **Documents and comments** (§6). `npm run docsize`.
9. **The full set for this job:** `V` every file of step 1 once more; `npm run build`; `npm run lint:changed`;
   `npm run rulecheck`. Report with the footer `Status / Changes / Checks / Open items / Readings`.

**Do not touch:** any other area (the Leave War folder, the Tracker, Inputs pages, OIL); the rules engine
(`src/engine/validate.ts` and everything it calls); `src/engine/slots.ts`, `publish.ts`; `state/changes.ts`;
`ChangesWindow.tsx`; any stylesheet, any button's size, any word a person reads; `netRows` / `netAll`; the memo keys;
`HANDOFF.md`, `OUTSTANDING.md`, the rulings files (the host's). No renames, no tidying outside the lines you change.
Do not commit or push.

## 6. The documents and comments that change with it

- **`docs/data-schema.md`, §Edit log.** (1) The paragraph "**Since 14 Dec 26** a line other than a sign-off can also
  carry `boxes` … Older lines without `boxes` still load." — superseded: move it whole to
  `docs/archive/` (`node scripts/backlog-archive.mjs --move`, exact anchors) and leave one line: "`boxes` (14 Dec 26)
  is no longer written or read (D4048, 15 Dec 26); a stored line that has it is demo data (D56)." (2) In the field list
  `{ seq, t, who, … pl?, pv?, boxes?, key, … }` take out `boxes?`. (3) After "A signature stores `sign:<role>` and
  person ids or `''`." add: "The "Sign-offs cleared" line stores `sign:*` and the four boxes' ids before, joined by
  commas." (4) In the input bullet, after "Title, destination, remarks and filing carry their underlying text or
  code": "— filing as the place it shows in (`g`, `u`, `r`), an overseas duty's automatic place included". (5) The
  sentence "Each line is its own place and stays new until seen or undone." stays. Add after that paragraph: "The
  count of what is new reads these fields and nothing else (`src/ui/newcount.ts`; D4048)."
- **`docs/data-model.md`**, the `EditLog` field table: the `boxes` row — move whole to the same archive file, one-line
  pointer left. The `place` and `placeFrom`, `placeTo` rows: where they say the count compares "what stands now",
  say "the count nets a place's unseen changes from these values alone (D4048)". The Dataverse columns: `boxes` is not a column.
- **`docs/ui-contracts.md` §The one changes window.** (1) The bullet "**New to you** (D170): …": after "…for him alone
  (`changes.seen` — own entry only)." add: "Opening or reading the window marks nothing (D4047)." (2) Add a bullet
  after it, "**What "N new" counts** (D4048, D4049)": the design's one-sentence rule; a line is listed, and counted,
  on the days stored on it, the History bubble the same; a signature counts until marked seen; code
  `ui/newcount.ts`. (3) The paragraph at the section's head, "**To change ([DRAFT-COUNT-HANDOVER] …, not built)**":
  leave — the host updates it when the job closes. (4) Any sentence there or under "The ⓘ day panel" that says the
  count reads the sign-off boxes as shown, or re-lists an input's lines on the days it stands on now — correct it;
  quote old and new in your report.
- **`docs/file-map.md`:** add `src/ui/newcount.ts`, `src/ui/newcount.test.ts`, `src/ui/draft-count-v3.test.tsx`,
  `src/ui/draft-count-random.test.tsx`.
- **Comments that go stale** — rewrite to say what is true now, WHY first:
  `changesmodel.ts` — the block "---- "N NEW" — WHAT YOU LAST KNEW AGAINST WHAT STANDS NOW, PLACE BY PLACE" (replace
  by a short one: the rule's sentence, D4048 / D4049 / D4047, the pointer to `newcount.ts` and the design v3); the
  memo block above `FRESH` ("…and the sign-off boxes AS SHOWN … the netting reads them": now true of `all` only — say
  so); the comment above `chgDayHasLines` (it still explains a kept room for a count: the heading has a History
  button now — Astra's tidiness note); the `OG` comment "(since the count's rebuild …)".
  `editlog.ts` — "THE PLACE OF A LINE …" ("compares, place by place, what you last knew with what stands now" → "nets
  each place's unseen changes"); the comment above `elogInputDays` goes with it; the `pl` field's comment gains `sign:*`.
  `changelines.ts` — the comment above `at` / `here` ("EVERY INPUT LINE SAYS ITS PLACE") stays true; at the `filed`
  line add one line of why (Astra's round-4 finding 5).
  `interactions.ts` — one line of why at the "Sign-offs cleared" writer.

## 7. Risks, and what I did not check

- **Nothing was run.** The "Today" column in §4 and every "stays green" is my reading. The red/green record of step 2
  is the first hard evidence — send it to the host before step 3 if more than three rows differ from the column.
- **E4 (T14, C1, four D2 tests) is the agent's reading**, waiting for his word. If he says a box signed again as he
  last knew it must read nothing, the rule needs something saved beside the lines — that is a design change, not a
  tweak: stop and return it.
- **Not checked:** the key a crowd's "add at the end" line stores; whether a wave's removal names the rows under it;
  whether `personPlace`, `isList`, `rowIdsOfKey`, `isPersonKey`, `readHidePlace` are pure on a stored key; whether a
  note's public switch line carries `note:<rid>` (the table handles both); what a withdrawal line does to the boxes
  (the rule gives it no effect on them); the exact name of `histbubble.ts`'s list function; what the
  `inputs-readers` guard wants once `editlog.ts` reads no inputs; whether `signShown` is still imported for
  another use in `editlog.ts`.
- **The Leave War's own lines** (moved, deleted on the war) keep no place: each is a cell of its own, counts 1 until
  marked seen, and a move there and back by someone else reads 2 (D3462 says nothing). Not built here on purpose
  (a war move files a new record; no safe id). Report what D8 reads after the build.
- **Changes that write no line** stay invisible to the count (a ▲/▼ reorder, boxes emptied or restored by a change
  to the day or its Undo, men shuffling up in a crowd) — the design's stated limits, and [DRAFT-COUNT-PREEXISTING]'s.
- **Speed.** `newCells` is one pass over up to 2,000 lines behind the same memo as today; it does less than
  `newPlaces` did (no live reads). Not measured. `npm run perf` is the host's.
- **Round 4's `validate.ts` change** now has one reader fewer; left in place, not audited.
- **Old lines** (no `pl` / `pv`, or carrying `boxes`) are demo data (D56): they fall to rule 10 and are not a finding.
