# Build plan v2 — the simpler "N new" count (his D4047, D4048, D4049) — for Astra, chat 404, 15 Dec 26

Replaces `build-plan.md` whole; do not read v1. The rule is `fable-design-v4.md` §1 (same folder) — read it first.
Changes from plan v1 are marked **(v4)** where it helps a reviewer; a builder can ignore the marks.
Nothing here was run. A case this plan does not answer is **BLOCKED** for the host — never a guess.

Branch `claude/draft-count-handover-360`. Paths are under `raptor-port/`. Commands run from `raptor-port/` by its
full path. Type-check with `npm run build` (never `tsc --noEmit`). Do not commit or push.

**Four of the numbers below wait on his word** (design §5, Q1–Q4). Build option **A** of each, as written here; tests
resting on one carry the comment `// Q1 (his word pending)` (… Q2, Q3). Q4 needs no code either way.

## 0. The job in five lines

- "N new" (a day's heading), the clock's number, the window's gold day dots and the "OG" tag's cells come **only
  from the history's lines** (`ELOG.rows`) and `isNewToMe`. No number reads `DAYS`, `SCHED`, `INPUTS`, `signShown`
  or the warnings; no line keeps a copy of the sign-off boxes.
- The window, the History bubble and the count place a line on the days **stored on it** (`rowTouches`).
- Opening the window marks nothing (D4047): `ChangesWindow.tsx` is already so — **do not change it.**
- No word, button, size or layout on screen changes.
- Five writers gain a machine mark on a line (§3); no words change.

## 1. Out, moved, stays

**Out**

| Where | What |
|---|---|
| `src/engine/editlog.ts` | `elogInputDays`; `inputDetail`; in `elogRowsForDates` everything but `return ELOG.rows.filter(r => days.some(d => rowTouches(r, d)))`; the field `boxes` on `ELogRow`; the `weekDates().forEach(… r.boxes …)` block in `push`'s `keep`; the `if (x.boxes …)` block in `elogLoad`. Then delete each import the build reports unused — expected: the whole `./inputs` import and, from `./publish`, `signShown` (and `SCHED`, `SIGN_ROLES` if nothing else in the file uses them: `grep -n "SCHED\|SIGN_ROLES" src/engine/editlog.ts`). The diff in this file is these lines and nothing else. |
| `src/ui/changesmodel.ts` | `newPlaces`; the types `Place`, `Op`, `NewPlace`, `Fresh`'s old builder; `NOCUT`; `liveCell`; `owners`; `spanContains`; `placeOn`; **`membership`**; the old `unitsOf`; in `chgDayHasLines` the `elogInputDays` / `inputDetail` lines (a day has lines when `ELOG.rows.some(r => rowTouches(r, d))`). Imports left unused. |
| Tests | `draft-count-fix4.test.tsx` block D1 (six tests); `editlog-unit.test.ts` the test "an input's details follow its live dates only in the squadron it belongs to" and `elogInputDays` in its import line 16; in `inputs-readers.test.ts` the `'engine/editlog.ts'` entry of `RECORDS` (run the file; do what it then asks, and report it). |

**Moved from `changesmodel.ts` to the new `src/ui/newcount.ts`, exported, and imported back by `changesmodel.ts`**
(bodies unchanged): `EMPTY`, `isPublishLine`, `publishVer`, `withdrawVer`, `PUB_VALS`, `isPubSwitch`, `verPush`,
`verPop`, `signedName`. (`netRows` and `signLine` keep using them from the import.)

**Stays, untouched:** `pl`, `pv`, `step`, `rv`, `steps` and their writers and loader; `state/changes.ts` whole;
`ChangesWindow.tsx`, `changesopen.ts`, `changesjump.ts`, `histbubble.ts`, `html.ts`, every stylesheet; in
`changesmodel.ts`: `linesFor`, `linesOf`, `byWho`, `byItem`, `itemOf`, `entriesOf`, `whoEntry`, `anchorOf`,
`netRows`, `netAll`, `undoneSteps`, `signLine`, `chgDayCounts` (and its `all`), `shownBoxes`, `storedBoxes`,
`memoKey`, `MEMO`, `SHOWN`, `ogPlaces`, `HOOKS.newToMe`, `weekRows`, and the signatures of `dayCounts`, `dayFresh`,
`chgDayNew`, `weekNew`, `chgDayHasLines`; `engine/validate.ts`, `engine/warnhide.ts`, `engine/slots.ts`,
`engine/publish.ts`; the row writers in `ui/board.ts` (`logRow`, `rowsPl` — **(v4)** no repair there).

## 2. `src/ui/newcount.ts` — the whole rule, pure

```ts
import { rowTouches, isPersonKey, type ELogRow } from '../engine/editlog'
import { placeOf as personPlace, isList } from '../engine/canonical'
import { rowIdsOfKey } from '../engine/rowids'
import { readHidePlace } from '../engine/warnhide'
import { SIGN_ROLES } from '../engine/publish'          // the constant only
```
Nothing else may be imported. (All five helpers read only their argument — checked by a red-team reader.)

```ts
export type Kind = 'sg' | 'ver' | 'wall' | 'note' | 'cell' | 'crowd' | 'seat' | 'row' | 'cx' | 'hide' | 'inp' | 'detail' | 'member' | 'role' | 'line'
export type NewCell = {
  id: string; kind: Kind
  date: string | null          // null: inp, detail, member; a 'line' cell over several days
  key: string                  // the stored key / the pl place / the box's role
  input?: string               // 'inp:<iid>' — inp, detail, member
  man?: string                 // crowd, member
  from: string; to: string     // the tail's first "before", last "after"
  rep: ELogRow                 // the first line of the tail's last change
  lines: ELogRow[]             // every line of the tail (a press: all its lines)
  days: string[]               // the loaded week's days it counts on (§2.3)
  unit?: string                // counted as one with other cells of the same unit
  folded: boolean              // rule 6 — counts nothing itself
  came?: string[]; left?: string[]        // an `…:dates` cell: days newly reached / left (rule 8b)
  soleBefore?: boolean; soleAfter?: boolean // member: the input held one person before the tail / after it
}
export function signBox(r: ELogRow): { role: string; signed: boolean } | null   // role '*' = all four
export function newCells(rows: readonly ELogRow[], isNew: (r: ELogRow) => boolean, wk: readonly string[], atCap: boolean): NewCell[]
export function dayUnits(cells: readonly NewCell[], day: string): Set<string>
```

`signBox(r)`: `null` if `r.key` or `r.sect !== 'day'`. `r.pl === 'sign:*'` or `r.lbl === 'Sign-offs cleared'` → `'*'`,
not signed. `r.pl` is `sign:<role>` with `<role>` one of `SIGN_ROLES`' ids → that role, signed = `r.pv ? r.pv[1] !== '' : r.lbl.startsWith('Signed · ')`.
Else by label as `signLine` does ("Signed · <label> · …" / "Sign-off cleared · <label>"). Else `null`.

### 2.1 Pass 1 — lines to events (history order; `pos` = the line's index in `rows`)

`known = !isNew(r)`. `E = EMPTY`. `fold(s)` = trim, runs of white space to one space. A change is
`{ before, after, known, lines, pos, unit?, noReverse? }` on a cell. **Take the first row that fits, in this order:**

| # | The line | Cell (kind) · date | The change |
|---|---|---|---|
| 1 | `r.rv` | — | a press: §2.2 |
| 2 | `signBox(r)?.role === '*'` with `r.pl === 'sign:*'` and `pv` | the four `sg|<date>|<role>` (sg) | per role, `before` = its part of `pv[0]` (four ids joined by `,` in `SIGN_ROLES` order), `after` `''`; skip a role whose before is `''`; all four share `unit: 'clr|' + r.lineId` |
| 3 | `signBox(r)?.role === '*'`, no `pl` (old) | `l|<lineId>` (line) | `''` → `'1'` |
| 4 | `signBox(r)` with a role | `sg|<date>|<role>` (sg) | `pv` ? `pv[0]` → `pv[1]` : `'?'` → (signed ? `signedName(r, role)` : `''`) |
| 5 | `publishVer(r)` | `ver|<date>` (ver) | running → `verPush(running, ver + '#' + r.lineId)`, `unit: 'pub|' + r.lineId`. **And** for each role whose `sg` cell has a running value that is not `''`: running → `''`, same known / lines / pos / unit, `noReverse` |
| 6 | `withdrawVer(r)` | `ver|<date>` (ver) | running → running with its **newest** entry whose part before `#` is that version taken off; `unit: 'pub|' + r.lineId`; **and** the four boxes emptied exactly as row 5 |
| 7 | `r.pl` starts `day:` | `l|<lineId>` (wall) · `r.date` | `''` → `'1'`; **and** record a wall `{ date, pos }` |
| 8 | `r.pl` starts `note:` (key or not) | `isPubSwitch(r)` ? `<date>|<pl>|pub` (cell) : `<date>|<pl>` (note) | `fold(E(from))` → `fold(E(to))` (the switch: `from` → `to`) |
| 9 | `r.key` and `isPubSwitch(r)` | `<date>|<key>|pub` (cell) | `from` → `to` |
| 10 | `r.key`, `isPersonKey(key) && isList(personPlace(key))` | `<date>|<personPlace(key)>|<man>` (crowd), one per man named | a crowd **event**, not yet a change: `E(from)` not empty → `{ man: from, op: 'off', place: key }`; `E(to)` not empty → `{ man: to, op: 'on', place: key }` (§2.2a) |
| 11 | `r.key`, `isPersonKey(key)` | `<date>|<key>` (seat) | `E(from)` → `E(to)` |
| 12 | `r.key`, `r.pl` is `role`, `fly` or `wave` | `<date>|<key>|<pl>` (cell) | `pv?.[0] ?? E(from)` → `pv?.[1] ?? E(to)` |
| 13 | `r.key` | `<date>|<key>|` (cell) | `pv?.[0] ?? fold(E(from))` → `pv?.[1] ?? fold(E(to))` |
| 14 | `r.pl` is exactly `inp:<iid>` | `inp:<iid>` (inp) · null | `pv[0]` → `pv[1]` |
| 15 | `r.pl` is `inp:<iid>:people` | `inp:<iid>|<man>` (member) · null, for each man in one list of `pv` (JSON arrays) and not the other | in → `''` → `'1'`; out → `'1'` → `''`. Keep on the change `nBefore`, `nAfter` = the two lists' lengths. `pv` unreadable → row 21. (One save adding two men writes two lines with the same lists, so each man's change appears twice — expected, harmless.) |
| 16 | `r.pl` is `inp:<iid>:p:<man>` (old lines; the built synthetic tests) | `inp:<iid>|<man>` (member) · null | value there = `'1'` when `pv?.[1] ?? E(to)` is not empty, else `''`; before likewise from `pv?.[0] ?? E(from)`; `nBefore`, `nAfter` unknown (`-1`) |
| 17 | `r.pl` starts `inp:<iid>:` | that `pl` (detail) · null | `pv?.[0] ?? fold(E(from))` → `pv?.[1] ?? fold(E(to))` |
| 18 | `r.pl` starts `row:` | each part of `pl.split('|')`: `<date>|<part>` (row) | `pv[0]` → `pv[1]` |
| 19 | `r.pl` starts `cx:` | `<date>|<pl>` (cx) | `pv[0]` → `pv[1]` |
| 20 | `r.pl` starts `hide` | `<date>|hide:<k>` (hide), `k = readHidePlace(pl)?.key ?? pl.slice(5)`; owner = `readHidePlace(pl)?.owner` — an owner once known stays on the cell | `pv[0]` → `pv[1]` |
| 20a | `r.fld === 'mission-role' && r.sub` | `r.pl?.startsWith('role:')` ? `role|<pl>` : `role|<date>|<sub>` (role) · `r.date`; owner `r.sub` | `E(from)` → `E(to)` |
| 21 | anything else | `l|<lineId>` (line) · `r.date` if the line has no `end`, `days`, `wdate`; else null | `''` → `'1'` |

Per `r.step`, remember the changes and crowd events the line made (not the `noReverse` ones), and whether it is a wall.

**Owners** (for rules 6 and 6a). `seat`, `crowd`, `cell` (rows 9, 12, 13): `rowIdsOfKey(key)` on the cell's date.
`note`: the id after `note:`. `cx`: `rowIdsOfKey(pl.slice(3))`. `hide`: its owner, if any. `role`: `r.sub`.
`row`: the parts of its own path **before the last**. `detail`, `member`: the cell `inp:<iid>`.
Index every `row` cell by `<date>|<last part of its path>`; an owner id means that row cell.

**Sightings (rule 6a).** When a **known** line that is not a press makes a change (or crowd event) on a cell with
owners, push `pos` onto `sight` of each owner cell (create the owner cell empty if it has no change yet).

### 2.2 Pass 1b — a press (table row 1)

One press = lines next to each other in `rows` with the same `rv`, the same `pid`, the same non-empty `steps`
(joined). Handle it once, at its first line (`pos` = that index); `known` = any of its lines is known; `lines` = all of them.
- Gather, in history order, what every named step made. Undo: newest first — each change becomes `after → before` on
  its cell; each crowd event its opposite (`on` ↔ `off`, same place). Redo: oldest first, the same again.
- If a named step held a wall line: record a wall `{ date, pos }` for the press too.
- Nothing gathered (or `steps` empty): if `atCap`, a `line` cell `l|<lineId of its first line>`, `''` → `'1'`; else nothing.

### 2.2a Crowd cells — sets of places

For each crowd cell, cut its events into **segments** at the walls of its date. In each segment: `implied` = the
places whose first event in the segment is `off`; `running` = a copy of `implied`; each event becomes a change
`before = S(running)` → apply (`on` adds the place, `off` removes it) → `after = S(running)`, where `S` = the places
sorted and joined by `,`. The changes of all segments, in order, are the cell's changes; mark each with its segment's number.

### 2.2b Sign-off cells — runs

Walk an `sg` cell's changes in order, keeping `running` (undefined at the start, and again after each wall of its
date). A change whose `before` differs from a defined `running` (and is not `noReverse`) starts a new **run**; so
does the first change after a wall. `running = after`.

### 2.3 Pass 2 — which cells are new

`wallIn(date, a, b)` = a wall of that date with `a < pos < b`. `wallAfter(date, a)` = one with `pos > a`.

- **Every kind but sg and crowd:** `k` = index of the last known change; `tail` = what follows. Empty → not new.
  `tail[0].before === tail.at(-1).after`:
  - a dated cell with `wallIn(date, tail[0].pos, tail.at(-1).pos)` → **new** (rule 11);
  - a `row` or `inp` cell ending `''` whose `sight` holds a `pos > tail[0].pos` → **new**, `from = '1'`, `to = ''` (rule 6a);
  - else not new.
  Otherwise new. `from`, `to` as defined; `rep = tail.at(-1).lines[0]`; `lines` = all tail changes' lines;
  `unit` = `tail.at(-1).unit` if it has one.
- **crowd:** the same, on its changes; and a tail whose changes lie in more than one segment is **new** whatever its ends.
- **sg:** apply the plain tail rule to each run by itself (its own last known change). The cell is new if any run is.
  `from` = the first new run's tail's first before, `to` = the last new run's last after, `lines` = the new runs'
  tail lines. `unit` only when exactly one run is new and its tail's last change has one.
- **member:** `soleBefore` = `tail[0].nBefore === 1`; `soleAfter` = `tail.at(-1).nAfter === 1`.

**Rule 6 — `folded`.** An owner is **gone** when its last change (known or not) ends `''` and not
`wallAfter(date, that pos)` (an `inp` owner has no wall). An owner **arrived** when it is a `NewCell` with
`from === ''` and `to !== ''`. A new cell with any owner gone or arrived is `folded` — for a `row` cell, its parents
count as owners. A cell folded under an arrived owner adds its own `days` to that owner's `days`.

**Rule 8 — `days`** (after folding's union; `touch(lines)` = the days of `wk` that any of those lines `rowTouches`):
- a dated cell: `[date]` if it is in `wk` and in `touch(lines)`; if not in `touch(lines)`, `touch(lines)` (so a count
  never sits where no line is listed);
- a `detail` cell whose `key` ends `:dates`: read `from` and `to` as JSON `{ date, end }`; `B`, `A` = the days of `wk`
  in each span. `days = (B ∪ A) ∩ touch(lines)`; empty or unreadable → `touch(lines)`. `left = B \ A`, `came = A \ B`
  (each ∩ `days`);
- any other cell with no date: `touch(lines)`.

### 2.4 `dayUnits(cells, day)` — "N pending"'s way, one day at a time

Take the cells with `!folded && days.includes(day)`. Return the set of these ids:

1. A cell with `unit` → that unit.
2. Inputs. For each input with an `inp` or `detail` cell → `inp:<iid>`. The input **absorbs its members** on this day
   when it has an `inp` cell here, or `day` is in its dates cell's `came` or `left` (rule 8b).
3. Members not absorbed, per input: `off` = men with `to === ''`, `on` = men with `to === '1'`. Exactly one of each,
   with `soleBefore && soleAfter` → `inp:<iid>` (a hand-over is one detail). Else each is a **person event**
   `{ man, side, place: 'inp:<iid>', list: true, id: cell.id }`.
4. Crowd cells, per crowd place: a man with `from !== ''` and `to !== ''` → `ord|<day>|<crowd>` (one id a crowd,
   however many men); `from` only → an `off` event `{ man, place: crowd, list: true, id: cell.id }`; `to` only → `on`.
5. Seat cells: `from` → an `off` event for that man `{ place: key, list: false }`; `to` → an `on` event.
6. Pair the person events of this day by man: `min(offs, ons)` pairs, each one id — the smallest member cell id among
   the two if either is a member, else `mv|<day>|<man>|<n>`. Each event left over: a list place → its cell id; a
   seat → `seat|<key>` (so a different man off and on at one seat is one).
7. `row` cells → `rows|<rep.lineId>`. Every other cell (`line`, `wall`, `cx`, `hide`, `note`, `cell`, `role`, `ver`, `sg`) → its id.

### 2.5 Wiring (`changesmodel.ts`)

```ts
type Fresh = { byDay: Record<string, number>; week: number; og: Map<string, { date: string; person: string }> }
function freshOf(isNew: IsNew): Fresh {
  const wk = weekDates(CURWEEK)
  const cells = newCells(ELOG.rows, isNew, wk, ELOG.rows.length >= ELOG.cap)
  const byDay: Record<string, number> = {}, all = new Set<string>()
  for (const d of wk) { const u = dayUnits(cells, d); byDay[d] = u.size; u.forEach(x => all.add(x)) }
  return { byDay, week: all.size, og: ogOf(cells, wk) }
}
```
`ogOf` stays in `changesmodel.ts` (it may read `DAYS` to **place a tag**; no number comes from it). Folded cells included.
- `seat`, `to !== ''`: `og.set(key, { date, person: to })`.
- `crowd`, `to !== ''`: for each place `K` in `to.split(',')`: `pk = posKey(K, DAYS)`; if found, for `{ key, id }` of
  `rowPlaces(pk.slice(0, pk.lastIndexOf('.')))` with `id === man` → `og.set(ridKey(key, DAYS), { date, person: man })`.
  Nothing found → `og.set(K, { date, person: man })`. (Check `rowPlaces` takes that row address for `a:`, `g:`, `d:`
  and `s:` crowds; where it does not, use the fallback and report which.)
- `inp` arrived, and `member` with `to === '1'`: today's block (find the day's ground row with `src === iid`, then
  `rowPlaces`, `ridKey`), once for each of the cell's `days`; for a member only his own puck.

**The memo (v4).** `FRESH` and `LINES` get their own key, replacing `memoKey()` and the `warnings` check for them:
`const freshKey = () => `${getVersion()}|${ELOG.next}|${ELOG.rows.length}|${SEEN_VER}|${CURWEEK}|${me() || ''}``.
`memoKey`, `shownBoxes`, `MEMO` stay for `chgDayCounts`' `all` only.

## 3. The five writers (words unchanged in each)

a. `state/changelines.ts`, the `filed` line: `pv: [filOf(b, b.acc) || '', filOf(a, accNow(a)) || '']`.
b. `ui/interactions.ts`, "Sign-offs cleared": inside the command, before `signClear`, `const was = signShown(di)`
   (add `signShown` to the file's import from `../engine/publish`); the line gets
   `{ sect: 'day', pl: 'sign:*', pv: [SIGN_ROLES.map(([role]) => String(was[role] || '')).join(','), ',,,'] }`.
c. `state/changelines.ts`, the mission-role line (near line 789): add `pl: 'role:' + <the change's own id — the string `decodeRoleId` was given>`.
d. `ui/board.ts` `switchDraft`: `logAction(di, said, { pl: 'day:plan' })`.
e. `ui/board.ts`, the line "Day template "…" applied": add `{ pl: 'day:template' }`.
Then `grep -rn "working copy" src/ui src/state --include=*.ts --include=*.tsx | grep logAction`: if loading a version
onto the working copy writes a line, give it `pl: 'day:load'` and report it; if it writes none, report that.
`engine/editlog.ts`: `boxes` out (§1); the `pl` comment gains `sign:*`, `role:<id>`, `day:<what>`.

## 4. The tests

### 4.1 How to write them

- World: `useMsqWorld`, `signInAs`, `PID` from `../test-support/msq-world`; helpers copied from
  `draft-count-fix4.test.tsx` (`as`, `file` / `save`, `fromCrewList`, `press`, `settle`).
- **`signInAs` empties the Undo list.** Where a test needs "Saber marks, then Hex Undoes", keep Hex signed in and
  model Saber: `const seen = new Set<string>(); const saber = (r) => !!r.pid && r.pid !== PID.saber && !seen.has(r.lineId)`;
  read `dayCounts(saber)[date].fresh`, `weekNew(saber)`, `linesFor(dates, saber)`; "mark" = add those lines' `lineId`s.
  (Built A1 does this.) Use the real `markSeen` wherever no Undo follows the mark.
- `clears(date)`: if the day reads above 0 → its list has a fresh line, `markSeen` of the fresh lines' rows is `true`,
  the day then reads 0. If it reads 0 → assert only that, and do not call `markSeen` (it returns `false` with nothing to mark).
- Titles start with the ruling's number.

### 4.2 New file `src/ui/draft-count-v4.test.tsx` — "Today" is red or green on today's code, as I expect it; record what you see

| # | Title starts | Sequence (Saber looks; Hunter acts unless said) | Expect | Today |
|---|---|---|---|---|
| T1 | D4048 — a move counts one | a man dragged from one free programme row to another, Friday | Fri 1, clock 1, `clears` | green |
| T2 | D4048, D3462 — put back by Undo | T1, then Undo (Hunter stays signed in; read as modelled Saber) | Fri 0; the list holds **two entries over three rows**, all fresh | green |
| T3 | D4048, D3462 — put back by hand | T1 from a row that held only him, dragged back | Fri 0. (With other men on the source row he returns at the end: another order — 1.) Test both. | green / check |
| T4 | D4048, D3462 — cancelled and restored | cancel an item, restore it | 0 | green |
| T5 | D4048, D109 — a swap is two | two men swapped between two **seats** | 2 | green |
| T5a | D4048, D109 — three swaps in a crowd | Astra's design finding 3: a programme row Ranger, Saber, Tally; drag Ranger onto Tally, Saber onto Tally, Ranger onto Tally | 1 (the same men, another order); "OG" on the two men who moved; then the three swaps again in reverse → 0 | **red** |
| T6 | D4048, D3466 — seen, then put back by someone else | T1; modelled Saber marks; drag back / Undo | 1 each | green |
| T7 | D4048, D3957 — published by someone else | four boxes signed, Monday published | Mon 1 | green |
| T7a | D3957 — the Original withdrawn and issued again | Saber has marked Monday's Original; Hunter withdraws, signs four, publishes again | Mon 1 | **red** |
| T8 | D4048 — a publish taken back after you saw the signatures | four signed; modelled Saber marks; publish; Undo | Mon 1 (one unit), `clears` | check |
| T8a | D4048 — a withdrawal empties the boxes | a published day; four boxes signed for the next amendment, marked; Hunter withdraws, then signs CUR CK | signed with the **same** name the box held: Mon 1 (the withdrawal with its emptying; that box is back as she knew it). Signed with **another** name: Mon 2 | check |
| T8b | D4048 — a box signed after a publish is not swallowed by it | sign four, publish, (the day goes pending by an edit), sign CUR CK again — all unseen | the signature counts beside the publish | check |
| T9 | D4049 — a signature counts though a change emptied its box (E1) | sign CUR CK Friday, put Ranger on a programme row | Fri 2, both listed, `clears` | **red** |
| T9a | D4049 — a second signature and its Undo do not erase the first | T9, sign CUR CK again, Undo that | Fri 2 | **red** |
| T10 | D4049 — a change shows on the day it was made for (E3) | Saber files Tuesday's meeting; Hunter adds a remark; Saber moves it to Thursday | Tue 1, Thu 0, clock 1; Tuesday's fresh list is exactly the remark's line (`pl` ends `:remarks`); `clears(Tue)` | **red** |
| T11 | D4049 — only the detail you set stops being new (E2) | Saber files Wed–Thu; Hunter moves it to Thu–Fri; Saber adds a remark | Wed 1, Thu 1, Fri 1, clock 1; marking Thursday's list clears all three | **red** |
| T12 | D4049 — your own change of the same detail | T11, but Saber changes the dates herself | 0 everywhere | check |
| T12a | D4049 — your own edit does not make their filing seen | Hunter files Thursday's meeting; Saber adds a remark | Thu 1 (the filing), `clears` | **red** (0) |
| T12b | D4049 — nor un-fold a new row | Hunter adds a ground row, title, two times, a man; Saber types its remark | 1 | check |
| T13 | D4049 — a remark made in another week shows there (E5) | Saber files Thursday; Hunter moves it to 21 Jul, adds a remark, moves it back | this week: every day 0, clock 0, `linesFor(week)` holds no fresh line whose `pl` ends `:remarks`; mark this week's fresh lines; `loadWeek('20/07/2026')`: Tue 1, its fresh list is exactly the remark's line; `clears`; `elogLoad()` → still 0 | **red** |
| T13a | D4048 — a new filing moved before you look | Hunter files Thursday, moves it to 21 Jul (unseen) | this week Thu 1 (the filing line); next week Tue 1; marking either leaves the other | **red** |
| T13b | D3955, D4048 — three dates | built A22's sequence, plus: marking Monday's list → Mon 0, Tue 1, Wed 1 | 1,0,1 then 0,1,1 | green / check |
| T14 | D4048, D4049 — a box signed again after a change emptied it `// Q1` | (1) Hunter signs, modelled Saber marks, Hunter puts a man on, signs again; (2) Saber signs, Hunter puts a man on, Hunter puts Saber's name back | Fri 2 in both, `clears` | **red** (1) |
| T15 | D4048 — a box cleared and signed again, unseen | Hunter signs CUR CK (marked); (a) blanks that box by its own picker (`writeSign(di, role, '')`), signs again → 0; (b) "Sign-offs cleared" button with two boxes signed (both marked), then the same two names signed again → 0; (c) the button alone → 1 (one press); (d) (c) then Undo → 0; Redo → 1; `elogLoad()` → same | as given | (b)–(d) **red** |
| T16 | D4048 — a new signature in a box you last knew empty | `proofs/zz-proof-astra-1` first test, both orders (Thursday; expect **1**). And `proofs/zz-proof-opus-1` as its own test (Friday; expect **2**; drop its assertions on `.boxes`) | as given | **red** |
| T17 | D4048 — an unseen signature survives your own change and put-back | `proofs/zz-proof-fable-2` | 1 | check |
| T18 | D4048 — a count the window cannot clear cannot happen | `zz-proof-astra-1` second test: Thu 1 and Thursday's fresh list is the remark's line, Tue 0. `proofs/zz-proof-fable-7` and `zz-proof-opus-2`: keep each sequence; assert `clears` on every day that reads above 0 and the numbers the rule gives (derive them in a comment) | as derived | **red** |
| T19 | D4048 — the clock and a meeting that grew | `zz-proof-astra-1` fifth test | Thu 2, Fri 1, clock 2; the week's mark clears all | **red** |
| T20 | D4048, D3462 — a rejected input deleted and brought back by Undo | `zz-proof-astra-1` third test | 0, two fresh lines | **red** |
| T21 | D4048 — an overseas duty rejected and put back under Unavailable | `zz-proof-astra-1` fourth test | 0 | **red** |
| T22 | D3954 — a row you typed on, deleted by someone else | Hunter adds a ground row; Saber types its title; Hunter deletes it. The same with a day note | 1 each | green / check |
| T22a | D3462 — a note added, typed and removed unseen | built A3 (unseen) beside it: a note added and typed, unseen → 1 | 0; 1 | green / check |
| T23 | D4048 — a hidden warning whose man has gone `// Q3` | round 4's D7 sequence | Mon 1, `clears` | **red** (0) |
| T24 | D338, D4048 — one Undo over two days is one acknowledgement | Saber files Thursday; Hunter moves it to Tuesday; modelled Saber marks all; Hunter Undoes | Tue 1, Thu 1; mark Tuesday's fresh lines only → Tue 0, **Thu 0**; and Thursday's `linesFor` still holds one fresh line (the other Undo line) — assert both | **red** |
| T25 | D4047 — opening the window marks nothing | Hunter's change on two days; render `ChangesWindow` on one, switch tabs and days, close | counts unchanged; press "✓ Mark all as seen" on that day → it reads 0, the other day keeps its count | green |
| T26 | D4047 — the week's button marks the week | changes on three days; the week's list; press | all 0, clock 0 | green |
| T27 | D4048 — the count reads only the history | read `src/ui/newcount.ts` as text: its `import` lines name only the five modules of §2; none of `\bDAYS\b`, `\bSCHED\b`, `\bINPUTS\b`, `\bsignShown\b`, `\bslotVal\b`, `\btxtGet\b`, `\bposKey\b`, `\bworkingWarn\b`, `\.boxes\b` matches | — | red |
| T28 | D4048 — no line keeps a copy of the boxes | sign a day, make a change: no row of `ELOG.rows` has `(r as any).boxes` **before** any reload, and no stored `elog:` row has it (read the store as `elog-durable.test.ts` does) | — | **red** |
| T29 | D4048 — the count does not look at the boxes | spy `signShown` (as `draft-count-memo-cost.test.tsx` does); with a week signed, call `chgDayNew` for each day, `weekNew()`, `dayFresh()`, `chgDayHasLines` → 0 calls; change what a box shows without a line (a ground row ▲/▼) → the numbers are unchanged, still 0 calls | — | **red** |
| T30 | D4048 — a Blue/Red answer is told apart by its wording | Opus's finding 2 (four steps) | Fri 1 | **red** |
| T31 | D4048 — a plan switch hides nothing `// Q2` | (a) Fable's finding 2, first form → Fri counts Hunter's man; (b) second form → above 0; (c) Astra's finding 5 → above 0. `clears` each | as given | **red** |
| T32 | D4048, D109 — a man between an input and a row | Ranger out of a shared Friday meeting and onto a Friday programme row → Fri 1. Out of Tuesday's meeting and into Friday's → Tue 1, Fri 1, clock 2. A Thu–Fri meeting, Ranger out and onto a Thursday row → Thu 1, Fri 1, clock 1 | as given | check |
| T33 | D172 — the "OG" tag | a hand-over in an input of one: the incoming man wears it; after its Undo, not; Redo, again. A man added to a crowd, then the man before him taken off: he still wears it | as given | check |
| T34 | D4048 — a parent removed takes what is under it | a wave added and removed unseen → 0; a line added in a known wave, the wave removed → 1; a duty row added under a known block, the block removed → 1; a new template wave removed → 0 | as given | check |
| T35 | D4049 — the History bubble lists a change on the day it was made for | T10's world drawn (`dayHTML`, as `histbubble.test.tsx` builds a cell); `storyOf(<the meeting's cell on Thursday>)` holds Saber's move line and **not** the Tuesday remark; add a Thursday remark by Hunter → it is there | as given | check |

Also in this file, one test each, titled `D4048 — two things are never one cell: <what>`: the v2 design red team's
sequences — `docs/superpowers/briefs/2026-12-14-c401-simpler-count/redteam-opus.md` findings 1, 2 and
`redteam-astra.md` findings 1, 2, 3 (both), 4, 5, 6, 12 — each with the number its reader says it should be.

### 4.3 `src/ui/newcount.test.ts` — synthetic lines (helpers as `changes-fresh.test.ts`: `row`, `put`, `undo`, `redo`)

One or more tests for each: every row of §2.1's table (row 2 before row 4: a `sign:*` line never makes a box called
`*`); a press of two lines known by one; a press with no step line (nothing; `atCap`: 1); runs in a box (§2.2b:
three cases — continuous cancel, a break, two new runs = one cell); crowd segments and `implied`; the wall (cancel
refused; a gone row not gone; a press that reverses a wall); rule 6 (gone, arrived, a row's parents, a hide with and
without an owner, a note's words) and 6a (a removal counts; an arrival is not made known; not un-folded); every
bullet of §2.3's `days` incl. `came` / `left` and both fallbacks; every numbered point of §2.4. Titles: D4048
(6a: D3954, D4049; days: D4049, D3955).

### 4.4 `src/ui/draft-count-random.test.tsx`

Adapt `docs/superpowers/briefs/2026-12-14-c397-fix4-reads/proofs/zz-fuzz-fable.test.tsx.txt` (imports to `../`; no
log file; 40 fixed seeds × 25 steps). It already drops its Undo count when it changes person — keep that. Add acts:
a swap inside a crowd, "Sign-offs cleared", publish and withdraw. **Do not** mark for real inside a run: keep two
modelled viewers (Saber, Hunter — §4.1), each with a `seen` set and a snapshot. After every step, for each viewer:
(a) a day above 0 ⇒ `linesFor([day], viewer)` has a fresh line; (b) on a **copy** of his set, adding that day's fresh
lines makes the day 0; (c) adding the week's makes every day and `weekNew` 0; (d) `elogLoad()` changes no count;
(e) reading `linesFor`, `byItem`, `byWho` changes none; (f) **the oracle:** a snapshot per viewer and day —
`JSON.stringify` of the day's rows that are not an input's (`!row.src`) with their people and times, plus `signShown(di)` —
taken after the viewer's own step and after the act "viewer marks this day / the week" (which really adds to his
set); if a day's snapshot now differs from his, that day reads above 0 for him. Any thrown error fails the run with
its seed and trace. Title: `D4048, D4047 — for any sequence: what counts is listed, "Mark all as seen" clears it, and a changed day counts`.

### 4.5 Built tests that change — exactly these

| File · test | Change | Why |
|---|---|---|
| `draft-count-fresh.test.tsx` · A1 | `[1,1]` → `[0,1]` → `[0,0]` becomes `[1,1]` → `[0,0]` → `[0,0]` (both loops); retitle "…one acknowledgement (D338 (5), D4048)" | one press |
| same · A11 `// Q2` | `fresh()` 1 → **3**; the `newToMe` line stays `false` | rule 11 |
| `changes-fresh.test.ts` · C01 tests 2 and 3 | after marking one Undo line both days read **0** | one press |
| `draft-count-fix4.test.tsx` · D1 (six tests) | deleted (T13, T13a, T18 replace them) | D4049 |
| same · D2: the two "Hunter signs, Saber sees it…" tests, "the box reads Hunter, exactly as Saber last knew it", "my Undo restored my signature…" `// Q1` | final count 1 → **2** | rule 4a |
| same · D2 "keeps the empty box after Redo and a reload" | delete the `reversals…boxes` assertion; count stays 1 | no saved boxes |
| same · D3 "editing the same remark again on Tuesday…" | the first `chgDayNew(3)` 0 → **1**; the two later `1` stay | D4049 (rule 6a) |
| same · D3 "shared meeting, changed away, deleted and restored" | each `[0, 2, 2]` (three times) → **`[2, 0, 2]`**; each `[0, 1, 1]` stays | D4049: the remark and the man added are stored on Tuesday |
| same · D3 generated, the three `2026-07-14` cases | last line `chgDayNew(1)` 0 → **1**; the `2026-07-21` cases unchanged | D4049 |
| same · D4 | after Saber's remark `[0,0,0,1,0,0,0]` → **`[0,1,0,1,0,0,0]`**; `weekNew()` 1 | D4049 |
| same · D6 "removing the second row, flagging again, Undo and removing the last row" `// Q3` | the count right after `press({ grdel: '0.' + i })` 2 → **3**; every other number in it stays | a hide several rows shared has no one owner |
| same · D7 `// Q3` | 0 → **1** | Q3 |
| `draft-count-fix3.test.tsx` · C1 (both) `// Q1` | 1 → **2**; `edit` → `edit + 1` | rule 4a |
| same · C2 "proof 3" | `chgDayNew(THU)` 1 → **0**, add `chgDayNew(TUE)` **1**; `weekNew()` 1 | D4049 |
| same · C2 "…follows the meeting back after Redo" | `chgDayNew(THU)` and `weekNew()` for `redo`: 1 → **0** (the Undo case stays 0) | D4049 (E5) |
| `editlog-unit.test.ts`, `inputs-readers.test.ts` | §1 | the listing rule |

**Derived by hand and expected to stay green — report any that do not, do not edit them:** fix4 D5 (all five), D6
first test (2), D8 (`[0, 1]`); fix3 C2 "proof 2", "the control", the Undo case, C3, C4; `draft-count-fresh` A3 (both),
A8, A22 (both), A25, A28 (both) and the rest; `changes-fresh.test.ts` (all but C01's two — its `inp:…:p:<man>`
tests and "a wave deleted takes its lines with it" included); `draft-count-fix2` B1–B6; `draft-count-after-undo`,
`-surfaces`, `-memo-cost`, `-memo-shown`; `draft-heading-count`, `-places`; `changesmodel.test.ts`;
`histbubble.test.tsx`; `state/multi-sqn-elogundo-long.test.ts`, `state/multi-sqn-job2-elogundo.test.ts`.

**One class you may change without asking, listing each in the report:** a built test where **Saber's own edit of a
detail** was expected to make **Hunter's unseen filing** of that row or input stop counting. By D4049 the filing
stays new: its number rises by that one unit. Anything else red is a finding for the host.

## 5. The steps

`V <file>` = `npx vitest run <file>`. The build needs the checks lock — ask the host (steps 3, 6, 11).

1. **Baseline.** `V` every file named in §4.5; note the counts.
2. **Tests first.** Write `draft-count-v4.test.tsx`. `V` it; record red / green per test against §4.2's column; send
   the record to the host if more than five differ.
3. **Move the nine helpers** (§1) into a new `newcount.ts` with `signBox`; `changesmodel.ts` imports them. No
   behaviour changes. `V changesmodel.test.ts`, `draft-count-fresh`, `changes-fresh`: as baseline. Build.
4. **`newCells`, `dayUnits`** and `newcount.test.ts` (with T27). Nothing calls them yet. `V src/ui/newcount.test.ts` green.
5. **Wire** (§2.5): `freshOf`, `ogOf`, `freshKey`; delete what §1 lists for `changesmodel.ts`. Make §4.5's changes.
   `V` the draft-count files and `changes-fresh`. **Expected red after this step, and only these:** T13's and T13a's
   "no fresh remark line this week" (the window still re-lists — step 7); T15 (b)–(d), T21, T28, T30, T31 (the writers — step 6).
6. **The writers** (§3) and `boxes` out of `editlog.ts`. `V` `draft-count-v4`, `oilsign.test.tsx`,
   `editlog-writers.test.tsx`, `engine/elog-durable.test.ts`. **Expected red:** T13 / T13a's listing assertion only. Build.
7. **The listing rule** (§1): `elogRowsForDates`, `elogInputDays`, `inputDetail`, `chgDayHasLines`, the two engine
   tests. `V` `engine/editlog-unit.test.ts`, `engine/inputs-readers.test.ts`, `draft-count-v4` (all green now),
   `draft-heading-count`, `changesmodel.test.ts`, `histbubble.test.tsx`.
   `grep -n "elogInputDays\|inputDetail\|\.boxes" src/engine/editlog.ts src/ui/changesmodel.ts` prints nothing.
8. **The memo test** T29 green; `V draft-count-memo-cost.test.tsx`, `draft-count-memo-shown.test.tsx`.
9. **The random run.** `V src/ui/draft-count-random.test.tsx`. A failure is a fault in step 4: fix the code, never
   the property. If a property is wrong for a ruled case: BLOCKED, with the seed and trace.
10. **Documents and comments** (§6). `npm run docsize`.
11. **The set:** `V` every file of step 1 and the three new ones; `npm run build`; `npm run lint:changed`;
    `npm run rulecheck`. Report with the footer `Status / Changes / Checks / Open items / Readings`, and: the
    red/green record of step 2; each built test changed (old → new); what `rowPlaces` took; what loading a version
    onto the working copy writes; what the `inputs-readers` guard asked for.

**Do not touch:** another area (the Leave War folder, the Tracker, the Inputs pages, OIL); the rules engine;
`engine/slots.ts`, `engine/publish.ts`; `state/changes.ts`; `ChangesWindow.tsx`; the row writers in `board.ts`; any
stylesheet, size or word on screen; `netRows` / `netAll`; `HANDOFF.md`, `OUTSTANDING.md`, the rulings files.
No renames or tidying outside the lines you change.

## 6. Documents and comments

- **`docs/data-schema.md` §Edit log.** (1) The paragraph "**Since 14 Dec 26** a line other than a sign-off can also
  carry `boxes` … Older lines without `boxes` still load." — move it whole to `docs/archive/`
  (`node scripts/backlog-archive.mjs --move`), leaving: "`boxes` (14 Dec 26) is no longer written or read (D4048,
  15 Dec 26)." (2) Take `boxes?` out of the field list `{ seq, t, who, … }`. (3) After "A signature stores
  `sign:<role>` and person ids or `''`." add: "The "Sign-offs cleared" line stores `sign:*` and the four boxes' ids
  before, joined by commas. A plan switch stores `day:plan`, a day template applied `day:template`: marks only, no
  value. A Blue/Red answer stores `role:<its id>`." (4) In the input bullet, after "…filing carry their underlying
  text or code": "— filing as the place it shows in (`g`, `u`, `r`), an overseas duty's automatic place included."
  (5) In the sentence "A Leave War decision, a Quals change, a posting, "sorted", a template applied and an OIL switch
  carry no place." take out "a template applied". (6) After that paragraph add: "What is new to a person is worked
  out from these fields and nothing else (`src/ui/newcount.ts`; D4048)."
- **`docs/data-model.md`**, `EditLog` fields: the `boxes` row — moved whole to the same archive file, a one-line
  pointer left. The `place` row: add the three new place words. Where `place` / `placeFrom`, `placeTo` say the count
  compares with "what stands now": "the count nets each place's unseen changes from these values alone (D4048)".
- **`docs/ui-contracts.md` §The one changes window.** (1) In the bullet "**New to you** (D170)", after "…for him alone
  (`changes.seen` — own entry only)." add "Opening or reading the window marks nothing (D4047)." (2) A new bullet
  after it, "**What "N new" counts** (D4048, D4049)": the design's one sentence; "a line is listed, and counted, on
  the days stored on it — the History bubble the same"; "one Undo or Redo over several days is acknowledged from any
  of them; its line on another day stays listed as new until marked there"; code `ui/newcount.ts`. (3) Leave the
  "**To change ([DRAFT-COUNT-HANDOVER]…)**" paragraph for the host. (4) Any sentence there, or under "The ⓘ day panel",
  saying the count reads the boxes as shown or re-lists an input's lines on the days it stands on now: correct it and
  quote old and new in the report.
- **`docs/file-map.md`:** `src/ui/newcount.ts`, `newcount.test.ts`, `draft-count-v4.test.tsx`, `draft-count-random.test.tsx`.
- **Comments to rewrite (why first):** `changesmodel.ts` — the block "---- "N NEW" — WHAT YOU LAST KNEW AGAINST WHAT
  STANDS NOW…" (a short one: the rule's sentence, D4047 / D4048 / D4049, `newcount.ts`, design v4); the memo block
  above `FRESH` (the boxes are read for `all` only; the new count has `freshKey`); the comment above
  `chgDayHasLines`; the `OG` comment "(since the count's rebuild …)". `editlog.ts` — "THE PLACE OF A LINE …"; the
  `pl` field's comment. `changelines.ts` — one line of why at the `filed` line and at the mission-role line.
  `interactions.ts`, `board.ts` — one line of why at each new mark.

## 7. Risks, and what I did not check

- **Nothing was run.** §4.5's numbers are derived by reading each test and applying the rule; a number that comes
  out otherwise is to be reported with the lines the test wrote (`ELOG.rows` printed: `lbl`, `pl`, `pv`, `date`,
  `wdate`, `step`, `rv`), not adjusted.
- **Waiting on his word:** Q1 (T14, fix3 C1, four fix4 D2 tests), Q2 (T31, A11, the two `day:` marks), Q3 (T23, D7,
  one number in D6). If he picks B for Q1 or Q2 the rule needs something saved beside the lines — a design change;
  stop and return it. B for Q3 needs the live warnings — the same.
- **Not checked:** the order `drag.ts` writes a swap's two lines in (the crowd rule does not depend on it); that
  `rowPlaces` takes every crowd's row address; what loading a version onto the working copy writes; whether the
  Undo of a withdrawal refills the boxes (runs absorb either); the exact variable holding the Blue/Red id at
  `changelines.ts` 789; the proof files `zz-proof-fable-2`, `-7`, `zz-proof-opus-1`, `-2` (mapped from two readers
  agreeing — open each before copying it); `pending`'s units beyond three cases.
- **Known oddities kept on purpose:** after marking the day an unseen filing moved to, its first day shows "1 new"
  until marked there; after a plan switch or a day template, unseen work on the parked plan counts; the Leave War's
  own move and delete lines count 1 each until marked seen (a move there and back: 2).
- **Speed:** one pass over at most 2,000 lines behind `freshKey`; it now recomputes on every store change (as
  `ogPlaces` does today) and reads no box. Not measured — `npm run perf` is the host's.
